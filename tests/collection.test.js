import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beers, byId, fermentationGroups, specimen } from '../src/data/beerMuseumData.js'
import { readRoute, hashFor } from '../src/data/routes.js'
import { shortest, pointAt, pointOnArc, makePassage, passages, placeLabels } from '../src/scene/geography.js'
import {
  brands,
  rankings,
  passport,
  castVote,
  styleKey,
  brandKey,
  loadVotes,
  emptyVotes,
} from '../src/data/votes.js'
import { additions, yeastAt, mashAt, maltAt } from '../src/data/brewing.js'

test('馆藏、年份、配方和插图都有有效的关联，品牌投票键不重用', () => {
  assert.equal(beers.length, 8)
  assert.equal(new Set(beers.map((b) => b.id)).size, beers.length)
  assert.equal(brands.length, 22)
  assert.equal(new Set(brands.map((i) => i.brand.id)).size, brands.length)
  for (const b of beers) {
    assert.ok(fermentationGroups.includes(b.fermentationType))
    assert.ok(b.temperatureBand[1] > b.temperatureBand[0] && b.turbidity >= 0 && b.turbidity <= 1)
    assert.ok(b.ogPlato > 0 && b.abv > 0 && b.srm > 0 && b.ibu >= 0)
    assert.match(b.srmColor, /^#[a-f0-9]{6}$/i)
    assert.ok(b.foamProfile.scienceNote.length > 20)
    assert.ok(b.storyChapters.length >= 3)
    assert.ok(b.water.level >= 1 && b.water.level <= 5)
    for (const label of ['yeastMechanism', 'colorAndMalt', 'waterChemistry', 'hopsProfile'])
      assert.ok(b.scienceDeepDive[label].length > 26)
    let year = 0
    for (const chapter of b.storyChapters) {
      assert.ok(chapter.year > year && chapter.story.length > 25, b.id + ' ' + chapter.title)
      assert.match(chapter.illustration, /^(book|city|abbey|harbor|glass|kettle|can|barrels|hops)$/)
      year = chapter.year
    }
    for (const b0 of b.iconicBrands) {
      assert.ok(b0.foundedYear > 1000 && b0.flagship && b0.name && b0.englishName && b0.flavor)
      assert.equal(b0.benchmark.length, 4)
    }
  }
  const kriek = specimen('lambic', 'kriek')
  assert.equal(kriek.id, byId.lambic.id)
  assert.notEqual(kriek.srmColor, byId.lambic.srmColor)
})

test('球面变换以北极为 +Y，日期变更线两侧走短弧', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' 和 ' + b)
  near(pointAt([0, 0])[2], 1)
  near(pointAt([0, 90])[0], 1)
  near(pointAt([90, 85])[1], 1)
  for (const b of beers) {
    const [x, y, z] = pointAt(b.coordinates)
    near(Math.hypot(x, y, z), 1)
    near((Math.asin(y) * 180) / Math.PI, b.coordinates[0])
    near((Math.atan2(x, z) * 180) / Math.PI, b.coordinates[1])
  }
  assert.equal(shortest(178 - -179), -3)
  assert.ok(pointOnArc([0, 178], [0, -178], 0.5)[2] < -1)
  assert.ok(pointOnArc([0, 0], [0, 180], 0.5).every(Number.isFinite))
  for (const r of passages) {
    const path = makePassage(r.stops)
    for (const p of path) assert.ok(Math.hypot(...p) >= 1 && Math.hypot(...p) < 1.2)
    assert.ok(Math.hypot(...path.at(-1)) < 1.004)
  }
})

test('五个密集的欧洲锚点在手机上也能单独点选，不把标牌的位移写回经纬度', () => {
  const points = beers
    .filter((b) => ['stout', 'quad', 'pilsner', 'lambic', 'weiss'].includes(b.id))
    .map((b) => ({
      id: b.id,
      city: b.city,
      depth: 3.9,
      x: 152 + (b.coordinates[1] - 7) * 1.6,
      y: 149 - (b.coordinates[0] - 50) * 2.2,
      visible: true,
    }))
  for (const p of points) {
    const tags = placeLabels(points, p.id, 306, 316)
    assert.equal(tags.length, 5)
    assert.equal(tags[0].id, p.id)
    for (const a of tags)
      for (const b of tags)
        if (a !== b)
          assert.ok(Math.abs(a.cx - b.cx) > (a.width + b.width) / 2 || Math.abs(a.cy - b.cy) > a.height)
  }
})

test('旧的酒杯、酒花与包装地址仍可直达，故事与品牌深链接能往返', () => {
  const old = readRoute('#/flavor?beer=stout&tab=story')
  assert.equal(beers[old.index].city, '都柏林')
  assert.equal(readRoute('#/atlas', old).index, old.index)
  assert.equal(readRoute('#/atlas?hop=saaz').view, 'aroma')
  assert.equal(readRoute('#/brewing?vessel=can').view, 'containers')
  assert.equal(readRoute('#/tavern?view=flight').view, 'flight')
  assert.equal(readRoute('#/flavor?beer=stout&brand=asahi').brand, '')
  assert.equal(readRoute('#/flavor?beer=stout&variant=kriek').variant, '')
  for (const s of [
    '#/flavor?beer=stout&brand=guinness',
    '#/atlas?beer=quad',
    '#/atlas?beer=ipa&hop=citra&view=specimen',
    '#/flavor?beer=lambic&tab=science&variant=kriek',
  ]) {
    assert.equal(hashFor(readRoute(s)), s)
  }
})

test('旧投票不虚构品牌偏好，异常值被忽略，品牌投票只记一次总票', () => {
  const store = new Map([
    [styleKey('pilsner'), '4'],
    [styleKey('ipa'), '-9'],
    [brandKey('asahi'), '1.2'],
    [brandKey('sierra'), 'NaN'],
  ])
  const old = loadVotes({ getItem: (key) => store.get(key) })
  assert.equal(passport(old).total, 4)
  assert.equal(old.brands.urquell, 0)
  assert.equal(old.brands.asahi, 0)
  let v = castVote(old, 'stout', 'guinness')
  assert.equal(v.styles.stout, 1)
  assert.equal(v.brands.guinness, 1)
  assert.equal(passport(v).total, 5)
  assert.equal(passport(v).process, '下发酵拉格')
  assert.equal(passport(v).brand.id, 'guinness')
  assert.equal(passport(v).preferred.id, 'pilsner')
  assert.strictEqual(castVote(v, 'stout', 'asahi'), v)
  assert.strictEqual(castVote(v, '__proto__'), v)
  assert.equal(passport(emptyVotes()), null)
  assert.equal(passport(castVote(emptyVotes(), 'china', 'great-leap')).process, '上发酵艾尔')
})

test('四维榜单允许重排，产区取均值而不是叠加品牌数量，基准票不能写进护照', () => {
  const v = emptyVotes()
  const first = [0, 1, 2, 3].map((i) => rankings(v, i)[0].id)
  assert.deepEqual(first, ['guinness', 'asahi', 'westvleteren', 'asahi'])
  const moved = castVote(castVote(v, 'pilsner', 'urquell'), 'pilsner', 'urquell')
  assert.ok(
    rankings(moved).findIndex((r) => r.id === 'urquell') < rankings(moved).findIndex((r) => r.id === 'paulaner')
  )
  const p = rankings(moved, 0, 'region').find((r) => r.id === 'pilsner')
  assert.equal(p.score, Math.round((884 + 674) / 2) + 2)
  assert.equal(passport(moved).total, 2)
  assert.ok(passport(moved).summary.includes('皮尔森欧克'))
})
test('温度和投花阶段控制相对趋势，各实验独立', () => {
  for (let i = 80; i <= 225; i++) assert.match(maltAt(i).color, /^#[0-9a-f]{6}$/)
  for (let i = 62; i < 68; i++) {
    assert.ok(mashAt(i).sugar > mashAt(i + 1).sugar)
    assert.ok(mashAt(i).dextrin < mashAt(i + 1).dextrin)
  }
  assert.ok(additions[0].bitter > additions[1].bitter && additions[1].bitter > additions[2].bitter)
  assert.ok(additions[0].aroma < additions[1].aroma && additions[1].aroma < additions[2].aroma)
  const cold = yeastAt(10),
    warm = yeastAt(20)
  for (const key of ['gas', 'ethanol', 'ester']) assert.ok(cold[key] < warm[key])
})
