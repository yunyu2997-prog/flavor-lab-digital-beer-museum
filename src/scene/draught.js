import { BufferAttribute, BufferGeometry, DynamicDrawUsage, MathUtils, Matrix4 } from 'three'
import { fill, height, randomSequence } from './glassware.js'

// 现打酒柱。落差越大，重力使流速增大，流量守恒要求横截面积减小。
// 局部坐标原点在出酒嘴，落差、液面、射流与飞沫都用展台单位。
const rows = 33,
  sections = 18
const sat = (v) => Math.min(1, Math.max(0, v))
const front = (t) => 0.34 * t + 0.66 * t * t
export const SPLASH_COUNT = 64
export const POUR_DURATION = 1.423
export function pourAt(t) {
  return {
    open: MathUtils.smoothstep(t, 0.004, 0.136) - MathUtils.smoothstep(t, 1.2, 1.354),
    progress: 0.067 + 0.933 * MathUtils.smoothstep(t, 0.246, 1.406),
    rise: MathUtils.smoothstep(t, 0.105, 0.279),
    tail: MathUtils.smoothstep(t, 1.232, POUR_DURATION),
    surge: 0.42 * (MathUtils.smoothstep(t, 0.281, 1.35) - MathUtils.smoothstep(t, 1.35, 3.665)),
  }
}

// 把液面和泡头一起放到杯腔的实际高度，保持下端与杯底连接。
export function fillFromTap(shape, profile, dome, progress, surge) {
  const head = profile.baseHeight + (profile.maxShakeHeight - profile.baseHeight) * surge
  fill(shape, head * progress, dome, surge)
  shape.dome *= progress
  shape.gap += (1 - progress) * (height - shape.base - shape.gap)
  return head * progress
}

export function createDraught() {
  const geometry = new BufferGeometry(),
    indices = [],
    rand = randomSequence(8791)
  const positions = new BufferAttribute(new Float32Array((sections + 1) * (rows + 1) * 3), 3).setUsage(
    DynamicDrawUsage
  )
  geometry.setAttribute('position', positions)
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < sections; j++) {
      const k = i * (sections + 1) + j,
        n = k + sections + 1
      indices.push(k, k + 1, n, k + 1, n + 1, n)
    }
  geometry.setIndex(indices)
  const circle = Array.from({ length: sections + 1 }, (_, j) => {
    const a = (j * Math.PI * 2) / sections
    return [Math.cos(a), Math.sin(a)]
  })
  const transform = new Matrix4()
  const seeds = Array.from({ length: SPLASH_COUNT }, () => ({
    a: rand() * Math.PI * 2,
    r: rand(),
    size: 0.14 + rand() * 0.286,
    age: rand(),
    speed: rand() * 0.82 + 0.66,
  }))
  return {
    geometry,
    update(jet, flecks, distance, radius, start, cut, time, impactSize = 1) {
      const from = front(cut),
        to = front(start)
      jet.visible = to > from + 0.0001
      if (!jet.visible) {
        flecks.count = 0
        return
      }
      for (let i = 0; i <= rows; i++) {
        const f = i / rows
        const d = distance * (from + (to - from) * f)
        const travel = Math.sqrt(1 + (2 * 36 * d) / 17.64)
        const offset = travel - time * 12
        const radiusAt =
          (radius / Math.sqrt(travel)) * (1 + 0.059 * Math.cos(3.1 * offset) + 0.049 * Math.sin(8.1 * offset))
        const taper = (start < 1 ? Math.sqrt(sat((1 - f) * 24)) : 1) * (cut > 0 ? Math.sqrt(sat(f * 17)) : 1)
        const axis = radius * Math.min(1, d) * 0.17
        for (let j = 0; j <= sections; j++) {
          const [cx, cz] = circle[j]
          const r = radiusAt * taper * (1 + 0.053 * Math.cos(offset * 3 + cx * 6 + cz * 2))
          positions.setXYZ(
            i * (sections + 1) + j,
            cx * r + axis * Math.sin(3.14 * offset),
            -d,
            cz * r + axis * Math.cos(offset * 4.6)
          )
        }
      }
      positions.needsUpdate = true
      geometry.computeVertexNormals()
      // 撞击液面后短促的飞沫与中心隆起，截流后半径和高度一同衰减。
      const amount = sat((to - 0.958) * 24) * sat((1 - from) * 2.12) * impactSize
      flecks.count = amount > 0 ? seeds.length : 0
      if (!flecks.count) return
      for (const [i, p] of seeds.entries()) {
        const age = (p.age + time * 4.33 * p.speed) % 1
        const s = amount * radius * p.size * (1 - age ** 3)
        const range = 0.38 + age * p.r * 3.69
        const h = amount * radius * (0.61 + (1.33 + 6.26 * p.r ** 4) * age * (1 - age))
        transform.makeScale(s, s * (1 + p.r * 0.49), s)
        transform.setPosition(Math.sin(p.a) * range * radius, -distance + h, Math.cos(p.a) * range * radius)
        flecks.setMatrixAt(i, transform)
      }
      flecks.instanceMatrix.needsUpdate = true
    },
    dispose() {
      geometry.dispose()
    },
  }
}
