import { byId } from '../data/beerMuseumData.js'

const rad = Math.PI / 180
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const shortest = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180
export function coordinateLabel([lat, lon]) {
  return (
    Math.abs(lat).toFixed(2) +
    '° ' +
    (lat >= 0 ? 'N' : 'S') +
    '   ' +
    Math.abs(lon).toFixed(2) +
    '° ' +
    (lon >= 0 ? 'E' : 'W')
  )
}

// 右手系。赤道和本初子午线交点指向 +Z，北极指向 +Y，东经 90° 在 +X。
export function pointAt([lat, lon], radius = 1) {
  const phi = lat * rad,
    theta = lon * rad,
    c = Math.cos(phi)
  return [radius * c * Math.sin(theta), radius * Math.sin(phi), radius * c * Math.cos(theta)]
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (v) => {
  const m = Math.hypot(...v)
  return v.map((n) => n / m)
}
export function pointOnArc(start, end, t, lift = 0.17) {
  const a = pointAt(start),
    b = pointAt(end)
  const cos = clamp(dot(a, b), -1, 1),
    theta = Math.acos(cos)
  if (theta < 1e-7) return a
  // 先在起点切平面上建立正交方向，再沿大圆以等角速度插值，避免经线接缝处跳线。
  const residual = b.map((p, i) => p - cos * a[i])
  const tangent = unit(
    Math.PI - theta < 1e-7 ? (Math.abs(a[1]) < 0.9 ? [a[2], 0, -a[0]] : [0, -a[2], a[1]]) : residual
  )
  const r = 1.003 + lift * Math.sin(Math.PI * t) * Math.min(1, theta * 0.97)
  return a.map((v, i) => (v * Math.cos(t * theta) + tangent[i] * Math.sin(t * theta)) * r)
}
const london = [51.51, -0.13]
export const passages = [
  {
    id: 'lager',
    color: '#f2b256',
    label: '拉格东行',
    note: '慕尼黑 · 皮尔森 · 青岛',
    stops: [byId.weiss.coordinates, byId.pilsner.coordinates, byId.china.coordinates],
  },
  {
    id: 'ipa',
    color: '#8fc9bd',
    label: '淡艾尔航路',
    note: '伦敦 · 好望角 · 加尔各答 / 佛蒙特',
    stops: [
      london,
      [45, -9],
      [29, -17],
      [3, -15],
      [-29, 8],
      [-36, 19],
      [-24, 56],
      [4, 81],
      [10, 86],
      [22.57, 88.36],
    ],
  },
  { id: 'america', color: '#8fc9bd', label: '英美酒花传统', stops: [london, byId.ipa.coordinates] },
]
export function makePassage(stops) {
  const path = []
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i],
      b = stops[i + 1]
    const n = Math.max(12, Math.ceil(72 * Math.acos(clamp(dot(pointAt(a), pointAt(b)), -1, 1))))
    for (let j = 0; j < n; j++) path.push(pointOnArc(a, b, j / n, stops.length > 4 ? 0.042 : 0.16))
  }
  path.push(pointAt(stops.at(-1), 1.003))
  return path
}

// 标签的位移与球面落点分离。先排当前展杯，再以城市相对位置为优先，沿两侧搜索空位。
const offsets = {
  pilsner: [97, -29],
  weiss: [84, 41],
  quad: [-73, 51],
  lambic: [-26, -78],
  stout: [-91, -21],
  japan: [72, -25],
  china: [-72, 34],
  ipa: [-48, -48],
}
export function placeLabels(places, active, w, h) {
  const placed = []
  const factor = w < 460 ? 0.74 : 1
  const shown = places.filter((p) => p.visible && p.x > -1 && p.y > -1 && p.x < w + 1 && p.y < h + 1)
  shown.sort((a, b) => (b.id === active) - (a.id === active) || b.depth - a.depth)
  for (const p of shown) {
    const width = p.city.length * (w < 460 ? 11 : 13) + 24,
      height = w < 460 ? 25 : 29
    const [ox, oy] = offsets[p.id],
      s = ox < 0 ? -1 : 1
    const offsetsToTry = [
      [ox, oy],
      [ox, -oy],
      [s * 90, -59],
      [s * 90, 68],
      [-ox, oy],
      [-ox, -oy],
      [s * 52, -107],
      [s * 47, 97],
      [s * 136, 17],
      [-s * 119, -60],
      [-s * 119, 60],
    ]
    let best,
      loss = Infinity
    for (const [dx, dy] of offsetsToTry) {
      const cx = clamp(p.x + dx * factor, width / 2 + 4, w - width / 2 - 4),
        cy = clamp(p.y + dy * factor, height / 2 + 6, h - height / 2 - 6)
      const collisions = placed.filter(
        (q) => Math.abs(q.cx - cx) < (q.width + width) / 2 + 5 && Math.abs(q.cy - cy) < height + 4
      ).length
      const hits = shown.filter(
        (q) => Math.abs(q.x - cx) < width / 2 + 7 && Math.abs(q.y - cy) < height / 2 + 7
      ).length
      const score =
        collisions * 10 +
        hits * 3 +
        Math.abs(p.x + dx * factor - cx) / 100 +
        Math.abs(p.y + dy * factor - cy) / 100
      if (score < loss) {
        best = { ...p, cx, cy, width, height }
        loss = score
      }
      if (score < 0.01) break
    }
    if (loss < 10 || p.id === active) placed.push(best)
  }
  return placed
}
