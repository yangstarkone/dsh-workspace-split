window.__ModuleLoader__.load({
  id: 'dsh-workspace-split',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useLayoutEffect, useMemo, useRef, useState } = React

    const MID_WIDTH = 264
    const MIN_VIEWPORT = 1000
    const UNGROUPED = '__wsplit_ungrouped__'
    const EMPTY_OBJ = {}
    const EMPTY_LIST = []
    const WS_SORT_KEY = 'dsh-workspace-split.ws-sort.v1'
    const WS_ORDER_KEY = 'dsh-workspace-split.ws-order.v1'
    const WS_CHILDREN_KEY = 'dsh-workspace-split.children.v1'
    const WS_EXPANDED_KEY = 'dsh-workspace-split.expanded.v1'
    const SIDEBAR_TAB_KEY = 'dsh-workspace-split.sidebar-tab.v1'
    const MID_OPEN_KEY = 'dsh-workspace-split.mid-open.v1'
    const SESSION_SCOPE_KEY = 'dsh-workspace-split.session-scope.v1'
    const SESSION_PAGE_SIZE = 10
    const WORKSPACE_GROUP_PAGE_SIZE = 3

    function readStored(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key)
        if (raw === null) return fallback
        return JSON.parse(raw)
      } catch (err) {
        return fallback
      }
    }

    function writeStored(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch (err) {
        console.warn('[workspace-split] save preference failed', err)
      }
    }

    const FOLDER_PATH = 'M1.9 4.3c0-.72.58-1.3 1.3-1.3h2.72c.43 0 .83.2 1.09.53l.58.75c.14.18.35.28.58.28h3.63c.72 0 1.3.58 1.3 1.3v5.84c0 .72-.58 1.3-1.3 1.3H3.2c-.72 0-1.3-.58-1.3-1.3z'
    const PLUS_PATH = 'M8 3.7v8.6M3.7 8h8.6'

    const ICONS = {
      plus: [{ d: PLUS_PATH }],
      search: [{ d: 'M7 2.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM10.4 10.4l3.1 3.1' }],
      more: [{ d: 'M3.3 8h.01M8 8h.01M12.7 8h.01', strokeWidth: 2.2 }],
      close: [{ d: 'M4 4l8 8M12 4l-8 8' }],
      edit: [{ d: 'M9.5 3.5l3 3M3 13l.7-3.3L10.9 2.5a1.2 1.2 0 011.7 0l.9.9a1.2 1.2 0 010 1.7L6.3 12.3 3 13z' }],
      trash: [{ d: 'M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.2a1 1 0 001 .8h3.8a1 1 0 001-.8l.6-8.2M6.7 7v4M9.3 7v4' }],
      archive: [{ d: 'M2.5 3.2h11v2.9h-11zM3.7 6.1v6.4a1 1 0 001 1h6.6a1 1 0 001-1V6.1M6.2 8.6h3.6' }],
      unarchive: [{ d: 'M2.5 3.2h11v2.9h-11zM3.7 6.1v6.4a1 1 0 001 1h6.6a1 1 0 001-1V6.1M8 11V7.6M6.3 9.2L8 7.5l1.7 1.7' }],
      pin: [{ d: 'M9.2 2.6l4.2 4.2-1.4.4-1.1 1.1.3 2.2-1.4-.4-2-2-3 3.5-.6-.6 3.5-3-2-2-.4-1.4 2.2.3 1.1-1.1z' }],
      read: [{ d: 'M3 8.3l3.1 3.1L13 4.8' }],
      unread: [{ d: 'M8 2.8a5.2 5.2 0 100 10.4A5.2 5.2 0 008 2.8z' }, { d: 'M8 5.6v3.2M8 10.8h.01', strokeWidth: 1.6 }],
      fork: [{ d: 'M4.5 3v4.8a2.7 2.7 0 002.7 2.7h4.2M9.4 8.5l2 2-2 2' }, { d: 'M4.5 1.7a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6z' }],
      copy: [{ d: 'M5.6 5.6h7.2v7.2H5.6zM3.2 10.5V3.2h7.3' }],
      stop: [{ d: 'M4.3 4.3h7.4v7.4H4.3z' }],
      clock: [{ d: 'M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM8 5v3.2l2.1 1.3' }],
      grip: [{ d: 'M6 3.5h.01M10 3.5h.01M6 8h.01M10 8h.01M6 12.5h.01M10 12.5h.01', strokeWidth: 2.2 }],
      chevronDown: [{ d: 'M4.2 6.2L8 10l3.8-3.8' }],
      chevronRight: [{ d: 'M6.2 4.2L10 8l-3.8 3.8' }],
      chevronLeft: [{ d: 'M9.8 4.2L6 8l3.8 3.8' }],
      folder: [{ d: FOLDER_PATH }],
      file: [{ d: 'M4 2.4h5l3 3v8.2H4zM9 2.4v3h3' }],
      panelLeft: [{ d: 'M2.5 3.2h11v9.6h-11zM6.2 3.2v9.6' }],
      folderPlus: [{ d: FOLDER_PATH }, { d: 'M11.4 8.1v4.2M9.3 10.2h4.2', strokeWidth: 1.5 }],
      puzzle: [{ d: 'M6.1 2.6a1.4 1.4 0 012.8 0v.7h1.8c.5 0 .9.4.9.9v1.7h.5a1.4 1.4 0 010 2.8h-.5v2.1c0 .5-.4.9-.9.9H8.9v.5a1.4 1.4 0 01-2.8 0v-.5H4.3c-.5 0-.9-.4-.9-.9V8.7h.6a1.4 1.4 0 000-2.8h-.6V4.2c0-.5.4-.9.9-.9h1.8z' }],
      grid: [{ d: 'M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z' }],
      list: [{ d: 'M5.3 4h7.2M5.3 8h7.2M5.3 12h7.2M3 4h.01M3 8h.01M3 12h.01', strokeWidth: 1.8 }],
      calendar: [{ d: 'M3 4.2h10v8.6H3zM3 6.6h10M5.3 2.8v2.4M10.7 2.8v2.4' }],
      bot: [{ d: 'M4 6.2h8a1.5 1.5 0 011.5 1.5v3.6A1.5 1.5 0 0112 12.8H4a1.5 1.5 0 01-1.5-1.5V7.7A1.5 1.5 0 014 6.2zM8 3v3.2M6 2.5h4M5.7 9.1h.01M10.3 9.1h.01M6.5 11h3', strokeWidth: 1.5 }],
      kanban: [{ d: 'M3 3.2h3v9.6H3zM6.5 3.2h3v6h-3zM10 3.2h3v4h-3z' }],
      code: [{ d: 'M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5M9.2 3.2L6.8 12.8' }],
      users: [{ d: 'M6 7.2a2 2 0 100-4 2 2 0 000 4zM2.5 13a3.5 3.5 0 017 0M10.4 7.4a1.7 1.7 0 100-3.4M11.2 9.7a2.8 2.8 0 012.3 3.3' }],
    }

    function Icon(props) {
      const name = props && props.name
      const size = props && props.size ? props.size : 14
      const paths = ICONS[name] || []
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, paths.map(function (p, i) { return h('path', Object.assign({ key: i }, p)) }))
    }

    function FolderIcon(props) {
      return h('svg', {
        width: props && props.size ? props.size : 16,
        height: props && props.size ? props.size : 16,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      }, h('path', {
        d: FOLDER_PATH,
        stroke: 'currentColor',
        strokeWidth: 1.25,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    function PlusIcon() {
      return h('svg', {
        width: 16,
        height: 16,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      }, h('path', {
        d: PLUS_PATH,
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
      }))
    }

    function toTime(value) {
      if (typeof value === 'number') return Number.isFinite(value) ? value : 0
      if (typeof value === 'string') {
        const n = Date.parse(value)
        return Number.isFinite(n) ? n : 0
      }
      return 0
    }

    function formatRelative(value) {
      const ts = toTime(value)
      if (!ts) return ''
      const now = Date.now()
      const diff = Math.max(0, now - ts)
      const minute = 60000
      const hour = 3600000
      const day = 86400000
      if (diff < minute) return '刚刚'
      if (diff < hour) return Math.floor(diff / minute) + ' 分钟前'
      if (diff < day) return Math.floor(diff / hour) + ' 小时前'
      if (diff < day * 7) return Math.floor(diff / day) + ' 天前'
      const d = new Date(ts)
      const month = d.getMonth() + 1
      const date = d.getDate()
      if (d.getFullYear() === new Date().getFullYear()) return month + '月' + date + '日'
      return d.getFullYear() + '/' + month + '/' + date
    }

    function baseName(path) {
      if (typeof path !== 'string') return ''
      const trimmed = path.replace(/[\\/]+$/, '')
      if (!trimmed) return path
      const parts = trimmed.split(/[\\/]/)
      return parts[parts.length - 1] || trimmed
    }

    function normalizePathKey(path) {
      return String(path || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
    }

    // 子工作区名只允许作为单个文件夹名，避免把 . / .. 等路径片段当成目录创建。
    function isValidSubfolderName(name) {
      const text = typeof name === 'string' ? name.trim() : ''
      if (!text || text === '.' || text === '..') return false
      if (/[\\/:*?"<>|\u0000-\u001f]/.test(text)) return false
      return text.length <= 80
    }

    function sanitizeChildrenMap(raw) {
      const out = {}
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
      Object.keys(raw).forEach(function (parentId) {
        if (!parentId || !Array.isArray(raw[parentId])) return
        const list = []
        raw[parentId].forEach(function (childId) {
          if (typeof childId !== 'string' || !childId || childId === parentId) return
          if (list.indexOf(childId) < 0) list.push(childId)
        })
        if (list.length > 0) out[parentId] = list
      })
      return out
    }

    // 只支持两级：父工作区 -> 子工作区。旧版本留下的多级登记不删除任何工作区，
    // 而是把更深层的后代全部收拢为顶层祖先的直接子工作区，保持分组关系且不再出现孙子层。
    function flattenChildrenMap(raw) {
      const clean = sanitizeChildrenMap(raw)
      const parentOf = new Map()
      Object.keys(clean).forEach(function (pid) {
        clean[pid].forEach(function (cid) {
          if (cid !== pid && !parentOf.has(cid)) parentOf.set(cid, pid)
        })
      })
      function topRootOf(id) {
        let cur = id
        const seen = new Set([cur])
        let guard = 0
        while (parentOf.has(cur) && guard < 200) {
          const next = parentOf.get(cur)
          if (!next || seen.has(next)) break
          seen.add(next)
          cur = next
          guard += 1
        }
        return cur
      }
      const out = {}
      const ordered = []
      parentOf.forEach(function (pid, cid) { ordered.push([cid, pid]) })
      ordered.forEach(function (pair) {
        const cid = pair[0]
        const pid = pair[1]
        const root = topRootOf(pid)
        if (!root || root === cid || topRootOf(cid) !== root) return
        const list = out[root] || (out[root] = [])
        if (list.indexOf(cid) < 0) list.push(cid)
      })
      return out
    }

    // 旧的多级树按深度优先顺序迁移成两级时，用同一顺序重排手动列表，
    // 这样兄弟子工作区仍保持迁移前“从上到下”的视觉顺序。
    function flattenManualOrder(raw, order) {
      const clean = sanitizeChildrenMap(raw)
      const parentOf = new Map()
      Object.keys(clean).forEach(function (pid) {
        clean[pid].forEach(function (cid) { if (cid !== pid && !parentOf.has(cid)) parentOf.set(cid, pid) })
      })
      let hasDeep = false
      Object.keys(clean).forEach(function (pid) {
        if (parentOf.has(pid) && clean[pid].length > 0) hasDeep = true
      })
      if (!hasDeep || !Array.isArray(order) || order.length === 0) return order
      const out = []
      const seen = new Set()
      function visit(id) {
        if (seen.has(id)) return
        seen.add(id)
        out.push(id)
        const kids = clean[id] || []
        kids.forEach(visit)
      }
      order.forEach(function (id) { if (!parentOf.has(id)) visit(id) })
      order.forEach(visit)
      Object.keys(clean).forEach(visit)
      parentOf.forEach(function (pid, cid) { visit(cid) })
      return out
    }

    function childPathOf(parentPath, name) {
      const base = String(parentPath || '').replace(/[\\/]+$/, '')
      const sep = base.indexOf('\\') >= 0 ? '\\' : '/'
      return base + sep + name
    }

    function labelOfWorkspace(w) {
      if (!w) return ''
      const title = typeof w.title === 'string' ? w.title.trim() : ''
      if (title && title !== w.path) return title
      return baseName(w.path) || w.path || title || '未命名工作区'
    }

    function isOrdinary(session) {
      return Boolean(session) && session.origin !== 'subagent' && session.origin !== 'side'
    }

    function currentMainId(sessions) {
      const byId = sessions && sessions.byId ? sessions.byId : EMPTY_OBJ
      const rows = Object.keys(byId).map(function (id) { return byId[id] })
      let found = null
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i]
        if (!row) continue
        const retained = row.retainedBy ? (row.retainedBy.mainView || 0) : 0
        if (retained > 0) { found = row; break }
      }
      if (!found) return null
      let cur = found
      const seen = {}
      while (cur && !isOrdinary(cur) && cur.parentId && !seen[cur.id]) {
        seen[cur.id] = true
        cur = byId[cur.parentId]
      }
      return cur && isOrdinary(cur) ? cur.id : (isOrdinary(found) ? found.id : null)
    }

    function isVisibleSession(session, currentId, archivedSet) {
      if (!isOrdinary(session)) return false
      if (session.blank && session.id !== currentId) return false
      if (archivedSet && archivedSet.has(session.id)) return false
      return true
    }

    function isRunningSession(session, statusMap) {
      if (!session) return false
      const status = statusMap ? statusMap.get(session.id) : null
      return Boolean(status && status.running) || Boolean(session.running)
    }

    function sortSessions(list, pinnedSet, statusMap) {
      return list.slice().sort(function (a, b) {
        const aBlank = a.blank ? 0 : 1
        const bBlank = b.blank ? 0 : 1
        if (aBlank !== bBlank) return aBlank - bBlank
        const aPin = pinnedSet && pinnedSet.has(a.id) ? 1 : 0
        const bPin = pinnedSet && pinnedSet.has(b.id) ? 1 : 0
        if (aPin !== bPin) return bPin - aPin
        const aRunning = isRunningSession(a, statusMap) ? 1 : 0
        const bRunning = isRunningSession(b, statusMap) ? 1 : 0
        if (aRunning !== bRunning) return bRunning - aRunning
        const diff = toTime(b.updatedAt) - toTime(a.updatedAt)
        if (diff !== 0) return diff
        return String(a.id).localeCompare(String(b.id))
      })
    }

    // 二级会话栏的「全局 / 工作区」两种视图都严格按时间倒序：最新的在最前。
    function sortSessionsByTime(list) {
      return list.slice().sort(function (a, b) {
        const diff = toTime(b.updatedAt) - toTime(a.updatedAt)
        if (diff !== 0) return diff
        return String(a.id).localeCompare(String(b.id))
      })
    }

    // 「工作区」视图按父/子工作区分组时，置顶、运行中、未读和刚新建的空白会话
    // 始终显示在前面，其余普通会话严格按更新时间倒序，并单独按组分页。
    function sortWorkspaceGroupSessions(list, pinnedSet, runningIds, unreadIds) {
      const rankOf = function (s) {
        if (s.blank) return 0
        if (pinnedSet && pinnedSet.has(s.id)) return 1
        if (runningIds && runningIds.has(s.id)) return 2
        if (unreadIds && unreadIds.has(s.id)) return 3
        return 4
      }
      return list.slice().sort(function (a, b) {
        const diffRank = rankOf(a) - rankOf(b)
        if (diffRank !== 0) return diffRank
        const diff = toTime(b.updatedAt) - toTime(a.updatedAt)
        if (diff !== 0) return diff
        return String(a.id).localeCompare(String(b.id))
      })
    }

    function applyManualWorkspaceOrder(recentSorted, manualOrder) {
      if (!Array.isArray(manualOrder) || manualOrder.length === 0) return recentSorted.slice()
      const byId = new Map()
      for (let i = 0; i < recentSorted.length; i += 1) byId.set(recentSorted[i].workspaceId, recentSorted[i])
      const out = []
      const seen = new Set()
      for (let i = 0; i < manualOrder.length; i += 1) {
        const id = manualOrder[i]
        if (seen.has(id)) continue
        const w = byId.get(id)
        if (!w) continue
        out.push(w)
        seen.add(id)
      }
      for (let i = 0; i < recentSorted.length; i += 1) {
        const w = recentSorted[i]
        if (!seen.has(w.workspaceId)) out.push(w)
      }
      return out
    }

    function titleOf(session) {
      if (!session) return ''
      if (session.blank) return '新会话'
      const title = typeof session.title === 'string' ? session.title.trim() : ''
      return title || '未命名会话'
    }

    function errorCode(err) {
      return err && err.rpcError && typeof err.rpcError.code === 'string' ? err.rpcError.code : ''
    }

    function errorText(err) {
      if (!err) return ''
      if (typeof err.message === 'string') return err.message
      return String(err)
    }

    function isSessionActiveError(err) {
      return errorCode(err) === 'workspace/session-active' || errorText(err).indexOf('workspace/session-active') >= 0
    }

    function isSessionsActiveError(err) {
      return errorCode(err) === 'workspace/sessions-active' || errorText(err).indexOf('workspace/sessions-active') >= 0
    }

    function friendlyError(err, fallback) {
      const raw = errorText(err)
      const all = errorCode(err) + ' ' + raw
      if (all.indexOf('workspace/name-conflict') >= 0) return '已有同名工作区，请换一个名称'
      if (all.indexOf('workspace/session-active') >= 0) return '会话正在运行，请先停止后再操作'
      if (all.indexOf('workspace/sessions-active') >= 0) return '工作区内有会话正在运行，请先停止后再操作'
      if (all.indexOf('workspace/invalid-path') >= 0) return '这个路径不能作为工作区'
      if (all.indexOf('directory-picker/unavailable') >= 0) return '当前环境不支持选择文件夹'
      return raw ? fallback + '：' + raw : fallback
    }

    const CSS = `
/* Marked by the layout effect below on the shell's own New Session button and
   flat panel nav; our "更多插件" group replaces those controls. */
[data-wsplit-sidebar-hide="true"]{display:none!important}
.wsplit-root,.wsplit-mid{--wsplit-run:#16a34a;--wsplit-run-soft:rgba(22,163,74,.12);--wsplit-run-border:rgba(22,163,74,.28);--wsplit-accent:var(--dsw-alias-state-business-primary,var(--dsw-alias-brand-primary,#4d6bfe))}
.wsplit-root{display:flex;flex-direction:column;min-width:0;min-height:0;box-sizing:border-box;padding-bottom:0;overflow:hidden}
/* 一级侧栏滚动只发生在列表区：顶部标签、排序、搜索控件保持固定。 */
.wsplit-list{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;min-width:0}
.wsplit-list-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding-bottom:8px;scrollbar-width:none;-ms-overflow-style:none}
.wsplit-list-body::-webkit-scrollbar,.wsplit-plugin-list::-webkit-scrollbar,.wsplit-sessions::-webkit-scrollbar{width:0;height:0;display:none}
.wsplit-plugins{display:flex;flex-direction:column;flex:0 0 auto;margin:0 0 4px;padding:0 4px}
.wsplit-plugins-toggle{appearance:none;-webkit-appearance:none;border:0;background:transparent;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:32px;padding:0 8px 0 var(--dsh-sidebar-row-padding,12px);border-radius:8px;color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:13px;line-height:20px;font-weight:400;text-align:left;cursor:pointer;transition:background-color .12s ease,color .12s ease}
.wsplit-plugins-toggle:hover,.wsplit-plugins-toggle[aria-expanded="true"]{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.wsplit-plugins-toggle:focus-visible,.wsplit-plugin-item:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-plugins-glyph{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-secondary,#555)}
.wsplit-plugins-title{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wsplit-plugins-count{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-tertiary,#888);font-size:10px;line-height:16px;font-weight:500;font-variant-numeric:tabular-nums}
.wsplit-plugins-caret{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary,#888);transition:transform .14s ease}
.wsplit-plugins-toggle[aria-expanded="true"] .wsplit-plugins-caret{transform:rotate(90deg)}
.wsplit-plugins-list{display:flex;flex-direction:column;gap:1px;margin:2px 0 2px 10px;padding:2px 0 2px 8px;border-left:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.08))}
.wsplit-plugin-item{appearance:none;-webkit-appearance:none;border:0;background:transparent;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:30px;padding:0 8px;border-radius:7px;color:var(--dsw-alias-label-secondary,#555);font:inherit;font-size:12.5px;line-height:18px;text-align:left;cursor:pointer;white-space:nowrap;transition:background-color .12s ease,color .12s ease}
.wsplit-plugin-item:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-plugin-item-icon{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary,#777)}
.wsplit-plugin-item-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.wsplit-list-head{display:flex;align-items:center;justify-content:space-between;height:30px;padding:0 3px 0 var(--dsh-sidebar-row-padding,12px);margin-bottom:2px;flex:0 0 auto}
.wsplit-list-headmain{display:flex;align-items:center;gap:8px;min-width:0}
.wsplit-list-title{font-size:12px;font-weight:600;line-height:18px;color:var(--dsw-alias-label-secondary,#666);letter-spacing:.04em;white-space:nowrap;user-select:none}
.wsplit-sort-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 6px;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-tertiary,#8a8a8a);font:inherit;font-size:11.5px;line-height:16px;font-weight:500;white-space:nowrap;cursor:pointer;flex:0 0 auto;transition:background-color .14s ease,color .14s ease}
.wsplit-sort-btn:hover,.wsplit-sort-btn[aria-expanded="true"]{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-sort-btn.is-manual{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-sort-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:1px}
.wsplit-sort-caret{display:inline-flex;opacity:.7}
.wsplit-run-summary{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:999px;border:1px solid var(--wsplit-run-border);background:var(--wsplit-run-soft);color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:11.5px;line-height:16px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;transition:filter .12s ease,background-color .12s ease}
.wsplit-run-summary:hover{filter:brightness(.97)}
.wsplit-run-summary:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:1px}
.wsplit-run-summary.is-active{background:var(--wsplit-run,#16a34a);border-color:transparent;color:#fff}
.wsplit-run-summary.is-active .wsplit-run-pulse{background:#fff;box-shadow:none}
.wsplit-run-pulse{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:var(--wsplit-run,#16a34a);box-shadow:0 0 0 2px rgba(22,163,74,.18);animation:wsplit-pulse 1.4s ease-in-out infinite}
.wsplit-running-tag{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:var(--wsplit-run-soft);border:1px solid var(--wsplit-run-border);color:var(--dsw-alias-label-primary,#1f1f1f);font-size:11px;line-height:16px;font-weight:500;white-space:nowrap}
.wsplit-ws-run-count{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;height:18px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:var(--wsplit-run-soft);border:1px solid var(--wsplit-run-border);color:var(--dsw-alias-label-primary,#1f1f1f);font-size:11px;line-height:16px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.wsplit-ws-row.has-running .wsplit-folder{color:var(--wsplit-run,#16a34a)}
.wsplit-icon-btn{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#666);width:24px;height:24px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:0 0 auto;transition:background-color .14s ease,color .14s ease}
.wsplit-icon-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-icon-btn:disabled{opacity:.35;cursor:default}
.wsplit-search-wrap{position:relative;margin:0 10px 8px;flex:0 0 auto}
.wsplit-search-icon{position:absolute;left:10px;top:10px;display:inline-flex;color:var(--dsw-alias-label-tertiary,#9a9a9a);pointer-events:none}
.wsplit-search-input{appearance:none;-webkit-appearance:none;width:100%;box-sizing:border-box;height:32px;border-radius:10px;border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.09));background:var(--dsw-alias-bg-layer-default,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:12.5px;line-height:18px;padding:0 28px 0 30px;outline:none;box-shadow:0 1px 2px rgba(0,0,0,.025);transition:border-color .14s ease,background-color .14s ease,box-shadow .14s ease}
.wsplit-search-input::placeholder{color:var(--dsw-alias-label-tertiary,#9a9a9a)}
.wsplit-search-input:focus{border-color:var(--wsplit-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--wsplit-accent) 14%,transparent)}
.wsplit-search-clear{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary,#888);width:22px;height:22px;padding:0;border-radius:7px;position:absolute;right:5px;top:5px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.wsplit-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-ws-item{position:relative;display:flex;flex:0 0 auto;min-width:0}
.wsplit-ws-item+.wsplit-ws-item{margin-top:1px}
.wsplit-ws-item.is-dragging{opacity:.42}
.wsplit-ws-item.is-drop-before::before,.wsplit-ws-item.is-drop-after::after{content:"";position:absolute;left:8px;right:8px;height:2px;border-radius:2px;background:var(--dsw-alias-state-business-primary,#4d6bfe);z-index:2;pointer-events:none}
.wsplit-ws-item.is-drop-before::before{top:-1px}
.wsplit-ws-item.is-drop-after::after{bottom:-1px}
	.wsplit-drag-handle{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:14px;height:24px;margin:-2px 0;border-radius:5px;color:var(--dsw-alias-label-tertiary,#9a9a9a);opacity:0;cursor:grab;transition:opacity .14s ease,color .14s ease,background-color .14s ease}
	.wsplit-drag-handle.is-static{opacity:.18;cursor:default}
	.wsplit-tree-caret{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:14px;height:24px;margin:-2px 0;padding:0;border-radius:5px;color:var(--dsw-alias-label-tertiary,#8a8a8a);cursor:pointer;transition:background-color .12s ease,color .12s ease}
	.wsplit-tree-caret:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.07));color:var(--dsw-alias-label-primary,#1f1f1f)}
	.wsplit-tree-caret+.wsplit-drag-handle{margin-left:-4px}
	.wsplit-ws-item.is-child>.wsplit-ws-row{font-size:12.5px;height:30px}
	.wsplit-ws-item.is-child>.wsplit-more-btn{top:3px}
.wsplit-ws-item:hover .wsplit-drag-handle:not(.is-static),.wsplit-ws-item:focus-within .wsplit-drag-handle:not(.is-static){opacity:.88;color:var(--dsw-alias-label-secondary,#666)}
.wsplit-ws-item.is-dragging .wsplit-drag-handle{cursor:grabbing}
.wsplit-ws-row{appearance:none;-webkit-appearance:none;border:0;background:transparent;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:34px;padding:0 8px;border-radius:9px;color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:13px;line-height:20px;cursor:pointer;text-align:left;flex:1 1 auto;min-width:0;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-root.is-ws-dragging,.wsplit-root.is-ws-dragging *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}
.wsplit-ws-item>.wsplit-ws-row{padding-right:30px}
.wsplit-ws-row:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.wsplit-ws-row.is-selected{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045));background:color-mix(in srgb,var(--wsplit-accent) 9%,transparent);font-weight:600;box-shadow:inset 2px 0 0 var(--wsplit-accent)}
.wsplit-ws-row.is-selected .wsplit-folder{color:var(--wsplit-accent)}
.wsplit-folder{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary,#8a8a8a);transition:color .12s ease}
.wsplit-ws-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wsplit-ws-row.is-pseudo .wsplit-ws-name{color:var(--dsw-alias-label-secondary,#666);font-weight:400}
.wsplit-ws-empty{padding:4px var(--dsh-sidebar-row-padding,12px);font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#999);user-select:none}
.wsplit-more-btn{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#777);width:24px;height:24px;padding:0;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:opacity .14s ease,background-color .14s ease,color .14s ease;flex:0 0 auto}
.wsplit-more-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.08));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-more-btn:focus-visible{opacity:1;outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-ws-item>.wsplit-more-btn{position:absolute;right:5px;top:5px}
.wsplit-ws-item:hover>.wsplit-more-btn,.wsplit-ws-item:focus-within>.wsplit-more-btn,.wsplit-ses-item:hover>.wsplit-more-btn,.wsplit-ses-item:focus-within>.wsplit-more-btn,.wsplit-ses-item.menu-open>.wsplit-more-btn{opacity:1}
.wsplit-ws-row:focus-visible,.wsplit-ses-row:focus-visible,.wsplit-icon-btn:focus-visible,.wsplit-empty-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-section-title{padding:8px 12px 4px;font-size:11px;font-weight:500;line-height:16px;color:var(--dsw-alias-label-tertiary,#8a8a8a);letter-spacing:.03em;user-select:none}
.wsplit-search-none{padding:2px 12px 8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#999);user-select:none}
.wsplit-search-results{display:flex;flex-direction:column;min-width:0}
.wsplit-search-ws{padding-right:8px}
.wsplit-search-ses{padding-right:10px}
.wsplit-search-ws-badge{flex:0 0 auto;max-width:78px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary,#999)}
.wsplit-search-badge{flex:0 0 auto;font-size:10px;line-height:16px;padding:0 6px;border-radius:6px;color:var(--dsw-alias-label-tertiary,#888);background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.wsplit-mid{position:fixed;top:0;bottom:0;width:${MID_WIDTH}px;box-sizing:border-box;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,#f7f7f5);border-left:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.08));border-right:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.08));box-shadow:1px 0 14px rgba(0,0,0,.025);z-index:8;color:var(--dsw-alias-label-primary,#1f1f1f);font-family:inherit;-webkit-font-smoothing:antialiased;padding-top:var(--dsh-windows-titlebar-height,0px)}
.wsplit-mid-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:17px 10px 10px 16px;flex:0 0 auto;-webkit-app-region:no-drag}
.wsplit-mid-head button{-webkit-app-region:no-drag}
.wsplit-mid-headtext{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px;padding-top:1px}
.wsplit-mid-title{font-size:15px;font-weight:600;line-height:22px;color:var(--dsw-alias-label-primary,#1f1f1f);letter-spacing:.01em;user-select:none}
.wsplit-mid-sub{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-tertiary,#8a8a8a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;user-select:none}
.wsplit-mid-scopes{display:flex;align-items:center;gap:3px;margin:0 12px 10px;padding:3px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l4,rgba(0,0,0,.03));flex:0 0 auto}
.wsplit-scope-btn{appearance:none;-webkit-appearance:none;border:0;background:transparent;flex:1 1 0;min-width:0;height:28px;padding:0 10px;border-radius:7px;color:var(--dsw-alias-label-secondary,#666);font:inherit;font-family:inherit;font-size:12.5px;line-height:18px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-scope-btn:hover:not(.is-active){color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-scope-btn.is-active{background:var(--dsw-alias-bg-layer-default,var(--dsw-alias-bg-layer-2,#ffffff));color:var(--dsw-alias-label-primary,#1f1f1f);box-shadow:0 1px 3px rgba(0,0,0,.1),0 0 0 1px rgba(0,0,0,.03)}
.wsplit-scope-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:1px}
.wsplit-scope-count{font-size:10.5px;line-height:14px;font-weight:600;color:var(--dsw-alias-label-tertiary,#999);font-variant-numeric:tabular-nums}
.wsplit-sessions{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:4px 8px 18px;display:flex;flex-direction:column;gap:1px;scrollbar-width:none;-ms-overflow-style:none}
.wsplit-ses-item{position:relative;display:flex;flex:0 0 auto;min-width:0}
.wsplit-ses-row{appearance:none;-webkit-appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:7px;height:32px;padding:0 8px 0 12px;border-radius:9px;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#555);cursor:pointer;text-align:left;flex:1 1 auto;min-width:0;width:100%;box-sizing:border-box;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-ses-row:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-ses-row.is-active{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045));background:color-mix(in srgb,var(--wsplit-accent) 9%,transparent);color:var(--dsw-alias-label-primary,#1f1f1f);font-weight:600;box-shadow:inset 2px 0 0 var(--wsplit-accent)}
.wsplit-ses-row.is-global{height:auto;min-height:48px;padding-top:6px;padding-bottom:6px}
.wsplit-ses-item.is-global>.wsplit-more-btn{top:11px}
.wsplit-ses-main{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.wsplit-ses-line{display:flex;align-items:center;gap:6px;min-width:0}
.wsplit-ses-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.003em}
.wsplit-ses-origin{display:flex;align-items:center;gap:5px;min-width:0;font-size:11px;line-height:15px;font-weight:400;color:var(--dsw-alias-label-tertiary,#999)}
.wsplit-ses-origin-icon{display:inline-flex;flex:0 0 auto;opacity:.85}
.wsplit-ses-origin-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wsplit-ses-time{flex:0 0 auto;font-size:11px;line-height:16px;font-weight:400;color:var(--dsw-alias-label-tertiary,#999);font-variant-numeric:tabular-nums;letter-spacing:.01em;white-space:nowrap}
.wsplit-ses-row.is-active .wsplit-ses-time{color:var(--dsw-alias-label-secondary,#666)}
.wsplit-ses-item:hover .wsplit-ses-time,.wsplit-ses-item.menu-open .wsplit-ses-time{opacity:0}
.wsplit-ses-item>.wsplit-more-btn{position:absolute;right:4px;top:4px}
.wsplit-ses-more{appearance:none;-webkit-appearance:none;border:0;background:transparent;margin:2px auto 0;width:30px;height:24px;min-height:24px;padding:0;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary,#999);font:inherit;font-family:inherit;cursor:pointer;flex:0 0 auto;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-ses-more:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-ses-more:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-pin-mark{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;color:var(--wsplit-accent)}
.wsplit-dot{flex:0 0 auto;width:6px;height:6px;border-radius:50%}
.wsplit-dot.is-running{background:var(--wsplit-run,#16a34a);box-shadow:0 0 0 2px rgba(22,163,74,.18);animation:wsplit-pulse 1.4s ease-in-out infinite}
.wsplit-dot.is-unread{background:var(--dsw-alias-state-business-primary,#4d6bfe)}
.wsplit-ws-unread{box-shadow:0 0 0 2px rgba(77,107,254,.14);box-shadow:0 0 0 2px color-mix(in srgb,var(--wsplit-accent) 16%,transparent);margin-left:1px}
.wsplit-dot.is-failed{background:var(--dsw-alias-state-error-primary,#e5484d)}
@keyframes wsplit-pulse{0%,100%{opacity:.35}50%{opacity:1}}
.wsplit-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:44px 16px;color:var(--dsw-alias-label-tertiary,#999);font-size:12px;line-height:18px;text-align:center;user-select:none}
.wsplit-empty p{margin:0}
.wsplit-empty-btn{appearance:none;-webkit-appearance:none;border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.12));background:transparent;color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:12px;line-height:18px;border-radius:8px;padding:5px 12px;cursor:pointer}
.wsplit-empty-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
/* 二级「工作区」视图：父工作区与每个子工作区各成一组；目录标题用带底色的文件夹栏，会话是普通文字行。 */
.wsplit-workspace-board{display:flex;flex-direction:column;gap:30px;min-width:0;padding-top:6px}
.wsplit-group{display:flex;flex-direction:column;gap:1px;min-width:0}
.wsplit-group-head{display:flex;align-items:center;gap:2px;height:32px;box-sizing:border-box;padding:0 3px 0 6px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l4,rgba(0,0,0,.035));flex:0 0 auto;min-width:0;user-select:none;transition:background-color .16s ease,box-shadow .16s ease}
.wsplit-group-folder{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-state-business-primary,#4d6bfe)}
.wsplit-group-label{flex:1 1 auto;min-width:0;font-size:13px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary,#1f1f1f);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wsplit-group-meta{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px}
.wsplit-group-meta .wsplit-ws-run-count{height:18px}
.wsplit-group-add{width:24px;height:24px;opacity:.72}
.wsplit-group-add:hover,.wsplit-group-add:focus-visible{opacity:1}
.wsplit-group-body{display:flex;flex-direction:column;gap:1px;min-width:0}
.wsplit-workspace-board .wsplit-ses-row{height:30px;font-size:12.5px;padding:0 8px 0 12px}
.wsplit-group-empty{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;box-sizing:border-box;padding:3px 10px 3px 12px;border-radius:8px;color:var(--dsw-alias-label-tertiary,#999);font-size:12px;line-height:18px;user-select:none}
.wsplit-group-empty-btn{flex:0 0 auto;padding:3px 9px;font-size:11.5px;line-height:17px}
.wsplit-group .wsplit-ses-more{margin:0 auto 1px}
.wsplit-child-group{position:relative;display:flex;flex-direction:column;gap:2px;min-width:0;margin-left:6px}
.wsplit-child-group.is-dragging{opacity:.42}
.wsplit-child-group.is-drop-before::before,.wsplit-child-group.is-drop-after::after{content:"";position:absolute;left:6px;right:6px;height:2px;border-radius:2px;background:var(--dsw-alias-state-business-primary,#4d6bfe);z-index:3;pointer-events:none}
.wsplit-child-group.is-drop-before::before{top:-2px}
.wsplit-child-group.is-drop-after::after{bottom:-2px}
.wsplit-mid.is-ws-dragging,.wsplit-mid.is-ws-dragging *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}
.wsplit-child-head{display:flex;align-items:center;gap:2px;height:36px;box-sizing:border-box;padding:0 4px 0 2px;border-radius:11px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l4,rgba(0,0,0,.045));flex:0 0 auto;min-width:0;transition:background-color .16s ease,box-shadow .16s ease}
.wsplit-group-head:hover,.wsplit-child-head:hover{background:var(--dsw-alias-interactive-bg-active,rgba(0,0,0,.075))}
.wsplit-child-group.has-current .wsplit-child-head{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045));background:color-mix(in srgb,var(--wsplit-accent) 6%,var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.045)));box-shadow:inset 2px 0 0 var(--wsplit-accent),inset 0 0 0 1px color-mix(in srgb,var(--wsplit-accent) 14%,transparent)}
.wsplit-child-group.has-current .wsplit-child-head:hover{background:var(--dsw-alias-interactive-bg-active,rgba(0,0,0,.075));background:color-mix(in srgb,var(--wsplit-accent) 9%,var(--dsw-alias-interactive-bg-active,rgba(0,0,0,.075)))}
.wsplit-child-title{appearance:none;-webkit-appearance:none;border:0;background:transparent;font:inherit;font-size:13px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary,#1f1f1f);text-align:left;display:flex;align-items:center;gap:6px;flex:1 1 auto;min-width:0;height:32px;padding:0 2px;border-radius:8px;cursor:pointer;transition:color .14s ease}
.wsplit-child-title:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-child-title .wsplit-folder{width:22px;height:22px;border-radius:6px;background:color-mix(in srgb,var(--wsplit-accent) 11%,transparent);color:var(--wsplit-accent)}
.wsplit-child-title.has-current .wsplit-ws-name{color:var(--wsplit-accent)}
.wsplit-child-title.is-collapsed{color:var(--dsw-alias-label-secondary,#666);font-weight:500}
.wsplit-child-caret{width:18px;height:22px;margin:0 -1px;border-radius:6px}
.wsplit-child-title .wsplit-drag-handle{width:12px;margin-right:-1px;opacity:0}
.wsplit-child-title .wsplit-drag-handle.is-static{opacity:.18}
.wsplit-child-head:hover .wsplit-drag-handle:not(.is-static),.wsplit-child-head:focus-within .wsplit-drag-handle:not(.is-static){opacity:.85;color:var(--dsw-alias-label-secondary,#666)}
.wsplit-child-group.is-dragging .wsplit-drag-handle{cursor:grabbing;opacity:.8}
.wsplit-child-add{width:24px;height:24px;opacity:.58}
.wsplit-child-more{opacity:.5}
.wsplit-child-head:hover .wsplit-child-add,.wsplit-child-head:focus-within .wsplit-child-add,.wsplit-child-head:hover .wsplit-child-more,.wsplit-child-head:focus-within .wsplit-child-more{opacity:1}
.wsplit-child-body{display:flex;flex-direction:column;gap:2px;padding-left:10px;border-left:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.075));min-width:0}
.wsplit-child-body[hidden]{display:none}
.wsplit-child-body .wsplit-ses-row{padding-left:12px}
.wsplit-child-body .wsplit-group-empty{padding-left:12px}
.wsplit-menu{position:fixed;z-index:1000;min-width:192px;box-sizing:border-box;padding:6px;border-radius:12px;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-2,#ffffff));border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.08));box-shadow:0 14px 36px rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.07);color:var(--dsw-alias-label-primary,#1f1f1f);font-family:inherit;-webkit-font-smoothing:antialiased}
.wsplit-menu-item{appearance:none;-webkit-appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:10px;width:100%;height:32px;padding:0 10px;border-radius:8px;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary,#1f1f1f);text-align:left;cursor:pointer;white-space:nowrap;transition:background-color .1s ease,color .1s ease}
.wsplit-menu-item:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
.wsplit-menu-item:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-menu-item:disabled{opacity:.38;cursor:default}
.wsplit-menu-item.is-danger{color:var(--dsw-alias-state-error-primary,#e5484d)}
.wsplit-menu-item.is-danger:hover:not(:disabled){background:rgba(229,72,77,.1)}
.wsplit-menu-icon{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:inherit;opacity:.75;transition:opacity .1s ease}
.wsplit-menu-item:hover:not(:disabled) .wsplit-menu-icon{opacity:1}
.wsplit-menu-label{flex:1 1 auto;min-width:0}
.wsplit-menu-sep{height:1px;margin:5px 8px;background:var(--dsw-alias-border-l4,rgba(0,0,0,.08))}
.wsplit-modal-mask{position:fixed;inset:0;z-index:1100;background:rgba(0,0,0,.3);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;font-family:inherit;-webkit-font-smoothing:antialiased}
.wsplit-dialog{width:360px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:20px 20px 18px;border-radius:16px;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-2,#ffffff));border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#1f1f1f);box-shadow:0 20px 56px rgba(0,0,0,.24),0 3px 10px rgba(0,0,0,.08);display:flex;flex-direction:column;gap:10px}
.wsplit-dialog-title{font-size:16px;font-weight:600;line-height:24px;letter-spacing:.01em;margin:0}
.wsplit-dialog-desc{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#555);word-break:break-word}
.wsplit-dialog-note{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#888)}
.wsplit-dialog-input{appearance:none;-webkit-appearance:none;width:100%;box-sizing:border-box;height:36px;border-radius:9px;border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.12));background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:13px;line-height:20px;padding:0 11px;outline:none;transition:border-color .14s ease,box-shadow .14s ease}
.wsplit-dialog-input:focus{border-color:var(--dsw-alias-state-business-primary,#4d6bfe);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 14%,transparent)}
.wsplit-pick{display:flex;flex-direction:column;gap:6px;min-width:0}
.wsplit-pick-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:500;line-height:18px;color:var(--dsw-alias-label-secondary,#555)}
.wsplit-pick-count{font-weight:400;color:var(--dsw-alias-label-tertiary,#888)}
.wsplit-pick-list{display:flex;flex-direction:column;gap:2px;max-height:184px;overflow-y:auto;padding:4px;border-radius:9px;border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.12));background:var(--dsw-alias-bg-layer-1,transparent);scrollbar-width:thin}
.wsplit-pick-item{appearance:none;-webkit-appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:8px;width:100%;min-width:0;min-height:30px;box-sizing:border-box;padding:4px 8px;border-radius:6px;color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer}
.wsplit-pick-item:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.wsplit-pick-item.is-picked{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d6bfe) 8%,transparent);font-weight:500;box-shadow:inset 0 0 0 1px var(--dsw-alias-state-business-primary,#4d6bfe)}
.wsplit-pick-item.is-disabled{opacity:.5;cursor:default}
.wsplit-pick-icon{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;color:var(--dsw-alias-label-secondary,#666)}
.wsplit-pick-item.is-dir .wsplit-pick-icon{color:var(--dsw-alias-state-business-primary,#4d6bfe)}
.wsplit-pick-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wsplit-pick-tag{flex:0 0 auto;font-size:10.5px;line-height:16px;color:var(--dsw-alias-label-tertiary,#888);font-weight:400;white-space:nowrap}
.wsplit-pick-empty{padding:14px 8px;text-align:center;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary,#888)}
.wsplit-pick-empty.is-error{color:var(--dsw-alias-state-error-primary,#dc2626)}
.wsplit-pick-hint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#888)}
.wsplit-pick-newlabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#555)}
.wsplit-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}
.wsplit-btn{appearance:none;-webkit-appearance:none;border:1px solid var(--dsw-alias-border-l4,rgba(0,0,0,.12));background:transparent;color:var(--dsw-alias-label-primary,#1f1f1f);font:inherit;font-size:13px;line-height:20px;font-weight:500;height:34px;padding:0 16px;border-radius:9px;cursor:pointer;white-space:nowrap;transition:background-color .14s ease,color .14s ease,border-color .14s ease,filter .14s ease}
.wsplit-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.wsplit-btn:disabled{opacity:.42;cursor:default}
.wsplit-btn.is-primary{background:var(--dsw-alias-state-business-primary,#4d6bfe);border-color:transparent;color:#fff;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.wsplit-btn.is-primary:hover:not(:disabled){background:var(--dsw-alias-state-business-primary-hover,#3f5be6);filter:brightness(.96)}
.wsplit-btn.is-danger{background:var(--dsw-alias-state-error-primary,#e5484d);border-color:transparent;color:#fff}
.wsplit-btn.is-danger:hover:not(:disabled){filter:brightness(.94)}
/* 一级侧栏顶部：标签切换「工作区 / 插件区」，右侧是二级会话栏的开关 */
.wsplit-topbar{display:flex;align-items:center;gap:6px;margin:6px 10px 10px;flex:0 0 auto}
.wsplit-tabs{display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:3px;box-sizing:border-box;height:36px;border-radius:11px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.055));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l4,rgba(0,0,0,.035));flex:1 1 auto;min-width:0}
.wsplit-mid-toggle{appearance:none;-webkit-appearance:none;border:0;padding:0;flex:0 0 auto;width:36px;height:36px;box-sizing:border-box;border-radius:11px;background:transparent;color:var(--dsw-alias-label-secondary,#666);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-mid-toggle:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.055));color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-mid-toggle[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.055));background:color-mix(in srgb,var(--wsplit-accent) 11%,transparent);color:var(--wsplit-accent)}
.wsplit-mid-toggle:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-tab{appearance:none;-webkit-appearance:none;border:0;background:transparent;height:30px;box-sizing:border-box;padding:0 4px;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:5px;color:var(--dsw-alias-label-secondary,#666);font:inherit;font-size:12.5px;line-height:18px;font-weight:500;white-space:nowrap;cursor:pointer;transition:background-color .14s ease,color .14s ease,box-shadow .14s ease}
.wsplit-tab:hover{color:var(--dsw-alias-label-primary,#1f1f1f)}
.wsplit-tab[aria-selected="true"]{background:var(--dsw-alias-bg-layer-default,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-label-primary,#1f1f1f);box-shadow:0 1px 3px rgba(0,0,0,.1),0 0 0 1px rgba(0,0,0,.035)}
.wsplit-tab[aria-selected="true"] .wsplit-tab-icon{color:var(--wsplit-accent)}
.wsplit-tab:focus-visible,.wsplit-plugin-pane .wsplit-plugin-item:focus-visible,.wsplit-mid-rail:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}
.wsplit-tab-icon{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;color:inherit}
.wsplit-tab-count{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-tertiary,#888);font-size:10px;line-height:14px;font-weight:600;font-variant-numeric:tabular-nums;transition:background-color .14s ease,color .14s ease}
.wsplit-tab[aria-selected="true"] .wsplit-tab-count{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05));background:color-mix(in srgb,var(--wsplit-accent) 10%,transparent);color:var(--wsplit-accent)}
.wsplit-plugin-pane{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:hidden;padding:4px 8px 0;gap:0}
.wsplit-plugin-list{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:0 0 16px;gap:2px;scrollbar-width:none;-ms-overflow-style:none}
.wsplit-plugin-pane-note{padding:2px 8px 6px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#8a8a8a);user-select:none}
.wsplit-plugin-pane .wsplit-plugin-item{height:34px;padding:0 10px;gap:10px;font-size:13px;line-height:20px;flex:0 0 auto}
.wsplit-plugin-pane .wsplit-plugin-item-icon{width:18px;height:18px}
.wsplit-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:1200;max-width:min(440px,calc(100vw - 32px));box-sizing:border-box;padding:9px 16px;border-radius:12px;background:#1f2329;border:1px solid rgba(255,255,255,.06);color:#fff;font-family:inherit;-webkit-font-smoothing:antialiased;font-size:12.5px;line-height:18px;font-weight:500;box-shadow:0 10px 28px rgba(0,0,0,.22),0 1px 3px rgba(0,0,0,.12);word-break:break-word;text-align:center}
.wsplit-toast.is-error{background:#b4232a}
.wsplit-toast.is-success{background:#1f7a4d}
@media (prefers-reduced-motion: reduce){.wsplit-dot.is-running,.wsplit-run-pulse{animation:none}}
`

    function findFrame(el) {
      let cur = el.parentElement
      let guard = 0
      while (cur && guard < 40) {
        const kids = cur.children
        for (let i = 0; i < kids.length; i += 1) {
          if (kids[i].hasAttribute && kids[i].hasAttribute('data-shell-overlay')) return cur
        }
        cur = cur.parentElement
        guard += 1
      }
      return null
    }

    function pluginIconName(label) {
      const text = String(label || '')
      if (text.indexOf('插件市场') >= 0) return 'grid'
      if (text.indexOf('会话') >= 0) return 'list'
      if (text.indexOf('自动化') >= 0) return 'calendar'
      if (text.indexOf('IM') >= 0 || text.indexOf('机器人') >= 0) return 'bot'
      if (text.indexOf('需求') >= 0 || text.indexOf('任务') >= 0) return 'kanban'
      if (text.indexOf('脚本') >= 0 || text.indexOf('AI') >= 0) return 'code'
      if (text.indexOf('团队') >= 0) return 'users'
      return 'puzzle'
    }

    function makeApi(ctx) {
      return {
        openSession: function (id) {
          try { ctx.uiWorkspace.openSession(id) } catch (err) { console.warn('[workspace-split] openSession failed', err) }
        },
        startSession: function (workspaceId) {
          try { ctx.uiWorkspace.startSession(workspaceId) } catch (err) { console.warn('[workspace-split] startSession failed', err) }
        },
        listPanels: function () {
          try {
            const entries = ctx.slots.entriesOfSlot('sidebar.panellist') || []
            const rows = []
            for (let i = 0; i < entries.length; i += 1) {
              const options = entries[i] && entries[i].options ? entries[i].options : {}
              const id = options.id
              if (typeof id !== 'string' || !id) continue
              let label = options.label
              if (typeof label === 'function') {
                try { label = label() } catch (err) { label = undefined }
              }
              rows.push({
                id: id,
                label: typeof label === 'string' && label ? label : id,
                order: typeof options.order === 'number' ? options.order : 0,
                index: i,
              })
            }
            rows.sort(function (a, b) { return a.order !== b.order ? a.order - b.order : a.index - b.index })
            return rows
          } catch (err) {
            console.warn('[workspace-split] list panels failed', err)
            return []
          }
        },
        selectPanel: function (id) {
          try {
            ctx.layout.selectPanel(id)
            return true
          } catch (err) {
            console.warn('[workspace-split] select panel failed', err)
            return false
          }
        },
        forkSession: function (id) {
          return ctx.uiWorkspace.forkSession(id, undefined, { allowMigration: false })
        },
        addWorkspace: async function () {
          try {
            const path = await ctx.uiWorkspace.pickDirectory()
            if (!path) return
            await ctx.workspaces.create({ path: path })
          } catch (err) {
            console.warn('[workspace-split] add workspace failed', err)
          }
        },
        createDirectory: function (parentPath, name) {
          return ctx.uiWorkspace.createDirectory(parentPath, name)
        },
        // 桌面宿主原生 directoryPicker 只有 pick，不能建目录；由本插件 Host 侧提供
        // 仅限同源调用的本地 mkdir，创建后再走 DSH 原生 workspaces.create 登记。
        makeLocalFolder: async function (parentPath, name) {
          const res = await fetch('/workspace-split/api/mkdir', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ parent: parentPath, name: name }),
          })
          let data = null
          try { data = await res.json() } catch (err) { data = null }
          if (!res.ok || !data || !data.ok || typeof data.path !== 'string') {
            throw new Error((data && data.error) || ('创建文件夹失败（HTTP ' + res.status + '）'))
          }
          return data.path
        },
        removeEmptyLocalFolder: async function (parentPath, name) {
          const res = await fetch('/workspace-split/api/rmdir', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ parent: parentPath, name: name }),
          })
          let data = null
          try { data = await res.json() } catch (err) { data = null }
          return Boolean(res.ok && data && data.ok)
        },
        listLocalChildren: async function (parentPath) {
          const res = await fetch('/workspace-split/api/list', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ parent: parentPath }),
          })
          let data = null
          try { data = await res.json() } catch (err) { data = null }
          if (!res.ok || !data || !data.ok || !Array.isArray(data.entries)) {
            throw new Error((data && data.error) || ('读取目录失败（HTTP ' + res.status + '）'))
          }
          return { entries: data.entries, truncated: Boolean(data.truncated) }
        },
        createWorkspaceAt: async function (path) {
          const created = await ctx.workspaces.create({ path: path })
          if (created && (created.workspaceId || created.id)) return created
          try {
            const source = ctx.workspaces && ctx.workspaces.list
            const snapshot = source && typeof source.getSnapshot === 'function' ? source.getSnapshot() : null
            const rows = snapshot && Array.isArray(snapshot.items) ? snapshot.items : EMPTY_LIST
            const key = normalizePathKey(path)
            for (let i = 0; i < rows.length; i += 1) {
              if (rows[i] && normalizePathKey(rows[i].path) === key) return rows[i]
            }
          } catch (err) {
            console.warn('[workspace-split] resolve created workspace failed', err)
          }
          return created
        },
        renameWorkspace: function (id, title) {
          return ctx.workspaces.rename(id, title)
        },
        deleteWorkspace: function (id) {
          return ctx.workspaces.delete(id)
        },
        pinSession: function (id) {
          if (ctx.uiWorkspace && typeof ctx.uiWorkspace.pinSession === 'function') return ctx.uiWorkspace.pinSession(id)
          return ctx.workspaces.pinSession(id)
        },
        unpinSession: function (id) {
          if (ctx.uiWorkspace && typeof ctx.uiWorkspace.unpinSession === 'function') return ctx.uiWorkspace.unpinSession(id)
          return ctx.workspaces.unpinSession(id)
        },
        archiveSession: function (id, options) {
          return ctx.uiWorkspace.archiveSession(id, options)
        },
        unarchiveSession: function (id) {
          return ctx.uiWorkspace.unarchiveSession(id)
        },
        archiveAllSessions: function (workspaceId) {
          return ctx.uiWorkspace.archiveAllSessions(workspaceId)
        },
        renameSession: function (id, title) {
          if (!ctx.sessions || typeof ctx.sessions.using !== 'function') return Promise.reject(new Error('会话服务不可用'))
          return Promise.resolve(ctx.sessions.using(
            id,
            { source: 'workspaceOperation' },
            function (reference) { return reference.binding.session.rename(title) },
          )).then(function (result) {
            if (!result || !result.ok) {
              throw new Error(result && result.error && result.error.message ? result.error.message : '重命名被拒绝')
            }
            return result.value
          })
        },
        markSession: function (id, unread) {
          const status = ctx.uiSession && ctx.uiSession.sessionStatus
          if (!status || typeof status.mark !== 'function') return Promise.reject(new Error('会话状态服务不可用'))
          return status.mark(id, unread)
        },
        copyText: async function (text) {
          try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
              await navigator.clipboard.writeText(text)
              return true
            }
          } catch (err) {
            console.warn('[workspace-split] clipboard.writeText failed', err)
          }
          try {
            const ta = document.createElement('textarea')
            ta.value = text
            ta.setAttribute('readonly', '')
            ta.style.position = 'fixed'
            ta.style.left = '-9999px'
            ta.style.opacity = '0'
            document.body.appendChild(ta)
            ta.select()
            const ok = document.execCommand('copy')
            document.body.removeChild(ta)
            return Boolean(ok)
          } catch (err) {
            console.warn('[workspace-split] copy fallback failed', err)
            return false
          }
        },
      }
    }

    function WorkspaceSplit(props) {
      const api = props.api
      const wide = props.wide !== false
      // The slot framework passes the registered global standard hooks as props.
      // useWorkspaces comes from ui-workspace; useSessions / useSessionStatus
      // come from the session plugins merged into the same standard props.
      const useWorkspaces = props.useWorkspaces
      const useSessions = props.useSessions
      const useSessionStatus = props.useSessionStatus
      const rootRef = useRef(null)
      const menuRef = useRef(null)
      const dragSessionRef = useRef(null)
      const suppressClickRef = useRef(false)
      const [viewportWidth, setViewportWidth] = useState(function () {
        return typeof window === 'undefined' ? 1920 : window.innerWidth
      })
      const [selectedId, setSelectedId] = useState(null)
      const [left, setLeft] = useState(null)
      const [query, setQuery] = useState('')
      const [runningOnly, setRunningOnly] = useState(false)
      const rawStoredChildrenRef = useRef(null)
      if (rawStoredChildrenRef.current === null) {
        rawStoredChildrenRef.current = sanitizeChildrenMap(readStored(WS_CHILDREN_KEY, {}))
      }
      const [wsSortMode, setWsSortMode] = useState(function () {
        const saved = readStored(WS_SORT_KEY, 'recent')
        return saved === 'manual' ? 'manual' : 'recent'
      })
      const [manualOrder, setManualOrder] = useState(function () {
        const saved = readStored(WS_ORDER_KEY, EMPTY_LIST)
        const list = Array.isArray(saved) ? saved.filter(function (id) { return typeof id === 'string' }) : EMPTY_LIST
        return flattenManualOrder(rawStoredChildrenRef.current, list)
      })
      const [childrenMap, setChildrenMap] = useState(function () {
        return flattenChildrenMap(rawStoredChildrenRef.current)
      })
      const [expandedIds, setExpandedIds] = useState(function () {
        const saved = readStored(WS_EXPANDED_KEY, EMPTY_LIST)
        return new Set(Array.isArray(saved) ? saved.filter(function (id) { return typeof id === 'string' }) : EMPTY_LIST)
      })
      const [dragId, setDragId] = useState(null)
      const [dropHint, setDropHint] = useState(null)
      const [menu, setMenu] = useState(null)
      const [toast, setToast] = useState(null)
      const [dialog, setDialog] = useState(null)
      const [dialogText, setDialogText] = useState('')
      const [dialogPick, setDialogPick] = useState(null)
      const [dirEntries, setDirEntries] = useState([])
      const [dirTruncated, setDirTruncated] = useState(false)
      const [dirLoading, setDirLoading] = useState(false)
      const [dirError, setDirError] = useState('')
      const [sidebarTab, setSidebarTab] = useState(function () {
        const saved = readStored(SIDEBAR_TAB_KEY, 'workspaces')
        return saved === 'plugins' ? 'plugins' : 'workspaces'
      })
      const [midOpen, setMidOpen] = useState(function () {
        return readStored(MID_OPEN_KEY, true) !== false
      })
      const [sessionScope, setSessionScope] = useState(function () {
        const saved = readStored(SESSION_SCOPE_KEY, 'workspace')
        return saved === 'global' ? 'global' : 'workspace'
      })
      const [sessionLimit, setSessionLimit] = useState(SESSION_PAGE_SIZE)
      // 「工作区」视图中每个父/子工作区组各自维护“更多”额度，默认每组最多 3 条普通会话。
      const [groupLimits, setGroupLimits] = useState(EMPTY_OBJ)
      // 二级栏的子工作区标题可折叠；默认全部展开，只影响二级栏显示，不影响一级父工作区。
      const [collapsedChildIds, setCollapsedChildIds] = useState(function () { return new Set() })

      // 原生侧栏的大号「新会话」按钮和一级插件导航仍由宿主渲染在自定义区旁边。
      // 用同步 layout effect 给它们打隐藏标记，并在宿主重渲染把它们换回来时立即补标，
      // 这样一级侧栏只留下品牌标识、我们的「更多插件」分组和工作区列表。
      useLayoutEffect(function () {
        const rootEl = rootRef.current
        if (!rootEl) return undefined
        const frame = findFrame(rootEl)
        if (!frame) return undefined
        let sidebarCol = rootEl
        while (sidebarCol.parentElement && sidebarCol.parentElement !== frame) sidebarCol = sidebarCol.parentElement
        if (!sidebarCol.parentElement || sidebarCol.parentElement !== frame) return undefined
        const tagged = new Set()
        const tagHostNavigation = function () {
          let cur = rootEl.parentElement
          while (cur && cur !== frame) {
            const kids = Array.prototype.slice.call(cur.children)
            for (let i = 0; i < kids.length; i += 1) {
              const kid = kids[i]
              const isHostControl = kid.tagName === 'BUTTON' || kid.tagName === 'NAV' || kid.tagName === 'DIV' && String(kid.className || '').indexOf('_newSessionRow') >= 0
              if (kid === rootEl || kid.contains(rootEl) || kid.hasAttribute('data-wsplit-own') || !isHostControl) continue
              if (kid.getAttribute('data-wsplit-sidebar-hide') !== 'true') kid.setAttribute('data-wsplit-sidebar-hide', 'true')
              tagged.add(kid)
            }
            cur = cur.parentElement
          }
          tagged.forEach(function (kid) {
            if (!kid.isConnected || kid.getAttribute('data-wsplit-sidebar-hide') !== 'true') {
              kid.removeAttribute('data-wsplit-sidebar-hide')
              tagged.delete(kid)
            }
          })
        }
        tagHostNavigation()
        const observer = new MutationObserver(tagHostNavigation)
        observer.observe(sidebarCol, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-wsplit-sidebar-hide'] })
        return function () {
          observer.disconnect()
          tagged.forEach(function (kid) { kid.removeAttribute('data-wsplit-sidebar-hide') })
        }
      })

      const active = wide && viewportWidth >= MIN_VIEWPORT
      const workspaces = useWorkspaces(function (s) { return s })
      const sessions = useSessions(function (s) { return s })
      const statusMap = useSessionStatus(function (s) { return s })

      const items = workspaces && Array.isArray(workspaces.items) ? workspaces.items : EMPTY_LIST
      const archivedIds = workspaces && Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : EMPTY_LIST
      const pinnedIds = workspaces && Array.isArray(workspaces.pinnedSessionIds) ? workspaces.pinnedSessionIds : EMPTY_LIST
      const archivedSet = useMemo(function () { return new Set(archivedIds) }, [archivedIds])
      const pinnedSet = useMemo(function () { return new Set(pinnedIds) }, [pinnedIds])
      const byId = sessions && sessions.byId ? sessions.byId : EMPTY_OBJ
      const sessionIds = sessions && Array.isArray(sessions.ids) ? sessions.ids : EMPTY_LIST

      const currentId = useMemo(function () { return currentMainId(sessions) }, [byId])

      const ownerOf = useMemo(function () {
        const map = new Map()
        for (let i = 0; i < items.length; i += 1) {
          const w = items[i]
          const ids = w && Array.isArray(w.sessionIds) ? w.sessionIds : EMPTY_LIST
          for (let j = 0; j < ids.length; j += 1) map.set(ids[j], w.workspaceId)
        }
        return map
      }, [items])

      // 工作区层级：只有明确登记在父工作区 children 名单里的工作区才是子工作区。
      // 删除或失效的登记会自动忽略；出现异常环时拒绝形成环，保证至少有一级根节点。
      const hierarchy = useMemo(function () {
        const byId = new Map()
        const idSet = new Set()
        for (let i = 0; i < items.length; i += 1) {
          const w = items[i]
          if (!w) continue
          byId.set(w.workspaceId, w)
          idSet.add(w.workspaceId)
        }
        const parentOf = new Map()
        const childrenIds = new Map()
        for (let i = 0; i < items.length; i += 1) {
          const w = items[i]
          if (!w) continue
          const raw = childrenMap && Array.isArray(childrenMap[w.workspaceId]) ? childrenMap[w.workspaceId] : EMPTY_LIST
          const list = []
          for (let j = 0; j < raw.length; j += 1) {
            const cid = raw[j]
            if (!idSet.has(cid) || cid === w.workspaceId || parentOf.has(cid)) continue
            let probe = w.workspaceId
            let cycle = false
            let guard = 0
            while (probe && parentOf.has(probe) && guard < 100) {
              probe = parentOf.get(probe)
              if (probe === cid) { cycle = true; break }
              guard += 1
            }
            if (cycle) continue
            parentOf.set(cid, w.workspaceId)
            list.push(cid)
          }
          childrenIds.set(w.workspaceId, list)
        }
        return { byId: byId, parentOf: parentOf, childrenIds: childrenIds }
      }, [items, childrenMap])

      // 打开“添加子工作区”对话框时，列出父目录的直接子项：文件夹可选择登记，普通文件只展示。
      useEffect(function () {
        if (!dialog || dialog.type !== 'new-subworkspace') return undefined
        const parent = hierarchy.byId.get(dialog.id)
        if (!parent) {
          setDirEntries([])
          setDirTruncated(false)
          setDirLoading(false)
          setDirError('父工作区不存在，可能已被删除')
          return undefined
        }
        let cancelled = false
        setDirEntries([])
        setDirTruncated(false)
        setDirError('')
        setDirLoading(true)
        api.listLocalChildren(parent.path).then(function (result) {
          if (cancelled) return
          setDirEntries(result.entries)
          setDirTruncated(result.truncated)
          setDirLoading(false)
        }).catch(function (err) {
          if (cancelled) return
          setDirEntries([])
          setDirLoading(false)
          setDirError(friendlyError(err, '读取父目录失败'))
        })
        return function () { cancelled = true }
      }, [dialog && dialog.type, dialog && dialog.id])

      const currentOwner = currentId && ownerOf.has(currentId) ? ownerOf.get(currentId) : null

      const runningIds = new Set()
      const runningByWorkspace = new Map()
      let ungroupedRunning = 0
      const unreadByWorkspace = new Map()
      const unreadIds = new Set()
      let ungroupedUnread = 0
      for (let i = 0; i < sessionIds.length; i += 1) {
        const id = sessionIds[i]
        const s = byId[id]
        if (!isOrdinary(s) || archivedSet.has(id) || !isRunningSession(s, statusMap)) continue
        runningIds.add(id)
        if (ownerOf.has(id)) {
          const owner = ownerOf.get(id)
          runningByWorkspace.set(owner, (runningByWorkspace.get(owner) || 0) + 1)
        } else {
          ungroupedRunning += 1
        }
      }
      for (let i = 0; i < sessionIds.length; i += 1) {
        const id = sessionIds[i]
        const s = byId[id]
        if (!isOrdinary(s) || archivedSet.has(id) || runningIds.has(id)) continue
        const status = statusMap ? statusMap.get(id) : null
        if (!status || !status.completionUnread || status.completionFailed) continue
        unreadIds.add(id)
        if (ownerOf.has(id)) {
          const owner = ownerOf.get(id)
          unreadByWorkspace.set(owner, (unreadByWorkspace.get(owner) || 0) + 1)
        } else {
          ungroupedUnread += 1
        }
      }
      const totalRunning = runningIds.size

      function runningCountOf(w) {
        return w ? statsOf(w.workspaceId).running : 0
      }

      function runningBadge(count) {
        if (!count) return null
        const text = count + ' 个会话正在运行'
        return h('span', {
          className: 'wsplit-ws-run-count',
          role: 'img',
          'aria-label': text,
          title: text,
        }, h('span', { className: 'wsplit-run-pulse' }), String(count))
      }

      function unreadBadge(count) {
        if (!count) return null
        const text = count + ' 个会话有新回复'
        return h('span', {
          className: 'wsplit-dot is-unread wsplit-ws-unread',
          role: 'img',
          'aria-label': text,
          title: text,
          'data-wsplit-workspace-unread': String(count),
        })
      }

      // 工作区的最近执行时间：取工作区自身记录与它的普通会话（不含已归档）里最新的时间。
      const lastActiveByWorkspace = new Map()
      const originalIndexById = new Map()
      for (let i = 0; i < items.length; i += 1) {
        const w = items[i]
        if (!w) continue
        originalIndexById.set(w.workspaceId, i)
        let last = toTime(w.updatedAt)
        const ids = Array.isArray(w.sessionIds) ? w.sessionIds : EMPTY_LIST
        for (let j = 0; j < ids.length; j += 1) {
          const s = byId[ids[j]]
          if (!isOrdinary(s) || archivedSet.has(ids[j])) continue
          const ts = toTime(s.updatedAt)
          if (ts > last) last = ts
        }
        lastActiveByWorkspace.set(w.workspaceId, last)
      }

      // 父工作区的运行标记与最近执行时间汇总整棵子树，这样运行中的子工作区在一级列表里也能一眼看到。
      const statsByWorkspace = new Map()
      const statsBuilding = new Set()
      function statsOf(id) {
        if (statsByWorkspace.has(id)) return statsByWorkspace.get(id)
        if (statsBuilding.has(id)) return { running: 0, last: lastActiveByWorkspace.get(id) || 0, descendants: 0, unread: 0 }
        statsBuilding.add(id)
        let running = runningByWorkspace.get(id) || 0
        let unread = unreadByWorkspace.get(id) || 0
        let last = lastActiveByWorkspace.get(id) || 0
        let descendants = 0
        const kids = hierarchy.childrenIds.get(id) || EMPTY_LIST
        for (let i = 0; i < kids.length; i += 1) {
          const childStats = statsOf(kids[i])
          running += childStats.running
          unread += childStats.unread || 0
          if (childStats.last > last) last = childStats.last
          descendants += 1 + childStats.descendants
        }
        statsBuilding.delete(id)
        const result = { running: running, last: last, descendants: descendants, unread: unread }
        statsByWorkspace.set(id, result)
        return result
      }
      for (let i = 0; i < items.length; i += 1) {
        if (items[i]) statsOf(items[i].workspaceId)
      }

      const recentSortedWorkspaces = items.filter(Boolean).slice().sort(function (a, b) {
        const aRunning = runningCountOf(a) > 0 ? 1 : 0
        const bRunning = runningCountOf(b) > 0 ? 1 : 0
        if (aRunning !== bRunning) return bRunning - aRunning
        const diff = (statsOf(b.workspaceId).last || 0) - (statsOf(a.workspaceId).last || 0)
        if (diff !== 0) return diff
        return (originalIndexById.get(a.workspaceId) || 0) - (originalIndexById.get(b.workspaceId) || 0)
      })
      const orderedWorkspaces = wsSortMode === 'manual'
        ? applyManualWorkspaceOrder(recentSortedWorkspaces, manualOrder)
        : recentSortedWorkspaces

      const orderIndexById = new Map()
      for (let i = 0; i < orderedWorkspaces.length; i += 1) orderIndexById.set(orderedWorkspaces[i].workspaceId, i)
      const orderedChildrenByParent = new Map()
      hierarchy.childrenIds.forEach(function (ids, parentId) {
        const children = ids.slice().sort(function (a, b) {
          return (orderIndexById.get(a) || 0) - (orderIndexById.get(b) || 0)
        }).map(function (id) { return hierarchy.byId.get(id) }).filter(Boolean)
        orderedChildrenByParent.set(parentId, children)
      })
      const rootWorkspaces = orderedWorkspaces.filter(function (w) { return !hierarchy.parentOf.has(w.workspaceId) })

      function topRootId(id) {
        let cur = id
        let guard = 0
        const seen = new Set()
        while (hierarchy.parentOf.has(cur) && guard < 100) {
          if (seen.has(cur)) break
          seen.add(cur)
          cur = hierarchy.parentOf.get(cur)
          guard += 1
        }
        return cur
      }

      function treeLabelOf(w) {
        if (!w) return ''
        const parts = [labelOfWorkspace(w)]
        let pid = hierarchy.parentOf.get(w.workspaceId)
        let guard = 0
        const seen = new Set([w.workspaceId])
        while (pid && !seen.has(pid) && guard < 100) {
          seen.add(pid)
          const parent = hierarchy.byId.get(pid)
          if (!parent) break
          parts.unshift(labelOfWorkspace(parent))
          pid = hierarchy.parentOf.get(pid)
          guard += 1
        }
        return parts.join(' / ')
      }

      useEffect(function () {
        writeStored(WS_SORT_KEY, wsSortMode)
      }, [wsSortMode])

      useEffect(function () {
        writeStored(WS_ORDER_KEY, manualOrder)
      }, [manualOrder])

      useEffect(function () {
        writeStored(WS_CHILDREN_KEY, childrenMap)
      }, [childrenMap])

      useEffect(function () {
        writeStored(WS_EXPANDED_KEY, Array.from(expandedIds))
      }, [expandedIds])

      // 选中的工作区若是子工作区，自动展开它的全部祖先，保证当前工作区在一级列表里可见。
      useEffect(function () {
        if (!selectedId || selectedId === UNGROUPED) return
        const needed = []
        let pid = hierarchy.parentOf.get(selectedId)
        const seen = new Set([selectedId])
        let guard = 0
        while (pid && !seen.has(pid) && guard < 100) {
          seen.add(pid)
          needed.push(pid)
          pid = hierarchy.parentOf.get(pid)
          guard += 1
        }
        if (needed.length === 0) return
        setExpandedIds(function (prev) {
          let changed = false
          for (let i = 0; i < needed.length; i += 1) if (!prev.has(needed[i])) { changed = true; break }
          if (!changed) return prev
          const next = new Set(prev)
          needed.forEach(function (id) { next.add(id) })
          return next
        })
      }, [selectedId, hierarchy])

      useEffect(function () {
        writeStored(SIDEBAR_TAB_KEY, sidebarTab)
      }, [sidebarTab])

      useEffect(function () {
        writeStored(MID_OPEN_KEY, midOpen)
      }, [midOpen])

      useEffect(function () {
        writeStored(SESSION_SCOPE_KEY, sessionScope)
      }, [sessionScope])

      useEffect(function () {
        const onResize = function () { setViewportWidth(window.innerWidth) }
        window.addEventListener('resize', onResize)
        return function () { window.removeEventListener('resize', onResize) }
      }, [])

      useEffect(function () {
        // 一级栏只列顶层父工作区：当前会话属于子工作区时，选中的是它所属的父工作区。
        if (currentOwner) setSelectedId(topRootId(currentOwner))
      }, [currentOwner])

      useEffect(function () {
        setSessionLimit(SESSION_PAGE_SIZE)
        setGroupLimits(EMPTY_OBJ)
      }, [sessionScope, selectedId, currentOwner])

      useEffect(function () {
        if (runningOnly && totalRunning === 0) setRunningOnly(false)
      }, [runningOnly, totalRunning])

      useEffect(function () {
        if (!active) return undefined
        const rootEl = rootRef.current
        if (!rootEl) return undefined
        const frame = findFrame(rootEl)
        if (!frame) return undefined
        let sidebarCol = rootEl
        while (sidebarCol.parentElement && sidebarCol.parentElement !== frame) sidebarCol = sidebarCol.parentElement
        if (!sidebarCol.parentElement || sidebarCol.parentElement !== frame) return undefined
        const centerCol = sidebarCol.nextElementSibling
        if (!centerCol) return undefined
        const previousMargin = centerCol.style.marginLeft
        const reservedWidth = midOpen ? MID_WIDTH : 0
        const marginValue = reservedWidth + 'px'
        centerCol.style.marginLeft = marginValue
        // 外层原生侧栏负责标题/页脚；我们让根节点正好占满剩余高度，
        // 并把外层滚动锁住，这样只有内部工作区/插件列表会滚动。
        let scrollHost = null
        let probe = rootEl.parentElement
        while (probe && probe !== document.body && probe !== document.documentElement) {
          const overflowY = window.getComputedStyle(probe).overflowY
          if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
            scrollHost = probe
            break
          }
          probe = probe.parentElement
        }
        const previousRootHeight = rootEl.style.height
        const previousRootOverflowY = rootEl.style.overflowY
        const previousHostOverflowY = scrollHost ? scrollHost.style.overflowY : ''
        const previousHostScrollTop = scrollHost ? scrollHost.scrollTop : 0
        if (scrollHost) {
          scrollHost.style.overflowY = 'hidden'
          scrollHost.scrollTop = 0
        }
        rootEl.style.overflowY = 'hidden'
        const fitRoot = function () {
          const bottom = scrollHost ? scrollHost.getBoundingClientRect().bottom : window.innerHeight
          const top = rootEl.getBoundingClientRect().top
          rootEl.style.height = Math.max(120, Math.floor(bottom - top)) + 'px'
        }
        const sync = function () {
          const rect = sidebarCol.getBoundingClientRect()
          setLeft(Math.round(rect.right * 100) / 100)
          fitRoot()
        }
        sync()
        let ro = null
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(sync)
          ro.observe(sidebarCol)
          if (scrollHost) ro.observe(scrollHost)
        }
        window.addEventListener('resize', sync)
        return function () {
          if (ro) ro.disconnect()
          window.removeEventListener('resize', sync)
          rootEl.style.height = previousRootHeight
          rootEl.style.overflowY = previousRootOverflowY
          if (scrollHost) {
            scrollHost.style.overflowY = previousHostOverflowY
            scrollHost.scrollTop = previousHostScrollTop
          }
          if (centerCol.style.marginLeft === marginValue) centerCol.style.marginLeft = previousMargin
          setLeft(null)
        }
      }, [active, midOpen])

      useEffect(function () {
        if (!menu) return undefined
        const onDown = function (ev) {
          if (menuRef.current && menuRef.current.contains(ev.target)) return
          setMenu(null)
        }
        const onKey = function (ev) { if (ev.key === 'Escape') setMenu(null) }
        const onBlur = function () { setMenu(null) }
        document.addEventListener('mousedown', onDown, true)
        document.addEventListener('keydown', onKey)
        window.addEventListener('blur', onBlur)
        window.addEventListener('resize', onBlur)
        return function () {
          document.removeEventListener('mousedown', onDown, true)
          document.removeEventListener('keydown', onKey)
          window.removeEventListener('blur', onBlur)
          window.removeEventListener('resize', onBlur)
        }
      }, [menu])

      useEffect(function () {
        if (!dialog) return undefined
        const onKey = function (ev) { if (ev.key === 'Escape') setDialog(null) }
        window.addEventListener('keydown', onKey)
        return function () { window.removeEventListener('keydown', onKey) }
      }, [dialog])

      useEffect(function () {
        if (!toast) return undefined
        const timer = window.setTimeout(function () { setToast(null) }, 2800)
        return function () { window.clearTimeout(timer) }
      }, [toast])

      useEffect(function () {
        return function () {
          const activeDrag = dragSessionRef.current
          if (activeDrag && typeof activeDrag.dispose === 'function') activeDrag.dispose()
          dragSessionRef.current = null
        }
      }, [])

      function showToast(message, tone) {
        setToast({ message: message, tone: tone || 'info' })
      }

      function chooseWsSort(nextMode) {
        setMenu(null)
        if (nextMode === wsSortMode) return
        if (nextMode === 'recent') {
          setWsSortMode('recent')
          showToast('已按最近执行时间排序：运行中的工作区优先', 'info')
          return
        }
        const knownIds = new Set(items.filter(Boolean).map(function (w) { return w.workspaceId }))
        const kept = manualOrder.filter(function (id) { return knownIds.has(id) })
        if (kept.length === 0) {
          setManualOrder(recentSortedWorkspaces.map(function (w) { return w.workspaceId }))
        } else if (kept.length !== manualOrder.length) {
          setManualOrder(kept)
        }
        setWsSortMode('manual')
        showToast('已切换为手动排序，直接拖动工作区即可调整顺序', 'success')
      }

      function commitWorkspaceDrop(moving, target) {
        const source = items.find(function (x) { return x && x.workspaceId === moving })
        if (!source || !target || moving === target.id) return
        const movingParent = hierarchy.parentOf.get(moving) || null
        const targetParent = hierarchy.parentOf.get(target.id) || null
        if (movingParent !== targetParent) return
        const baseIds = orderedWorkspaces.map(function (x) { return x.workspaceId })
        const next = baseIds.filter(function (id) { return id !== moving })
        let index = next.indexOf(target.id)
        if (index < 0) index = next.length
        if (target.after) index += 1
        next.splice(index, 0, moving)
        setManualOrder(next)
        if (wsSortMode !== 'manual') {
          setWsSortMode('manual')
          showToast('已拖动排序并切换为手动排序；可在排序菜单切回按时间', 'success')
        } else {
          showToast('已保存工作区顺序', 'success')
        }
      }

      // Use pointer events instead of native HTML5 drag-and-drop: it behaves the same in Electron,
      // keeps click-to-open working, and lets the whole filename row be dragged reliably.
      function beginWorkspaceDrag(ev, w, nodeSelector) {
        if (ev.button !== 0 || runningOnly || query.trim()) return
        const startX = ev.clientX
        const startY = ev.clientY
        const dragParent = hierarchy.parentOf.get(w.workspaceId) || ''
        const candidateSelector = nodeSelector || '.wsplit-ws-item[data-workspace-id]'
        setMenu(null)
        const session = { id: w.workspaceId, active: false, target: null, dispose: null }
        let lastHint = null
        const onMove = function (e) {
          const cur = dragSessionRef.current
          if (!cur || cur.id !== session.id) return
          const dx = e.clientX - startX
          const dy = e.clientY - startY
          if (!cur.active) {
            if (dx * dx + dy * dy < 25) return
            cur.active = true
            setDragId(cur.id)
            setDropHint(null)
          }
          if (e.cancelable) e.preventDefault()
          const nodes = document.querySelectorAll(candidateSelector)
          let best = null
          let bestDist = Infinity
          for (let i = 0; i < nodes.length; i += 1) {
            const id = nodes[i].getAttribute('data-workspace-id')
            if (id === cur.id) continue
            if ((nodes[i].getAttribute('data-workspace-parent') || '') !== dragParent) continue
            const rect = nodes[i].getBoundingClientRect()
            const mid = rect.top + rect.height / 2
            const dist = Math.abs(e.clientY - mid)
            if (dist < bestDist) {
              bestDist = dist
              best = { id: id, after: e.clientY > mid }
            }
          }
          cur.target = best
          if (!lastHint || !best || lastHint.id !== best.id || lastHint.after !== best.after) {
            lastHint = best
            setDropHint(best ? { id: best.id, after: best.after } : null)
          }
        }
        const finish = function (e) {
          curCleanup()
          const cur = dragSessionRef.current
          if (cur === session) dragSessionRef.current = null
          if (!cur) return
          setDragId(null)
          setDropHint(null)
          if (!cur.active) return
          suppressClickRef.current = true
          window.setTimeout(function () { suppressClickRef.current = false }, 100)
          if (e && e.type === 'mouseup' && cur.target && cur.target.id !== cur.id) {
            commitWorkspaceDrop(cur.id, cur.target)
          }
        }
        const curCleanup = function () {
          window.removeEventListener('mousemove', onMove, true)
          window.removeEventListener('mouseup', finish, true)
          window.removeEventListener('blur', onBlurDrag, true)
        }
        const onBlurDrag = function () { finish({ type: 'blur' }) }
        session.dispose = curCleanup
        dragSessionRef.current = session
        window.addEventListener('mousemove', onMove, true)
        window.addEventListener('mouseup', finish, true)
        window.addEventListener('blur', onBlurDrag, true)
      }

      function openDialog(next) {
        setMenu(null)
        setDialog(next)
        setDialogText(typeof next.input === 'string' ? next.input : '')
        setDialogPick(null)
        setDirEntries([])
        setDirTruncated(false)
        setDirError('')
        setDirLoading(next.type === 'new-subworkspace')
      }

      function askRenameWorkspace(w) {
        const label = labelOfWorkspace(w)
        openDialog({ type: 'rename-workspace', id: w.workspaceId, input: label, placeholder: '工作区名称' })
      }

      function askRenameSession(s) {
        const current = s && typeof s.title === 'string' ? s.title : ''
        openDialog({ type: 'rename-session', id: s.id, input: current, placeholder: '会话名称' })
      }

      async function doRenameWorkspace(id, title) {
        setDialog(null)
        try {
          await api.renameWorkspace(id, title)
          showToast('工作区已重命名', 'success')
        } catch (err) {
          showToast(friendlyError(err, '重命名工作区失败'), 'error')
        }
      }

      async function doRenameSession(id, title) {
        setDialog(null)
        try {
          await api.renameSession(id, title)
          showToast('会话已重命名', 'success')
        } catch (err) {
          showToast(friendlyError(err, '重命名会话失败'), 'error')
        }
      }

      async function doDeleteWorkspace(id) {
        setDialog(null)
        const parentId = hierarchy.parentOf.get(id) || null
        const promoted = (hierarchy.childrenIds.get(id) || EMPTY_LIST).length
        try {
          await api.deleteWorkspace(id)
          setChildrenMap(function (prev) {
            const clean = sanitizeChildrenMap(prev)
            const next = {}
            Object.keys(clean).forEach(function (pid) {
              if (pid === id) return
              next[pid] = clean[pid].filter(function (cid) { return cid !== id })
            })
            return next
          })
          setExpandedIds(function (prev) {
            if (!prev.has(id)) return prev
            const next = new Set(prev)
            next.delete(id)
            return next
          })
          if (selectedId === id) setSelectedId(parentId)
          showToast(promoted > 0 ? ('工作区已删除，' + promoted + ' 个子工作区已提升为一级工作区') : '工作区已删除', 'success')
        } catch (err) {
          showToast(friendlyError(err, '删除工作区失败'), 'error')
        }
      }

      function doDetachSubWorkspace(id) {
        setMenu(null)
        const parentId = hierarchy.parentOf.get(id) || null
        if (!parentId) return
        setChildrenMap(function (prev) {
          const clean = sanitizeChildrenMap(prev)
          const next = {}
          Object.keys(clean).forEach(function (pid) {
            if (pid === id) return
            const left = clean[pid].filter(function (cid) { return cid !== id })
            if (left.length > 0) next[pid] = left
          })
          return next
        })
        setSelectedId(id)
        setCollapsedChildIds(function (prev) {
          if (!prev.has(id)) return prev
          const next = new Set(prev)
          next.delete(id)
          return next
        })
        showToast('已移出父工作区，现在是一级工作区；本地文件夹和会话都没有改动', 'success')
      }

      async function doCreateSubWorkspace(parentId, name) {
        const parent = hierarchy.byId.get(parentId)
        if (!parent) {
          setDialog(null)
          showToast('父工作区不存在，可能已被删除', 'error')
          return
        }
        if (hierarchy.parentOf.has(parentId)) {
          setDialog(null)
          showToast('只支持两级：子工作区下不能再创建子工作区', 'error')
          return
        }
        const parentLabel = labelOfWorkspace(parent)
        setDialog(null)
        let createdPath = null
        let created = null
        let createdByPlugin = false
        try {
          try {
            createdPath = await api.createDirectory(parent.path, name)
          } catch (dirErr) {
            // 部分桌面宿主没有实现 directoryPicker.createDirectory；
            // 交给本插件 Host 侧在父目录下创建一层子文件夹，随后用 DSH 原生接口登记。
            createdPath = await api.makeLocalFolder(parent.path, name)
            createdByPlugin = true
          }
          created = await api.createWorkspaceAt(createdPath)
          const childId = created && (created.workspaceId || created.id)
          if (!childId) throw new Error('新工作区已登记，但未取得工作区标识')
          setChildrenMap(function (prev) {
            const clean = sanitizeChildrenMap(prev)
            const next = {}
            Object.keys(clean).forEach(function (pid) {
              next[pid] = clean[pid].filter(function (cid) { return cid !== childId })
            })
            const list = next[parentId] || []
            list.push(childId)
            next[parentId] = list
            return next
          })
          setExpandedIds(function (prev) {
            if (prev.has(parentId)) return prev
            const next = new Set(prev)
            next.add(parentId)
            return next
          })
          setCollapsedChildIds(function (prev) {
            if (!prev.has(childId)) return prev
            const next = new Set(prev)
            next.delete(childId)
            return next
          })
          setSelectedId(parentId)
          setQuery('')
          showToast('已在「' + parentLabel + '」下创建子工作区', 'success')
        } catch (err) {
          if (createdByPlugin && createdPath && !created) {
            const rolledBack = await api.removeEmptyLocalFolder(parent.path, name).catch(function () { return false })
            showToast(rolledBack ? '登记为工作区失败，已撤销刚创建的空文件夹：' + friendlyError(err, '未知错误') : '子文件夹已创建，但登记为工作区失败：' + friendlyError(err, '未知错误'), 'error')
          } else if (createdPath) showToast('子文件夹已创建，但登记为工作区失败：' + friendlyError(err, '未知错误'), 'error')
          else showToast(friendlyError(err, '创建子工作区失败'), 'error')
        }
      }

      async function doAttachExistingSubWorkspace(parentId, entryName) {
        const parent = hierarchy.byId.get(parentId)
        if (!parent) {
          setDialog(null)
          showToast('父工作区不存在，可能已被删除', 'error')
          return
        }
        if (hierarchy.parentOf.has(parentId)) {
          setDialog(null)
          showToast('只支持两级：子工作区下不能再添加子工作区', 'error')
          return
        }
        const parentLabel = labelOfWorkspace(parent)
        const fullPath = childPathOf(parent.path, entryName)
        const key = normalizePathKey(fullPath)
        let existing = null
        for (let i = 0; i < items.length; i += 1) {
          if (items[i] && normalizePathKey(items[i].path) === key) { existing = items[i]; break }
        }
        if (existing) {
          const existingId = existing.workspaceId
          if (existingId === parentId) {
            setDialog(null)
            showToast('不能把父工作区添加到它自己下面', 'error')
            return
          }
          if (hierarchy.parentOf.get(existingId) === parentId) {
            setDialog(null)
            setCollapsedChildIds(function (prev) {
              if (!prev.has(existingId)) return prev
              const next = new Set(prev)
              next.delete(existingId)
              return next
            })
            setSelectedId(parentId)
            setSessionScope('workspace')
            showToast('「' + labelOfWorkspace(existing) + '」已经是「' + parentLabel + '」的子工作区', 'info')
            return
          }
          const existingKids = hierarchy.childrenIds.get(existingId) || EMPTY_LIST
          if (existingKids.length > 0) {
            setDialog(null)
            showToast('「' + labelOfWorkspace(existing) + '」下已有子工作区，只支持两级；请先移出它的子工作区', 'error')
            return
          }
        }
        setDialog(null)
        try {
          let workspace = existing
          if (!workspace) workspace = await api.createWorkspaceAt(fullPath)
          const childId = workspace && (workspace.workspaceId || workspace.id)
          if (!childId) throw new Error('该文件夹未能登记为工作区')
          if (childId === parentId) throw new Error('不能把父工作区添加到它自己下面')
          setChildrenMap(function (prev) {
            const clean = flattenChildrenMap(prev)
            const next = {}
            Object.keys(clean).forEach(function (pid) {
              const left = clean[pid].filter(function (cid) { return cid !== childId })
              if (left.length > 0) next[pid] = left
            })
            const list = next[parentId] || []
            if (list.indexOf(childId) < 0) list.push(childId)
            next[parentId] = list
            return next
          })
          setExpandedIds(function (prev) {
            if (prev.has(parentId)) return prev
            const next = new Set(prev)
            next.add(parentId)
            return next
          })
          setCollapsedChildIds(function (prev) {
            if (!prev.has(childId)) return prev
            const next = new Set(prev)
            next.delete(childId)
            return next
          })
          setSelectedId(parentId)
          setSessionScope('workspace')
          setQuery('')
          showToast(existing
            ? ('已将已有文件夹「' + entryName + '」添加到「' + parentLabel + '」下')
            : ('已将「' + entryName + '」登记为「' + parentLabel + '」的子工作区'), 'success')
        } catch (err) {
          showToast(friendlyError(err, '添加已有文件夹失败'), 'error')
        }
      }

      function doTogglePin(s) {
        setMenu(null)
        const pinned = pinnedSet.has(s.id)
        Promise.resolve(pinned ? api.unpinSession(s.id) : api.pinSession(s.id)).then(function () {
          showToast(pinned ? '已取消置顶' : '已置顶会话', 'success')
        }).catch(function (err) {
          showToast(friendlyError(err, pinned ? '取消置顶失败' : '置顶失败'), 'error')
        })
      }

      function doToggleRead(s) {
        setMenu(null)
        const status = statusMap ? statusMap.get(s.id) : null
        const unread = Boolean(status && status.completionUnread)
        Promise.resolve(api.markSession(s.id, !unread)).then(function () {
          showToast(unread ? '已标为已读' : '已标为未读', 'success')
        }).catch(function (err) {
          showToast(friendlyError(err, '更新已读状态失败'), 'error')
        })
      }

      function doFork(s) {
        setMenu(null)
        Promise.resolve(api.forkSession(s.id)).then(function () {
          showToast('已创建分叉会话', 'success')
        }).catch(function (err) {
          showToast(friendlyError(err, '分叉会话失败'), 'error')
        })
      }

      function doCopy(s) {
        setMenu(null)
        api.copyText(s.id).then(function (ok) {
          if (ok) showToast('已复制会话 ID', 'success')
          else showToast('复制失败：' + s.id, 'error')
        })
      }

      function doCopyWorkspacePath(w) {
        setMenu(null)
        const folderPath = w && typeof w.path === 'string' ? w.path : ''
        if (!folderPath) {
          showToast('这个工作区没有可复制的文件夹路径', 'error')
          return
        }
        Promise.resolve(api.copyText(folderPath)).then(function (ok) {
          if (ok) showToast('已复制文件夹路径', 'success')
          else showToast('复制失败：' + folderPath, 'error')
        }).catch(function (err) {
          showToast(friendlyError(err, '复制文件夹路径失败'), 'error')
        })
      }

      function doArchive(s) {
        setMenu(null)
        if (archivedSet.has(s.id)) {
          Promise.resolve(api.unarchiveSession(s.id)).then(function () {
            showToast('已取消归档', 'success')
          }).catch(function (err) {
            showToast(friendlyError(err, '取消归档失败'), 'error')
          })
          return
        }
        Promise.resolve(api.archiveSession(s.id)).then(function () {
          showToast('已归档会话', 'success')
        }).catch(function (err) {
          if (isSessionActiveError(err)) {
            setDialog({ type: 'archive-running', id: s.id, title: titleOf(s) })
          } else {
            showToast(friendlyError(err, '归档会话失败'), 'error')
          }
        })
      }

      async function doStopAndArchive(id) {
        setDialog(null)
        try {
          await api.archiveSession(id, { stopActivity: true })
          showToast('已停止运行并归档', 'success')
        } catch (err) {
          showToast(friendlyError(err, '停止并归档失败'), 'error')
        }
      }

      async function doArchiveAll(id) {
        setDialog(null)
        try {
          const archived = await api.archiveAllSessions(id)
          const count = Array.isArray(archived) ? archived.length : 0
          showToast(count > 0 ? ('已归档 ' + count + ' 个会话') : '没有可归档的会话', 'success')
        } catch (err) {
          if (isSessionsActiveError(err)) showToast('工作区内有会话正在运行，请先停止后再归档', 'error')
          else showToast(friendlyError(err, '归档全部会话失败'), 'error')
        }
      }

      function submitDialog(ev) {
        if (ev) ev.preventDefault()
        if (!dialog) return
        if (dialog.type === 'rename-workspace') {
          const title = dialogText.trim()
          if (!title) { showToast('名称不能为空', 'error'); return }
          doRenameWorkspace(dialog.id, title)
        } else if (dialog.type === 'new-subworkspace') {
          if (dialogPick) {
            doAttachExistingSubWorkspace(dialog.id, dialogPick)
            return
          }
          const name = dialogText.trim()
          if (!name) { showToast('文件夹名称不能为空', 'error'); return }
          if (!isValidSubfolderName(name)) {
            showToast('文件夹名称不能包含 \\ / : * ? " < > |，也不能是 . 或 ..', 'error')
            return
          }
          const sameName = dirEntries.find(function (entry) { return entry.name.toLowerCase() === name.toLowerCase() })
          if (sameName && sameName.kind === 'dir') {
            doAttachExistingSubWorkspace(dialog.id, sameName.name)
            return
          }
          if (sameName && sameName.kind === 'file') {
            showToast('目录下已有同名文件，请换一个文件夹名称，或直接选择其他文件夹', 'error')
            return
          }
          doCreateSubWorkspace(dialog.id, name)
        } else if (dialog.type === 'rename-session') {
          const title = dialogText.trim()
          if (!title) { showToast('名称不能为空', 'error'); return }
          doRenameSession(dialog.id, title)
        } else if (dialog.type === 'delete-workspace') {
          doDeleteWorkspace(dialog.id)
        } else if (dialog.type === 'archive-running') {
          doStopAndArchive(dialog.id)
        } else if (dialog.type === 'archive-all') {
          doArchiveAll(dialog.id)
        }
      }

      if (!wide) return null

      const ungrouped = []
      for (let i = 0; i < sessionIds.length; i += 1) {
        const id = sessionIds[i]
        if (ownerOf.has(id)) continue
        const s = byId[id]
        if (isVisibleSession(s, currentId, archivedSet)) ungrouped.push(s)
      }
      const ungroupedForWorkspace = runningOnly
        ? ungrouped.filter(function (s) { return runningIds.has(s.id) })
        : ungrouped
      const ungroupedSorted = sortWorkspaceGroupSessions(ungroupedForWorkspace, pinnedSet, runningIds, unreadIds)

      const globalMembers = []
      for (let i = 0; i < sessionIds.length; i += 1) {
        const s = byId[sessionIds[i]]
        if (!isVisibleSession(s, currentId, archivedSet)) continue
        if (runningOnly && !runningIds.has(s.id)) continue
        globalMembers.push(s)
      }
      const globalSessions = sortSessionsByTime(globalMembers)

      let chosen = null
      if (selectedId === UNGROUPED && ungroupedSorted.length > 0) {
        chosen = { workspaceId: UNGROUPED, path: '', pseudo: true }
      }
      if (!chosen) {
        const pickedRootId = selectedId && selectedId !== UNGROUPED ? topRootId(selectedId) : null
        for (let i = 0; i < orderedWorkspaces.length; i += 1) {
          if (orderedWorkspaces[i].workspaceId === pickedRootId) { chosen = orderedWorkspaces[i]; break }
        }
      }
      if (!chosen && currentOwner) {
        const ownerRootId = topRootId(currentOwner)
        for (let i = 0; i < orderedWorkspaces.length; i += 1) {
          if (orderedWorkspaces[i].workspaceId === ownerRootId) { chosen = orderedWorkspaces[i]; break }
        }
      }
      if (!chosen && rootWorkspaces.length > 0) chosen = rootWorkspaces[0]

      if (runningOnly) {
        const chosenHasRunning = chosen
          ? (chosen.pseudo ? ungroupedRunning > 0 : runningCountOf(chosen) > 0)
          : false
        if (!chosenHasRunning) {
          chosen = null
          for (let i = 0; i < rootWorkspaces.length; i += 1) {
            if (runningCountOf(rootWorkspaces[i]) > 0) { chosen = rootWorkspaces[i]; break }
          }
          if (!chosen && ungroupedRunning > 0) chosen = { workspaceId: UNGROUPED, path: '', pseudo: true }
        }
      }

      const chosenLabel = chosen ? (chosen.pseudo ? '未分组' : treeLabelOf(chosen)) : ''

      function openRowMenu(ev, kind, id) {
        ev.preventDefault()
        ev.stopPropagation()
        setMenu({ kind: kind, id: id, x: ev.clientX, y: ev.clientY })
      }

      function openButtonMenu(ev, kind, id) {
        ev.preventDefault()
        ev.stopPropagation()
        const rect = ev.currentTarget.getBoundingClientRect()
        setMenu({ kind: kind, id: id, x: rect.right - 192, y: rect.bottom + 4 })
      }

      const trimmedQuery = query.trim().toLowerCase()
      const searching = trimmedQuery.length > 0
      let searchWs = []
      let searchSessions = []
      if (searching) {
        for (let i = 0; i < orderedWorkspaces.length; i += 1) {
          const w = orderedWorkspaces[i]
          if (runningOnly && runningCountOf(w) === 0) continue
          const label = treeLabelOf(w)
          if (label.toLowerCase().indexOf(trimmedQuery) >= 0 || labelOfWorkspace(w).toLowerCase().indexOf(trimmedQuery) >= 0 || String(w.path || '').toLowerCase().indexOf(trimmedQuery) >= 0) {
            searchWs.push(w)
          }
        }
        const found = []
        for (let i = 0; i < sessionIds.length; i += 1) {
          const s = byId[sessionIds[i]]
          if (!s || !isOrdinary(s) || s.blank) continue
          if (runningOnly && !runningIds.has(s.id)) continue
          const title = titleOf(s)
          if (title.toLowerCase().indexOf(trimmedQuery) >= 0 || String(s.id).toLowerCase().indexOf(trimmedQuery) >= 0) found.push(s)
        }
        searchSessions = sortSessions(found, pinnedSet, statusMap)
      }

      function openSessionRow(s) {
        if (archivedSet.has(s.id)) {
          showToast('该会话已归档，请先在右键菜单中取消归档', 'info')
          return
        }
        const owner = ownerOf.has(s.id) ? ownerOf.get(s.id) : UNGROUPED
        setSelectedId(owner === UNGROUPED ? UNGROUPED : topRootId(owner))
        setQuery('')
        api.openSession(s.id)
      }

      function chooseSessionScope(next) {
        setSessionScope(next === 'global' ? 'global' : 'workspace')
        setSessionLimit(SESSION_PAGE_SIZE)
      }

      function loadMoreSessions() {
        setSessionLimit(function (count) { return count + SESSION_PAGE_SIZE })
      }

      function groupLimitOf(id) {
        const saved = groupLimits && typeof groupLimits[id] === 'number' ? groupLimits[id] : WORKSPACE_GROUP_PAGE_SIZE
        return Math.max(WORKSPACE_GROUP_PAGE_SIZE, saved)
      }

      function loadMoreGroup(id) {
        setGroupLimits(function (prev) {
          const next = Object.assign({}, prev)
          next[id] = groupLimitOf(id) + WORKSPACE_GROUP_PAGE_SIZE
          return next
        })
      }

      function toggleChildCollapsed(id) {
        setCollapsedChildIds(function (prev) {
          const next = new Set(prev)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }

      // 用户主动点左侧工作区：切到「工作区」筛选并展示该工作区的会话。
      // 全局模式下点会话只点亮来源工作区，不离开全局列表。
      function chooseWorkspace(id) {
        setSelectedId(id === UNGROUPED ? UNGROUPED : topRootId(id))
        if (id !== UNGROUPED && hierarchy.parentOf.has(id)) {
          setCollapsedChildIds(function (prev) {
            if (!prev.has(id)) return prev
            const next = new Set(prev)
            next.delete(id)
            return next
          })
        }
        setSessionScope('workspace')
        setSessionLimit(SESSION_PAGE_SIZE)
      }

      const dragEnabled = !runningOnly && !searching
      const wsRows = []

      function toggleWorkspaceExpanded(id) {
        setExpandedIds(function (prev) {
          const next = new Set(prev)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }

      function makeWorkspaceRow(w) {
        // 一级栏只列顶层父工作区；子工作区只在二级栏的「工作区」视图分组显示。
        const children = orderedChildrenByParent.get(w.workspaceId) || EMPTY_LIST
        const hasChildren = children.length > 0
        const isSelected = Boolean(chosen && !chosen.pseudo && w.workspaceId === chosen.workspaceId)
        const label = labelOfWorkspace(w)
        const runningCount = runningCountOf(w)
        const ownRunning = runningByWorkspace.get(w.workspaceId) || 0
        const childRunning = Math.max(0, runningCount - ownRunning)
        const stat = statsOf(w.workspaceId)
        const unreadCount = stat.unread || 0
        const lastTs = stat.last || 0
        const titleParts = [w.path || label]
        if (hasChildren) titleParts.push(children.length + ' 个子工作区（在二级会话栏按工作区分组显示）')
        if (runningCount > 0) {
          titleParts.push(runningCount + ' 个会话正在运行' + (childRunning > 0 ? '（含子工作区 ' + childRunning + ' 个）' : ''))
        }
        if (unreadCount > 0) titleParts.push(unreadCount + ' 个会话有新回复')
        if (lastTs) titleParts.push('最近执行 ' + formatRelative(lastTs))
        if (dragEnabled) titleParts.push(wsSortMode === 'manual' ? '拖动调整顺序' : '拖动可改为手动排序')
        let itemClass = 'wsplit-ws-item'
        if (dragId === w.workspaceId) itemClass += ' is-dragging'
        if (dropHint && dropHint.id === w.workspaceId && dragId !== w.workspaceId) itemClass += dropHint.after ? ' is-drop-after' : ' is-drop-before'
        return h('div', {
          key: w.workspaceId,
          className: itemClass,
          'data-workspace-id': w.workspaceId,
          'data-workspace-parent': '',
          'data-workspace-depth': '0',
        },
          h('button', {
            type: 'button',
            className: 'wsplit-ws-row' + (isSelected ? ' is-selected' : '') + (runningCount > 0 ? ' has-running' : ''),
            title: titleParts.join(' · '),
            'aria-current': isSelected ? 'true' : undefined,
            'data-workspace-id': w.workspaceId,
            'data-has-children': hasChildren ? 'true' : 'false',
            onMouseDown: dragEnabled ? function (ev) { beginWorkspaceDrag(ev, w) } : undefined,
            onClick: function () { if (!suppressClickRef.current) chooseWorkspace(w.workspaceId) },
            onContextMenu: function (ev) { openRowMenu(ev, 'workspace', w.workspaceId) },
          },
            h('span', { className: 'wsplit-drag-handle' + (dragEnabled ? '' : ' is-static'), 'aria-hidden': 'true' }, h(Icon, { name: 'grip', size: 12 })),
            h('span', { className: 'wsplit-folder' }, h(FolderIcon)),
            h('span', { className: 'wsplit-ws-name' }, label),
            unreadCount > 0 ? h('span', {
              className: 'wsplit-dot is-unread wsplit-ws-unread',
              role: 'img',
              'aria-label': unreadCount + ' 个会话有新回复',
              title: unreadCount + ' 个会话有新回复',
              'data-wsplit-workspace-unread': String(unreadCount),
            }) : null,
            runningBadge(runningCount)
          ),
          h('button', {
            type: 'button',
            className: 'wsplit-more-btn',
            title: '工作区操作',
            'aria-label': '工作区「' + label + '」的操作',
            'data-wsplit-workspace-menu': w.workspaceId,
            onClick: function (ev) { openButtonMenu(ev, 'workspace', w.workspaceId) },
          }, h(Icon, { name: 'more', size: 16 }))
        )
      }

      const visibleRootWorkspaces = runningOnly
        ? rootWorkspaces.filter(function (w) { return runningCountOf(w) > 0 })
        : rootWorkspaces
      visibleRootWorkspaces.forEach(function (w) { wsRows.push(makeWorkspaceRow(w)) })
      if (ungroupedSorted.length > 0) {
        const isSelected = Boolean(chosen && chosen.pseudo)
        const runningCount = ungroupedRunning
        const unreadCount = ungroupedUnread
        wsRows.push(h('div', { key: UNGROUPED, className: 'wsplit-ws-item' },
          h('button', {
            type: 'button',
            className: 'wsplit-ws-row is-pseudo' + (isSelected ? ' is-selected' : '') + (runningCount > 0 ? ' has-running' : ''),
            title: '未归入工作区的会话' + (runningCount > 0 ? ' · ' + runningCount + ' 个会话正在运行' : '') + (unreadCount > 0 ? ' · ' + unreadCount + ' 个会话有新回复' : ''),
            'aria-current': isSelected ? 'true' : undefined,
            onClick: function () { chooseWorkspace(UNGROUPED) },
          },
            h('span', { className: 'wsplit-folder' }, h(FolderIcon)),
            h('span', { className: 'wsplit-ws-name' }, '未分组'),
            unreadCount > 0 ? h('span', {
              className: 'wsplit-dot is-unread wsplit-ws-unread',
              role: 'img',
              'aria-label': unreadCount + ' 个会话有新回复',
              title: unreadCount + ' 个会话有新回复',
              'data-wsplit-workspace-unread': String(unreadCount),
            }) : null,
            runningBadge(runningCount)
          )
        ))
      }

      let listNode = null
      if (searching) {
        const resultRows = []
        resultRows.push(h('div', { key: 'h-ws', className: 'wsplit-section-title' }, '工作区'))
        if (searchWs.length > 0) {
          searchWs.forEach(function (w) {
            const label = treeLabelOf(w)
            const runningCount = runningCountOf(w)
            const unreadCount = statsOf(w.workspaceId).unread || 0
            resultRows.push(h('button', {
              key: 'sw-' + w.workspaceId,
              type: 'button',
              className: 'wsplit-ws-row wsplit-search-ws' + (runningCount > 0 ? ' has-running' : ''),
              title: (w.path || label) + (runningCount > 0 ? ' · ' + runningCount + ' 个会话正在运行' : '') + (unreadCount > 0 ? ' · ' + unreadCount + ' 个会话有新回复' : ''),
              'data-search-workspace-id': w.workspaceId,
              onClick: function () { chooseWorkspace(w.workspaceId); setQuery('') },
              onContextMenu: function (ev) { openRowMenu(ev, 'workspace', w.workspaceId) },
            },
              h('span', { className: 'wsplit-folder' }, h(FolderIcon)),
              h('span', { className: 'wsplit-ws-name' }, label),
              unreadCount > 0 ? h('span', {
                className: 'wsplit-dot is-unread wsplit-ws-unread',
                role: 'img',
                'aria-label': unreadCount + ' 个会话有新回复',
                title: unreadCount + ' 个会话有新回复',
                'data-wsplit-workspace-unread': String(unreadCount),
              }) : null,
              runningBadge(runningCount)
            ))
          })
        } else {
          resultRows.push(h('div', { key: 'none-ws', className: 'wsplit-search-none' }, runningOnly ? '没有正在运行的匹配工作区' : '没有匹配的工作区'))
        }
        resultRows.push(h('div', { key: 'h-ses', className: 'wsplit-section-title' }, '会话'))
        if (searchSessions.length > 0) {
          searchSessions.forEach(function (s) {
            const title = titleOf(s)
            const archived = archivedSet.has(s.id)
            const pinned = pinnedSet.has(s.id)
            const status = statusMap ? statusMap.get(s.id) : null
            const running = isRunningSession(s, statusMap)
            const failed = Boolean(status && status.completionFailed)
            const ownerId = ownerOf.has(s.id) ? ownerOf.get(s.id) : null
            let ownerLabel = '未分组'
            if (ownerId) {
              for (let i = 0; i < items.length; i += 1) {
                if (items[i] && items[i].workspaceId === ownerId) { ownerLabel = treeLabelOf(items[i]); break }
              }
            }
            resultRows.push(h('button', {
              key: 'ss-' + s.id,
              type: 'button',
              className: 'wsplit-ses-row wsplit-search-ses' + (s.id === currentId ? ' is-active' : ''),
              title: title + ' · ' + ownerLabel + (archived ? ' · 已归档' : ''),
              'data-search-session-id': s.id,
              onClick: function () { openSessionRow(s) },
              onContextMenu: function (ev) { openRowMenu(ev, 'session', s.id) },
            },
              pinned ? h('span', { className: 'wsplit-pin-mark', title: '已置顶' }, h(Icon, { name: 'pin', size: 11 })) : null,
              h('span', { className: 'wsplit-ses-title' }, title),
              running ? h('span', { className: 'wsplit-running-tag', role: 'img', 'aria-label': '运行中', title: '正在运行' }, h('span', { className: 'wsplit-run-pulse' }), '运行中') : null,
              !running && failed ? h('span', { className: 'wsplit-dot is-failed', title: '上次运行失败' }) : null,
              archived
                ? h('span', { className: 'wsplit-search-badge is-archived' }, '已归档')
                : (ownerLabel ? h('span', { className: 'wsplit-search-ws-badge' }, ownerLabel) : null)
            ))
          })
        } else {
          resultRows.push(h('div', { key: 'none-ses', className: 'wsplit-search-none' }, runningOnly ? '没有正在运行的匹配会话' : '没有匹配的会话'))
        }
        listNode = h('div', { className: 'wsplit-search-results', 'data-wsplit-search-results': 'true' }, resultRows)
      } else {
        listNode = wsRows.length > 0 ? wsRows : h('div', { className: 'wsplit-ws-empty' }, runningOnly ? '没有正在运行会话的工作区' : '暂无工作区')
      }

      const isGlobalScope = sessionScope === 'global'
      const globalVisible = globalSessions.slice(0, sessionLimit)
      const globalRemaining = Math.max(0, globalSessions.length - globalVisible.length)

      function makeSessionRow(s) {
        const isActive = s.id === currentId
        const title = titleOf(s)
        const pinned = pinnedSet.has(s.id)
        const menuOpen = Boolean(menu && menu.kind === 'session' && menu.id === s.id)
        const status = statusMap ? statusMap.get(s.id) : null
        const running = isRunningSession(s, statusMap)
        let dotClass = null
        let dotLabel = null
        if (!running && status && status.completionFailed) { dotClass = 'is-failed'; dotLabel = '上次运行失败' }
        else if (!running && status && status.completionUnread) { dotClass = 'is-unread'; dotLabel = '有新回复' }
        const ownerId = ownerOf.has(s.id) ? ownerOf.get(s.id) : null
        const ownerWs = ownerId ? hierarchy.byId.get(ownerId) : null
        const ownerLabel = ownerWs ? treeLabelOf(ownerWs) : '未分组'
        const openThis = function () {
          if (isGlobalScope) setSelectedId(ownerId ? topRootId(ownerId) : UNGROUPED)
          api.openSession(s.id)
        }
        return h('div', { key: s.id, className: 'wsplit-ses-item' + (isGlobalScope ? ' is-global' : '') + (menuOpen ? ' menu-open' : '') },
          h('button', {
            type: 'button',
            className: 'wsplit-ses-row' + (isGlobalScope ? ' is-global' : '') + (isActive ? ' is-active' : ''),
            title: title + (isGlobalScope ? ' · 来自工作区：' + ownerLabel : ''),
            'aria-current': isActive ? 'true' : undefined,
            'data-session-id': s.id,
            'data-session-workspace-id': ownerId || UNGROUPED,
            onClick: openThis,
            onContextMenu: function (ev) { openRowMenu(ev, 'session', s.id) },
          },
            pinned ? h('span', { className: 'wsplit-pin-mark', title: '已置顶' }, h(Icon, { name: 'pin', size: 11 })) : null,
            h('span', { className: 'wsplit-ses-main' },
              h('span', { className: 'wsplit-ses-line' },
                h('span', { className: 'wsplit-ses-title' }, title),
                running ? h('span', { className: 'wsplit-running-tag', role: 'img', 'aria-label': '运行中', title: '正在运行' }, h('span', { className: 'wsplit-run-pulse' }), '运行中') : null,
                dotClass ? h('span', { className: 'wsplit-dot ' + dotClass, role: 'img', 'aria-label': dotLabel, title: dotLabel }) : null
              ),
              isGlobalScope ? h('span', { className: 'wsplit-ses-origin', title: '来自工作区：' + ownerLabel },
                h('span', { className: 'wsplit-ses-origin-icon' }, h(Icon, { name: 'folder', size: 11 })),
                h('span', { className: 'wsplit-ses-origin-text' }, ownerLabel)
              ) : null
            ),
            h('span', { className: 'wsplit-ses-time' }, formatRelative(s.updatedAt))
          ),
          h('button', {
            type: 'button',
            className: 'wsplit-more-btn',
            title: '会话操作',
            'aria-label': '会话「' + title + '」的操作',
            'data-wsplit-session-menu': s.id,
            onClick: function (ev) { openButtonMenu(ev, 'session', s.id) },
          }, h(Icon, { name: 'more', size: 16 }))
        )
      }

      function groupMoreButton(groupId, remaining, extraClass) {
        if (remaining <= 0) return null
        const step = Math.min(WORKSPACE_GROUP_PAGE_SIZE, remaining)
        return h('button', {
          key: 'group-more-' + groupId,
          type: 'button',
          className: 'wsplit-ses-more' + (extraClass ? ' ' + extraClass : ''),
          title: '在本组再加载 ' + step + ' 个会话，还剩 ' + remaining + ' 个',
          'aria-label': '在本组加载更多会话，还剩 ' + remaining + ' 个',
          'data-wsplit-group-more': groupId,
          onClick: function () { loadMoreGroup(groupId) },
        },
          h(Icon, { name: 'chevronDown', size: 14 })
        )
      }

      function isGuaranteedVisible(s) {
        return Boolean(s.blank) || pinnedSet.has(s.id) || runningIds.has(s.id) || unreadIds.has(s.id)
      }

      function buildGroup(ws, pseudo) {
        let members = []
        if (pseudo) {
          members = ungroupedForWorkspace.slice()
        } else {
          const memberIds = Array.isArray(ws.sessionIds) ? ws.sessionIds : EMPTY_LIST
          for (let i = 0; i < memberIds.length; i += 1) {
            const s = byId[memberIds[i]]
            if (isVisibleSession(s, currentId, archivedSet) && (!runningOnly || runningIds.has(s.id))) members.push(s)
          }
        }
        const sorted = sortWorkspaceGroupSessions(members, pinnedSet, runningIds, unreadIds)
        const guaranteed = sorted.filter(isGuaranteedVisible)
        const ordinary = sorted.filter(function (s) { return !isGuaranteedVisible(s) })
        const limit = groupLimitOf(ws.workspaceId)
        const visibleOrdinary = ordinary.slice(0, limit)
        return {
          id: ws.workspaceId,
          workspace: ws,
          pseudo: Boolean(pseudo),
          members: sorted,
          guaranteed: guaranteed,
          ordinaryCount: ordinary.length,
          visible: guaranteed.concat(visibleOrdinary),
          remaining: Math.max(0, ordinary.length - visibleOrdinary.length),
          limit: limit,
        }
      }

      let parentGroup = null
      let visibleChildren = []
      let childGroups = []
      if (chosen) {
        parentGroup = buildGroup(chosen, Boolean(chosen.pseudo))
        if (!chosen.pseudo) {
          const allChildren = orderedChildrenByParent.get(chosen.workspaceId) || EMPTY_LIST
          visibleChildren = runningOnly
            ? allChildren.filter(function (child) { return (statsOf(child.workspaceId).running || 0) > 0 })
            : allChildren
          childGroups = visibleChildren.map(function (child) {
            return { workspace: child, group: buildGroup(child, false) }
          })
        }
      }
      const showParentGroup = Boolean(parentGroup && (!runningOnly || parentGroup.members.length > 0))

      const globalSessionRows = globalVisible.map(function (s) { return makeSessionRow(s) })
      const globalMoreNode = globalRemaining > 0 ? h('button', {
        key: 'sessions-more',
        type: 'button',
        className: 'wsplit-ses-more',
        title: '再加载 ' + Math.min(SESSION_PAGE_SIZE, globalRemaining) + ' 个会话，还剩 ' + globalRemaining + ' 个',
        'aria-label': '加载更多会话，还剩 ' + globalRemaining + ' 个',
        'data-wsplit-sessions-more': 'true',
        onClick: loadMoreSessions,
      },
        h(Icon, { name: 'chevronDown', size: 14 })
      ) : null

      const boardNodes = []
      let workspaceTotalCount = 0
      let workspaceVisibleCount = 0
      if (!isGlobalScope && chosen) {
        if (showParentGroup && parentGroup) {
          workspaceTotalCount += parentGroup.members.length
          workspaceVisibleCount += parentGroup.visible.length
          const parentBody = []
          if (parentGroup.members.length === 0) {
            parentBody.push(h('div', { key: 'empty-parent', className: 'wsplit-group-empty', 'data-wsplit-group-empty': parentGroup.id },
              chosen.pseudo ? '未分组里还没有会话' : '还没有会话'
            ))
          } else {
            parentGroup.visible.forEach(function (s) { parentBody.push(makeSessionRow(s)) })
            const more = groupMoreButton(parentGroup.id, parentGroup.remaining, 'wsplit-group-more')
            if (more) parentBody.push(more)
          }
          boardNodes.push(h('section', {
            key: 'group-parent',
            className: 'wsplit-group wsplit-parent-group',
            'data-wsplit-group': 'parent',
            'data-wsplit-group-id': parentGroup.id,
          },
            h('div', { className: 'wsplit-group-body', 'data-wsplit-group-body': parentGroup.id }, parentBody)
          ))
        }
        childGroups.forEach(function (entry) {
          const ws = entry.workspace
          const group = entry.group
          const id = ws.workspaceId
          const label = labelOfWorkspace(ws)
          const stat = statsOf(id)
          const collapsed = collapsedChildIds.has(id)
          workspaceTotalCount += group.members.length
          if (!collapsed) workspaceVisibleCount += group.visible.length
          let groupClass = 'wsplit-child-group'
          if (dragId === id) groupClass += ' is-dragging'
          if (dropHint && dropHint.id === id && dragId !== id) groupClass += dropHint.after ? ' is-drop-after' : ' is-drop-before'
          if (currentOwner === id) groupClass += ' has-current'
          const bodyNodes = []
          if (!collapsed) {
            if (group.members.length === 0) {
              bodyNodes.push(h('div', { key: 'empty-' + id, className: 'wsplit-group-empty', 'data-wsplit-group-empty': id }, '还没有会话，点 + 新建会话'))
            } else {
              group.visible.forEach(function (s) { bodyNodes.push(makeSessionRow(s)) })
              const more = groupMoreButton(id, group.remaining, 'wsplit-group-more')
              if (more) bodyNodes.push(more)
            }
          }
          boardNodes.push(h('section', {
            key: 'child-' + id,
            className: groupClass,
            'data-wsplit-child-group': id,
            'data-workspace-id': id,
            'data-workspace-parent': chosen.workspaceId,
            'data-wsplit-group': 'child',
          },
            h('div', { className: 'wsplit-child-head', title: label, 'data-wsplit-child-head': id },
              h('span', {
                className: 'wsplit-tree-caret wsplit-child-caret' + (collapsed ? '' : ' is-expanded'),
                role: 'button',
                tabIndex: -1,
                title: collapsed ? '展开子工作区会话' : '收起子工作区会话',
                'aria-label': (collapsed ? '展开' : '收起') + '子工作区「' + label + '」',
                'aria-expanded': collapsed ? 'false' : 'true',
                'data-wsplit-child-toggle': id,
                onClick: function (ev) { ev.stopPropagation(); toggleChildCollapsed(id) },
                onMouseDown: function (ev) { ev.stopPropagation() },
              }, h(Icon, { name: collapsed ? 'chevronRight' : 'chevronDown', size: 12 })),
              h('button', {
                type: 'button',
                className: 'wsplit-child-title' + (currentOwner === id ? ' has-current' : '') + (collapsed ? ' is-collapsed' : ''),
                title: label,
                'aria-expanded': collapsed ? 'false' : 'true',
                'data-wsplit-child-title': id,
                onMouseDown: dragEnabled ? function (ev) { beginWorkspaceDrag(ev, ws, '.wsplit-child-group[data-workspace-id]') } : undefined,
                onClick: function () { if (!suppressClickRef.current) toggleChildCollapsed(id) },
                onContextMenu: function (ev) { openRowMenu(ev, 'workspace', id) },
              },
                h('span', { className: 'wsplit-drag-handle' + (dragEnabled ? '' : ' is-static'), 'aria-hidden': 'true', 'data-wsplit-child-drag-handle': id }, h(Icon, { name: 'grip', size: 12 })),
                h('span', { className: 'wsplit-folder' }, h(FolderIcon)),
                h('span', { className: 'wsplit-ws-name' }, label),
                unreadBadge(stat.unread || 0),
                runningBadge(stat.running || 0)
              ),
              h('button', {
                type: 'button',
                className: 'wsplit-icon-btn wsplit-child-add',
                title: '在子工作区「' + label + '」新建会话',
                'aria-label': '在子工作区「' + label + '」新建会话',
                'data-wsplit-child-new-session': id,
                onClick: function (ev) { ev.stopPropagation(); api.startSession(id) },
              }, h(PlusIcon)),
              h('button', {
                type: 'button',
                className: 'wsplit-more-btn wsplit-child-more',
                title: '子工作区操作',
                'aria-label': '子工作区「' + label + '」的操作',
                'data-wsplit-child-menu': id,
                onClick: function (ev) { openButtonMenu(ev, 'workspace', id) },
              }, h(Icon, { name: 'more', size: 16 }))
            ),
            h('div', {
              className: 'wsplit-child-body',
              'data-wsplit-group-body': id,
              hidden: collapsed,
            }, bodyNodes)
          ))
        })
      }

      const shownCount = isGlobalScope ? globalSessions.length : workspaceTotalCount
      const visibleCount = isGlobalScope ? globalVisible.length : workspaceVisibleCount

      let sessionListNodes = null
      if (isGlobalScope) {
        if (globalSessions.length === 0) {
          sessionListNodes = h('div', { className: 'wsplit-empty' },
            h('p', null, runningOnly ? '没有正在运行的会话' : '还没有会话')
          )
        } else {
          sessionListNodes = globalSessionRows.concat(globalMoreNode ? [globalMoreNode] : [])
        }
      } else if (chosen && boardNodes.length > 0) {
        sessionListNodes = h('div', { className: 'wsplit-workspace-board', 'data-wsplit-workspace-board': 'true' }, boardNodes)
      } else {
        sessionListNodes = h('div', { className: 'wsplit-empty' },
          h('p', null, runningOnly ? '这个工作区没有正在运行的会话' : (chosen ? '这个工作区还没有会话' : '还没有工作区'))
        )
      }

      const panelEntries = wide ? api.listPanels() : EMPTY_LIST
      const tabsNode = wide ? h('div', {
        className: 'wsplit-topbar',
        'data-wsplit-topbar': 'true',
      },
        h('div', {
          className: 'wsplit-tabs',
          role: 'tablist',
          'aria-label': '侧栏内容',
          'data-wsplit-tabs': 'true',
        },
        h('button', {
          type: 'button',
          role: 'tab',
          id: 'wsplit-tab-workspaces',
          className: 'wsplit-tab',
          title: '显示工作区列表',
          'aria-selected': sidebarTab === 'workspaces' ? 'true' : 'false',
          'aria-controls': 'wsplit-panel-workspaces',
          'data-wsplit-tab': 'workspaces',
          onClick: function () { setSidebarTab('workspaces') },
        },
          h('span', { className: 'wsplit-tab-icon' }, h(Icon, { name: 'folder', size: 14 })),
          h('span', null, '工作区')
        ),
        h('button', {
          type: 'button',
          role: 'tab',
          id: 'wsplit-tab-plugins',
          className: 'wsplit-tab',
          title: '显示全部插件入口',
          'aria-selected': sidebarTab === 'plugins' ? 'true' : 'false',
          'aria-controls': 'wsplit-panel-plugins',
          'data-wsplit-tab': 'plugins',
          onClick: function () { setSidebarTab('plugins') },
        },
          h('span', { className: 'wsplit-tab-icon' }, h(Icon, { name: 'puzzle', size: 14 })),
          h('span', null, '插件区'),
          panelEntries.length > 0 ? h('span', {
            className: 'wsplit-tab-count',
            title: '共 ' + panelEntries.length + ' 个插件入口',
            'data-wsplit-plugins-count': String(panelEntries.length),
          }, String(panelEntries.length)) : null
        )
        ),
        h('button', {
          type: 'button',
          className: 'wsplit-mid-toggle',
          title: midOpen ? '收起二级会话栏' : '展开二级会话栏',
          'aria-label': midOpen ? '收起二级会话栏' : '展开二级会话栏',
          'aria-pressed': midOpen ? 'true' : 'false',
          'data-wsplit-mid-toggle': midOpen ? 'close' : 'open',
          onClick: function () { setMidOpen(function (v) { return !v }) },
        }, h(Icon, { name: 'panelLeft', size: 17 }))
      ) : null
      const pluginsPane = sidebarTab === 'plugins' ? h('div', {
        className: 'wsplit-plugin-pane',
        id: 'wsplit-panel-plugins',
        role: 'tabpanel',
        'aria-labelledby': 'wsplit-tab-plugins',
        'data-wsplit-plugin-pane': 'true',
      },
        h('div', { className: 'wsplit-plugin-pane-note' }, '插件区 · ' + panelEntries.length + ' 个入口'),
        h('div', { className: 'wsplit-plugin-list', 'data-wsplit-plugin-list': 'true' },
          panelEntries.map(function (panel) {
            return h('button', {
              key: panel.id,
              type: 'button',
              className: 'wsplit-plugin-item',
              title: '打开「' + panel.label + '」',
              'data-wsplit-plugin-id': panel.id,
              onClick: function () { api.selectPanel(panel.id) },
            },
              h('span', { className: 'wsplit-plugin-item-icon' }, h(Icon, { name: pluginIconName(panel.label), size: 16 })),
              h('span', { className: 'wsplit-plugin-item-label' }, panel.label)
            )
          })
        )
      ) : null

      const leftNode = h('div', { className: 'wsplit-root' + (dragId ? ' is-ws-dragging' : ''), ref: rootRef, 'data-wsplit-root': 'true' },
        tabsNode,
        sidebarTab === 'plugins' ? pluginsPane : h('div', { className: 'wsplit-list', role: 'list', 'aria-label': '工作区', id: 'wsplit-panel-workspaces', 'data-wsplit-workspace-pane': 'true' },
          h('div', { className: 'wsplit-list-head' },
            h('div', { className: 'wsplit-list-headmain' },
              h('span', { className: 'wsplit-list-title' }, '工作区'),
              h('button', {
                type: 'button',
                className: 'wsplit-sort-btn' + (wsSortMode === 'manual' ? ' is-manual' : ''),
                title: wsSortMode === 'manual'
                  ? '工作区排序：手动排序（拖动工作区可调整顺序）'
                  : '工作区排序：最近执行（运行中的优先，其次按最近执行时间）',
                'aria-label': '工作区排序方式：' + (wsSortMode === 'manual' ? '手动排序' : '最近执行') + '，点击切换',
                'aria-haspopup': 'menu',
                'aria-expanded': menu && menu.kind === 'sort' ? 'true' : 'false',
                'data-wsplit-sort-btn': wsSortMode,
                onClick: function (ev) {
                  ev.stopPropagation()
                  if (menu && menu.kind === 'sort') { setMenu(null); return }
                  const rect = ev.currentTarget.getBoundingClientRect()
                  setMenu({ kind: 'sort', id: 'sort', x: rect.left, y: rect.bottom + 4 })
                },
              },
                h(Icon, { name: wsSortMode === 'manual' ? 'grip' : 'clock', size: 12 }),
                wsSortMode === 'manual' ? '手动排序' : '最近执行',
                h('span', { className: 'wsplit-sort-caret' }, h(Icon, { name: 'chevronDown', size: 10 }))
              ),
              totalRunning > 0 ? h('button', {
                type: 'button',
                className: 'wsplit-run-summary' + (runningOnly ? ' is-active' : ''),
                title: runningOnly ? '正在只看运行中的会话，点击显示全部' : '共有 ' + totalRunning + ' 个会话正在运行，点击只看运行中的会话',
                'aria-label': '正在运行的会话 ' + totalRunning + ' 个，点击' + (runningOnly ? '显示全部' : '只看运行中的会话'),
                'aria-pressed': runningOnly ? 'true' : 'false',
                'data-wsplit-running-filter': 'true',
                onClick: function () { setRunningOnly(function (v) { return !v }); setSessionLimit(SESSION_PAGE_SIZE) },
              },
                h('span', { className: 'wsplit-run-pulse' }),
                totalRunning + ' 运行中'
              ) : null
            ),
            h('button', {
              type: 'button',
              className: 'wsplit-icon-btn',
              title: '添加工作区',
              'aria-label': '添加工作区',
              'data-wsplit-add-workspace': 'true',
              onClick: function () { api.addWorkspace() },
            }, h(PlusIcon))
          ),
          h('div', { className: 'wsplit-search-wrap' },
            h('span', { className: 'wsplit-search-icon' }, h(Icon, { name: 'search', size: 14 })),
            h('input', {
              type: 'text',
              className: 'wsplit-search-input',
              placeholder: '搜索工作区或会话',
              'aria-label': '搜索工作区或会话',
              'data-wsplit-search': 'true',
              spellCheck: false,
              value: query,
              onChange: function (ev) { setQuery(ev.target.value) },
              onKeyDown: function (ev) { if (ev.key === 'Escape' && query) { ev.stopPropagation(); setQuery('') } },
            }),
            query ? h('button', {
              type: 'button',
              className: 'wsplit-search-clear',
              title: '清空搜索',
              'aria-label': '清空搜索',
              'data-wsplit-search-clear': 'true',
              onClick: function () { setQuery('') },
            }, h(Icon, { name: 'close', size: 12 })) : null
          ),
          h('div', { className: 'wsplit-list-body', 'data-wsplit-list-body': 'true' }, listNode)
        )
      )

      const scopeTabsNode = h('div', {
        className: 'wsplit-mid-scopes',
        role: 'tablist',
        'aria-label': '会话筛选',
        'data-wsplit-session-scopes': 'true',
      },
        h('button', {
          type: 'button',
          role: 'tab',
          id: 'wsplit-session-scope-global',
          className: 'wsplit-scope-btn' + (isGlobalScope ? ' is-active' : ''),
          'aria-selected': isGlobalScope ? 'true' : 'false',
          'aria-controls': 'wsplit-sessions-panel',
          title: '显示所有工作区的会话，按时间从新到旧，每次最多 10 个',
          'data-wsplit-session-scope': 'global',
          onClick: function () { chooseSessionScope('global') },
        }, '全局'),
        h('button', {
          type: 'button',
          role: 'tab',
          id: 'wsplit-session-scope-workspace',
          className: 'wsplit-scope-btn' + (!isGlobalScope ? ' is-active' : ''),
          'aria-selected': !isGlobalScope ? 'true' : 'false',
          'aria-controls': 'wsplit-sessions-panel',
          title: '按工作区分组显示左侧选中的工作区：父工作区与每个子工作区各自按最近更新排列，普通会话每组默认显示 3 条',
          'data-wsplit-session-scope': 'workspace',
          onClick: function () { chooseSessionScope('workspace') },
        }, '工作区')
      )
      const midSubLabel = isGlobalScope
        ? ('全部工作区 · ' + globalSessions.length + ' 个会话')
        : (chosenLabel || '—')
      const midSubTitle = isGlobalScope
        ? '全部工作区的会话，按更新时间从新到旧'
        : (chosen && !chosen.pseudo && chosen.path ? chosen.path : '')
      const sessionsAriaLabel = isGlobalScope ? '全部工作区的会话' : ((chosenLabel || '') + ' 的会话')

      const middleNode = active && midOpen ? h('div', {
        className: 'wsplit-mid' + (dragId ? ' is-ws-dragging' : ''),
        'data-wsplit-mid': 'true',
        role: 'region',
        'aria-label': '会话',
        style: { left: left === null ? '-9999px' : left + 'px', visibility: left === null ? 'hidden' : 'visible' },
      },
        h('div', { className: 'wsplit-mid-head' },
          h('div', { className: 'wsplit-mid-headtext' },
            h('div', { className: 'wsplit-mid-title' }, '会话'),
            h('div', { className: 'wsplit-mid-sub', title: midSubTitle, 'data-wsplit-mid-sub': 'true' }, midSubLabel)
          ),
          h('button', {
            type: 'button',
            className: 'wsplit-icon-btn',
            title: chosen && !chosen.pseudo ? ('在「' + chosenLabel + '」新建会话') : '新建会话',
            'aria-label': '新建会话',
            'data-wsplit-new-session': 'true',
            disabled: !chosen || Boolean(chosen.pseudo),
            onClick: function () { if (chosen && !chosen.pseudo) api.startSession(chosen.workspaceId) },
          }, h(PlusIcon))
        ),
        scopeTabsNode,
        h('div', {
          className: 'wsplit-sessions',
          id: 'wsplit-sessions-panel',
          role: 'tabpanel',
          'aria-label': sessionsAriaLabel,
          'data-wsplit-sessions-scope': sessionScope,
          'data-wsplit-sessions-total': String(shownCount),
          'data-wsplit-sessions-visible': String(visibleCount),
          'data-wsplit-workspace-groups': isGlobalScope ? undefined : String((showParentGroup && parentGroup ? 1 : 0) + childGroups.length),
        },
          sessionListNodes
        )
      ) : null

      function renderMenuItems(list) {
        return list.map(function (it) {
          if (it.sep) return h('div', { key: it.key || ('sep-' + it.sep), className: 'wsplit-menu-sep', role: 'separator' })
          return h('button', {
            key: it.id,
            type: 'button',
            role: it.checked === undefined ? 'menuitem' : 'menuitemradio',
            'aria-checked': it.checked === undefined ? undefined : (it.checked ? 'true' : 'false'),
            disabled: Boolean(it.disabled),
            className: 'wsplit-menu-item' + (it.danger ? ' is-danger' : ''),
            'data-wsplit-menu-action': it.id,
            onClick: function () { if (!it.disabled) it.run() },
          },
            it.icon ? h('span', { className: 'wsplit-menu-icon' }, h(Icon, { name: it.icon, size: 14 })) : null,
            h('span', { className: 'wsplit-menu-label' }, it.label)
          )
        })
      }

      let menuNode = null
      if (menu) {
        let list = null
        if (menu.kind === 'sort') {
          list = [
            {
              id: 'sort-recent',
              label: '按最近执行时间',
              icon: wsSortMode === 'recent' ? 'read' : 'clock',
              checked: wsSortMode === 'recent',
              run: function () { chooseWsSort('recent') },
            },
            {
              id: 'sort-manual',
              label: '手动排序（可拖动）',
              icon: wsSortMode === 'manual' ? 'read' : 'grip',
              checked: wsSortMode === 'manual',
              run: function () { chooseWsSort('manual') },
            },
          ]
        } else if (menu.kind === 'session') {
          const s = byId[menu.id]
          if (s) {
            const pinned = pinnedSet.has(s.id)
            const archived = archivedSet.has(s.id)
            const status = statusMap ? statusMap.get(s.id) : null
            const unread = Boolean(status && status.completionUnread)
            list = []
            if (!archived) {
              list.push({
                id: 'pin',
                label: pinned ? '取消置顶' : '置顶会话',
                icon: 'pin',
                run: function () { doTogglePin(s) },
              })
            }
            list.push({
              id: 'rename',
              label: '重命名会话…',
              icon: 'edit',
              run: function () { askRenameSession(s) },
            })
            if (!archived) {
              list.push({
                id: 'read-state',
                label: unread ? '标为已读' : '标为未读',
                icon: unread ? 'read' : 'unread',
                run: function () { doToggleRead(s) },
              })
            }
            list.push({
              id: 'fork',
              label: '分叉会话',
              icon: 'fork',
              disabled: Boolean(s.blank),
              run: function () { doFork(s) },
            })
            list.push({
              id: 'copy',
              label: '复制会话 ID',
              icon: 'copy',
              run: function () { doCopy(s) },
            })
            list.push({ sep: true })
            list.push({
              id: 'archive',
              label: archived ? '取消归档' : '归档会话',
              icon: archived ? 'unarchive' : 'archive',
              disabled: Boolean(s.blank) && !archived,
              run: function () { doArchive(s) },
            })
          }
        } else if (menu.kind === 'workspace') {
          const w = items.find(function (x) { return x && x.workspaceId === menu.id })
          if (w) {
            const parentIdOfThis = hierarchy.parentOf.get(w.workspaceId) || null
            const memberIds = Array.isArray(w.sessionIds) ? w.sessionIds : EMPTY_LIST
            let archivable = 0
            for (let i = 0; i < memberIds.length; i += 1) {
              const s = byId[memberIds[i]]
              if (s && isOrdinary(s) && !archivedSet.has(memberIds[i])) archivable += 1
            }
            list = [
              {
                id: 'new-session',
                label: '在此新建会话',
                icon: 'plus',
                run: function () { setMenu(null); api.startSession(w.workspaceId) },
              },
              ...(parentIdOfThis ? [{
                id: 'copy-workspace-path',
                label: '复制文件夹路径',
                icon: 'copy',
                disabled: !(typeof w.path === 'string' && w.path.length > 0),
                run: function () { doCopyWorkspacePath(w) },
              }] : []),
              ...(parentIdOfThis ? [{
                id: 'detach-subworkspace',
                label: '移出父工作区（变为一级）',
                icon: 'chevronRight',
                run: function () { doDetachSubWorkspace(w.workspaceId) },
              }] : [{
                id: 'new-subworkspace',
                label: '添加子工作区…',
                icon: 'folderPlus',
                run: function () { openDialog({ type: 'new-subworkspace', id: w.workspaceId, input: '', placeholder: '新建文件夹名称' }) },
              }]),
              { sep: true },
              {
                id: 'rename',
                label: '重命名工作区…',
                icon: 'edit',
                run: function () { askRenameWorkspace(w) },
              },
              {
                id: 'archive-all',
                label: '归档全部会话',
                icon: 'archive',
                disabled: archivable === 0,
                run: function () { openDialog({ type: 'archive-all', id: w.workspaceId, label: labelOfWorkspace(w) }) },
              },
              { sep: true },
              {
                id: 'delete',
                label: '删除工作区…',
                icon: 'trash',
                danger: true,
                run: function () { openDialog({ type: 'delete-workspace', id: w.workspaceId, label: labelOfWorkspace(w) }) },
              },
            ]
          }
        }
        if (list) {
          const vw = typeof window === 'undefined' ? 1920 : window.innerWidth
          const vh = typeof window === 'undefined' ? 1080 : window.innerHeight
          const estimatedHeight = list.length * 32 + 12
          const x = Math.max(8, Math.min(menu.x, vw - 192 - 8))
          const y = Math.max(8, Math.min(menu.y, vh - estimatedHeight - 8))
          menuNode = h('div', {
            ref: menuRef,
            className: 'wsplit-menu',
            role: 'menu',
            'data-wsplit-menu': menu.kind,
            style: { left: x + 'px', top: y + 'px' },
          }, renderMenuItems(list))
        }
      }

      let dialogNode = null
      if (dialog) {
        let title = ''
        let desc = ''
        let note = ''
        let confirmLabel = '确定'
        let danger = false
        let inputMode = false
        let placeholder = ''
        if (dialog.type === 'rename-workspace') {
          const w = items.find(function (x) { return x && x.workspaceId === dialog.id })
          if (w) {
            title = '重命名工作区'
            desc = '给这个工作区起一个更容易辨认的名称。'
            inputMode = true
            placeholder = '工作区名称'
            confirmLabel = '保存'
          }
        } else if (dialog.type === 'new-subworkspace') {
          const parent = hierarchy.byId.get(dialog.id)
          if (parent) {
            const childCount = (hierarchy.childrenIds.get(parent.workspaceId) || EMPTY_LIST).length
            title = '添加子工作区'
            desc = '从「' + treeLabelOf(parent) + '」的目录里选择已有文件夹，或在下面新建一个文件夹。只支持两级。'
            note = '父目录：' + parent.path + (childCount > 0 ? '（当前已有 ' + childCount + ' 个直接子工作区）' : '')
            inputMode = true
            placeholder = '新建文件夹名称'
            confirmLabel = '添加'
          }
        } else if (dialog.type === 'rename-session') {
          const s = byId[dialog.id]
          if (s) {
            title = '重命名会话'
            desc = '设置后，这个名称会成为会话的固定标题。'
            inputMode = true
            placeholder = '会话名称'
            confirmLabel = '保存'
          }
        } else if (dialog.type === 'delete-workspace') {
          const w = items.find(function (x) { return x && x.workspaceId === dialog.id })
          if (w) {
            const childCount = (hierarchy.childrenIds.get(dialog.id) || EMPTY_LIST).length
            title = '删除工作区'
            desc = '确定要删除工作区「' + labelOfWorkspace(w) + '」吗？'
            note = '只会从侧栏移除这个工作区登记，不会删除本地文件；其中的会话记录也不会被删除。'
              + (childCount > 0 ? '它下面的 ' + childCount + ' 个直接子工作区会提升为一级工作区，不会被删除。' : '')
            confirmLabel = '删除工作区'
            danger = true
          }
        } else if (dialog.type === 'archive-running') {
          title = '停止运行并归档？'
          desc = '会话「' + (dialog.title || '') + '」正在运行。归档前需要先停止它正在进行的回答或任务。'
          confirmLabel = '停止并归档'
          danger = true
        } else if (dialog.type === 'archive-all') {
          const w = items.find(function (x) { return x && x.workspaceId === dialog.id })
          if (w) {
            title = '归档全部会话'
            desc = '将归档工作区「' + labelOfWorkspace(w) + '」中的全部会话。'
            note = '归档后仍可通过搜索找到这些会话，并在右键菜单中取消归档。'
            confirmLabel = '全部归档'
          }
        }
        let pickerNode = null
        let dialogConfirmLabel = confirmLabel
        if (dialog.type === 'new-subworkspace') {
          const parent = hierarchy.byId.get(dialog.id)
          if (parent) {
            const childSet = new Set(hierarchy.childrenIds.get(parent.workspaceId) || EMPTY_LIST)
            const rows = dirEntries.map(function (entry) {
              const isDir = entry.kind === 'dir'
              const entryPath = childPathOf(parent.path, entry.name)
              const key = normalizePathKey(entryPath)
              let existing = null
              for (let i = 0; i < items.length; i += 1) {
                if (items[i] && normalizePathKey(items[i].path) === key) { existing = items[i]; break }
              }
              const alreadyChild = Boolean(existing && childSet.has(existing.workspaceId))
              const hasKids = Boolean(existing && (hierarchy.childrenIds.get(existing.workspaceId) || EMPTY_LIST).length > 0)
              const disabled = !isDir || alreadyChild || hasKids
              const picked = dialogPick === entry.name
              let tag = ''
              if (!isDir) tag = '文件'
              else if (alreadyChild) tag = '已在此处'
              else if (hasKids) tag = '含子工作区'
              else if (existing) tag = '将移动到此'
              return h('button', {
                key: entry.kind + ':' + entry.name,
                type: 'button',
                className: 'wsplit-pick-item' + (isDir ? ' is-dir' : ' is-file') + (picked ? ' is-picked' : '') + (disabled ? ' is-disabled' : ''),
                disabled: disabled,
                role: 'option',
                'aria-selected': picked ? 'true' : 'false',
                'data-wsplit-pick': entry.name,
                'data-wsplit-pick-kind': entry.kind,
                title: isDir ? (tag || ('选择文件夹「' + entry.name + '」')) : '普通文件不能登记为 DSH 工作区，请选择文件夹',
                onClick: function () {
                  if (disabled) return
                  setDialogPick(entry.name)
                  setDialogText('')
                },
              },
                h('span', { className: 'wsplit-pick-icon' }, h(Icon, { name: isDir ? 'folder' : 'file', size: 14 })),
                h('span', { className: 'wsplit-pick-name' }, entry.name),
                tag ? h('span', { className: 'wsplit-pick-tag' }, tag) : null
              )
            })
            pickerNode = h('div', { className: 'wsplit-pick', 'data-wsplit-picker': parent.workspaceId },
              h('div', { className: 'wsplit-pick-head' },
                h('span', null, '目录内容'),
                h('span', { className: 'wsplit-pick-count' }, dirLoading ? '读取中…' : (dirError ? '' : dirEntries.length + ' 项'))
              ),
              h('div', { className: 'wsplit-pick-list', role: 'listbox', 'aria-label': '父目录下的文件夹和文件' },
                dirLoading
                  ? h('div', { className: 'wsplit-pick-empty' }, '正在读取目录…')
                  : (dirError
                    ? h('div', { className: 'wsplit-pick-empty is-error' }, dirError)
                    : (rows.length > 0 ? rows : h('div', { className: 'wsplit-pick-empty' }, '目录下还没有子文件夹或文件')))
              ),
              dirTruncated ? h('div', { className: 'wsplit-pick-hint' }, '条目较多，仅显示前 500 项') : null,
              h('div', { className: 'wsplit-pick-newlabel' }, dialogPick ? '已选文件夹「' + dialogPick + '」。也可以在下面新建一个文件夹：' : '或者直接在下面新建一个文件夹：')
            )
            dialogConfirmLabel = dialogPick ? '添加所选文件夹' : '新建并添加'
          }
        }
        if (title) {
          const canSubmit = dialog.type === 'new-subworkspace'
            ? (Boolean(dialogPick) || dialogText.trim().length > 0)
            : (!inputMode || dialogText.trim().length > 0)
          dialogNode = h('div', {
            className: 'wsplit-modal-mask',
            role: 'presentation',
            'data-wsplit-dialog': dialog.type,
            onMouseDown: function (ev) { if (ev.target === ev.currentTarget) setDialog(null) },
          },
            h('form', {
              className: 'wsplit-dialog',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': title,
              onSubmit: submitDialog,
            },
              h('div', { className: 'wsplit-dialog-title' }, title),
              desc ? h('div', { className: 'wsplit-dialog-desc' }, desc) : null,
              pickerNode,
              inputMode ? h('input', {
                type: 'text',
                className: 'wsplit-dialog-input',
                value: dialogText,
                placeholder: placeholder,
                autoFocus: true,
                maxLength: 120,
                spellCheck: false,
                'data-wsplit-dialog-input': 'true',
                onChange: function (ev) {
                  setDialogText(ev.target.value)
                  if (ev.target.value.trim() && dialogPick) setDialogPick(null)
                },
              }) : null,
              note ? h('div', { className: 'wsplit-dialog-note' }, note) : null,
              h('div', { className: 'wsplit-dialog-actions' },
                h('button', {
                  type: 'button',
                  className: 'wsplit-btn',
                  'data-wsplit-dialog-cancel': 'true',
                  onClick: function () { setDialog(null) },
                }, '取消'),
                h('button', {
                  type: 'submit',
                  className: 'wsplit-btn ' + (danger ? 'is-danger' : 'is-primary'),
                  'data-wsplit-dialog-confirm': 'true',
                  disabled: !canSubmit,
                }, dialogConfirmLabel)
              )
            )
          )
        }
      }

      const toastNode = toast ? h('div', {
        className: 'wsplit-toast' + (toast.tone === 'error' ? ' is-error' : (toast.tone === 'success' ? ' is-success' : '')),
        role: 'status',
        'aria-live': 'polite',
        'data-wsplit-toast': toast.tone || 'info',
      }, toast.message) : null

      return h(React.Fragment, null, h('style', null, CSS), leftNode, middleNode, menuNode, dialogNode, toastNode)
    }

    return {
      inject: ['slots', 'layout', 'uiWorkspace', 'workspaces', 'sessions', 'uiSession', 'uiSession.sessionStatus'],
      apply(ctx) {
        const api = makeApi(ctx)
        function Root(props) {
          return h(WorkspaceSplit, Object.assign({}, props, { api: api }))
        }
        ctx.slots.inject('sidebar.workspaces', function () {
          return ctx.slots.register({ name: 'sidebar.workspaces', priority: -100 }, Root)
        })
      },
    }
  },
})
