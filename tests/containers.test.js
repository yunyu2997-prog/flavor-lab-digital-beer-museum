import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cooling, defaultLab, formatAge, simulate, storage, vessels } from '../src/data/containers.js'

test('同一光照下透明、绿色、棕色玻璃的光解强度递减，金属包装不受光照影响', () => {
  for (const light of [1, 25, 100]) {
    const risks = [2, 1, 0].map((glass) => {
      const [keg, bottle, can] = simulate({ ...defaultLab, light, glass })
      assert.equal(keg.risk + can.risk, 0)
      return bottle.risk
    })
    assert.ok(risks[0] > risks[1] && risks[1] > risks[2])
    assert.ok(risks[2] > 0 && risks[2] < 0.1)
  }
  assert.ok(simulate({ ...defaultLab, light: 0 }).every((v) => v.risk === 0))
})

test('相同起温，冰水中铝罐先到达露点，三条曲线向冰水温度单调收敛', () => {
  const crossing = [0, 0, 0]
  for (const v of vessels) assert.equal(cooling(v, 0), 22)
  for (let t = 1; t <= 45; t++) {
    const current = simulate({ ...defaultLab, minutes: t })
    assert.ok(current[0].t > current[1].t && current[1].t > current[2].t)
    for (const [i, v] of current.entries()) {
      assert.ok(cooling(v, t - 1) > v.t && v.t > 1)
      if (v.dew > 0 && !crossing[i]) crossing[i] = t
      assert.equal(v.t < 14, v.dew > 0)
    }
  }
  assert.ok(crossing[2] < crossing[1] && crossing[1] < crossing[0])
})

test('72 小时只作为现打分装的边界，长时间隔氧和瓶中陈年有不同展签', () => {
  assert.match(storage('keg', 3)[0], /72/)
  assert.match(storage('keg', 4)[0], /已过/)
  assert.match(storage('glass', 1)[0], /发酵/)
  assert.match(storage('glass', 540)[0], /陈年/)
  assert.match(storage('can', 540)[0], /衰减/)
  assert.equal(formatAge(1), '1 天')
  assert.equal(formatAge(540), '18 个月')
})
