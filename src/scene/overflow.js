import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Matrix4, Vector3 } from 'three'
import { gridNormals, height, radiusAt, randomSequence, segments } from './glassware.js'

// 同一圈母线同时驱动杯口泡冠和杯外泡沫裙，避免晃动中出现断层。
// 每条母线保留上一帧的泡膜、液流前缘与残留量，随杯体一起转动。
export const SECTORS = segments
export const MAX_DROPS = 120
const ROWS = 27
const SLICES = SECTORS * 2
const tau = 2 * Math.PI
const sat = (v) => Math.min(1, Math.max(0, v))
const axes = Array.from({ length: SECTORS }, (_, i) => {
  const a = (i / SECTORS) * tau
  return { a, x: Math.sin(a), z: Math.cos(a) }
})

// 供排关系按不同酒体区分。流速和泡沫体积均为视觉模型参数。
const types = {
  'pilsner-crisp': { pace: 1.2, life: 5.2, foam: 0.9, splash: 1.15 },
  'nitro-cascade': { pace: 0.71, life: 9.7, foam: 1.22, splash: 0.55 },
  'belgian-dome': { pace: 1, life: 7.5, foam: 1.34, splash: 0.94 },
  'lambic-fleeting': { pace: 1.6, life: 2.2, foam: 0.61, splash: 1.34 },
}

export function createRunoff(seed = 221) {
  const rand = randomSequence(seed)
  const channels = Array.from({ length: 16 }, (_, i) => ({
    azimuth: ((i + 0.19 + rand() * 0.52) * tau) / 16,
    width: 0.061 + rand() * 0.134,
    length: 0.32 + rand() ** 1.7 * 1.94,
  }))
  const sectors = axes.map((ax) => {
    // 接触线上不同的润湿性把膜汇成宽窄不一的支流。
    let runoff = 0.03,
      thickness = 0
    for (const c of channels) {
      const d = Math.acos(Math.cos(ax.a - c.azimuth)) / c.width
      const factor = Math.sqrt(sat(1 - d * d))
      thickness = Math.max(thickness, factor)
      runoff = Math.max(runoff, c.length * factor)
    }
    return { ...ax, runoff, thickness, film: 0, length: 0, load: 0, flux: 0, crest: 0 }
  })
  return { sectors, loss: 0, elapsed: 0, active: false, flux: 0, dose: 0 }
}

export function stepRunoff(state, shape, slope, rig, profile, dt) {
  const cfg = types[profile.type]
  const r = shape.radii.at(-1)
  const power = rig.burst * rig.foam
  if (!state.active && power < 0.034) return
  state.elapsed += dt
  let active = false,
    flux = 0
  for (const s of state.sectors) {
    const tilt = (slope.x * s.x + slope.y * s.z) * r
    const ripples =
      0.024 * Math.sin(7 * s.a + state.elapsed * 5.6) + 0.017 * Math.cos(13 * s.a - state.elapsed * 3.7)
    // 自由液面在杯沿的超高决定出流。泡沫在圆角杯沿有少许毛细附着，低能量不出流。
    const excess = tilt * 0.59 + power * (0.111 * cfg.foam + ripples) - shape.gap - 0.014
    const supply = Math.pow(sat(excess / 0.128), 1.5) * sat(rig.foam * 2.5)
    s.flux = supply
    flux += supply
    s.crest += (supply - s.crest) * (1 - Math.exp(-dt * (supply > s.crest ? 21 : 6)))
    s.film = Math.min(1, s.film * Math.exp((-dt * 1.9) / cfg.life) + dt * 6.2 * supply)
    s.load = sat(s.load + dt * (supply * 2.35 - 0.135 * cfg.pace))
    const max =
      (height - shape.base - 0.16) *
      Math.tanh(((0.107 + s.runoff * 1.09) * cfg.foam) / (height - shape.base - 0.16))
    if (s.film > 0.006) {
      const speed = cfg.pace * (0.3 + s.thickness * 0.92) * (s.load * 1.8 + 0.23 * s.film)
      s.length += (max - s.length) * (1 - Math.exp((-dt * speed) / max))
    } else {
      s.length = 0
    }
    if (s.film > 0.006 || s.crest > 0.002) active = true
  }
  state.flux = flux / SECTORS
  state.active = active
  // 泡层含大量气体。损失按排出的泡沫折算成等效液柱，停止摇晃后不自动补液。
  state.loss = Math.min(0.32, state.loss + dt * state.flux * 0.143)
  state.dose = Math.min(8, state.dose + dt * state.flux * 107 * cfg.splash)
}

function flowMesh() {
  const geo = new BufferGeometry(),
    ids = []
  const points = (SLICES + 1) * ROWS
  geo.setAttribute('position', new BufferAttribute(new Float32Array(points * 3), 3).setUsage(DynamicDrawUsage))
  geo.setAttribute('normal', new BufferAttribute(new Float32Array(points * 3), 3).setUsage(DynamicDrawUsage))
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(points * 2), 2).setUsage(DynamicDrawUsage))
  for (let i = 0; i < SLICES; i++) {
    for (let j = 0; j < ROWS - 1; j++) {
      const p = i * ROWS + j
      ids.push(p, p + 1, p + ROWS, p + 1, p + ROWS + 1, p + ROWS)
    }
  }
  geo.setIndex(ids)
  return geo
}

function updateFilm(geo, state, shape) {
  const { position, uv } = geo.attributes
  const lip = shape.radii.at(-1)
  // 相邻通道按二次 B 样条插值，流头保留圆角而不会随某个通道干涸突然跳动。
  for (let i = 0; i <= SLICES; i++) {
    const j0 = Math.round(i / 2)
    const offset = i / 2 - j0
    const a = state.sectors[(j0 + SECTORS - 1) % SECTORS]
    const b = state.sectors[j0 % SECTORS]
    const c = state.sectors[(j0 + 1) % SECTORS]
    const interp = (key) =>
      (0.5 - offset) ** 2 * 0.5 * a[key] + (0.75 - offset ** 2) * b[key] + (0.5 + offset) ** 2 * 0.5 * c[key]
    const azimuth = (i / SLICES) * tau
    const crest = interp('crest'),
      film = interp('film'),
      thickness = interp('thickness')
    const feed = Math.sqrt(crest)
    const wet = Math.sqrt(film)
    const bulge = (0.023 + 0.028 * thickness + 0.042 * feed) * wet + 0.004
    const length = interp('length') + 0.063 * wet
    for (let j = 0; j < ROWS; j++) {
      let radius, y
      const f = Math.sin(Math.max(0, (j - 5) / (ROWS - 6)) * Math.PI * 0.5)
      if (j <= 5) {
        // 从内壁开始包过杯口圆角，再接续外侧的泡膜。
        const a = Math.PI * (j / 5)
        radius = lip - 0.012 - Math.cos(a) * (bulge + 0.012)
        y = height + (0.028 + 0.072 * feed) * Math.sin(a) + 0.003
      } else {
        y = height - length * f
        const wall = radiusAt(shape, (y - shape.base) / (height - shape.base))
        const drop = 0.031 * thickness * Math.exp(-(((1 - f) * length - 0.046) ** 2) / 0.002)
        const wobble = 0.003 * Math.cos((height - y) * 14 + 8 * azimuth + state.elapsed * 2) * wet
        const round = Math.sqrt(sat(((1 - f) * length) / 0.039))
        radius = wall + Math.max(0.003, (bulge * (1 - 0.57 * f) + drop * wet + wobble) * round)
        if (j === ROWS - 1) radius = wall - 0.004
      }
      const theta = azimuth + 0.033 * Math.sin(4.6 * (height - y) + azimuth * 3) * Math.min(1, length * f * 2)
      position.setXYZ(i * ROWS + j, Math.sin(theta) * radius, y, Math.cos(theta) * radius)
      const cover = film * (0.81 + f * 0.14 + 0.12 * thickness) + 0.28 * crest
      uv.setXY(i * ROWS + j, i / SLICES, sat(cover))
    }
  }
  position.needsUpdate = uv.needsUpdate = true
  gridNormals(geo, ROWS, SLICES, -1)
}

// 飞滴脱离后留在展台坐标系。与移动的杯壁碰撞时重新投影，接触台面后摊成薄斑。
export function createOverflow() {
  const geo = flowMesh(),
    rand = randomSequence(3281)
  const drops = Array.from({ length: MAX_DROPS }, () => ({
    p: new Vector3(),
    v: new Vector3(),
    live: false,
  }))
  const placement = new Matrix4(),
    inverse = new Matrix4(),
    local = new Vector3()
  let cursor = 0,
    count = 0

  function spawn(state, shape, vessel, rig, cfg) {
    const lip = shape.radii.at(-1)
    const axis = vessel.quaternion
    // 按各扇区的瞬时出流份额取样，飞滴不会从低液面的一侧凭空出现。
    let threshold = rand() * state.flux * SECTORS
    const s = state.sectors.find((side) => (threshold -= side.flux) <= 0)
    if (!s) return
    const d = drops[cursor]
    cursor = (cursor + 1) % drops.length
    d.live = true
    d.floor = false
    d.life = 0.9 + rand() * 1.5
    d.r = (0.008 + rand() ** 2 * 0.045) * (0.86 + cfg.foam * 0.17)
    d.cream = rand() < cfg.foam * 0.72
    const outset = lip + 0.036
    d.p.set(s.x * outset, height + 0.036, s.z * outset).applyMatrix4(vessel.matrix)
    const outward = (0.53 + rand() * 1.28) * cfg.splash
    d.v.set(s.x * outward, 0.54 + rand() * 2.02, s.z * outward).applyQuaternion(axis)
    // 杯沿线速度的一部分随液滴释放，另有一部分耗散在泡膜上。
    d.v.x -= rig.omega * 0.38 * rig.rightX
    d.v.z -= rig.omega * 0.38 * rig.rightZ
  }

  return {
    geo,
    clear() {
      for (const d of drops) d.live = false
      count = cursor = 0
    },
    get active() {
      return count > 0
    },
    update(state, shape, rig, profile, vessel, film, beads, beer, dt, still) {
      film.visible = state.active
      if (state.active) updateFilm(geo, state, shape)
      if (!state.active && !count) {
        beads.count = beer.count = 0
        return
      }
      vessel.updateMatrix()
      inverse.copy(vessel.matrix).invert()
      const cfg = types[profile.type]
      while (state.dose >= 1) {
        if (!still) spawn(state, shape, vessel, rig, cfg)
        state.dose--
      }
      beads.count = beer.count = count = 0
      const steps = Math.max(1, Math.ceil(dt / 0.018)),
        step = dt / steps
      for (const d of drops) {
        if (!d.live) continue
        d.life -= dt
        if (d.life <= 0 || d.p.y < -0.45) {
          d.live = false
          continue
        }
        for (let sub = 0; sub < steps && !d.floor; sub++) {
          d.v.y -= 30 * step
          d.p.addScaledVector(d.v, step)
          local.copy(d.p).applyMatrix4(inverse)
          if (local.y < height && local.y >= shape.base) {
            const radius = radiusAt(shape, (local.y - shape.base) / (height - shape.base)) + d.r
            const dist = Math.hypot(local.x, local.z)
            if (dist < radius) {
              local.x *= radius / Math.max(dist, 0.001)
              local.z *= radius / Math.max(dist, 0.001)
              d.p.copy(local).applyMatrix4(vessel.matrix)
              d.v.multiplyScalar(0.77)
              d.v.y = Math.min(-0.66, d.v.y)
            }
          }
          if (d.p.y < 0.009 && Math.hypot(d.p.x, d.p.z) < 1.75) {
            d.p.y = 0.008
            d.floor = true
            d.life = 2.6 + rand() * 4.5
          }
        }
        const size = d.r * sat(d.life * 1.2)
        const spread = d.floor ? 1.85 : 1
        placement.makeScale(
          size * spread,
          size * (d.floor ? 0.28 : 1.13 + 0.053 * Math.abs(d.v.y)),
          size * spread
        )
        placement.setPosition(d.p)
        const draw = d.cream ? beads : beer
        draw.setMatrixAt(draw.count++, placement)
        count++
      }
      beads.instanceMatrix.needsUpdate = beer.instanceMatrix.needsUpdate = true
    },
    dispose() {
      geo.dispose()
    },
  }
}
