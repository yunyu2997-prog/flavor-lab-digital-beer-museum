import { profiles } from '../data/beerMbti'
import { brandById } from '../data/beerMuseumData'
import BeerMedal from './BeerMedal'
import { serif } from './MbtiPoster'
import BrandLogo from './BrandLogo'
import PosterFrame, { gold, PosterRule } from './PosterFrame'

export default function BuddyPoster({ pair, svgRef }) {
  const a = profiles[pair.codeA],
    b = profiles[pair.codeB]
  return (
    <PosterFrame
      {...{ svgRef }}
      title={a.code + ' × ' + b.code + ' · 双人酒搭子合拍海报'}
      ribbon="TASTING FOR TWO"
      footer={'DIGITAL BEER MUSEUM　·　' + a.code + ' × ' + b.code}
      ink="#413126"
    >
      <g textAnchor="middle">
        <text x="540" y="189" fontSize="49" letterSpacing="3" fontWeight="bold" fontFamily={serif}>
          双人酒搭子合拍指数
        </text>
        {[a, b].map((p, i) => (
          <g key={i} transform={'translate(' + (238 + 604 * i) + ' 0)'}>
            <BeerMedal type={p} width="330" height="330" x="-165" y="224" />
            <text y="591" fontSize="31" fontWeight="bold" fill={p.color}>
              {p.title}
            </text>
          </g>
        ))}
        <g transform="translate(540 380)">
          <circle r="126" stroke="#995E29" strokeWidth="4" fill="#171415" />
          <circle
            r="113"
            stroke={gold}
            strokeWidth="6"
            strokeDasharray={(2 * Math.PI * 113 * pair.score) / 100 + ' 900'}
            transform="rotate(-90)"
            fill="none"
          />
          <circle r="102" stroke={gold} strokeDasharray="1 6" strokeWidth="3" opacity=".62" fill="none" />
          <text y="9" fontSize="74" fill={gold} fontFamily={serif} fontWeight="bold">
            {pair.score}
            <tspan fontSize="37">%</tspan>
          </text>
          <text y="51" fontSize="22">
            {pair.archetype}
          </text>
        </g>
        <text x="540" y="677" fontFamily={serif} fontSize="47" fontWeight="bold" fill={gold}>
          {pair.title}
        </text>
        <text x="540" y="733" fontSize={Math.min(26, Math.floor(918 / pair.comment.length))}>
          {pair.comment}
        </text>
        <PosterRule y={774} />
        {pair.dimensions.map((d, i) => (
          <g key={d.label} transform={'translate(' + (187 + i * 235) + ' 818)'}>
            <text fontSize="23" fill="#C7BFB5">
              {d.label}
            </text>
            <text x="-71" y="49" fontSize="35" fill={a.color} fontFamily={serif} fontWeight="bold">
              {d.left}
            </text>
            <path
              d={d.same ? 'M-46 36H46' : 'M-46 28 46 44M-46 44 46 28'}
              fill="none"
              stroke={gold}
              strokeWidth="2.5"
            />
            <circle cy="36" r="5" fill={gold} />
            <text x="71" y="49" fontSize="35" fill={b.color} fontFamily={serif} fontWeight="bold">
              {d.right}
            </text>
            <text y="91" fontSize="24" fill={d.same ? gold : '#D1E3E6'}>
              {d.title}
            </text>
          </g>
        ))}
        <PosterRule y={946} />
        <text
          x="540"
          y="1001"
          fontFamily={serif}
          fontWeight="bold"
          fontSize="33"
          letterSpacing="3"
          fill={gold}
        >
          今晚的双人拼单酒单
        </text>
        {pair.bottles.map(({ role, brandId }, i) => (
          <g key={brandId} transform={'translate(' + (230 + i * 310) + ' 1029)'}>
            <g transform="translate(-59 0) scale(.92)">
              <BrandLogo vector brandId={brandId} />
            </g>
            <text y="155" fontSize="29" fontWeight="bold">
              {brandById[brandId].brand.name}
            </text>
            <text y="196" fontSize="22" fill={gold}>
              {role}
            </text>
          </g>
        ))}
        <text x="540" y="1291" fontSize="26">
          共享下酒菜　·　{pair.dish}
        </text>
      </g>
    </PosterFrame>
  )
}
