import { useId } from 'react'
import { axes, personalities, roles } from '../data/beerMbti'
import { brandById } from '../data/beerMuseumData'
import { downloadBlob } from '../share'
import BeerMedal from './BeerMedal'
import BrandLogo from './BrandLogo'

export const serif = 'Georgia, Songti SC, SimSun, serif'
export const sans = 'Microsoft YaHei, PingFang SC, Noto Sans CJK SC, Arial, sans-serif'

// 3:4 画幅。只使用内联 SVG 属性，离开网站 CSS 和网络后仍按同一坐标排版。
export default function MbtiPoster({ type, result, svgRef }) {
  const id = 'paper' + useId().replace(/[^a-z0-9]/gi, '')
  const number = String(personalities.indexOf(type) + 1).padStart(2, '0')
  const ink = type.ink,
    tone = type.color
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      ref={svgRef}
      width="2160"
      height="2880"
      viewBox="0 0 1080 1440"
      fontFamily={sans}
      fill="#F8EDDC"
      role="img"
      aria-label={type.code + type.title + '人格海报'}
    >
      <title>{type.code + ' · ' + type.title + '｜数字啤酒博物馆'}</title>
      <defs>
        <radialGradient id={id + 'glow'} cy=".26" r=".61">
          <stop stopColor={ink} />
          <stop offset=".74" stopColor="#131518" />
          <stop offset="1" stopColor="#0E1014" />
        </radialGradient>
        <pattern id={id + 'dots'} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.5" fill={tone} opacity=".14" />
        </pattern>
      </defs>
      <rect width="1080" height="1440" fill={'url(#' + id + 'glow)'} />
      <rect width="1080" height="560" fill={'url(#' + id + 'dots)'} />
      <g fill="none" stroke={tone}>
        <rect x="28" y="28" width="1024" height="1384" rx="16" strokeWidth="2.2" opacity=".72" />
        <rect x="38" y="38" width="1004" height="1364" rx="10" opacity=".3" />
        <path
          d="M77 121H378M702 121H1003M77 662H1003M77 1005H1003M77 1333H1003"
          opacity=".44"
          strokeWidth="2"
        />
        {[-1, 1].map((n) => (
          <g key={n} transform={'translate(540 296) scale(' + n + ' 1)'} opacity=".55">
            {Array.from({ length: 17 }, (_, i) => (
              <path
                key={i}
                d={'M233 0H' + (i % 4 === 0 ? 352 : 304)}
                strokeWidth={i % 4 === 0 ? 2.9 : 1.4}
                transform={'rotate(' + (i - 8) * 3.35 + ')'}
              />
            ))}
            <path d="M395 0 413 -18 431 0 413 18Z" fill={tone} />
          </g>
        ))}
      </g>
      <text x="77" y="95" fontSize="31" fontFamily={serif} fontWeight="bold">
        数字啤酒博物馆
      </text>
      <text x="1003" y="94" fontSize="22" textAnchor="end" letterSpacing="3" fill={tone} fontFamily={serif}>
        BEER MBTI　/　{number}
      </text>
      <BeerMedal type={type} x="324" y="78" width="432" height="432" />
      <g textAnchor="middle">
        <text x="540" y="574" fontSize="64" fontFamily={serif} fontWeight="bold" letterSpacing="4">
          {type.title}
        </text>
        <text x="540" y="628" fontSize={Math.min(31, Math.floor(914 / type.tagline.length))} fill={tone}>
          {type.tagline}
        </text>
      </g>
      {axes.map((a, i) => {
        const first = type.code[i] === a.letters[0]
        const p = result.percentages[i]
        const w = 4.67 * p
        return (
          <g key={a.label} transform={'translate(0 ' + (709 + 68 * i) + ')'}>
            <text x="80" y="9" fontSize="27" fill={first ? tone : '#BBB6B0'}>
              {a.letters[0]}　{a.short[0]}
            </text>
            <text x="1000" y="9" fontSize="27" textAnchor="end" fill={first ? '#BBB6B0' : tone}>
              {a.short[1]}　{a.letters[1]}
            </text>
            <rect x="265" y="-8" width="467" height="16" fill="#3A3836" rx="8" />
            <rect x={first ? 265 : 732 - w} y="-8" width={w} height="16" rx="8" fill={tone} />
            <path d="M498.5-14V14" stroke="#EDE1CC" strokeWidth="2" />
            <text x="788" y="9" fontSize="26" textAnchor="middle" fontWeight="bold" fill={tone}>
              {p}%
            </text>
          </g>
        )
      })}
      <text x="540" y="978" textAnchor="middle" fill="#C9BEAE" fontSize="23">
        {result.sample ? '人格图鉴 · 倾向值为示意' : '12 道选择 · 四维人格倾向'}　/　灵魂酒搭子{' '}
        {type.bestMatch.code}
      </text>
      <text
        x="540"
        y="1061"
        textAnchor="middle"
        fontSize="31"
        fill={tone}
        fontFamily={serif}
        fontWeight="600"
        letterSpacing="4"
      >
        专属必喝品牌清单
      </text>
      {type.recommendedBrands.map((id, i) => {
        const brand = brandById[id].brand
        return (
          <g key={id} transform={'translate(' + (237 + 303 * i) + ' 1085)'}>
            <g transform="translate(-64 0)">
              <BrandLogo vector brand={brand} />
            </g>
            <text y="168" fontSize="30" textAnchor="middle" fontWeight="bold">
              {brand.name}
            </text>
            <text y="207" textAnchor="middle" fill={tone} fontSize="22">
              {roles[i]} · {brand.servingTemp.split(' ')[0]}
            </text>
          </g>
        )
      })}
      <text
        x="540"
        y="1376"
        textAnchor="middle"
        fontSize="21"
        letterSpacing="3"
        fill={tone}
        fontFamily={serif}
      >
        DIGITAL BEER MUSEUM　·　{type.code}
      </text>
    </svg>
  )
}

function toDataURL(blob) {
  return new Promise((resolve, reject) => {
    const file = new FileReader()
    file.onload = () => resolve(file.result)
    file.onerror = () => reject(file.error)
    file.readAsDataURL(blob)
  })
}
export async function posterBlob(svg) {
  const clone = svg.cloneNode(true)
  // Vite 开发态和常规站点可能将大图作为同源文件交付。便携版的品牌图已经内联。
  for (const image of clone.querySelectorAll('image')) {
    const src = image.getAttribute('href')
    if (src?.startsWith('data:image/')) continue
    const url = new URL(src, location.href)
    if (url.origin !== location.origin || !['http:', 'https:'].includes(url.protocol))
      throw new Error('仅支持同源徽标')
    const response = await fetch(url, { mode: 'same-origin', redirect: 'error' })
    if (!response.ok) throw new Error('品牌文件无法读取')
    image.setAttribute('href', await toDataURL(await response.blob()))
  }
  return new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' })
}

export async function savePoster(svg, filename, kind) {
  const file = filename + '.' + kind
  const source = await posterBlob(svg)
  if (kind === 'svg') return downloadBlob(source, file)
  const url = URL.createObjectURL(source)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 2160
    canvas.height = 2880
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('无法生成画布')
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('无法生成 PNG')
    downloadBlob(png, file)
  } finally {
    URL.revokeObjectURL(url)
  }
}
