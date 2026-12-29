import test from 'node:test'
import assert from 'node:assert/strict'
import {
  allIds,
  points,
  maxScore,
  cellarKey,
  milestoneKey,
  withRecord,
  cellarStats,
  featuredNotes,
  earnedMilestones,
  achievements,
  parseBackup,
  exportCellar,
  readCellar,
  readMilestones,
  writeLocal,
} from '../src/data/cellar.js'

const fill = (ids, status) => Object.fromEntries(ids.map((id) => [id, { status }]))
test('22 个瓶盖只计当前等级，点亮从喝过开始，8 个展杯跨 3 洲，上限 110', () => {
  assert.equal(allIds.length, 22)
  assert.deepEqual(points, [0, 1, 3, 5])
  assert.equal(maxScore, 110)
  for (let i = 0; i < 4; i++) {
    const s = cellarStats(fill(allIds, i))
    assert.equal(s.score, points[i] * 22)
    assert.equal(s.lit, i >= 2 ? 22 : 0)
    assert.equal(s.wanted, i === 1 ? 22 : 0)
    assert.equal(s.repeat, i === 3 ? 22 : 0)
    assert.equal(s.regions.length, i >= 2 ? 8 : 0)
    assert.equal(s.continents.length, i >= 2 ? 3 : 0)
  }
  const a = withRecord({}, 'kirin', { status: 1 })
  const b = withRecord(a, 'kirin', { status: 3 })
  const c = withRecord(b, 'asahi', { status: 2 })
  const d = withRecord(c, 'sapporo', { status: 1 })
  assert.equal(cellarStats(a).score, 1)
  assert.equal(cellarStats(d).score, 9)
  assert.equal(cellarStats(d).lit, 2)
  assert.deepEqual(cellarStats(d).regions, ['japan'])
  assert.equal(cellarStats(withRecord(d, 'kirin', { status: 0 })).score, 4)
})
test('8 个成就逐一验证边界事件，种草不点亮，跨洲、修道院与半数品牌绝不计重', () => {
  assert.equal(achievements.length, 8)
  assert.deepEqual(earnedMilestones({}, ['fake', 'half']), [])
  for (const id of ['ticket', 'buddy', 'foam', 'hop']) assert.deepEqual(earnedMilestones({}, [id, id]), [id])
  const has = (v, id) => earnedMilestones(v).includes(id)
  assert.ok(!has(fill(['guinness', 'tsingtao', 'cantillon'], 1), 'bargain'))
  assert.ok(has(fill(['asahi', 'sapporo', 'kirin'], 1), 'bargain'))
  assert.ok(!has(fill(['westvleteren', 'chimay', 'rochefort'], 1), 'abbey'))
  assert.ok(!has(fill(['chimay', 'cantillon'], 2), 'abbey'))
  assert.ok(has(fill(['chimay', 'rochefort'], 2), 'abbey'))
  assert.ok(!has(fill(['asahi', 'urquell', 'kirin'], 2), 'global'))
  assert.ok(has(fill(['tsingtao', 'guinness', 'sierra'], 3), 'global'))
  assert.ok(!has(fill(allIds.slice(0, 10), 3), 'half'))
  assert.ok(has(fill(allIds.slice(0, 11), 2), 'half'))
  assert.deepEqual(
    earnedMilestones(fill(allIds, 3), ['ticket', 'hop', 'foam', 'buddy']),
    achievements.map((a) => a.id)
  )
})
test('完整 JSON 往返、可清空评分和场景，更新等级时保留笔记，旧记录不可变', () => {
  const before = withRecord(
    {},
    'tsingtao',
    { status: 2, note: '  蛤蜊配经典 <保留原文>  ', rating: 4, scene: '烧烤局' },
    '2024-02-29'
  )
  const after = withRecord(before, 'tsingtao', { status: 3, rating: undefined, scene: '' }, '2026-08-14')
  assert.deepEqual(after.tsingtao, { status: 3, note: '蛤蜊配经典 <保留原文>', updatedAt: '2026-08-14' })
  assert.equal(before.tsingtao.rating, 4)
  const json = exportCellar(before)
  const value = JSON.parse(json)
  assert.equal(value.version, 1)
  assert.deepEqual(parseBackup(json), before)
  assert.deepEqual(parseBackup('\uFEFF' + json), before)
  assert.deepEqual(readCellar({ getItem: (key) => (key === cellarKey ? json : null) }).records, before)
})
test('精选笔记只读点亮的瓶盖，优先日期和同日最后一次编辑，备份还原不打乱顺序', () => {
  const day = '2026-10-08'
  const first = withRecord({}, 'sapporo', { status: 2, note: '咸味毛豆' }, day)
  const second = withRecord(first, 'kirin', { status: 3, note: '烤鱼' }, day)
  const third = withRecord(second, 'asahi', { status: 2, note: '薄脆炸鸡' }, day)
  const reordered = withRecord(third, 'sapporo', { note: '盐水毛豆' }, day)
  const wanted = withRecord(reordered, 'urquell', { status: 1, note: '记得找棕瓶' }, '2026-10-09')
  const earlier = withRecord(wanted, 'chimay', { status: 3, note: '炖牛肉' }, '2026-10-07')
  assert.deepEqual(
    featuredNotes(parseBackup(exportCellar(earlier))).map(([id, r]) => [id, r.note]),
    [
      ['sapporo', '盐水毛豆'],
      ['asahi', '薄脆炸鸡'],
    ]
  )
  assert.deepEqual(
    featuredNotes(withRecord(earlier, 'asahi', { note: '   ' }, day)).map(([id]) => id),
    ['sapporo', 'kirin']
  )
})
test('备份严格校验及本地损坏隔离，禁止陌生键、标签越界、无效日期和超长内容', () => {
  const row = { status: 2 }
  const bad = [
    null,
    [],
    {},
    { version: 2, records: {} },
    { version: 1, records: [] },
    { version: 1, records: { unlisted: row } },
    { version: 1, records: {}, extra: true },
  ]
  for (const r of [
    null,
    false,
    {},
    [],
    { status: '1' },
    { status: 1.5 },
    { status: 4 },
    { status: -1 },
    { ...row, rating: 0 },
    { ...row, rating: 6 },
    { ...row, rating: 1.5 },
    { ...row, scene: '家' },
    { ...row, note: 17 },
    { ...row, note: '\u0000' },
    { ...row, note: '字'.repeat(89) },
    { ...row, updatedAt: '2023-02-29' },
    { ...row, updatedAt: '2023-3-3' },
    { ...row, extra: true },
  ])
    bad.push({ version: 1, records: { asahi: r } })
  for (const text of [
    ...bad.map((x) => JSON.stringify(x)),
    '-',
    '{"version":1,"records":{"__proto__":{"status":3}}}',
    ' '.repeat(70000),
  ])
    assert.throws(() => parseBackup(text))
  const raw = JSON.stringify({ version: 1, records: { urquell: row, asahi: { status: 5 } } })
  assert.throws(() => parseBackup(raw))
  assert.deepEqual(readCellar({ getItem: () => raw }), { records: { urquell: row }, damaged: true })
  assert.ok(readCellar({ getItem: () => '{' }).damaged)
  const blocked = {
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    },
  }
  assert.ok(readCellar(blocked).temporary)
  assert.deepEqual(readMilestones(blocked), [])
  assert.equal(writeLocal(cellarKey, '{}', blocked), false)
  assert.deepEqual(
    readMilestones({
      getItem: (k) =>
        k === milestoneKey ? JSON.stringify({ version: 1, unlocked: ['foam', 'foam', 'invalid'] }) : null,
    }),
    ['foam']
  )
})
