import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beers } from '../src/data/beers.js'
import { vessels } from '../src/data/containers.js'
import { hops, families, aromaValues, axes } from '../src/data/hops.js'
import { defaultTaste, matches, orderFlight } from '../src/data/flight.js'
import { createTouch, progress } from '../src/scene/touch.js'

test('从每款馆藏沿包装或酒花入口都能到达一条存在的记录', () => {
  for (const beer of beers) {
    const m = matches[beer.id]
    assert.ok(vessels.some((v) => v.id === m.vessel))
    assert.ok(hops.some((h) => h.id === m.hop))
  }
  for (const v of vessels) assert.ok(beers.some((b) => b.id === v.beer))
  assert.equal(new Set(families.flatMap((f) => f.pair)).size, 8)
  for (const [i, f] of families.entries())
    for (const id of f.pair) {
      const h = hops[id]
      assert.equal(h.family, i)
      assert.equal(h.profile.length, axes.length)
      assert.ok(h.profile.every((v) => Number.isFinite(v) && v >= 0 && v <= 5))
      assert.equal(aromaValues(h, 'cone')[4], 0)
      assert.ok(aromaValues(h, 'pale')[4] < aromaValues(h, 'dark')[4])
    }
})

test('连续揉搓可重叠三批粒子，松手后角速度、振幅归零，复位不会残留旧轨迹', () => {
  const t = createTouch()
  t.turn(0.47, -0.09, 0.062)
  for (let n = 0; n < 2; n++) {
    for (let frame = 0; frame < 25; frame++) progress(t, 1 / 60, true, false)
    t.activate()
  }
  assert.equal(t.release, 3)
  assert.ok(t.times.every((a) => a < 1))
  assert.ok(t.times[0] > t.times[1] && t.times[1] > t.times[2])
  for (let frame = 0; frame < 250; frame++) progress(t, 1 / 60, true, false)
  assert.equal(t.spread, 1)
  assert.ok(Math.abs(t.vx) < 0.001 && t.energy < 0.001)
  t.reset()
  assert.equal(t.energy, 0)
  assert.ok(t.times.every((a) => a > 5))
  progress(t, 0.01, false, true)
  assert.equal(t.spread, 0)
})

test('八杯均可被匹配为首选，干杯的影响必须由访客主动开启且有上限', () => {
  for (const beer of beers) {
    const list = orderFlight({ ...defaultTaste, body: matches[beer.id].body, ibu: beer.ibu })
    assert.equal(list[0].beer.id, beer.id)
    assert.equal(new Set(list.map((v) => v.beer.id)).size, 3)
  }
  const favorite = { ...defaultTaste, favorites: true }
  const result = (taste, n) => orderFlight(taste, { lambic: n }).map((row) => [row.beer.id, row.score])
  assert.deepEqual(result(defaultTaste, 0), result(defaultTaste, 99))
  assert.notDeepEqual(result(favorite, 0), result(favorite, 3))
  assert.deepEqual(result(favorite, 5), result(favorite, 5000))
  assert.equal(orderFlight({ ...defaultTaste, style: 'tropical' })[0].beer.id, 'ipa')
  assert.equal(orderFlight({ ...defaultTaste, style: 'berry' })[0].beer.id, 'lambic')
})
