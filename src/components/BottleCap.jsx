import { memo, useId } from 'react'
import BrandLogo from './BrandLogo'

// 21 道折齿，齿谷向内弯，左右切面反射不同方向的展灯。展墙和海报共用同一矢量图。
const n = 21
const xy = (r, i) => {
  const a = (2 * Math.PI * i) / n
  return [(100 + Math.sin(a) * r).toFixed(2), (100 - Math.cos(a) * r).toFixed(2)].join(' ')
}
const rim = Array.from(
  { length: n },
  (_, i) =>
    'Q' +
    xy(89, i - 0.36) +
    ' ' +
    xy(96.8, i - 0.24) +
    'Q' +
    xy(100, i) +
    ' ' +
    xy(96.8, i + 0.24) +
    'Q' +
    xy(89, i + 0.36) +
    ' ' +
    xy(90, i + 0.5)
).join(' ')
const edge = 'M' + xy(90, -0.5) + rim + 'Z'
const facets = Array.from({ length: n }, (_, i) => ({
  bright:
    'M' +
    xy(78, i - 0.36) +
    'L' +
    xy(96, i - 0.23) +
    'Q' +
    xy(98, i - 0.16) +
    ' ' +
    xy(97, i - 0.04) +
    'L' +
    xy(78, i - 0.17) +
    'Z',
  dark:
    'M' +
    xy(78, i + 0.08) +
    'L' +
    xy(97, i + 0.19) +
    'Q' +
    xy(86, i + 0.4) +
    ' ' +
    xy(90, i + 0.5) +
    'L' +
    xy(79, i + 0.46) +
    'Z',
}))
export default memo(function BottleCap({ id, status = 0, ...props }) {
  const uid = 'metal' + useId().replace(/[^a-z0-9]/gi, '')
  const color = status >= 2,
    royal = status === 3,
    wish = status === 1
  const metal = royal
    ? ['#8C4F1E', '#FFF0B0', '#D79539', '#77401B', '#E3A845', '#FFE5A1', '#844317']
    : color
      ? ['#707176', '#FFF1CA', '#AC987C', '#4F463F', '#BAA78D', '#FFEDC6', '#7F6D59']
      : ['#33363C', '#707276', '#46494D', '#27292C', '#41444A', '#66696D', '#292A2E']
  const line = royal ? '#FFE3A1' : color ? '#CEB897' : wish ? '#C58C40' : '#54565A'
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={uid} x1=".16" y1="0" x2=".8" y2="1">
          {metal.map((stop, i) => (
            <stop key={i} offset={i / 6} stopColor={stop} />
          ))}
        </linearGradient>
        <radialGradient id={uid + 'enamel'} cx=".43" cy=".33" r=".78">
          <stop stopColor={royal ? '#594020' : color ? '#2C2A26' : '#282A2E'} />
          <stop offset="1" stopColor={royal ? '#251607' : color ? '#131416' : '#15171A'} />
        </radialGradient>
      </defs>
      <path d={edge} fill={'url(#' + uid + ')'} stroke={color ? '#C89B5D' : '#373A3E'} strokeWidth="1.3" />
      {facets.map((p, i) => (
        <g key={i}>
          <path d={p.dark} fill="#090706" fillOpacity=".52" />
          <path d={p.bright} fill="#FFF8D9" fillOpacity={color ? 0.51 : 0.13} />
        </g>
      ))}
      <circle
        cx="100"
        cy="100"
        r="82"
        fill={'url(#' + uid + 'enamel)'}
        stroke={color ? '#463A2F' : '#121316'}
        strokeWidth="3"
      />
      <circle cx="100" cy="100" r="78" fill="none" stroke={line} strokeWidth={royal ? 3 : 1.8} />
      <circle
        cx="100"
        cy="100"
        r="72"
        fill="none"
        stroke={line}
        strokeWidth={royal ? 2 : 1.6}
        strokeDasharray={royal ? 'none' : '1.3 4.5'}
        opacity={color ? 0.83 : 0.64}
      />
      <g
        transform="translate(42 42) scale(.90625)"
        filter={color ? undefined : 'grayscale(1)'}
        opacity={color ? 1 : wish ? 0.72 : 0.54}
      >
        <BrandLogo vector brandId={id} />
      </g>
      <path d="M34 80Q59 8 136 40Q78 29 34 80Z" fill="#FFF9E7" opacity={color ? 0.13 : 0.04} />
      {royal && (
        <g transform="translate(100 27)">
          <circle r="25" fill="#3A230E" stroke="#FFE497" strokeWidth="3" />
          <path d="M-16 -10 -8 -3 0 -15 8 -3 16 -10 12 7H-12Z M-11 10H11V14H-11Z" fill="#FFD76C" />
        </g>
      )}
      {wish && (
        <g transform="translate(146 24)">
          <path d="M-34 -8H34V43L0 34 -34 43Z" fill="#F4B555" stroke="#402509" strokeWidth="2" />
          <text
            y="24"
            textAnchor="middle"
            fontSize="26"
            fontWeight="bold"
            fill="#412704"
            fontFamily="Microsoft YaHei, PingFang SC, sans-serif"
          >
            想喝
          </text>
        </g>
      )}
    </svg>
  )
})
