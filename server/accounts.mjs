import { randomBytes, createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { transaction, loadArchive, replaceRows } from './database.mjs'
import { ApiError, shape, revisionOf, validateArchive } from './validate.mjs'

const days = 90
export const sessionSeconds = days * 24 * 60 * 60
const digest = (value) => createHash('sha256').update(value).digest('hex')
const keyDigest = (code) => digest('archive:' + code)
const tokenDigest = (token) => digest('session:' + token)
const invalidKey = () => new ApiError(401, 'key', '恢复码不正确，请检查后再试。')
const expired = () => new ApiError(401, 'expired', '存档会话已过期，请重新连接。')
const changed = () => new ApiError(409, 'conflict', '另一台设备已更新存档，请选择要保留的版本。')
function normalized(value) {
  if (typeof value !== 'string' || value.length > 100) throw invalidKey()
  const key = value.replace(/[\s-]/g, '').toUpperCase()
  if (!/^DBM[0-9A-F]{40}$/.test(key)) throw invalidKey()
  return key
}
function issueKey() {
  const key = randomBytes(20).toString('hex').toUpperCase()
  const code = 'DBM-' + key.match(/.{5}/g).join('-')
  return { code, hash: keyDigest(normalized(code)) }
}
export function resolveSession(db, token) {
  if (!token || !/^[\w-]{43}$/.test(token)) return null
  return (
    db
      .prepare(
        'SELECT a.id,a.revision,a.updated_at AS updatedAt FROM sessions s JOIN archives a ON s.archive_id=a.id WHERE s.token_hash=? AND s.expires_at>?'
      )
      .get(tokenDigest(token), Date.now()) ?? null
  )
}
function owner(db, token, id) {
  const profile = resolveSession(db, token)
  if (!profile || profile.id !== id) throw expired()
  return profile
}
function attach(db, id) {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(now)
  db.prepare(
    'DELETE FROM sessions WHERE token_hash IN (SELECT token_hash FROM sessions WHERE archive_id=? ORDER BY created_at DESC LIMIT -1 OFFSET 9)'
  ).run(id)
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(
    tokenDigest(token),
    id,
    now,
    now + sessionSeconds * 1000
  )
  return token
}
export function session(db, token, short = false) {
  return transaction(
    db,
    () => {
      const row = resolveSession(db, token)
      return { archive: row && !short ? loadArchive(db, row.id) : row }
    },
    false
  )
}
export function createArchive(db, token, body) {
  shape(body, ['data'])
  const values = validateArchive(body.data)
  return transaction(db, () => {
    if (resolveSession(db, token)) throw new ApiError(409, 'connected', '此浏览器已有存档，请刷新后查看。')
    const { code, hash } = issueKey()
    const id = randomUUID(),
      now = Date.now()
    db.prepare('INSERT INTO archives VALUES(?,?,1,?,?,?)').run(id, hash, Number(values.entered), now, now)
    replaceRows(db, id, values)
    return { token: attach(db, id), body: { archive: loadArchive(db, id), code } }
  })
}
export function login(db, token, body) {
  shape(body, ['code'])
  const hash = keyDigest(normalized(body.code))
  return transaction(db, () => {
    const profile = db.prepare('SELECT id FROM archives WHERE key_hash=?').get(hash)
    if (!profile) throw invalidKey()
    const previous = resolveSession(db, token)
    if (previous && previous.id !== profile.id)
      throw new ApiError(409, 'connected', '此浏览器已连接其他存档，请退出后再试。')
    if (previous) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenDigest(token))
    return { token: attach(db, profile.id), body: { archive: loadArchive(db, profile.id) } }
  })
}
export function updateArchive(db, token, body) {
  shape(body, ['id', 'revision', 'data'])
  const { id } = body
  owner(db, token, id)
  const rev = revisionOf(body.revision)
  const values = validateArchive(body.data)
  return transaction(db, () => {
    owner(db, token, id)
    const now = Date.now()
    const updated = db
      .prepare('UPDATE archives SET revision=revision+1,entered=?,updated_at=? WHERE id=? AND revision=?')
      .run(Number(values.entered), now, id, rev)
    if (!updated.changes) throw changed()
    replaceRows(db, id, values)
    return { id, revision: rev + 1, updatedAt: now }
  })
}
export function disconnect(db, token, body) {
  shape(body, ['id'])
  const active = resolveSession(db, token)
  if (active && active.id !== body.id) throw expired()
  if (active) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(tokenDigest(token))
  return { token: '', body: { archive: null } }
}
export function rotateKey(db, token, body) {
  shape(body, ['id', 'revision'])
  return transaction(db, () => {
    const active = owner(db, token, body.id)
    if (active.revision !== revisionOf(body.revision)) throw changed()
    const { hash, code } = issueKey()
    db.prepare('UPDATE archives SET key_hash=? WHERE id=?').run(hash, active.id)
    db.prepare('DELETE FROM sessions WHERE archive_id=?').run(active.id)
    return { token: attach(db, active.id), body: { code } }
  })
}
export function erase(db, token, body) {
  shape(body, ['id', 'revision', 'code'])
  return transaction(db, () => {
    const active = owner(db, token, body.id)
    if (active.revision !== revisionOf(body.revision)) throw changed()
    const { key_hash } = db.prepare('SELECT key_hash FROM archives WHERE id=?').get(active.id)
    if (!timingSafeEqual(Buffer.from(key_hash), Buffer.from(keyDigest(normalized(body.code)))))
      throw invalidKey()
    db.prepare('DELETE FROM archives WHERE id=?').run(active.id)
    return { token: '', body: { archive: null } }
  })
}
