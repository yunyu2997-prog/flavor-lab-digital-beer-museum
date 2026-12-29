import { useId } from 'react'
import { serif, sans } from './MbtiPoster'
export const gold = '#EDBD75'
export function PosterRule({ y }) {
  return (
    <g transform={'translate(0 ' + y + ')'} fill={gold}>
      <path d="M65 0H510M570 0H1015" stroke={gold} strokeWidth="1.6" opacity=".48" />
      <path d="M531 0 540 -8 549 0 540 8Z" />
    </g>
  )
}
export default function PosterFrame({ svgRef, title, ribbon, footer, ink = '#493321', children }) {
  const uid = 'frame' + useId().replace(/[^a-z0-9]/gi, '')
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      width="2160"
      height="2880"
      viewBox="0 0 1080 1440"
      fontFamily={sans}
      fill="#F8EEE0"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <radialGradient id={uid + 'shade'} cx=".49" cy=".17" r=".66">
          <stop stopColor={ink} />
          <stop offset=".72" stopColor="#151618" />
          <stop offset="1" stopColor="#0E1014" />
        </radialGradient>
        <pattern id={uid + 'speck'} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.3" fill={gold} opacity=".15" />
        </pattern>
      </defs>
      <rect width="1080" height="1440" fill={'url(#' + uid + 'shade)'} />
      <rect width="1080" height="422" fill={'url(#' + uid + 'speck)'} />
      <g stroke={gold} fill="none">
        <rect x="24" y="24" width="1032" height="1392" rx="15" strokeWidth="2.2" opacity=".75" />
        <rect x="34" y="34" width="1012" height="1372" rx="12" opacity=".35" />
      </g>
      <text x="69" y="91" fontSize="30" fontFamily={serif} fontWeight="bold">
        数字啤酒博物馆
      </text>
      <text x="1011" y="89" fontSize="21" textAnchor="end" fontFamily={serif} letterSpacing="3.5" fill={gold}>
        {ribbon}
      </text>
      <PosterRule y={117} />
      {children}
      <PosterRule y={1334} />
      <text
        x="540"
        y="1379"
        textAnchor="middle"
        fontSize="22"
        letterSpacing="3"
        fill={gold}
        fontFamily={serif}
      >
        {footer}
      </text>
    </svg>
  )
}
