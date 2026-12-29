import { Matrix4 } from 'three'
import { height, radiusAt, randomSequence } from './glassware.js'

// 数量上限同时限定显存。冲击时按能量释放预分配的粒子，没有逐帧 new Mesh。
export const MAX_GAS = 3200
export const MAX_WALL = 2800
const presets = {
  'pilsner-crisp': { idle: 550, extra: 1990, speed: 0.15, radius: 0.0105 },
  'belgian-dome': { idle: 455, extra: 1710, speed: 0.22, radius: 0.018 },
  'nitro-cascade': { idle: 720, extra: 990, speed: 0.125, radius: 0.0067 },
  'lambic-fleeting': { idle: 52, extra: 3110, speed: 0.24, radius: 0.0084 },
}

export function seedDrops(count, seed) {
  const rand = randomSequence(seed)
  return Array.from({ length: count }, () => ({
    theta: rand() * Math.PI * 2,
    phase: rand(),
    depth: Math.sqrt(rand()),
    speed: 0.58 + rand() * 0.84,
    size: 0.38 + 1.28 * rand() ** 3,
    offset: rand() * 6,
    aspect: 1 + 0.58 * rand(),
  }))
}

export function createGas(density = 1) {
  const core = seedDrops(MAX_GAS, 12),
    wall = seedDrops(MAX_WALL, 391)
  const matrix = new Matrix4()
  let travel = 0,
    down = 0
  function place(mesh, i, x, y, z, s, elongation) {
    matrix.makeScale(s, s * elongation, s)
    matrix.setPosition(x, y, z)
    mesh.setMatrixAt(i, matrix)
  }
  return function update(inner, outer, shape, profile, dt, rig, slope, t) {
    const style = presets[profile.type]
    const col = profile.bubbleDirection === 'vertical-streams'
    const turbulent = profile.bubbleDirection === 'turbulent-rise'
    const cascade = profile.bubbleDirection === 'downward-wall'
    const boost = rig.burst
    travel += dt * style.speed * (1 + 2.65 * boost)
    down += dt * (0.085 + 0.255 * boost)
    const floor = shape.base + 0.088
    const surface = height - shape.gap - shape.head
    const span = surface - floor - 0.046
    const count = Math.min(MAX_GAS, Math.round((style.idle + style.extra * boost) * density))
    inner.count = count
    for (let i = 0; i < count; i++) {
      const p = core[i]
      const f = (p.phase + travel * p.speed) % 1
      const angle = p.theta + Math.sin(p.offset + t * 3 + f * 16) * (0.04 + boost * 0.28)
      const y = floor + f * span
      const r = radiusAt(shape, (y - shape.base) / (height - shape.base)) - 0.075
      let x = r * p.depth * Math.sin(angle),
        z = r * p.depth * Math.cos(angle)
      if (col && i % 5 !== 0 && i < style.idle) {
        // 分散的成核点形成细密、近乎竖直的泡链。
        const line = i % 11
        const a = line * 2.4,
          spread = 0.078 + line * 0.029
        const wiggle = 0.006 + 0.024 * f + boost * 0.086
        x = Math.sin(a) * spread + wiggle * Math.sin(t * 2 + f * 14 + a + p.offset * 0.33)
        z = Math.cos(a) * spread + wiggle * Math.cos(t * 3 + f * 9 + a)
      } else if (turbulent) {
        const swirl = 0.22 * Math.sin(f * 17 - t * 2 + p.offset)
        x *= 0.76 + swirl
        z *= 0.76 - swirl
      }
      const lift = (x * slope.x + z * slope.y) * f
      const fade = Math.min(1, f * 28, (1 - f) * 32)
      const s = style.radius * p.size * (0.64 + f * 0.8) * fade * (1 + 0.43 * boost)
      place(inner, i, x, y + lift, z, s, 1.08 + boost * 0.29)
    }
    inner.instanceMatrix.needsUpdate = true

    // 氮气在中心随酒液上升；贴壁区域逆流下沉。独立绘制薄层，避免被黑色酒液完全遮住。
    outer.count = cascade ? Math.round((1440 + 1360 * boost) * density) : 0
    for (let i = 0; i < outer.count; i++) {
      const p = wall[i]
      const f = 1 - ((p.phase + down * (0.7 + 0.37 * p.speed)) % 1)
      const a = p.theta + 0.029 * Math.sin(18 * f + 3 * t + p.offset)
      const vx = Math.sin(a),
        vz = Math.cos(a)
      const y0 = floor + span * f
      const radius = radiusAt(shape, (y0 - shape.base) / (height - shape.base))
      const y = y0 + radius * f * (vx * slope.x + vz * slope.y)
      const r = radiusAt(shape, (y - shape.base) / (height - shape.base)) - 0.039 - 0.003 * p.depth
      const size = 0.0103 * p.size * Math.min(1, f * 16, (1 - f) * 16)
      place(outer, i, vx * r, y, vz * r, size, 1.12 + 0.54 * boost)
    }
    if (outer.count) outer.instanceMatrix.needsUpdate = true
    return inner.count + outer.count
  }
}
