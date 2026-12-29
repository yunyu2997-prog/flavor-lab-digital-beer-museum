import './environment.mjs'
import { DatabaseSync, backup } from 'node:sqlite'
import { resolve, dirname, join } from 'node:path'
import { existsSync, chmodSync, mkdirSync, openSync, closeSync } from 'node:fs'
import {
  openDatabase,
  root,
  databasePath,
  statistics,
  schemaVersion,
  transaction,
  loadArchive,
} from './database.mjs'
import { validateArchive } from './validate.mjs'

function check(db) {
  const integrity = db.prepare('PRAGMA integrity_check').all()
  if (
    integrity.length !== 1 ||
    integrity[0].integrity_check !== 'ok' ||
    db.prepare('PRAGMA foreign_key_check').get()
  )
    throw Error('数据库完整性或外键检查失败。')
  if (db.prepare('PRAGMA user_version').get().user_version !== schemaVersion)
    throw Error('数据库版本不一致。')
  if (!db.prepare('SELECT version FROM schema_migrations WHERE version=?').get(schemaVersion))
    throw Error('未找到当前版本的迁移记录。')
  const count = db
    .prepare(
      `WITH counts(scope,item_id,total) AS (
   SELECT 'styles',beer_id,COUNT(*) FROM vote_events GROUP BY beer_id
   UNION ALL SELECT 'brands',brand_id,COUNT(*) FROM vote_events WHERE brand_id IS NOT NULL GROUP BY brand_id
 )
 SELECT count(*) n FROM counts FULL OUTER JOIN vote_totals USING(scope,item_id)
 WHERE counts.total IS NOT vote_totals.total`
    )
    .get()
  if (count.n) throw Error('投票事件与汇总不一致。')
  for (const row of db.prepare('SELECT id FROM archives').iterate()) {
    const data = loadArchive(db, row.id).data
    validateArchive(data)
  }
  return { integrity: 'ok', ...statistics(db) }
}
function read(file) {
  if (!existsSync(file)) throw Error('未找到数据库，请先运行 npm run db:init。')
  const db = new DatabaseSync(file, { readOnly: true, allowExtension: false })
  db.exec('PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;')
  return db
}
async function copy(source, target, restore) {
  databasePath({ MUSEUM_DB: target })
  if (existsSync(target)) throw Error('不覆盖已有文件。请选择一个新的目标路径。')
  const from = read(source)
  try {
    transaction(from, () => check(from), false)
    mkdirSync(dirname(target), { recursive: true, mode: 0o700 })
    closeSync(openSync(target, 'wx', 0o600))
    await backup(from, target)
  } finally {
    from.close()
  }
  const verified = new DatabaseSync(target, { allowExtension: false })
  try {
    verified.exec('PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON;')
    if (restore) verified.exec('DELETE FROM sessions')
    transaction(verified, () => check(verified), false)
    verified.exec('PRAGMA journal_mode=DELETE;')
  } finally {
    verified.close()
  }
  chmodSync(target, 0o600)
  console.log(restore ? '已恢复并撤销旧会话' : '备份已通过完整性检查', target)
}
async function run() {
  const [command, first, second] = process.argv.slice(2)
  const file = databasePath()
  if (command === 'backup') {
    const name = 'museum-' + new Date().toISOString().replace(/[:.]/g, '-') + '.sqlite'
    await copy(file, first ? resolve(first) : join(root, 'backups', name), false)
  } else if (command === 'restore') {
    if (!first) throw Error('用法 npm run db:restore -- <备份文件> [全新目标文件]')
    await copy(resolve(first), second ? resolve(second) : file, true)
  } else if (['init', 'check', 'stats'].includes(command)) {
    const db = command === 'init' ? openDatabase(file) : read(file)
    try {
      console.log(
        JSON.stringify(
          transaction(db, () => (command === 'stats' ? statistics(db) : check(db)), false),
          null,
          2
        )
      )
    } finally {
      db.close()
    }
  } else throw Error('使用 init、check、stats、backup 或 restore。')
}
run().catch((e) => {
  console.error('操作未完成', e.message)
  process.exitCode = 1
})
