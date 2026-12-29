import { DynamicDrawUsage, LatheGeometry, MathUtils, Sphere, Vector2, Vector3 } from 'three'

// 单位为展台坐标。杯腹在统一高度上取样，让不同杯型可以连续变形。
const designs = {
  japan: { base: 0.17, foot: 0.65, radii: [0.565, 0.586, 0.63, 0.685, 0.757, 0.79, 0.815, 0.826, 0.83] },
  china: { base: 0.43, foot: 0.64, radii: [0.41, 0.48, 0.53, 0.615, 0.707, 0.783, 0.826, 0.829, 0.82] },
  pilsner: { base: 0.47, foot: 0.61, radii: [0.39, 0.435, 0.48, 0.55, 0.66, 0.746, 0.8, 0.825, 0.83] },
  ipa: { base: 0.57, foot: 0.66, radii: [0.38, 0.62, 0.85, 0.98, 1.01, 0.96, 0.875, 0.827, 0.84] },
  stout: { base: 0.2, foot: 0.65, radii: [0.61, 0.62, 0.645, 0.709, 0.813, 0.87, 0.895, 0.885, 0.855] },
  quad: { base: 1.16, foot: 0.81, radii: [0.31, 0.61, 0.93, 1.11, 1.15, 1.11, 1.02, 0.954, 0.943] },
  weiss: { base: 0.23, foot: 0.56, radii: [0.49, 0.477, 0.455, 0.452, 0.566, 0.714, 0.781, 0.77, 0.738] },
  lambic: { base: 0.48, foot: 0.58, radii: [0.34, 0.465, 0.51, 0.55, 0.595, 0.637, 0.671, 0.689, 0.694] },
}
const levels = [0, 0.055, 0.18, 0.35, 0.55, 0.7, 0.83, 0.95, 1]
export const height = 3.86
export const getShape = (id) => structuredClone(designs[id])

export function blendShape(shape, id, k) {
  const target = designs[id]
  for (const field of ['base', 'foot']) {
    shape[field] = MathUtils.lerp(shape[field], target[field], k)
  }
  shape.radii.forEach((r, i) => {
    shape.radii[i] = MathUtils.lerp(r, target.radii[i], k)
  })
}

// 三次 Hermite 插值保证杯壁在轮廓采样点处光滑相接。
export function radiusAt({ radii: r }, t) {
  let i = 0
  while (i < levels.length - 2 && levels[i + 1] < t) i++
  const a = Math.max(0, i - 1),
    b = Math.min(r.length - 1, i + 2)
  const d = levels[i + 1] - levels[i]
  const u = MathUtils.clamp((t - levels[i]) / d, 0, 1)
  const v = 1 - u
  const m0 = (r[i + 1] - r[a]) / (levels[i + 1] - levels[a])
  const m1 = (r[b] - r[i]) / (levels[b] - levels[i])
  return r[i] * (1 + 2 * u) * v * v + r[i + 1] * (1 + 2 * v) * u * u + d * u * v * (v * m0 - u * m1)
}

// 泡层中心厚度恰为 fraction * 杯腔高度。泡冠越高，留在杯壁内的部分越薄。
export function fill(shape, fraction, dome, energy, k = 1, loss = 0) {
  const thickness = fraction * (height - shape.base)
  const crown = Math.min(thickness * 0.52, 0.025 + dome * (0.106 + 0.335 * energy) + 0.024 * energy)
  const gap = (0.155 - 0.153 * energy) * (1 - 0.46 * dome) + loss
  shape.gap = MathUtils.lerp(shape.gap ?? gap, gap, k)
  shape.head = MathUtils.lerp(shape.head ?? thickness - crown, thickness - crown, k)
  shape.dome = MathUtils.lerp(shape.dome ?? crown, crown, k)
}

export const segments = 144
const ring = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))
const crownCos = ring(28, (t) => Math.cos((t * Math.PI) / 2))
function profile({ base, foot, radii, head, gap, dome }, reshape = true) {
  const shape = { radii }
  const lip = radii.at(-1)
  const R = (y) => radiusAt(shape, (y - base) / (height - base))
  const wall = reshape ? ring(64, (t) => [radiusAt(shape, t), base + (height - base) * t]) : []
  const neck = Math.max(0.1, radii[0] - (base - 0.14) * 1.25)
  const glass = !reshape
    ? null
    : [
        [0, 0.012],
        [foot * 0.83, 0.012],
        [foot * 0.975, 0.018],
        [foot, 0.043],
        [foot, 0.065],
        [foot * 0.982, 0.084],
        [foot * 0.885, 0.105],
        [neck + (foot - neck) * 0.27, 0.125],
        [neck, 0.158],
        [neck * 0.99, 0.158 + (base - 0.158) * 0.38],
        [neck * 1.03, base - 0.049],
        [neck + (radii[0] - neck) * 0.31, base - 0.027],
        [radii[0] * 0.967, base - 0.012],
        ...wall,
        [lip - 0.003, height + 0.012],
        [lip - 0.013, height + 0.018],
        [lip - 0.023, height + 0.016],
        [lip - 0.03, height + 0.002],
      ]
  const bottom = base + 0.024,
    top = height - gap - head
  const liquid = [
    [0, bottom],
    [R(bottom) - 0.086, bottom],
    [R(bottom) - 0.05, bottom + 0.016],
    ...ring(60, (t) => {
      const y = MathUtils.lerp(bottom + 0.039, top + 0.008, t)
      return [R(y) - 0.033, y]
    }),
    [0, top + 0.008],
  ]
  const foam = [
    [0, top - 0.006],
    ...ring(10, (t) => {
      const y = MathUtils.lerp(top - 0.006, height - gap, t)
      return [R(y) - 0.03, y]
    }),
    ...ring(28, (t) => [
      (R(height - gap) - 0.03) * Math.cos((t * Math.PI) / 2),
      height - gap + dome * Math.pow(Math.sin((t * Math.PI) / 2), 0.76),
    ]),
  ]
  return reshape ? { glass, liquid, foam } : { liquid, foam }
}

// 旋转网格的经纬线一一对应。直接用相邻切向量计算法线，避免每帧遍历
// 所有三角形并反复累加三个顶点。首尾相接处沿圆周取样，防止出现竖直亮缝。
export function gridNormals(geo, rows, slices, direction = 1) {
  const p = geo.attributes.position.array,
    n = geo.attributes.normal.array
  const stride = rows * 3
  for (let i = 0; i <= slices; i++) {
    const a = ((i || slices) - 1) * stride
    const b = (i === slices ? 1 : i + 1) * stride
    for (let j = 0; j < rows; j++) {
      const q = j * 3,
        k = i * stride + q
      const lo = j ? k - 3 : k,
        hi = j === rows - 1 ? k : k + 3
      const ax = p[b + q] - p[a + q],
        ay = p[b + q + 1] - p[a + q + 1],
        az = p[b + q + 2] - p[a + q + 2]
      const bx = p[hi] - p[lo],
        by = p[hi + 1] - p[lo + 1],
        bz = p[hi + 2] - p[lo + 2]
      const x = ay * bz - az * by,
        y = az * bx - ax * bz,
        z = ax * by - ay * bx
      const length = Math.sqrt(x * x + y * y + z * z)
      const inv = length < 1e-10 ? 0 : direction / length
      n[k] = x * inv
      n[k + 1] = inv ? y * inv : j === 0 ? -1 : 1
      n[k + 2] = z * inv
    }
  }
  geo.attributes.normal.needsUpdate = true
}

export function createVessel(shape) {
  const outlines = profile(shape)
  const geometries = {}
  const tables = ring(segments, (t) => [Math.sin(t * 2 * Math.PI), Math.cos(t * 2 * Math.PI)])
  for (const [name, points] of Object.entries(outlines)) {
    geometries[name] = new LatheGeometry(
      points.map(([r, y]) => new Vector2(r, y)),
      segments
    )
    geometries[name].attributes.position.setUsage(DynamicDrawUsage)
    geometries[name].attributes.normal.setUsage(DynamicDrawUsage)
    geometries[name].boundingSphere = new Sphere(new Vector3(0, 2, 0), 3)
  }
  return {
    ...geometries,
    update(current, slope, reshape, runoff) {
      // 自由液面与泡层共用一个边界。逐条母线重采样杯壁内径，倾斜时酒液不穿出杯身。
      const surface = height - current.gap - current.head
      const rim = height - current.gap
      for (const [name, points] of Object.entries(profile(current, reshape))) {
        const geo = geometries[name],
          pos = geo.attributes.position
        const fluid = name !== 'glass'
        const capFoam = name === 'foam'
        // 每一圈的权重与方位角无关，先计算一次。
        const bands = points.map(([r, y], j) => {
          if (!fluid || r === 0 || y <= surface - 0.75) return null
          const cap = capFoam && j >= 12
          const falloff = MathUtils.smoothstep(y, surface, rim)
          const weight = MathUtils.smoothstep(y, surface - 0.75, surface - 0.008)
          return {
            cap,
            edge: cap ? rim : y,
            lift: capFoam ? 0.081 * falloff : 0,
            scale: r * weight * (1 - 0.59 * falloff),
          }
        })
        let idx = 0
        for (const [sin, cos] of tables) {
          const gradient = slope.x * sin + slope.y * cos
          const crest =
            capFoam && runoff?.active ? Math.sqrt(runoff.sectors[(idx / points.length) % segments].crest) : 0
          for (let j = 0; j < points.length; j++) {
            const [r, y] = points[j]
            let Y = y,
              R = r
            const band = bands[j]
            if (band && (gradient !== 0 || crest > 0)) {
              const wallY = Math.min(height, band.edge + gradient * band.scale) + crest * band.lift
              const radius = radiusAt(current, (wallY - current.base) / (height - current.base)) - 0.03
              Y = band.cap ? wallY + y - rim : wallY
              R = band.cap ? radius * crownCos[j - 12] : radius - (capFoam ? 0 : 0.003)
            }
            pos.setXYZ(idx++, R * sin, Y, R * cos)
          }
        }
        pos.needsUpdate = true
        if (fluid) gridNormals(geo, points.length, segments)
        else geo.computeVertexNormals()
      }
    },
    dispose() {
      Object.values(geometries).forEach((g) => g.dispose())
    },
  }
}

// 可复现的玻璃凝露与泡沫颗粒分布。
export function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
