import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beers } from '../src/data/beers.js'
import { advance, createRig, createStrokeTracker } from '../src/scene/dynamics.js'
import { fill, getShape } from '../src/scene/glassware.js'
import { createGas } from '../src/scene/particles.js'

function envelope(profile, fps) {
  const rig = createRig()
  const frames = []
  rig.hold(true)
  for (let frame = 0; frame < fps * 6; frame++) {
    if (frame === fps) rig.hold(false)
    const head = advance(rig, profile, 1 / fps)
    assert.ok(head >= profile.baseHeight && head <= profile.maxShakeHeight + 1e-8)
    frames.push({ head, tilt: rig.tilt, slope: rig.surface })
  }
  assert.ok(frames.some(({ tilt }) => Math.abs(tilt) > 0.06))
  assert.ok(frames.slice(fps, fps * 2).some(({ tilt, slope }) => Math.abs(tilt) < 0.01 && Math.abs(slope) > 0.04))
  assert.ok(Math.abs(frames.at(-1).tilt) < 0.001)
  assert.ok(Math.abs(frames.at(-1).slope) < 0.001)
  return frames
}

test('八款泡层不越界，长按达到峰值，回落基本不受绘制帧率影响', () => {
  for (const { foamProfile } of beers) {
    const slow = envelope(foamProfile, 24)
    const fast = envelope(foamProfile, 120)
    assert.ok(Math.abs(slow[23].head - foamProfile.maxShakeHeight) < 1e-5)
    assert.ok(Math.abs(slow[71].head - fast[359].head) < 0.002)
    assert.ok(slow.at(-1).head < slow[71].head)
  }
})

test('衰减率控制超出静置高度的泡层半衰期，挂杯只出现在指定酒款', () => {
  for (const { foamProfile: p } of beers) {
    const rig = createRig()
    rig.foam = 1
    const half = Math.log(2) / p.decayRate
    const n = Math.ceil(half * 60)
    for (let i = 0; i < n; i++) advance(rig, p, half / n)
    assert.ok(Math.abs(rig.foam - 0.5) < 1e-6)
    assert.equal(rig.peak > rig.foam, p.lacing)
  }
})

test('水平快速往返比慢拖和竖直浏览注入更多能量', () => {
  function stroke(dx, dy, ms) {
    const rig = createRig(),
      tracker = createStrokeTracker()
    for (const [i, factor] of [0, 1, 2, 1, 0].entries()) {
      tracker.move(factor * dx, factor * dy, i * ms, 200, true, rig)
    }
    return rig.energy
  }
  assert.equal(stroke(12, 0, 90), 0)
  assert.equal(stroke(4, 65, 18), 0)
  assert.ok(stroke(40, 0, 22) > 0.7)
})

test('氮气杯内核上升、贴壁下沉，兰比克只在冲击时出现密集细泡', () => {
  function observe(beer) {
    const poll = createGas(),
      rig = createRig(),
      shape = getShape(beer.id),
      p = beer.foamProfile
    fill(shape, p.baseHeight, 0, 0)
    const layer = () => ({
      heights: [],
      instanceMatrix: {},
      setMatrixAt(i, matrix) {
        this.heights[i] = matrix.elements[13]
      },
    })
    const core = layer(),
      wall = layer()
    const tick = () => poll(core, wall, shape, p, 1 / 60, rig, { x: 0, y: 0 }, 0)
    const base = tick()
    const before = [core.heights.slice(), wall.heights.slice()]
    tick()
    const direction = [core, wall].map((mesh, k) =>
      mesh.heights
        .map((y, i) => y - before[k][i])
        .filter((dy) => Math.abs(dy) < 0.1)
        .reduce((sum, dy) => sum + Math.sign(dy), 0)
    )
    rig.strike(7, 0)
    return { direction, base, excited: tick() }
  }
  const nitro = observe(beers.find((b) => b.id === 'stout'))
  assert.ok(nitro.direction[0] > 0 && nitro.direction[1] < 0)
  const fruit = observe(beers.find((b) => b.id === 'lambic'))
  assert.ok(fruit.excited > fruit.base * 20 && fruit.direction[1] === 0)
})
