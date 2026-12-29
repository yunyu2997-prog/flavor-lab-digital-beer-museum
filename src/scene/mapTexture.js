import { coasts } from '../data/coasts'

let cache
// 等距圆柱投影。原始轮廓压为百分之一度，画布在首次打开星图时生成并复用。
export function atlasSheet() {
  if (cache) return cache
  const c = document.createElement('canvas')
  const w = (c.width = 4096),
    h = (c.height = 2048)
  const ctx = c.getContext('2d', { alpha: false })
  const x = (lon) => ((lon + 180) * w) / 360,
    y = (lat) => ((90 - lat) * h) / 180
  let seed = 778
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  ctx.fillStyle = '#17252c'
  ctx.fillRect(0, 0, w, h)
  const land = new Path2D()
  for (const polygon of coasts) {
    // 跨 180° 经线的外环先展开再平移，避免俄罗斯远东的边线从北欧上空横贯整张画布。
    const ring = []
    let previous = polygon[0] / 100
    let lo = previous,
      hi = previous
    for (let i = 0; i < polygon.length; i += 2) {
      let lon = polygon[i] / 100
      while (lon - previous > 180) lon -= 360
      while (lon - previous < -180) lon += 360
      previous = lon
      lo = Math.min(lo, lon)
      hi = Math.max(hi, lon)
      ring.push([lon, polygon[i + 1] / 100])
    }
    // 环绕南极的南极洲沿画布底部闭合。
    if (Math.abs(previous - ring[0][0]) > 180) ring.push([180, ring[0][1]], [180, -90.1], [-180, -90.1])
    for (let d = hi > 180 ? -360 : 0; d <= (lo < -180 ? 360 : 0); d += 360) {
      land.moveTo(x(ring[0][0] + d), y(ring[0][1]))
      for (let i = 1; i < ring.length; i++) land.lineTo(x(ring[i][0] + d), y(ring[i][1]))
      land.closePath()
    }
  }
  ctx.lineJoin = 'round'
  for (const [color, width] of [
    ['#b58f5122', 15],
    ['#d4a86155', 6],
    ['#0a1014', 3],
  ]) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(land)
  }
  ctx.fillStyle = '#594534'
  ctx.fill(land, 'evenodd')
  ctx.save()
  ctx.clip(land, 'evenodd')
  const pat = document.createElement('canvas')
  pat.width = 32
  pat.height = 16
  const q = pat.getContext('2d')
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      q.fillStyle = '#eac1838c'
      q.beginPath()
      q.arc(2 + i * 8 + j * 4, 3 + j * 8, 1.18, 0, Math.PI * 2)
      q.fill()
    }
  ctx.fillStyle = ctx.createPattern(pat, 'repeat')
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#e2b05c44'
  ctx.lineWidth = 14
  ctx.stroke(land)
  ctx.strokeStyle = '#c09a5c66'
  ctx.lineWidth = 7
  ctx.stroke(land)
  ctx.restore()
  ctx.strokeStyle = '#e7b871'
  ctx.lineWidth = 2.45
  ctx.stroke(land)
  for (let i = -180; i < 180; i += 5) {
    const major = i % 15 === 0
    ctx.strokeStyle = major ? '#d2b88b46' : '#acbbc71c'
    ctx.lineWidth = major ? 1.18 : 0.64
    ctx.beginPath()
    ctx.moveTo(x(i), 0)
    ctx.lineTo(x(i), h)
    if (Math.abs(i) < 90) {
      ctx.moveTo(0, y(i))
      ctx.lineTo(w, y(i))
    }
    ctx.stroke()
  }
  ctx.strokeStyle = '#f0c78788'
  ctx.lineWidth = 1.75
  ctx.beginPath()
  ctx.moveTo(0, h / 2)
  ctx.lineTo(w, h / 2)
  ctx.moveTo(w / 2, 0)
  ctx.lineTo(w / 2, h)
  ctx.stroke()
  for (let i = 0; i < 89000; i++) {
    ctx.fillStyle = i % 2 ? '#ffe0ba13' : '#00131f33'
    ctx.fillRect(random() * w, random() * h, 1 + random() * 2, 1 + random())
  }
  cache = c
  return c
}
