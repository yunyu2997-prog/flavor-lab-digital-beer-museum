import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer, request as httpRequest } from 'node:http'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, readdirSync, unlinkSync, rmdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import {
  openDatabase,
  root,
  databasePath,
  statistics,
  catalog,
  recordVote,
  transaction,
} from '../server/database.mjs'
import { session, createArchive, login } from '../server/accounts.mjs'
import { apiFor, siteOrigin } from '../server/api.mjs'
import { emptyArchive } from '../src/cloud/snapshot.js'
import { questions, scoreQuiz, drawDeck } from '../src/data/beerMbti.js'
import { beers } from '../src/data/beerMuseumData.js'
import { logBrew, emptyBrewLog } from '../src/data/brewGame.js'
import { startingBrew } from '../src/data/brewing.js'

function example() {
  const data = emptyArchive()
  const { code, questionIds, answers } = scoreQuiz(questions.map((_, i) => i % 4))
  data.mbti = { version: 2, code, questionIds, answers }
  data.entered = true
  data.milestones.unlocked = ['ticket']
  data.cellar.records.urquell = {
    status: 2,
    rating: 4,
    scene: '烧烤局',
    note: '谷物清香，余味微苦。',
    updatedAt: '2026-08-09',
  }
  data.brewlog = logBrew(emptyBrewLog(), startingBrew, () => 0.6).log
  data.votes = { styles: { pilsner: 3 }, brands: { urquell: 2 } }
  return data
}
async function fixture(t, options = {}) {
  const db = openDatabase(':memory:')
  const web = createServer(apiFor(db, options))
  web.listen(0, '127.0.0.1')
  await once(web, 'listening')
  t.after(async () => {
    await new Promise((resolve) => web.close(resolve))
    db.close()
  })
  const port = web.address().port
  const origin = options.publicOrigin || 'http://127.0.0.1:' + port
  async function send(path, method = 'GET', body, cookie = '', extra = {}) {
    const raw = typeof body === 'string' ? body : JSON.stringify(body)
    const headers = {
      host: new URL(origin).host,
      origin,
      cookie,
      'x-museum-request': '1',
      'content-type': 'application/json',
      ...extra,
    }
    if (raw !== undefined) headers['content-length'] = Buffer.byteLength(raw)
    const res = await new Promise((resolve, reject) => {
      const req = httpRequest(
        { hostname: '127.0.0.1', port, path: '/api/v1' + path, method, headers },
        resolve
      )
      req.on('error', reject)
      req.end(raw)
    })
    let text = ''
    res.setEncoding('utf8')
    for await (const part of res) text += part
    const set = res.headers['set-cookie']?.[0] || ''
    assert.match(res.headers['cache-control'], /no-store/)
    return {
      status: res.statusCode,
      json: JSON.parse(text),
      headers: res.headers,
      set,
      cookie: set.split(';')[0],
    }
  }
  return { db, send }
}
const identity = ({ id, revision }) => ({ id, revision })

test('SQLite 建表、基础数据、外键、回滚与静态目录隔离', () => {
  const db = openDatabase(':memory:')
  try {
    assert.deepEqual(statistics(db).catalog, {
      beers: 8,
      brands: 22,
      questions: 32,
      personalities: 16,
      brew_regions: 6,
      brew_styles: 12,
    })
    assert.deepEqual(catalog(db), JSON.parse(JSON.stringify(beers)))
    assert.equal(db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1)
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1)
    assert.throws(
      () =>
        transaction(db, () => {
          const add = db.prepare('INSERT INTO vote_events VALUES(?,?,?,?)')
          add.run(randomUUID(), 'pilsner', 'urquell', Date.now())
          add.run(randomUUID(), 'pilsner', 'guinness', Date.now())
        }),
      /FOREIGN KEY/
    )
    assert.equal(statistics(db).voteEvents, 0)
    assert.deepEqual(statistics(db).votes, { brands: {}, styles: {} })
  } finally {
    db.close()
  }
  for (const name of ['src', 'dist', 'portable', 'public']) {
    assert.throws(() => databasePath({ MUSEUM_DB: 'var/../' + name + '/profile.sqlite' }))
  }
})
test('测评 API 使用实际题号复算，拒绝重复题、缺题和无效选项', async (t) => {
  const { send, db } = await fixture(t)
  const deck = drawDeck(
    questions.map((q) => q.id),
    () => 0.3
  )
  const questionIds = deck.map((q) => q.id),
    answers = deck.map((_, i) => i % 4)
  const res = await send('/quiz/score', 'POST', { questionIds, answers })
  assert.equal(res.status, 200)
  assert.deepEqual(res.json, scoreQuiz(answers, deck))
  assert.equal((await send('/quiz')).json.questions.length, 32)
  assert.equal((await send('/catalog')).json.beers.length, 8)
  assert.ok((await send('/buddy?a=INFP&b=ENTJ')).json.score >= 68)
  assert.equal((await send('/buddy?a=NO&b=ISTP')).status, 400)
  for (const body of [
    { answers, questionIds: questionIds.slice(1) },
    { answers, questionIds: questionIds.map(() => questionIds[0]) },
    { answers: answers.with(0, 4), questionIds },
    { answers, questionIds, code: 'INTJ' },
  ]) {
    assert.equal((await send('/quiz/score', 'POST', body)).status, 400)
  }
  assert.deepEqual(statistics(db).quizTypes, {})
})
test('跨设备读写和会话隔离，整份冲突检查，换码撤销、退出和级联删除', async (t) => {
  const { db, send } = await fixture(t)
  assert.equal((await send('/session')).json.archive, null)
  const data = example()
  const a = await send('/archives', 'POST', { data })
  assert.equal(a.status, 201)
  const { archive, code } = a.json
  assert.equal(archive.revision, 1)
  assert.deepEqual(archive.data, data)
  assert.match(a.set, /HttpOnly; SameSite=Strict/)
  assert.ok(!JSON.stringify(archive).includes(code))
  const status = (await send('/status', 'GET', undefined, a.cookie)).json.archive
  assert.deepEqual(Object.keys(status).sort(), ['id', 'revision', 'updatedAt'])
  assert.equal((await send('/archives', 'POST', { data }, a.cookie)).status, 409)
  const guest = await send('/archives', 'POST', { data: emptyArchive() })
  const b = await send('/session', 'POST', { code: code.toLowerCase() })
  assert.deepEqual(b.json.archive, archive)
  assert.notEqual(a.cookie, b.cookie)
  assert.equal((await send('/session', 'POST', { code }, guest.cookie)).status, 409)
  const changed = structuredClone(data)
  changed.cellar.records.urquell.note = '与原来的不同'
  const payload = { ...identity(archive), data: changed }
  for (const key of [guest.cookie, '']) {
    assert.equal((await send('/archive', 'PUT', payload, key)).status, 401)
  }
  const save = await send('/archive', 'PUT', payload, b.cookie)
  assert.equal(save.json.revision, 2)
  assert.equal((await send('/archive', 'PUT', payload, a.cookie)).status, 409)
  const latest = (await send('/session', 'GET', undefined, a.cookie)).json.archive
  assert.deepEqual(latest.data, changed)
  assert.deepEqual(
    (await send('/session', 'GET', undefined, guest.cookie)).json.archive.data,
    emptyArchive()
  )
  assert.equal((await send('/archive/key', 'POST', identity(archive), a.cookie)).status, 409)
  const next = await send('/archive/key', 'POST', identity(latest), a.cookie)
  assert.ok(next.cookie && next.json.code !== code)
  for (const cookie of [a.cookie, b.cookie])
    assert.equal((await send('/session', 'GET', undefined, cookie)).json.archive, null)
  assert.equal((await send('/session', 'POST', { code })).status, 401)
  const d = await send('/session', 'POST', { code: next.json.code })
  assert.deepEqual(d.json.archive, latest)
  assert.equal((await send('/session', 'DELETE', { id: archive.id }, d.cookie)).status, 200)
  assert.equal((await send('/session', 'GET', undefined, d.cookie)).json.archive, null)
  assert.equal((await send('/archive', 'DELETE', { ...identity(latest), code }, next.cookie)).status, 401)
  recordVote(db, { eventId: randomUUID(), beerId: 'pilsner', brandId: 'urquell' })
  assert.equal(
    (await send('/archive', 'DELETE', { ...identity(latest), code: next.json.code }, next.cookie)).status,
    200
  )
  const stats = statistics(db)
  assert.equal(stats.archives, 1)
  assert.deepEqual(stats.quizTypes, {})
  assert.deepEqual(stats.cellarStatuses, {})
  assert.equal(stats.batches, 0)
  assert.equal(stats.voteEvents, 1)
  for (const table of [
    'sessions',
    'quiz_results',
    'cellar_entries',
    'milestones',
    'brew_logs',
    'style_counts',
    'brand_counts',
  ])
    assert.equal(db.prepare('SELECT COUNT(*) n FROM ' + table + ' WHERE archive_id=?').get(archive.id).n, 0)
})
test('拒绝异常整档，失败后版本和旧记录不变', async (t) => {
  const { send } = await fixture(t)
  const data = example()
  const a = await send('/archives', 'POST', { data })
  const { archive } = a.json
  const invalid = [
    (d) => {
      d.version = 2
    },
    (d) => {
      d.extra = true
    },
    (d) => {
      d.mbti.code = 'INFP'
    },
    (d) => {
      d.mbti.answers[0] = '1'
    },
    (d) => {
      d.cellar.records.urquell.rating = 7
    },
    (d) => {
      d.cellar.records.urquell.updatedAt = '2026-02-30'
    },
    (d) => {
      d.milestones.unlocked = ['unknown']
    },
    (d) => {
      d.brewlog.batchCount = -1
    },
    (d) => {
      d.votes.brands.urquell = 6
    },
    (d) => {
      d.votes.styles.unknown = 3
    },
  ]
  for (const change of invalid) {
    const bad = structuredClone(data)
    change(bad)
    const out = await send('/archive', 'PUT', { ...identity(archive), data: bad }, a.cookie)
    assert.equal(out.status, 400, change.toString())
  }
  assert.deepEqual((await send('/session', 'GET', undefined, a.cookie)).json.archive, archive)
})
test('公开票幂等，品牌和产区一次计数，旧个人票与匿名榜单分开', async (t) => {
  const { send, db } = await fixture(t)
  await send('/archives', 'POST', { data: example() })
  const vote = { eventId: randomUUID(), beerId: 'pilsner', brandId: 'urquell' }
  assert.deepEqual((await send('/votes')).json, { styles: {}, brands: {} })
  const [a, b] = await Promise.all([send('/votes', 'POST', vote), send('/votes', 'POST', vote)])
  assert.deepEqual([a.json.accepted, b.json.accepted].sort(), [false, true])
  assert.equal((await send('/votes', 'POST', { ...vote, brandId: 'budvar' })).status, 409)
  assert.equal((await send('/votes', 'POST', { ...vote, brandId: 'tsingtao' })).status, 400)
  await send('/votes', 'POST', { ...vote, eventId: randomUUID(), brandId: null })
  assert.equal(statistics(db).voteEvents, 2)
  assert.deepEqual((await send('/votes')).json, { styles: { pilsner: 2 }, brands: { urquell: 1 } })
})
test('正式站点的 HTTPS Cookie、来源校验、请求大小与限流', async (t) => {
  const { send } = await fixture(t, { publicOrigin: 'https://beer.example.test' })
  assert.throws(() => siteOrigin('https://beer.example.test/app'))
  const payload = { data: emptyArchive() }
  const account = await send('/archives', 'POST', payload)
  assert.match(
    account.set,
    /^__Host-museum=.*; Path=\/; HttpOnly; SameSite=Strict; Max-Age=7776000; Secure$/
  )
  for (const headers of [
    { origin: 'https://other.test' },
    { host: 'other.test' },
    { 'sec-fetch-site': 'cross-site' },
    { 'x-museum-request': '' },
  ]) {
    assert.equal((await send('/archives', 'POST', payload, '', headers)).status, 403)
  }
  assert.equal((await send('/votes', 'POST', 'oops')).status, 400)
  assert.equal((await send('/votes', 'POST', 'x'.repeat(128 * 1024 + 1))).status, 413)
  assert.equal((await send('/votes', 'POST', {}, '', { 'content-type': 'text/plain' })).status, 415)
  for (let i = 0; i < 6; i++) await send('/archives', 'POST', payload)
  const stop = await send('/archives', 'POST', payload)
  assert.equal(stop.status, 429)
  assert.ok(Number(stop.headers['retry-after']) > 0)
})
test('磁盘重启与在线一致性备份恢复，目标防覆盖，恢复后须重新登录', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'museum-test-'))
  t.after(() => {
    for (const file of readdirSync(dir)) unlinkSync(join(dir, file))
    rmdirSync(dir)
  })
  const source = join(dir, 'production.sqlite'),
    copy = join(dir, 'backup.sqlite'),
    restored = join(dir, 'restored.sqlite')
  const cmd = (...args) =>
    spawnSync(process.execPath, [join(root, 'server', 'admin.mjs'), ...args], {
      env: { ...process.env, MUSEUM_DB: source },
      encoding: 'utf8',
      windowsHide: true,
    })
  let db = openDatabase(source)
  const account = createArchive(db, null, { data: example() })
  const { token, body } = account
  try {
    recordVote(db, { eventId: randomUUID(), beerId: 'pilsner', brandId: 'urquell' })
    const backup = cmd('backup', copy)
    assert.equal(backup.status, 0, backup.stderr)
    assert.notEqual(cmd('backup', copy).status, 0)
    const report = cmd('stats')
    assert.ok(!report.stdout.includes(body.code) && !report.stdout.includes('谷物清香'))
    assert.equal(JSON.parse(report.stdout).batches, 1)
  } finally {
    db.close()
  }
  const disk = readFileSync(copy)
  assert.equal(disk.includes(token) || disk.includes(body.code), false)
  db = openDatabase(source)
  try {
    assert.deepEqual(session(db, token).archive, body.archive)
    assert.equal(statistics(db).catalog.brands, 22)
  } finally {
    db.close()
  }
  assert.equal(cmd('check').status, 0)
  assert.notEqual(cmd('restore', copy, source).status, 0)
  const recovered = cmd('restore', copy, restored)
  assert.equal(recovered.status, 0, recovered.stderr)
  db = openDatabase(restored)
  try {
    assert.equal(session(db, token).archive, null)
    assert.deepEqual(login(db, null, { code: body.code }).body.archive, body.archive)
    assert.equal(statistics(db).voteEvents, 1)
  } finally {
    db.close()
  }
})
