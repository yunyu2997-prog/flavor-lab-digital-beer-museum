import { memo, useId } from 'react'
import { beers } from '../data/beerMuseumData'
import { coasts } from '../data/coasts'

// 用地球仪同一套 0.01° 经纬度轮廓生成平面缩略图。展开换日线，裁去南极以保留产区密度。
function footprint() {
  let path = ''
  for (const ring of coasts) {
    const pts = []
    let last = ring[0] / 100
    for (let i = 0; i < ring.length; i += 2) {
      let lon = ring[i] / 100
      while (lon - last > 180) lon -= 360
      while (lon - last < -180) lon += 360
      last = lon
      const x = Math.round((180 + lon) * 2),
        y = Math.round((86 - ring[i + 1] / 100) * 2)
      const prev = pts.at(-1)
      if (!prev || Math.hypot(x - prev[0], y - prev[1]) >= 1.9) pts.push([x, y])
    }
    if (pts.length < 3 || Math.abs(last - ring[0] / 100) > 180) continue
    const trace = (dx) => 'M' + pts.map(([x, y]) => x + dx + ' ' + y).join('L') + 'Z'
    path += trace(0)
    if (pts.some((p) => p[0] > 720)) path += trace(-720)
    if (pts.some((p) => p[0] < 0)) path += trace(720)
  }
  return path
}
const outline = footprint()
export default memo(function CellarMap({ regions, ...props }) {
  const id = 'map' + useId().replace(/[^a-z0-9]/gi, '')
  const marks = beers.map((b) => ({
    id: b.id,
    lit: regions.includes(b.id),
    x: (b.coordinates[1] + 180) * 2,
    y: (86 - b.coordinates[0]) * 2,
  }))
  return (
    <svg viewBox="0 0 720 302" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
      <defs>
        <pattern id={id} width="5.8" height="5.8" patternUnits="userSpaceOnUse">
          <circle cx="2.9" cy="2.9" r="1.65" fill="#BF945C" />
        </pattern>
        <pattern id={id + 'grid'} width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 60V0H60" stroke="#DFC084" fill="none" strokeWidth="1" opacity=".22" />
        </pattern>
      </defs>
      <rect width="720" height="302" fill={'url(#' + id + 'grid)'} />
      <path
        d={outline}
        fill={'url(#' + id + ')'}
        fillRule="evenodd"
        stroke="#D2AA67"
        strokeWidth="1"
        opacity=".69"
        strokeLinejoin="round"
      />
      <path
        d="M214 83Q289 4 373 72Q491 -30 601 100L640 101"
        fill="none"
        stroke="#EABB6D"
        strokeDasharray="4 5"
        strokeWidth="1.8"
        opacity=".55"
      />
      {marks
        .sort((a, b) => Number(a.lit) - Number(b.lit))
        .map(({ id, lit, x, y }) => (
          <g key={id} transform={'translate(' + x + ' ' + y + ')'}>
            {lit && <circle r="11" fill="#F6AD4E" fillOpacity=".18" stroke="#FFC376" strokeWidth="1.4" />}
            <circle
              r={lit ? 5 : 3.6}
              fill={lit ? '#FFC16B' : '#322B20'}
              stroke={lit ? '#FFF4B2' : '#F7CE8B'}
              strokeWidth="1.6"
            />
          </g>
        ))}
    </svg>
  )
})
