import { archiveData, archiveStorage, emptyArchive } from './snapshot.js'

// 只有后端注入同站标记时才会创建此连接，独立 HTML 和纯静态站不探测 API。
export function transport(base) {
  if (base !== '/api/v1') throw Error('未识别的服务地址')
  return async (path, method = 'GET', body) => {
    const ctrl = new AbortController()
    const timeout = setTimeout(() => ctrl.abort(), method === 'GET' ? 5500 : 12000)
    try {
      const payload = body ? JSON.stringify(body) : undefined
      // 切到后台或关闭页面时，让小型存档提交有机会完成。超过浏览器限额的请求照常发送。
      const keepSave = path === '/archive' && method === 'PUT' && new Blob([payload]).size <= 60 * 1024
      const res = await fetch(base + path, {
        method,
        cache: 'no-store',
        credentials: path === '/votes' ? 'omit' : 'same-origin',
        headers: body ? { 'Content-Type': 'application/json', 'X-Museum-Request': '1' } : {},
        body: payload,
        signal: ctrl.signal,
        keepalive: keepSave || (method === 'POST' && path === '/votes'),
        redirect: 'error',
      })
      const data = await res.json()
      if (!res.ok)
        throw Object.assign(Error(data.message || '暂时无法完成操作。'), {
          code: data.error,
          number: res.status,
        })
      return data
    } catch (e) {
      if (e.number) throw e
      throw Object.assign(Error('未能连接博物馆服务器，请检查网络后重试。'), { code: 'network' })
    } finally {
      clearTimeout(timeout)
    }
  }
}

function attempt(fn) {
  try {
    return fn()
  } catch {
    return null
  }
}
const draftKey = (id) => 'beer-museum:pending:' + id
const hasProblem = (status) => ['conflict', 'expired', 'newer'].includes(status)
export function createArchiveClient(request, options = {}) {
  const cache = options.cache ?? attempt(() => window.sessionStorage)
  const guest = options.guest ?? attempt(() => window.localStorage)
  const subscribers = new Set()
  let tabs = null
  const broadcast = (kind) => attempt(() => tabs?.postMessage({ id: state.id, kind }))
  let state = {
    open: false,
    code: '',
    serial: 0,
    id: '',
    revision: 0,
    updatedAt: 0,
    status: 'guest',
    storage: undefined,
    dirty: false,
    publicVotes: null,
    voteIssue: false,
  }
  let saving = null,
    delay = null,
    retry = 0,
    serial = 0,
    edits = 0,
    order = 0,
    applied = 0,
    active = true,
    editing = false
  function change(patch) {
    state = { ...state, ...patch }
    for (const send of subscribers) send()
  }
  function saveDraft() {
    if (!state.id || !state.storage) return
    const { id, revision } = state
    attempt(() =>
      cache?.setItem(draftKey(id), JSON.stringify({ revision, data: archiveData(state.storage) }))
    )
  }
  function removeDraft(id) {
    attempt(() => cache?.removeItem(draftKey(id)))
  }
  function schedule(ms = 260) {
    clearTimeout(delay)
    if (!active || hasProblem(state.status)) return
    delay = setTimeout(() => {
      void flush()
    }, ms)
  }
  function edited(token) {
    if (token !== serial) return
    edits++
    // 一次品牌干杯会依次改两个键。等本轮同步写入结束再取完整快照。
    queueMicrotask(() => {
      if (token !== serial) return
      saveDraft()
      change({
        dirty: true,
        status: state.status === 'newer' ? 'conflict' : hasProblem(state.status) ? state.status : 'dirty',
      })
      schedule()
    })
  }
  function mount(archive, { code = '', discard = false, open = state.open } = {}) {
    clearTimeout(delay)
    const token = ++serial
    retry = 0
    edits = 0
    saving = null
    let dirty = false,
      storage,
      conflict = false
    const id = archive?.id || ''
    if (archive) {
      if (discard) removeDraft(id)
      const draft = attempt(() => JSON.parse(cache?.getItem(draftKey(id)) || 'null'))
      if (draft?.data?.version === 1) {
        storage = attempt(() => archiveStorage(draft.data, () => edited(token)))
        dirty = !!storage
        if (dirty && draft.revision !== archive.revision) {
          // 写入已成功但响应丢失时，避免把相同内容误报为冲突。
          if (
            JSON.stringify(archiveData(storage)) ===
            JSON.stringify(archiveData(archiveStorage(archive.data)))
          ) {
            removeDraft(id)
            dirty = false
          } else conflict = true
        }
      }
      storage ??= archiveStorage(archive.data, () => edited(token))
    }
    change({
      id,
      revision: archive?.revision || 0,
      updatedAt: archive?.updatedAt || 0,
      code,
      open,
      dirty,
      serial,
      storage,
      status: !archive ? 'guest' : conflict ? 'conflict' : dirty ? 'dirty' : 'clean',
      other: null,
    })
    if (dirty && !conflict) schedule()
  }
  // 登录失效后立即卸下私人页面。断网本身不会登出，待传改动仅在原标签页按存档 ID 隔离。
  function expired(removed = false) {
    if (!state.id) return
    if (removed) removeDraft(state.id)
    else if (state.dirty) saveDraft()
    mount(null, { open: !removed })
    if (!removed) change({ status: 'expired' })
  }
  async function boot() {
    try {
      mount((await request('/session')).archive)
    } catch {
      change({ status: 'offline' })
    }
  }
  async function flush() {
    clearTimeout(delay)
    if (saving) return saving
    if (!state.id || !state.dirty || hasProblem(state.status)) return !state.dirty
    const token = serial,
      version = edits
    const { id, revision, storage } = state
    change({ status: 'dirty' })
    saving = (async () => {
      try {
        const saved = await request('/archive', 'PUT', { id, revision, data: archiveData(storage) })
        if (token !== serial) return false
        retry = 0
        const more = version !== edits
        change({
          revision: saved.revision,
          updatedAt: saved.updatedAt,
          dirty: more,
          status: more ? 'dirty' : 'clean',
          other: null,
        })
        if (more) {
          saveDraft()
          schedule(50)
        } else removeDraft(id)
        return !more
      } catch (error) {
        if (token !== serial) return false
        if (error.number === 401) {
          expired()
          return false
        }
        const status = error.number === 409 ? 'conflict' : 'retry'
        change({ status, error: error.message })
        if (status === 'retry' && (!error.number || error.number >= 500 || error.number === 429))
          schedule(Math.min(60000, 2000 * 2 ** retry++))
        return false
      } finally {
        if (token === serial) saving = null
      }
    })()
    return saving
  }
  async function remote() {
    const token = serial
    const { archive } = await request('/session')
    if (token !== serial) throw Error('当前存档已经切换。')
    if (!archive || state.id !== archive.id) {
      expired()
      throw Error('登录状态已变化，请重新连接原来的存档。')
    }
    return archive
  }
  async function checkRemote(onEntry = false) {
    if (!state.id || saving || state.dirty || ['conflict', 'expired'].includes(state.status)) return
    const token = serial,
      revision = state.revision
    const unchanged = () => token === serial && !state.dirty && !saving && revision === state.revision
    const canLoad = () =>
      onEntry &&
      unchanged() &&
      !editing &&
      !state.open &&
      !globalThis.document?.querySelector('dialog[open],textarea:focus,input:focus')
    try {
      const { archive } = await request('/status')
      if (!unchanged()) return
      if (!archive || archive.id !== state.id) expired()
      else if (archive.revision !== state.revision) {
        if (canLoad()) {
          const next = await remote()
          if (canLoad()) {
            mount(next, { discard: true, open: false })
            return
          }
        }
        if (unchanged()) change({ status: 'newer', other: archive })
      }
      return true
    } catch {
      return false
    }
  }
  async function compare() {
    const archive = await remote()
    const describe = ({ id, revision, updatedAt, data }) => ({
      id,
      revision,
      updatedAt,
      entries: Object.keys(data.cellar.records).length,
      code: data.mbti?.code || '未测',
      batches: data.brewlog.batchCount,
      records: data.cellar.records,
      votes: Object.values(data.votes.styles).reduce((a, b) => a + b, 0),
      awards: data.milestones.unlocked.length,
    })
    const other = describe(archive)
    change({ other })
    return { other, local: describe({ ...state, data: archiveData(state.storage) }) }
  }
  async function resolveConflict(keep, displayed) {
    const archive = await remote()
    if (archive.revision !== displayed) throw Error('对方刚刚又做了修改，请重新核对版本。')
    if (keep === 'server') {
      mount(archive, { discard: true, open: false })
      return
    }
    change({ revision: archive.revision, dirty: true, status: 'dirty' })
    saveDraft()
    if (!(await flush())) throw Error('尚未保存，请再检查同步状态。')
  }
  async function ensureClean() {
    if (saving) await saving
    if (state.dirty && !(await flush())) throw Error('改动还未同步，请先处理同步提示。')
    if (hasProblem(state.status)) throw Error('请先处理存档更新。')
  }
  async function join(code) {
    const { archive } = await request('/session', 'POST', { code })
    mount(archive, { open: false })
  }
  async function create(includeGuest) {
    if (includeGuest && !guest) throw Error('浏览器无法读取本机记录，可以先建立空白存档。')
    const data = includeGuest ? archiveData(guest) : emptyArchive()
    const { archive, code } = await request('/archives', 'POST', { data })
    mount(archive, { code, open: true })
  }
  async function rotate() {
    await ensureClean()
    const result = await request('/archive/key', 'POST', { id: state.id, revision: state.revision })
    change({ code: result.code, open: true })
  }
  async function exit() {
    await ensureClean()
    await request('/session', 'DELETE', { id: state.id })
    broadcast('logout')
    removeDraft(state.id)
    mount(null, { open: false })
  }
  async function erase(code) {
    await ensureClean()
    await request('/archive', 'DELETE', { id: state.id, revision: state.revision, code })
    broadcast('erase')
    removeDraft(state.id)
    mount(null, { open: false })
  }
  async function refreshVotes() {
    const seq = ++order
    try {
      const { styles, brands } = await request('/votes')
      if (seq > applied) {
        applied = seq
        change({ publicVotes: { styles, brands } })
      }
    } catch {
      if (seq > applied) {
        applied = seq
        change({ publicVotes: null })
      }
    }
  }
  async function vote(beerId, brandId) {
    const eventId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
      n.toString(16).padStart(2, '0')
    ).join('')
    const seq = ++order
    const send = () => request('/votes', 'POST', { eventId, beerId, brandId: brandId || null })
    try {
      const { styles, brands } = await send().catch((err) => {
        if (err.code === 'network') return send()
        throw err
      })
      if (seq > applied) {
        applied = seq
        change({ publicVotes: { styles, brands }, voteIssue: false })
      }
    } catch {
      change({ voteIssue: true })
    }
  }
  function listen() {
    active = true
    tabs = attempt(() => new window.BroadcastChannel('beer-museum:session'))
    if (tabs)
      tabs.onmessage = ({ data }) => {
        if (data?.id && state.id === data.id && ['erase', 'logout'].includes(data.kind))
          expired(data.kind === 'erase')
      }
    const check = () => {
      if (document.hidden) {
        if (state.dirty) void flush()
        return
      }
      if (state.dirty) void flush()
      else void checkRemote()
    }
    const timer = setInterval(() => {
      if (!document.hidden) void checkRemote()
    }, 60000)
    const enter = (event) => {
      const page = (url) => new URL(url).hash.split('?')[0]
      if (page(event.oldURL) !== page(event.newURL)) void checkRemote(true)
    }
    window.addEventListener('hashchange', enter)
    window.addEventListener('online', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      active = false
      clearInterval(timer)
      clearTimeout(delay)
      tabs?.close()
      tabs = null
      window.removeEventListener('hashchange', enter)
      window.removeEventListener('online', check)
      document.removeEventListener('visibilitychange', check)
    }
  }
  return {
    get: () => state,
    setEditing: (value) => {
      editing = value
    },
    subscribe: (fn) => {
      subscribers.add(fn)
      return () => subscribers.delete(fn)
    },
    boot,
    listen,
    create,
    join,
    exit,
    rotate,
    erase,
    flush,
    checkRemote,
    compare,
    resolveConflict,
    refreshVotes,
    vote,
    panel: (open) => {
      change({
        open,
        code: open ? state.code : '',
        status: !open && state.status === 'expired' ? 'guest' : state.status,
      })
      if (open) void checkRemote()
    },
    forgetSession: () => mount(null, { open: false }),
    destroy: () => {
      active = false
      clearTimeout(delay)
      subscribers.clear()
    },
  }
}
