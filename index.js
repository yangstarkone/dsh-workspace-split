import { mkdir, readdir, rmdir, stat } from 'node:fs/promises'
import path from 'node:path'

export const name = 'workspace-split'
export const inject = ['webServer', 'webStartup']

const API_PREFIX = '/workspace-split/api'
const MAX_BODY = 16 * 1024

function authority(host) {
  try { return new URL('http://' + host) } catch { return undefined }
}

function isLoopback(hostname) {
  if (hostname === 'localhost' || hostname === '[::1]') return true
  const parts = hostname.split('.')
  return parts.length === 4 && parts[0] === '127' && parts.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255)
}

// Same fence as DSH's own /api gateway: block DNS rebinding and cross-site requests.
function isTrusted(req, trustedHosts) {
  const host = req.headers.host
  if (!host) return false
  const hostUrl = authority(host)
  if (!hostUrl) return false
  const trusted = (trustedHosts || []).some(entry => {
    const e = authority(entry)
    if (!e) return false
    return (e.port === '' ? e.hostname : e.host) === hostUrl.host
  })
  if (!isLoopback(hostUrl.hostname) && !trusted) return false
  const site = req.headers['sec-fetch-site']
  if (typeof site === 'string' && site === 'cross-site') return false
  const origin = req.headers.origin
  if (origin === undefined) return true
  try { return new URL(origin).host === hostUrl.host } catch { return false }
}

function validChildName(name) {
  if (typeof name !== 'string' || name.length === 0 || name.length > 120) return false
  if (name !== name.trim() || name === '.' || name === '..') return false
  if (name.endsWith('.') || name.endsWith(' ')) return false
  if (/[\\/:*?"<>|\u0000-\u001f]/.test(name)) return false
  if (path.basename(name) !== name) return false
  const stem = name.split('.')[0].toUpperCase()
  if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/.test(stem)) return false
  return true
}

function json(res, status, value) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(value))
}

async function readJson(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BODY) throw new Error('request body too large')
    chunks.push(buf)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { throw new Error('request body is not JSON') }
}

async function createChild(payload) {
  const parent = payload && payload.parent
  const child = payload && payload.name
  if (typeof parent !== 'string' || !path.isAbsolute(parent)) return { status: 400, error: '父工作区路径无效' }
  if (!validChildName(child)) return { status: 400, error: '文件夹名不合法：不能包含 \\ / : * ? " < > |，也不能以点或空格结尾' }
  const root = path.resolve(parent)
  let info
  try { info = await stat(root) } catch { return { status: 400, error: '父工作区目录不存在' } }
  if (!info.isDirectory()) return { status: 400, error: '父工作区不是目录' }
  const target = path.join(root, child)
  if (path.dirname(target) !== root) return { status: 400, error: '文件夹名不合法' }
  try {
    await mkdir(target)
    return { status: 200, path: target, created: true }
  } catch (err) {
    if (err && err.code === 'EEXIST') return { status: 409, error: '同名文件夹或文件已存在' }
    return { status: 400, error: '创建文件夹失败：' + (err && err.message ? err.message : String(err)) }
  }
}

async function removeEmptyChild(payload) {
  const parent = payload && payload.parent
  const child = payload && payload.name
  if (typeof parent !== 'string' || !path.isAbsolute(parent) || !validChildName(child)) return { status: 400, error: '路径无效' }
  const root = path.resolve(parent)
  const target = path.join(root, child)
  if (path.dirname(target) !== root) return { status: 400, error: '路径无效' }
  try {
    await rmdir(target)
    return { status: 200, removed: true }
  } catch (err) {
    return { status: 409, error: '回滚删除空文件夹失败：' + (err && err.message ? err.message : String(err)) }
  }
}

// 只读列出父目录的直接子项，供客户端在“添加子工作区”时直接挑选已有文件夹。
// 只接受绝对目录路径，且不递归；符号链接按真实目标分类。
async function listChildren(payload) {
  const parent = payload && payload.parent
  if (typeof parent !== 'string' || !path.isAbsolute(parent)) return { status: 400, error: '父工作区路径无效' }
  const root = path.resolve(parent)
  let info
  try { info = await stat(root) } catch { return { status: 400, error: '父工作区目录不存在' } }
  if (!info.isDirectory()) return { status: 400, error: '父工作区不是目录' }
  let dirents
  try { dirents = await readdir(root, { withFileTypes: true }) } catch (err) {
    return { status: 400, error: '读取目录失败：' + (err && err.message ? err.message : String(err)) }
  }
  const entries = []
  for (const entry of dirents) {
    let kind = entry.isDirectory() ? 'dir' : (entry.isFile() ? 'file' : '')
    if (entry.isSymbolicLink()) {
      try {
        const target = await stat(path.join(root, entry.name))
        kind = target.isDirectory() ? 'dir' : (target.isFile() ? 'file' : '')
      } catch { kind = '' }
    }
    if (kind) entries.push({ name: entry.name, kind })
  }
  entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'dir' ? -1 : 1
    return a.name.localeCompare(b.name, 'zh-CN', { numeric: true, sensitivity: 'base' })
  })
  return { status: 200, entries: entries.slice(0, 500), truncated: entries.length > 500 }
}

export function apply(ctx) {
  const webServer = ctx.webServer
  const webRuntime = ctx.webStartup ?? ctx.get?.('webStartup') ?? ctx.get?.('webRuntime')
  if (!webServer || !webRuntime) return
  const register = () => webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    handler: async (req, res) => {
      if (!isTrusted(req, webRuntime.trustedHosts)) return json(res, 403, { ok: false, error: 'forbidden' })
      if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'method not allowed' })
      const pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname
      const method = pathname.startsWith(API_PREFIX + '/') ? pathname.slice(API_PREFIX.length + 1) : ''
      try {
        const payload = await readJson(req)
        let result
        if (method === 'mkdir') result = await createChild(payload)
        else if (method === 'rmdir') result = await removeEmptyChild(payload)
        else if (method === 'list') result = await listChildren(payload)
        else return json(res, 404, { ok: false, error: 'unknown workspace-split API method' })
        if (result.status !== 200) return json(res, result.status, { ok: false, error: result.error })
        return json(res, 200, { ok: true, path: result.path, removed: result.removed, entries: result.entries, truncated: result.truncated })
      } catch (err) {
        return json(res, 400, { ok: false, error: err && err.message ? err.message : String(err) })
      }
    },
  })
  if (typeof ctx.effect === 'function') ctx.effect(register, 'workspace-split: local folder API')
  else register()
}
