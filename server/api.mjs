import { score, ApiError, validateVote } from './validate.mjs'
import {
  session,
  sessionSeconds,
  createArchive,
  login,
  updateArchive,
  disconnect,
  rotateKey,
  erase,
} from './accounts.mjs'
import { catalog, recordVote, totals } from './database.mjs'
import { axes, levels, questions } from '../src/data/beerMbti.js'
import { compareBuddies } from '../src/data/beerBuddy.js'
import { cherryLambic } from '../src/data/beerMuseumData.js'
import { dimensions } from '../src/data/votes.js'

const bodyLimit = 128 * 1024
const writes = new Set(['POST', 'PUT', 'DELETE'])
async function readJSON(req) {
  if (req.headers['x-museum-request'] !== '1') throw new ApiError(403, 'request', '缺少同站请求标识。')
  if (
    req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json' ||
    req.headers['content-encoding']
  )
    throw new ApiError(415, 'format', '请提交 JSON 数据。')
  const large = () => new ApiError(413, 'size', '存档内容超过 128 KiB。')
  if (Number(req.headers['content-length']) > bodyLimit) throw large()
  let bytes = 0
  const parts = []
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > bodyLimit) throw large()
    parts.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8'))
  } catch {
    throw new ApiError(400, 'json', '无法解析 JSON。')
  }
}
const json = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
  })
  res.end(JSON.stringify(data))
}
const forbidden = () => new ApiError(403, 'origin', '此接口仅接受本站请求。')
export function siteOrigin(value) {
  if (!value) return null
  const url = new URL(value)
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw Error('PUBLIC_ORIGIN 应填写站点根地址，如 https://beer.example.com')
  return url
}
function checkSite(req, site) {
  const host = req.headers.host?.toLowerCase()
  if (!host || host.includes('/') || host.includes('\\') || host.includes('@')) throw forbidden()
  if (!site && !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(host)) throw forbidden()
  const expected = site?.origin ?? 'http://' + host
  if (site && host !== site.host.toLowerCase()) throw forbidden()
  const fetchSite = req.headers['sec-fetch-site']
  if (
    (req.headers.origin && req.headers.origin !== expected) ||
    (fetchSite && !['same-origin', 'none'].includes(fetchSite))
  )
    throw forbidden()
}
function limiter(trustProxy) {
  const buckets = new Map()
  const quotas = { create: 8, auth: 20, vote: 60, write: 180, read: 360 }
  return (req, path, res) => {
    const remote = req.socket.remoteAddress || 'local'
    const ip = (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || remote
    const type =
      req.method === 'GET'
        ? 'read'
        : path === '/archives'
          ? 'create'
          : path === '/votes'
            ? 'vote'
            : path === '/archive' && req.method === 'PUT'
              ? 'write'
              : 'auth'
    const key = type + ':' + ip
    const now = Date.now()
    let slot = buckets.get(key)
    if (!slot || slot.until <= now) {
      slot = { until: now + 60000, n: 0 }
      if (buckets.size >= 12000) {
        for (const [id, v] of buckets) if (v.until <= now) buckets.delete(id)
        if (buckets.size >= 12000) buckets.delete(buckets.keys().next().value)
      }
      buckets.set(key, slot)
    }
    if (++slot.n > quotas[type]) {
      res.setHeader('Retry-After', Math.max(1, Math.ceil((slot.until - now) / 1000)))
      throw new ApiError(429, 'rate', '操作较快，请稍后再试。')
    }
  }
}

export function apiFor(db, { publicOrigin, trustProxy = false } = {}) {
  const site = siteOrigin(publicOrigin)
  const secure = site?.protocol === 'https:'
  const cookie = secure ? '__Host-museum' : 'museum_session'
  const limit = limiter(trustProxy)
  function attach(res, result) {
    const lifetime = result.token ? sessionSeconds : 0
    res.setHeader(
      'Set-Cookie',
      cookie +
        '=' +
        result.token +
        '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
        lifetime +
        (secure ? '; Secure' : '')
    )
    return result.body
  }
  return async function api(req, res) {
    try {
      const url = new URL(req.url, 'http://localhost')
      if (req.method === 'GET' && url.pathname === '/api/health') {
        db.prepare('SELECT version FROM schema_migrations LIMIT 1').get()
        return json(res, 200, { ok: true })
      }
      if (!url.pathname.startsWith('/api/v1/')) throw new ApiError(404, 'missing', '接口不存在。')
      checkSite(req, site)
      const path = url.pathname.slice(7)
      limit(req, path, res)
      const body = writes.has(req.method) ? await readJSON(req) : null
      const token = req.headers.cookie
        ?.split(';')
        .map((pair) => pair.trim())
        .find((part) => part.startsWith(cookie + '='))
        ?.slice(cookie.length + 1)
      let result,
        status = 200
      switch (req.method + ' ' + path) {
        case 'GET /session':
          result = session(db, token)
          break
        case 'GET /status':
          result = session(db, token, true)
          break
        case 'POST /archives':
          result = attach(res, createArchive(db, token, body))
          status = 201
          break
        case 'POST /session':
          result = attach(res, login(db, token, body))
          break
        case 'DELETE /session':
          result = attach(res, disconnect(db, token, body))
          break
        case 'PUT /archive':
          result = updateArchive(db, token, body)
          break
        case 'POST /archive/key':
          result = attach(res, rotateKey(db, token, body))
          break
        case 'DELETE /archive':
          result = attach(res, erase(db, token, body))
          break
        case 'GET /votes':
          result = totals(db)
          break
        case 'POST /votes':
          result = recordVote(db, validateVote(body))
          break
        case 'GET /catalog':
          result = { beers: catalog(db), cherryLambic, dimensions }
          break
        case 'GET /quiz':
          result = {
            axes,
            levels,
            defaultDeck: questions.map((q) => q.id),
            questions: db
              .prepare('SELECT body FROM questions ORDER BY position')
              .all()
              .map((row) => JSON.parse(row.body)),
            personalities: db
              .prepare('SELECT body FROM personalities ORDER BY position')
              .all()
              .map((row) => JSON.parse(row.body)),
          }
          break
        case 'POST /quiz/score':
          result = score(body)
          break
        case 'GET /buddy':
          result = compareBuddies(url.searchParams.get('a'), url.searchParams.get('b'))
          if (!result) throw new ApiError(400, 'pair', '需要两个有效人格代码。')
          break
        default:
          throw new ApiError(404, 'missing', '接口不存在或请求方法不正确。')
      }
      return json(res, status, result)
    } catch (error) {
      if (res.destroyed || res.writableEnded) return
      if (error instanceof ApiError)
        return json(res, error.status, { error: error.code, message: error.message })
      console.error('Museum API error', error.code || error.name)
      return json(res, 500, { error: 'internal', message: '服务暂时不可用，请稍后重试。' })
    }
  }
}
