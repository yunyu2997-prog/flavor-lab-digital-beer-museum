import { useId } from 'react'

// 每对数字都是一个高度和半径。玻璃外壁、内壁、反光与泡沫裁切共用同一条对称曲线。
const profiles = {
  flute: [
    [27, 70],
    [54, 67],
    [120, 61],
    [209, 44],
    [265, 35],
    [284, 29],
    [291, 23],
  ],
  wheat: [
    [27, 64],
    [43, 64],
    [80, 77],
    [122, 74],
    [195, 48],
    [256, 40],
    [294, 47],
    [306, 47],
  ],
  pint: [
    [27, 85],
    [54, 86],
    [76, 88],
    [90, 86],
    [157, 77],
    [236, 66],
    [303, 59],
  ],
  tulip: [
    [50, 70],
    [77, 64],
    [105, 67],
    [166, 90],
    [207, 86],
    [242, 58],
    [256, 25],
  ],
  chalice: [
    [69, 100],
    [108, 97],
    [158, 94],
    [200, 80],
    [228, 52],
    [242, 21],
  ],
}
function wall(points, scale) {
  const p = points.map(([y, r]) => [120 + r * scale, y])
  return p
    .map(([x, y], i) => {
      if (!i) return x + ' ' + y
      const [a, b] = p[i - 1],
        before = p[i - 2] || p[i - 1],
        after = p[i + 1] || p[i]
      return (
        ' C ' +
        [
          a + (x - before[0]) / 6,
          b + (y - before[1]) / 6,
          x - (after[0] - a) / 6,
          y - (after[1] - b) / 6,
          x,
          y,
        ]
          .map((v) => Number(v.toFixed(2)))
          .join(' ')
      )
    })
    .join('')
}
function silhouette(points, scale = 1) {
  return (
    'M' +
    wall(points, -scale) +
    ' Q120 ' +
    (points.at(-1)[0] + 17) +
    ' ' +
    wall([...points].reverse(), scale) +
    ' Q120 ' +
    (points[0][0] + 19) +
    ' ' +
    (120 - points[0][1] * scale) +
    ' ' +
    points[0][0] +
    ' Z'
  )
}
const fract = (n) => n - Math.floor(n)
const scatter = (i, seed) => fract(Math.sin((i + seed) * 132.78) * 43758.5453)

export function BrewGlass({ beer, small = false, locked = false, ...props }) {
  const prefix = 'glass' + useId().replace(/[^a-z0-9]/gi, '')
  const id = (s) => prefix + s
  const url = (s) => 'url(#' + id(s) + ')'
  const style = beer.style ?? beer
  const { color, haze } = beer
  const dark = (beer.srm ?? style.srmRange[0]) > 18
  const points = profiles[style.glass]
  const [top, r] = points[0],
    [base, foot] = points.at(-1)
  const stem = base < 300
  const head =
    top + (style.glass === 'wheat' ? 57 : style.glass === 'chalice' ? 39 : style.glass === 'flute' ? 34 : 43)
  const body = silhouette(points)
  const inner = points.map(([y, radius], i) => [y - (i === points.length - 1 ? 9 : 0), radius - 5])
  const shine = (a, b) => 'M' + wall(points, a) + ' L' + wall([...points].reverse(), b) + ' Z'
  const foam = dark ? '#eed3ad' : '#fff6df'
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 340" aria-hidden="true" {...props}>
      <defs>
        <clipPath id={id('inner')}>
          <path d={silhouette(inner)} />
        </clipPath>
        <linearGradient id={id('crystal')}>
          <stop stopColor="#e4cfab" stopOpacity=".7" />
          <stop offset=".045" stopColor="#623b1b" stopOpacity=".72" />
          <stop offset=".09" stopColor="#fff9e5" stopOpacity=".8" />
          <stop offset=".27" stopColor="#eae8e3" stopOpacity=".08" />
          <stop offset=".63" stopColor="#b9bbb5" stopOpacity=".26" />
          <stop offset=".82" stopColor="#684e33" stopOpacity=".5" />
          <stop offset=".95" stopColor="#ffe7c3" stopOpacity=".81" />
          <stop offset="1" stopColor="#776041" />
        </linearGradient>
        <linearGradient id={id('beer')}>
          <stop stopColor="#2a1308" stopOpacity=".86" />
          <stop offset=".08" stopColor="#6d2f0a" stopOpacity=".46" />
          <stop offset=".23" stopColor={color} stopOpacity="0" />
          <stop offset=".49" stopColor={dark ? '#080302' : '#9a3a01'} stopOpacity={0.6 - 0.28 * haze} />
          <stop offset=".75" stopColor={color} stopOpacity="0" />
          <stop offset=".95" stopColor="#521900" stopOpacity=".42" />
          <stop offset="1" stopColor="#22150e" stopOpacity=".79" />
        </linearGradient>
        <radialGradient id={id('light')} cy=".83" r=".77">
          <stop stopColor={dark ? '#b13e0b' : '#ffea78'} stopOpacity={dark ? 0.12 : 0.83 - 0.42 * haze} />
          <stop offset=".78" stopColor={color} stopOpacity=".05" />
          <stop offset="1" stopColor="#401a04" stopOpacity=".44" />
        </radialGradient>
        <linearGradient id={id('foam')}>
          <stop stopColor={dark ? '#9f7c59' : '#d2b388'} />
          <stop offset=".21" stopColor={foam} />
          <stop offset=".6" stopColor={dark ? '#d7b48c' : '#eedcba'} />
          <stop offset=".86" stopColor={foam} />
          <stop offset="1" stopColor="#b19672" />
        </linearGradient>
        <linearGradient id={id('glint')} x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".92" />
          <stop offset=".22" stopColor="#f8fbff" stopOpacity=".35" />
          <stop offset=".62" stopColor="#fff6df" stopOpacity=".04" />
          <stop offset="1" stopColor="#fff8e0" stopOpacity=".44" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="321" rx="86" ry="11" fill="#060302" opacity=".36" />
      {stem && (
        <g
          fill={locked ? '#343536' : url('crystal')}
          stroke={locked ? '#565559' : '#ffe7be'}
          strokeOpacity=".6"
        >
          <path
            d={
              'M' +
              (120 - foot) +
              ' ' +
              (base - 1) +
              ' Q111 ' +
              (base + 11) +
              ' 110 ' +
              (base + 20) +
              ' L109 299 Q108 309 71 311 Q38 316 70 323 Q120 331 170 323 Q202 316 169 311 Q132 309 131 299 L130 ' +
              (base + 20) +
              ' Q129 ' +
              (base + 11) +
              ' ' +
              (120 + foot) +
              ' ' +
              (base - 1) +
              ' Z'
            }
          />
          <ellipse cx="120" cy="317" rx="63" ry="7" fill="none" />
          <path d={'M116 ' + (base + 9) + ' V302Q115 311 90 314'} fill="none" strokeWidth="3" />
        </g>
      )}
      <path
        d={body}
        fill={locked ? '#28292b' : url('crystal')}
        stroke={locked ? '#565559' : '#ffedc9'}
        strokeOpacity=".78"
        strokeWidth="1.7"
      />
      {locked ? (
        <path d={shine(-0.83, -0.77)} fill="#454649" />
      ) : (
        <>
          <g clipPath={url('inner')}>
            <rect x="10" y={top} width="220" height="320" fill={color} />
            <rect x="10" y={top} width="220" height="320" fill={url('beer')} />
            <rect x="10" y={head - 27} width="220" height={base - head + 31} fill={url('light')} />
            <ellipse
              cx="117"
              cy={head + 78}
              rx="106"
              ry="172"
              fill={dark ? '#1c0d09' : '#ffd486'}
              opacity={haze * 0.23}
            />
            {!small &&
              Array.from({ length: dark ? 85 : 153 }, (_, i) => {
                const x = 120 + (scatter(i, 5) - 0.5) * 1.85 * r
                const y = head + (base - head) * scatter(i, 92)
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={0.38 + scatter(i, 173) * 1.37}
                    fill="#fffcd9"
                    opacity={(1.1 - 0.71 * haze) * (0.17 + 0.67 * scatter(i, 224))}
                  />
                )
              })}
            <path
              d={
                'M9 ' +
                (top - 1) +
                ' H231 V' +
                head +
                ' Q188 ' +
                (head - 3) +
                ' 162 ' +
                (head + 3) +
                ' T93 ' +
                (head + 2) +
                ' T9 ' +
                (head - 3) +
                ' Z'
              }
              fill={url('foam')}
            />
            {!small &&
              Array.from({ length: 126 }, (_, i) => {
                const x = 120 + (scatter(i, 3) - 0.5) * r * 1.91,
                  y = top + 4 + (head - top - 6) * scatter(i, 135)
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={0.36 + scatter(i, 279) * 1.65}
                    stroke={i % 3 ? '#fff9eb' : '#b79870'}
                    strokeWidth=".68"
                    opacity=".44"
                    fill="none"
                  />
                )
              })}
            <path d={shine(-0.86, -0.63)} fill={url('glint')} opacity=".64" />
            <path d={shine(-0.59, -0.55)} fill={url('glint')} opacity=".74" />
            <path d={shine(0.77, 0.87)} fill={url('glint')} />
            <path d={shine(0.6, 0.63)} fill="#ffe9b7" opacity=".15" />
          </g>
          <path
            d={'M' + wall(points, -0.95)}
            fill="none"
            stroke="#fff8ee"
            strokeOpacity=".73"
            strokeWidth="1.5"
          />
          <path
            d={'M' + wall(points, 0.965)}
            fill="none"
            stroke="#fff0ce"
            strokeOpacity=".72"
            strokeWidth="1.3"
          />
          <path
            d={
              'M' +
              (120 - foot + 1) +
              ' ' +
              (base - 5) +
              ' Q120 ' +
              (base + 10) +
              ' ' +
              (120 + foot - 1) +
              ' ' +
              (base - 5)
            }
            stroke="#fff4d7"
            opacity=".52"
            strokeWidth="2.4"
            fill="none"
          />
          <ellipse
            cx="120"
            cy={top}
            rx={r}
            ry="10"
            fill={url('crystal')}
            stroke="#f9ead1"
            strokeWidth="1.5"
          />
          <ellipse cx="120" cy={top} rx={r - 5} ry="7" fill={foam} />
          <path
            d={
              'M' +
              (120 - r + 7) +
              ' ' +
              (top - 4) +
              ' Q118 ' +
              (top - 16) +
              ' ' +
              (120 + r - 8) +
              ' ' +
              (top - 4)
            }
            fill="none"
            stroke="#fff6e8"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  )
}

// 六组手绘线版风景。用同一母版印在开杯展签和独立 SVG 酒标上。
function Skyline({ site }) {
  switch (site) {
    case 'pilsen':
      return (
        <path d="M18 224H36V173H43V146L51 126L59 146V173H67V204H79V183H90V166H112V225M43 147H59M48 155H54V165H48ZM42 217V191Q51 177 60 191V217M285 216V182H312V143H320V119L328 89L336 119V143H342V194H356V164H372V205H392M314 143H342M321 120H336M317 201V171Q327 154 337 171V201M362 173V195M368 173V195M80 200V213M91 198V215" />
      )
    case 'bavaria':
      return (
        <path d="M0 238L44 201L57 204L96 142L121 172L153 106L194 177L241 149L286 187L313 144L344 188L356 178L410 238M64 193L84 184L95 193L102 178L112 182L115 166M288 183L311 173L319 178L322 165L344 188M20 225L72 218L120 238M277 221L336 205L380 217M34 265Q95 214 165 255M272 249Q337 219 381 264" />
      )
    case 'brussels':
      return (
        <path d="M20 216H36V179H42V169H50V161H59V169H66V179H72V224M73 217V153H81V144H86V133H98V144H104V153H110V211M46 186H62M46 196H62M83 168H100M83 178H100M83 188H100M286 225V165H300V141H306L310 104L314 141H320V165H331V215M307 105V84M308 88H318L308 92M333 227V191H339V180H345V171H354V180H360V191H368V215H390M344 202H357M301 181H320M301 191H320M301 201H320" />
      )
    case 'dublin':
      return (
        <path d="M13 215Q54 177 138 182M16 226Q54 189 141 194M30 219L39 255M48 209L52 251M69 203L74 249M91 198L95 242M318 191L320 246M348 202L351 253M270 176Q352 179 393 217M269 188Q352 191 393 228M289 176V120H307V179M285 120L298 102L312 120ZM335 189V141H349V194M340 148V164M44 196V166H68V185M52 168V148H59V166M36 258L99 248M299 252L367 263M39 266L109 257" />
      )
    case 'pnw':
      return (
        <g>
          <path d="M0 214L44 168L61 182L93 134L127 172L154 146L182 205M268 178L314 103L365 175L382 161L413 201M306 118L313 138L320 132L350 157" />
          {[36, 62, 94, 120, 282, 304, 342, 367].map((x, i) => (
            <path
              key={x}
              transform={'translate(' + x + ' 250) scale(' + (0.61 + ((i * 3) % 7) * 0.061) + ')'}
              d="M0 0V-93M0-93L-12-68L-5-72L-20-48L-10-52L-25-22L0-32L25-22L10-52L20-48L5-72L12-68Z"
            />
          ))}
        </g>
      )
    case 'china':
      return (
        <path d="M9 200Q53 136 96 179T147 182M34 207Q72 167 130 212M236 223L382 234M313 223V174H352V230M320 221V185H345V229M302 174Q313 180 332 157Q351 180 364 174L355 184H311ZM305 156Q321 163 332 130Q346 164 360 156L351 164H313ZM332 133V119M22 230H111M39 243Q51 196 98 223L138 253M52 238Q69 217 103 238M303 248H371M290 262H351M42 253H126" />
      )
    default:
      return null
  }
}

export function BrewEmblem({ beer, ...props }) {
  const prefix = 'crest' + useId().replace(/[^a-z0-9]/gi, '')
  const gold = beer.isRare ? '#ffda8d' : '#dfab63'
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 394" aria-hidden="true" {...props}>
      <defs>
        <radialGradient id={prefix + 'sun'}>
          <stop stopColor={beer.color} stopOpacity=".72" />
          <stop offset=".63" stopColor="#cd842e" stopOpacity=".17" />
          <stop offset="1" stopColor="#8f511e" stopOpacity="0" />
        </radialGradient>
        <clipPath id={prefix + 'disc'}>
          <circle cx="205" cy="189" r="160" />
        </clipPath>
      </defs>
      <circle cx="205" cy="189" r="194" fill={'url(#' + prefix + 'sun)'} />
      <g stroke={gold} fill="none">
        <circle cx="205" cy="189" r="176" opacity=".53" />
        <circle cx="205" cy="189" r="161" opacity=".58" strokeWidth="1.6" />
        <circle cx="205" cy="189" r="184" opacity=".25" strokeDasharray="1 6" />
        {Array.from({ length: 120 }, (_, i) => (
          <path
            key={i}
            d={'M205 16V' + (i % 5 ? 19 : 25)}
            transform={'rotate(' + i * 3 + ' 205 189)'}
            opacity={i % 5 ? 0.4 : 0.74}
            strokeWidth={i % 5 ? 1 : 1.7}
          />
        ))}
        <g clipPath={'url(#' + prefix + 'disc)'} opacity=".83">
          {Array.from({ length: 49 }, (_, i) => (
            <path
              key={i}
              d="M205 32V108"
              transform={'rotate(' + (-81 + i * 3.375) + ' 205 189)'}
              strokeWidth=".8"
              opacity=".25"
            />
          ))}
          <Skyline site={beer.recipe.region} />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={
                'M0 ' +
                (228 + i * 10) +
                ' Q92 ' +
                (217 + i * 10) +
                ' 194 ' +
                (242 + i * 7) +
                ' T410 ' +
                (226 + i * 10)
              }
              opacity={0.7 - i * 0.041}
            />
          ))}
        </g>
        <path fill={gold} d="M205 1L209 9L217 13L209 17L205 25L201 17L193 13L201 9Z" />
        {[1, -1].map((sign) => (
          <g key={sign} transform={'translate(205 190) scale(' + sign + ' 1)'}>
            <path d="M54 182Q159 143 176 33" strokeWidth="1.8" />
            {Array.from({ length: 12 }, (_, i) => (
              <g
                key={i}
                transform={'rotate(' + (17 + i * 4.7) + ' 0 0) translate(179 0)'}
                fill={gold}
                stroke="none"
              >
                <path opacity=".8" d="M0 3Q14 -4 12 -17Q0 -10 0 3" />
                <path opacity=".66" d="M-2 6Q-12 3 -12 -10Q-2 -6 -2 6" />
              </g>
            ))}
          </g>
        ))}
      </g>
      <BrewGlass beer={beer} x="85" y="30" width="240" height="340" />
    </svg>
  )
}
