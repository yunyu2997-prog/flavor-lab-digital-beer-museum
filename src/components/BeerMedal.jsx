import { useId } from 'react'
import {
  Music2,
  Flame,
  Citrus,
  Apple,
  Flower2,
  Cherry,
  Sun,
  Hop,
  Cloud,
  Compass,
  Beer,
  MoonStar,
  Barrel,
  Coffee,
  Wheat,
  BookOpen,
} from 'lucide-react'

const symbols = {
  music: Music2,
  fire: Flame,
  citrus: Citrus,
  apple: Apple,
  peach: Cherry,
  flower: Flower2,
  sun: Sun,
  hop: Hop,
  cloud: Cloud,
  compass: Compass,
  toast: Beer,
  moon: MoonStar,
  barrel: Barrel,
  coffee: Coffee,
  wheat: Wheat,
  book: BookOpen,
}

const cream = '#FDE6B0'
const dark = '#352014'
const gold = '#E8B35C'
const round = (n) => Math.round(n * 100) / 100
// 24 个金属压纹齿。重复的波形与外沿弧度相切，避免直接缩放锯齿图案。
function crown() {
  return (
    Array.from({ length: 288 }, (_, i) => {
      const a = (i * Math.PI) / 144,
        r = 203 + 6 * Math.cos(a * 24) - 1.5 * Math.cos(a * 48)
      return (i ? 'L' : 'M') + round(216 + r * Math.sin(a)) + ' ' + round(216 - r * Math.cos(a))
    }).join('') + 'Z'
  )
}
const outline = crown()
const stars = Array.from({ length: 32 }, (_, i) => [
  round(96 + ((i * 157) % 236)),
  round(96 + ((i * 73) % 231)),
])
function Spark({ x, y, r = 7, color = cream }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + r / 8 + ')'}
      fill={color}
      d="M0-10 Q1-1 7 0 Q1 1 0 10 Q-1 1-7 0 Q-1-1 0-10"
    />
  )
}
function Grain({ transform, color = gold }) {
  return (
    <g transform={transform} fill={color} stroke={color} strokeWidth="1.4">
      <path d="M0 93V0M0 74Q-15 68-17 45M0 74Q15 68 17 45" fill="none" />
      <path d="M0-5Q-13 16 0 25Q13 16 0-5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={'translate(0 ' + i * 12 + ')'}>
          <path d="M-2 36Q-16 33-17 12Q-4 24-2 36M2 36Q16 33 17 12Q4 24 2 36" />
          <path strokeWidth="1" d="M-17 17-19 0M17 17 19 0" />
        </g>
      ))}
    </g>
  )
}
function Cone({ transform }) {
  return (
    <g transform={transform} stroke="#28311D" strokeWidth="2.8" strokeLinejoin="round">
      <path d="M-6 5Q3-11 16-12" fill="none" stroke="#BBC26A" strokeWidth="6" />
      {[4, 3, 2, 1, 0].map((i) => (
        <g
          key={i}
          transform={'translate(0 ' + i * 15 + ') scale(' + (i > 2 ? 1.2 - i * 0.13 : 0.88 + i * 0.08) + ')'}
        >
          <path fill={i % 2 ? '#809342' : '#A4AC4C'} d="M0 1Q-30 0-28 35Q-10 31 0 16Q10 31 28 35Q30 0 0 1Z" />
          <path fill={i % 2 ? '#A5B74F' : '#C1C85B'} d="M0 0Q-29 14 0 39Q29 14 0 0Z" />
          <path d="M0 7V30" fill="none" stroke="#6F813C" strokeWidth="1.6" />
        </g>
      ))}
    </g>
  )
}
function Orange({ transform }) {
  return (
    <g transform={transform}>
      <circle r="45" fill="#D77726" stroke={dark} strokeWidth="4" />
      <circle r="40" fill="#FCE096" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={'rotate(' + 40 * i + ')'}>
          <path fill={i % 2 ? '#F1972E' : '#E6822D'} d="M-10-32Q0-36 10-32L1-5H-1Z" />
          <path d="M-5-29-2-20M4-16 7-27" fill="none" stroke="#FADD81" strokeWidth="1.8" />
        </g>
      ))}
    </g>
  )
}
function Pint({ transform, uid, tint, handle = false, tall = false }) {
  return (
    <g transform={transform} stroke={dark} strokeWidth="4.5" strokeLinejoin="round">
      {handle && (
        <path
          fill="#E6BB77"
          fillRule="evenodd"
          d="M33 28H64Q81 28 81 47V84Q81 112 30 119ZM42 44V100Q65 94 65 83V49Q65 44 61 44Z"
        />
      )}
      <path
        d={tall ? 'M-48 2H48L25 133Q24 142 0 142T-25 133Z' : 'M-48 1H48L38 129Q38 142 0 142T-38 129Z'}
        fill="#F8DA93"
      />
      <path
        d={tall ? 'M-39 16H39L20 129Q0 133-20 129Z' : 'M-40 16H40L31 128Q0 134-31 128Z'}
        fill={tint || 'url(#' + uid + 'ale)'}
        stroke="none"
      />
      <g fill="none" strokeLinecap="round">
        <path
          d={tall ? 'M-30 44-19 113M29 38 19 98' : 'M-31 42-25 116M31 39 24 113'}
          stroke="#FFF1A7"
          strokeWidth="4.8"
          opacity=".74"
        />
        <path d="M-17 134Q0 137 17 134" stroke={cream} strokeWidth="3.8" />
        <path d="M11 46 7 93" stroke="#FFEA9A" strokeWidth="2.8" opacity=".46" />
      </g>
      {Array.from({ length: 18 }, (_, i) => (
        <circle
          key={i}
          cx={((i * 17) % 33) - 16}
          cy={37 + ((i * 37) % 85)}
          r={(i % 3) + 1}
          fill="#FFEDA4"
          stroke="none"
          opacity=".88"
        />
      ))}
      <path
        d="M-49 24Q-59 10-50-2Q-48-21-28-17Q-16-38 3-26Q28-37 33-13Q57-17 54 7Q57 19 46 26H40V46A7 7 0 0 1 26 46V28Q16 35 1 28Q-14 36-29 28Q-46 32-49 24Z"
        fill={cream}
      />
      <path
        d="M-42 14Q-46 4-37-1M-24-3Q-22-15-11-15M17-14Q26-14 26-5M36 1Q46 0 44 10"
        fill="none"
        stroke="#D6A965"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M-20 19Q-16 12-10 18M9 13Q15 7 19 13" strokeWidth="2.5" stroke="#FFFBE6" fill="none" />
    </g>
  )
}
function GlassScene({ scene, uid }) {
  switch (scene) {
    case 'fridge':
      return (
        <>
          <Grain transform="translate(134 158) rotate(-19) scale(1.28)" />
          <Grain transform="translate(307 157) rotate(30) scale(1.32)" />
          <Pint transform="translate(211 132) rotate(-4) scale(1.25)" uid={uid} />
          <Cone transform="translate(292 224) rotate(20) scale(.96)" />
          <Orange transform="translate(155 267) rotate(-14) scale(1.12)" />
        </>
      )
    case 'grill':
      return (
        <>
          <Pint transform="translate(251 136) rotate(9) scale(.97)" uid={uid} handle />
          <path
            d="M117 239Q103 209 133 175Q136 203 155 199Q143 153 184 125Q176 163 205 180T220 239Z"
            stroke={dark}
            strokeWidth="5"
            fill="#D75D23"
          />
          <path
            d="M139 238Q138 215 159 205Q165 210 176 217Q163 196 175 181Q182 198 205 225L198 242Z"
            fill="#FFC350"
          />
          <g fill="#B54524" stroke={dark} strokeWidth="4.5">
            <path d="M116 235Q138 307 221 303Q300 300 313 235Z" />
            <rect x="109" y="226" width="213" height="14" rx="7" fill={cream} />
            <path d="M174 293 159 318H176L191 299M262 295 273 314H256L242 299" fill={gold} />
          </g>
          <path d="M182 264H245M194 278H233" stroke="#652F1D" strokeWidth="6" strokeLinecap="round" />
        </>
      )
    case 'menu':
      return (
        <>
          <g transform="rotate(-12 198 213)" stroke={dark} strokeWidth="4">
            <rect x="133" y="119" width="136" height="186" rx="8" fill="#9F4722" />
            <rect x="129" y="109" width="132" height="184" rx="5" fill={cream} />
            <rect
              x="138"
              y="120"
              width="113"
              height="164"
              rx="4"
              fill="none"
              stroke="#AA7342"
              strokeWidth="2"
            />
            <path
              d="M165 182H230M157 196H203M157 208H201M157 220H221M157 242H218M157 254H214"
              stroke="#825337"
            />
            <text
              x="195"
              y="162"
              stroke="none"
              fontSize="27"
              fontFamily="Georgia,serif"
              fontWeight="700"
              textAnchor="middle"
              fill="#7D381F"
            >
              MENU
            </text>
          </g>
          <Pint transform="translate(277 192) rotate(9) scale(.93)" uid={uid} tall />
        </>
      )
    case 'invite':
      return (
        <>
          <Pint transform="translate(174 176) rotate(-18) scale(-.88 .88)" handle uid={uid} />
          <Pint transform="translate(258 170) rotate(18) scale(.88)" uid={uid} handle />
          <path
            d="M216 103V129M181 103 199 129M249 103 232 129"
            stroke={cream}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <Spark x="218" y="251" r="16" />
        </>
      )
    case 'bakery':
      return (
        <>
          <Grain transform="translate(143 134) rotate(-31) scale(1.4)" />
          <Grain transform="translate(283 118) rotate(23) scale(1.5)" />
          <g transform="rotate(-9 205 220)">
            <path
              d="M154 291V215C76 121 327 88 267 211L264 287Q212 303 154 291Z"
              fill="#AD5522"
              stroke={dark}
              strokeWidth="6"
            />
            <path
              d="M167 278V208C96 136 303 109 255 204L252 276Q213 287 167 278Z"
              fill={cream}
              stroke="#E6A653"
              strokeWidth="4"
            />
            {stars.slice(0, 14).map(([a, b], i) => (
              <circle
                key={i}
                cx={170 + ((a * 11 + i * 17) % 78)}
                cy={174 + (b % 89)}
                r={(i % 3) + 1.6}
                fill="#CF8C40"
              />
            ))}
          </g>
          <Orange transform="translate(265 261)" />
          <g transform="translate(160 181)">
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse
                key={i}
                rx="11"
                ry="19"
                cy="-16"
                transform={'rotate(' + i * 72 + ')'}
                fill="#FFF3CD"
                stroke="#95562A"
                strokeWidth="2.5"
              />
            ))}
            <circle r="10" fill="#D28A28" />
          </g>
        </>
      )
    case 'first':
      return (
        <>
          {[
            [-79, 10],
            [-57, -50],
            [52, 25],
            [65, -50],
            [96, -23],
            [-105, -35],
            [-84, 65],
            [75, 72],
          ].map(([x, y], i) => (
            <g key={i} transform={'translate(' + (216 + x) + ' ' + (216 + y) + ')'}>
              <circle r={8 + (i % 3) * 5} stroke={gold} strokeWidth="2.7" fill="#FFC77D" fillOpacity=".19" />
              <circle cx="-4" cy="-4" r="2.3" fill={cream} />
            </g>
          ))}
          <Pint transform="translate(213 141) rotate(-5) scale(1.27)" uid={uid} tall />
        </>
      )
    case 'finish':
      return (
        <>
          <path d="M118 258H314L301 289H131Z" fill="#BA6835" stroke={dark} strokeWidth="4" />
          <path d="M133 276H299" fill="none" stroke={cream} strokeWidth="6" />
          <Pint transform="translate(153 174) scale(.62)" tint="#8B331F" uid={uid} />
          <Pint transform="translate(278 174) scale(.62)" tint="#F3BF45" uid={uid} />
          <Pint transform="translate(216 156) scale(.78)" uid={uid} />
          <Cone transform="translate(241 263) rotate(64) scale(.7)" />
        </>
      )

    case 'record':
      return (
        <>
          <g transform="rotate(-12 212 214)" stroke={dark} strokeWidth="5">
            <rect x="114" y="119" width="190" height="182" fill="#AD562C" rx="13" />
            <circle cx="199" cy="203" r="77" fill="#1F2329" />
            {[37, 47, 55, 61, 68].map((r) => (
              <circle key={r} cx="199" cy="203" r={r} strokeWidth="1.8" stroke="#796950" fill="none" />
            ))}
            <circle cx="199" cy="203" r="26" fill={gold} />
            <circle cx="199" cy="203" r="4" fill={dark} />
            <path
              d="M187 131 193 176 166 143Z M211 279 201 234 233 268Z"
              stroke="none"
              fill="#FFEAB4"
              opacity=".4"
            />
            <path d="M281 151V198L238 227" fill="none" stroke={cream} strokeWidth="8" />
            <circle cx="281" cy="151" r="10" fill={gold} />
          </g>
          <Pint transform="translate(276 210) rotate(7) scale(.81)" uid={uid} tint="#9C3917" />
          <Spark x="273" y="121" />
        </>
      )
    case 'picnic':
      return (
        <>
          <path d="M128 222Q137 92 215 116T304 231" fill="none" stroke={dark} strokeWidth="24" />
          <path d="M128 222Q137 92 215 116T304 231" fill="none" stroke={gold} strokeWidth="14" />
          <Pint transform="translate(161 168) rotate(-18) scale(.66)" uid={uid} tall />
          <Grain transform="translate(235 142) rotate(20) scale(1.1)" />
          <Orange transform="translate(264 193) scale(.85)" />
          <path d="M108 215H320L296 295H136Z" fill="#CB793C" stroke={dark} strokeWidth="5" />
          <path
            d="M124 245H309M133 272H299M155 214L171 295M197 218L202 295M239 221L235 295M281 216L269 295"
            stroke="#EFBD74"
            strokeWidth="8"
          />
          <path d="M106 207H321V228H232L194 271 150 228H106Z" fill="#AE3A29" stroke={dark} strokeWidth="4" />
          <path
            d="M165 208V240M189 208V261M214 208V247M108 218H321M166 239H218"
            stroke="#FFE1A1"
            strokeWidth="8"
            opacity=".76"
          />
        </>
      )
    case 'journey':
      return (
        <>
          <g transform="rotate(9 215 210)" stroke={dark} strokeWidth="5" strokeLinejoin="round">
            <path d="M115 152 181 120 251 153 310 119V271L251 304 181 275 115 308Z" fill={cream} />
            <path d="M181 120 251 153V304L181 275Z" fill="#D0A86A" />
            <path
              d="M120 207 176 182 224 210 260 193 306 204V267L249 296 182 271 120 302Z"
              stroke="none"
              fill="#668375"
            />
            <path
              d="M136 273C116 204 233 248 217 197S296 186 275 140"
              fill="none"
              stroke="#723823"
              strokeWidth="4"
              strokeDasharray="7 6"
            />
            <path
              d="M178 228C144 179 139 170 139 157A39 39 0 1 1 217 157C217 170 211 179 178 228Z"
              fill="#BA4823"
            />
            <circle cx="178" cy="156" r="14" fill={cream} />
          </g>
          <Pint transform="translate(271 198) rotate(10) scale(.81)" uid={uid} handle />
        </>
      )
    case 'gift':
      return (
        <>
          <g transform="rotate(-8 208 210)" stroke={dark} strokeWidth="5">
            <path
              d="M207 174C163 167 129 128 158 117S208 149 207 174ZM207 174C256 161 283 127 253 116S209 150 207 174Z"
              fill="#E09E36"
            />
            <rect x="124" y="183" width="165" height="117" rx="6" fill="#9F3526" />
            <rect x="115" y="164" width="183" height="36" rx="5" fill="#D85732" />
            <path d="M190 164H224V300H190Z" fill={gold} />
            <path d="M202 169V296" stroke={cream} />
          </g>
          <Cone transform="translate(269 241) scale(.95)" />
          <Spark x="143" y="235" r="15" />
          <Spark x="296" y="152" r="9" />
          <Spark x="134" y="126" />
        </>
      )
    case 'night':
    default:
      return (
        <>
          <path d="M263 109A53 53 0 1 0 318 181Q247 194 263 109Z" fill={cream} />
          <g transform="rotate(-11 180 240)" stroke={dark} strokeWidth="5">
            <path d="M157 280V191Q157 184 174 163L178 106H201L204 163Q224 185 224 191V280Z" fill="#5F351B" />
            <path d="M176 119H204M164 194V260" stroke="#F2B846" strokeWidth="4" />
            <rect x="172" y="103" width="34" height="12" fill={gold} />
            <rect x="152" y="195" width="77" height="63" rx="6" fill="#E7B756" />
            <path
              d="M190 202 196 218 216 218 200 230 206 246 190 236 175 246 179 230 166 218 184 218Z"
              fill="#68371F"
              stroke="none"
            />
          </g>
          <Pint transform="translate(262 197) rotate(7) scale(.8)" uid={uid} />
        </>
      )
  }
}

export function TypeIcon({ type, ...rest }) {
  const Symbol = symbols[type.motif]
  return <Symbol {...rest} />
}
const sceneColors = [
  '#552B1E',
  '#552A1C',
  '#394131',
  '#47301A',
  '#51353F',
  '#604021',
  '#2B4645',
  '#522F1C',
  '#3A4933',
  '#254747',
  '#5F2926',
  '#243948',
]
export default function BeerMedal({ scene, step = 0, type, compact = false, ...props }) {
  const uid = 'cap' + useId().replace(/[^a-z0-9]/gi, '')
  const accent = type?.color || gold
  const ink = type?.ink || sceneColors[step]
  const ref = (name) => 'url(#' + uid + name + ')'
  return (
    <svg
      viewBox="0 0 432 432"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <defs>
        <linearGradient id={uid + 'brass'} x1=".15" y1="0" x2=".95" y2="1">
          <stop stopColor="#89603D" />
          <stop offset=".16" stopColor="#FFEDAC" />
          <stop offset=".3" stopColor={type?.foil || accent} />
          <stop offset=".49" stopColor="#976439" />
          <stop offset=".7" stopColor="#BC8E57" />
          <stop offset=".89" stopColor="#FFE2A3" />
          <stop offset="1" stopColor="#8D5C31" />
        </linearGradient>
        <radialGradient id={uid + 'enamel'} fy=".34">
          <stop stopColor={ink} />
          <stop offset=".72" stopColor={ink} />
          <stop offset="1" stopColor="#141719" />
        </radialGradient>
        <linearGradient id={uid + 'ale'} x1="0" y1="0" x2=".75" y2="1">
          <stop stopColor="#EF9825" />
          <stop offset=".42" stopColor="#FFBD36" />
          <stop offset=".81" stopColor="#D67212" />
          <stop offset="1" stopColor="#DC9631" />
        </linearGradient>
        <path id={uid + 'top'} d="M65 216A151 151 0 0 1 367 216" />
        <path id={uid + 'base'} d="M49 216A167 167 0 0 0 383 216" />
      </defs>
      <path d={outline} fill={ref('brass')} stroke="#D19C60" strokeWidth="2" />
      {Array.from({ length: 24 }, (_, i) => (
        <g transform={'rotate(' + i * 15 + ' 216 216)'} key={i}>
          <path fill="#3A240F" fillOpacity=".48" d="M227 8 240 21 251 16 242 42 230 43Z" />
          <path d="M207 12 210 37 203 36Z" fill="#FFF0C8" fillOpacity=".68" />
        </g>
      ))}
      <circle cx="216" cy="216" r="184" fill="#111417" stroke="#5B371A" strokeWidth="3.5" />
      <circle cx="216" cy="216" r="177" fill="none" stroke={ref('brass')} strokeWidth="3.5" />
      <circle cx="216" cy="216" r="142" fill={ref('enamel')} stroke={accent} strokeWidth="3" />
      <circle
        cx="216"
        cy="216"
        r="133"
        fill="none"
        stroke={accent}
        strokeWidth="1.8"
        strokeDasharray="2 4"
        opacity=".68"
      />
      {!compact && (
        <>
          <g fontFamily="Georgia,Times New Roman,serif" fill={cream} fontWeight="bold" textAnchor="middle">
            <text fontSize="20" letterSpacing="3.6">
              <textPath href={'#' + uid + 'top'} startOffset="50%">
                DIGITAL BEER MUSEUM
              </textPath>
            </text>
            <text fontSize="18.5" letterSpacing="3.1">
              <textPath href={'#' + uid + 'base'} startOffset="50%">
                {type ? 'BEER PERSONALITY' : 'TASTING NOTES  ·  ' + String(step + 1).padStart(2, '0')}
              </textPath>
            </text>
          </g>
          <g fill={accent}>
            {[1, -1].map((d) => (
              <g key={d} transform={'translate(' + (216 + d * 159) + ' 216)'}>
                <path d="M-8 0 0-12 8 0 0 12Z" />
                <circle cy="21" r="2" />
                <circle cy="-21" r="2" />
              </g>
            ))}
          </g>
          <g stroke={accent} opacity={type ? 0.21 : 0.32} strokeWidth="1.55">
            {Array.from({ length: 48 }, (_, i) => (
              <path
                key={i}
                transform={'rotate(' + i * 7.5 + ' 216 216)'}
                d={'M216 92V' + (i % 2 ? 111 : 134)}
              />
            ))}
          </g>
          <Spark x={110} y={205} r={5} />
          <Spark x={309} y={205} r={5} />
          <Spark x={149} y={131} r={7} />
          <Spark x={276} y={130} r={5} />
        </>
      )}
      {type ? (
        <g>
          <TypeIcon
            type={type}
            width={compact ? 144 : 68}
            height={compact ? 144 : 68}
            x={compact ? 144 : 182}
            y={compact ? 144 : 111}
            color={accent}
            strokeWidth={1.4}
          />
          {!compact && (
            <>
              <path d="M91 187Q216 172 341 187V252Q216 265 91 252Z" fill="#111414" fillOpacity=".86" />
              <path
                d="M97 187Q216 173 335 187M97 252Q216 264 335 252"
                stroke={accent}
                strokeWidth="2"
                fill="none"
              />
              <text
                x="216"
                y="240"
                textAnchor="middle"
                textLength="223"
                lengthAdjust="spacingAndGlyphs"
                fontSize="64"
                fontFamily="Georgia,serif"
                fontWeight="bold"
                fill={cream}
              >
                {type.code}
              </text>
              <Grain transform="translate(135 268) rotate(-62) scale(.83)" color={accent} />
              <Grain transform="translate(297 268) rotate(62) scale(.83)" color={accent} />
              <Spark x={216} y={305} r={11} />
              <Spark x={216} y={283} r={4} />
            </>
          )}
        </g>
      ) : (
        <GlassScene scene={scene} uid={uid} />
      )}
    </svg>
  )
}
