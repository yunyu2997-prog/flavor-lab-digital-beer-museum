import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, relative, isAbsolute, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beers } from '../src/data/beerMuseumData.js'
import { questionBank, personalities } from '../src/data/beerMbti.js'
import { brewRegions, brewStyles } from '../src/data/brewGame.js'
import { ApiError } from './validate.mjs'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const schemaVersion = 1
export function databasePath(env = process.env, dev = false) {
  const file = resolve(root, env.MUSEUM_DB || (dev ? 'var/development.sqlite' : 'var/museum.sqlite'))
  for (const dir of ['public', 'dist', 'src', 'portable']) {
    const from = relative(resolve(root, dir), file)
    if (!isAbsolute(from) && from !== '..' && !from.startsWith('..' + sep))
      throw Error('数据库必须存放在静态资源目录以外。')
  }
  return file
}
export function transaction(db, work, write = true) {
  db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
  try {
    const value = work()
    db.exec('COMMIT')
    return value
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK')
    throw error
  }
}
function seed(db) {
  const beer = db.prepare(
    'INSERT INTO beers VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET position=excluded.position,name=excluded.name,body=excluded.body'
  )
  const brand = db.prepare(
    'INSERT INTO brands VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET beer_id=excluded.beer_id,position=excluded.position,name=excluded.name,benchmark=excluded.benchmark,body=excluded.body'
  )
  beers.forEach(({ iconicBrands, ...b }, i) => {
    beer.run(b.id, i, b.name, JSON.stringify(b))
    iconicBrands.forEach((v, pos) =>
      brand.run(v.id, b.id, pos, v.name, JSON.stringify(v.benchmark), JSON.stringify(v))
    )
  })
  const q = db.prepare(
    'INSERT INTO questions VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET position=excluded.position,axis=excluded.axis,body=excluded.body'
  )
  questionBank.forEach((v, i) => q.run(v.id, i, v.axis, JSON.stringify(v)))
  const p = db.prepare(
    'INSERT INTO personalities VALUES(?,?,?,?) ON CONFLICT(code) DO UPDATE SET position=excluded.position,title=excluded.title,body=excluded.body'
  )
  personalities.forEach((v, i) => p.run(v.code, i, v.title, JSON.stringify(v)))
  for (const [table, items] of [
    ['brew_regions', brewRegions],
    ['brew_styles', brewStyles],
  ]) {
    const item = db.prepare(
      'INSERT INTO ' + table + ' VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body'
    )
    for (const entry of items) item.run(entry.id, JSON.stringify(entry))
  }
}
export function openDatabase(file = databasePath()) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file, { allowExtension: false })
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;')
    const current = db.prepare('PRAGMA user_version').get().user_version
    const occupied = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' LIMIT 1").get()
    if (
      current > schemaVersion ||
      (occupied && !db.prepare("SELECT 1 FROM sqlite_master WHERE name='schema_migrations'").get())
    )
      throw Error('数据库版本过新或文件并非本馆数据库，已取消启动。')
    db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;')
    transaction(db, () => {
      if (current === 0) {
        db.exec(readFileSync(new URL('./migrations/001_init.sql', import.meta.url), 'utf8'))
        db.prepare('INSERT INTO schema_migrations VALUES(?,?)').run(1, Date.now())
        db.exec('PRAGMA user_version=1')
      }
      seed(db)
      db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(Date.now())
    })
    return db
  } catch (err) {
    db.close()
    throw err
  }
}

export function catalog(db) {
  const rows = db
    .prepare('SELECT body FROM beers ORDER BY position')
    .all()
    .map((row) => JSON.parse(row.body))
  const brands = db.prepare('SELECT body FROM brands WHERE beer_id=? ORDER BY position')
  return rows.map((item) => ({
    ...item,
    iconicBrands: brands.all(item.id).map((row) => JSON.parse(row.body)),
  }))
}
export function loadArchive(db, id) {
  const profile = db.prepare('SELECT id,revision,entered,updated_at FROM archives WHERE id=?').get(id)
  if (!profile) throw new ApiError(401, 'expired', '存档会话已失效，请用恢复码重新连接。')
  const row = db.prepare('SELECT * FROM quiz_results WHERE archive_id=?').get(id)
  const mbti = row
    ? {
        version: 2,
        code: row.code,
        questionIds: JSON.parse(row.question_ids),
        answers: JSON.parse(row.answers),
      }
    : null
  const records = {}
  for (const r of db.prepare('SELECT * FROM cellar_entries WHERE archive_id=? ORDER BY position').all(id)) {
    const entry = { status: r.status }
    if (r.rating !== null) entry.rating = r.rating
    if (r.note !== null) entry.note = r.note
    if (r.scene !== null) entry.scene = r.scene
    if (r.tasting_date !== null) entry.updatedAt = r.tasting_date
    records[r.brand_id] = entry
  }
  const unlocked = db
    .prepare('SELECT award FROM milestones WHERE archive_id=? ORDER BY position')
    .all(id)
    .map((r) => r.award)
  const log = db.prepare('SELECT body FROM brew_logs WHERE archive_id=?').get(id)
  const count = (table, column) =>
    Object.fromEntries(
      db
        .prepare('SELECT ' + column + ' AS key,votes FROM ' + table + ' WHERE archive_id=?')
        .all(id)
        .map((r) => [r.key, r.votes])
    )
  return {
    id,
    revision: profile.revision,
    updatedAt: profile.updated_at,
    data: {
      version: 1,
      entered: !!profile.entered,
      mbti,
      cellar: { version: 1, records },
      milestones: { version: 1, unlocked },
      brewlog: JSON.parse(log.body),
      votes: { styles: count('style_counts', 'beer_id'), brands: count('brand_counts', 'brand_id') },
    },
  }
}

// 外层事务先核对存档身份和版本号，再整体更新。异常回滚后仍可读到完整的上一个版本。
export function replaceRows(db, id, { result, records, unlocked, log, styles, brands }) {
  for (const t of [
    'quiz_results',
    'cellar_entries',
    'milestones',
    'style_counts',
    'brand_counts',
    'brew_logs',
  ]) {
    db.prepare('DELETE FROM ' + t + ' WHERE archive_id=?').run(id)
  }
  if (result) {
    db.prepare('INSERT INTO quiz_results VALUES(?,?,?,?,?,?,?)').run(
      id,
      result.code,
      ...[result.questionIds, result.answers, result.totals, result.percentages, result.fingerprint].map(
        (v) => JSON.stringify(v)
      )
    )
  }
  const cellar = db.prepare('INSERT INTO cellar_entries VALUES(?,?,?,?,?,?,?,?)')
  Object.entries(records).forEach(([key, row], i) =>
    cellar.run(
      id,
      key,
      i,
      row.status,
      row.rating ?? null,
      row.note ?? null,
      row.scene ?? null,
      row.updatedAt ?? null
    )
  )
  const award = db.prepare('INSERT INTO milestones VALUES(?,?,?)')
  unlocked.forEach((key, i) => award.run(id, key, i))
  db.prepare('INSERT INTO brew_logs VALUES(?,?,?)').run(id, log.batchCount, JSON.stringify(log))
  for (const [table, counts] of [
    ['style_counts', styles],
    ['brand_counts', brands],
  ]) {
    const insert = db.prepare('INSERT INTO ' + table + ' VALUES(?,?,?)')
    for (const [key, n] of Object.entries(counts)) insert.run(id, key, n)
  }
}
export function totals(db) {
  const out = { styles: {}, brands: {} }
  for (const { scope, item_id, total } of db.prepare('SELECT * FROM vote_totals').all())
    out[scope][item_id] = total
  return out
}
export function recordVote(db, { eventId, beerId, brandId }) {
  return transaction(db, () => {
    const inserted = db
      .prepare('INSERT INTO vote_events VALUES(?,?,?,?) ON CONFLICT(event_id) DO NOTHING')
      .run(eventId, beerId, brandId, Date.now())
    if (!inserted.changes) {
      const prev = db.prepare('SELECT beer_id,brand_id FROM vote_events WHERE event_id=?').get(eventId)
      if (prev.beer_id !== beerId || prev.brand_id !== brandId)
        throw new ApiError(409, 'different_vote', '投票编号已被另一条记录使用。')
    }
    return { ...totals(db), accepted: !!inserted.changes }
  })
}
export function statistics(db) {
  const scalar = (sql) => db.prepare(sql).get().n
  return {
    schema: db.prepare('PRAGMA user_version').get().user_version,
    catalog: Object.fromEntries(
      ['beers', 'brands', 'questions', 'personalities', 'brew_regions', 'brew_styles'].map((t) => [
        t,
        scalar('SELECT COUNT(*) n FROM ' + t),
      ])
    ),
    archives: scalar('SELECT COUNT(*) n FROM archives'),
    quizTypes: Object.fromEntries(
      db
        .prepare('SELECT code,COUNT(*) n FROM quiz_results GROUP BY code ORDER BY code')
        .all()
        .map((r) => [r.code, r.n])
    ),
    cellarStatuses: Object.fromEntries(
      db
        .prepare('SELECT status,COUNT(*) n FROM cellar_entries GROUP BY status')
        .all()
        .map((r) => [r.status, r.n])
    ),
    batches: scalar('SELECT COALESCE(SUM(batch_count),0) n FROM brew_logs'),
    voteEvents: scalar('SELECT COUNT(*) n FROM vote_events'),
    votes: totals(db),
  }
}
