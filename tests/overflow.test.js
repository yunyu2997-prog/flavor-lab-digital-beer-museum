import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beers } from '../src/data/beers.js'
import { advance, createRig } from '../src/scene/dynamics.js'
import { createVessel, fill, getShape, height } from '../src/scene/glassware.js'
import { createRunoff, stepRunoff } from '../src/scene/overflow.js'
import { fillFromTap, pourAt, POUR_DURATION } from '../src/scene/draught.js'

function trial(beer, fps) {
  const rig = createRig(),
    runoff = createRunoff()
  const shape = getShape(beer.id),
    profile = beer.foamProfile
  function integrate(seconds) {
    for (let i = 0; i < fps * seconds; i++) {
      const value = advance(rig, profile, 1 / fps)
      fill(shape, value, +(profile.type === 'belgian-dome'), rig.foam, 1, runoff.loss)
      stepRunoff(runoff, shape, { x: rig.surface, y: 0 }, rig, profile, 1 / fps)
    }
  }
  integrate(1)
  assert.equal(runoff.active, false)
  assert.equal(runoff.loss, 0)
  const original = shape.gap
  rig.hold(true)
  integrate(1)
  rig.hold(false)
  assert.ok(runoff.active && runoff.dose >= 1)
  assert.ok(runoff.sectors.some((s) => s.length > 0.13))
  const atRelease = runoff.loss
  integrate(2)
  const residue = runoff.sectors.reduce((sum, s) => sum + s.film, 0)
  integrate(5)
  assert.ok(runoff.loss >= atRelease && runoff.loss < 0.32)
  const loss = runoff.loss
  integrate(23)
  assert.equal(runoff.loss, loss)
  assert.equal(runoff.active, false)
  assert.ok(shape.gap > original + loss - 0.02)
  return { loss, residue }
}

test('八杯静置不漏，持续晃动越沿，松手排液后液位降低且损失不随帧率剧变', () => {
  for (const beer of beers) {
    const low = trial(beer, 24)
    const high = trial(beer, 100)
    assert.ok(Math.abs(low.loss - high.loss) < 0.008, beer.id)
  }
})

test('氮气世涛的外壁泡层比传统兰比克留得久', () => {
  const values = ['stout', 'lambic'].map((id) =>
    trial(
      beers.find((b) => b.id === id),
      40
    )
  )
  assert.ok(values[0].residue > values[1].residue * 1.5)
})

test('重新斟酒时酒柱先落到杯底，酒液不穿底，收流后泡头回落，表面法线连续', () => {
  for (const beer of beers) {
    const profile = beer.foamProfile
    const shape = getShape(beer.id)
    const dome = +(profile.type === 'belgian-dome')
    fill(shape, profile.baseHeight, dome, 0)
    const vessel = createVessel(shape)
    const baseHead = shape.head
    let previous = 0
    for (const t of [0, 0.12, 0.26, 0.5, 0.98, 1.35, POUR_DURATION, 2.48, 4.3]) {
      const { progress, rise, tail, surge } = pourAt(t)
      assert.ok(progress >= previous && rise >= tail)
      if (t >= POUR_DURATION) assert.equal(rise, tail)
      previous = progress
      fillFromTap(shape, profile, dome, progress, surge)
      assert.ok(height - shape.gap - shape.head > shape.base + 0.12)
      vessel.update(shape, { x: 0, y: 0 }, false)
      for (const mesh of [vessel.liquid, vessel.foam]) {
        const { normal, position } = mesh.attributes
        for (let i = 0; i < normal.count; i += 71) {
          const length = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i))
          assert.ok(Math.abs(length - 1) < 0.00001)
          assert.ok(position.getY(i) >= shape.base - 0.0001)
        }
      }
    }
    assert.equal(shape.head, baseHead)
    vessel.dispose()
  }
})
