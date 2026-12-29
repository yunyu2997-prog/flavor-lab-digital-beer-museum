import { useId } from 'react'

const lines = (len, fn) => Array.from({ length: len }, (_, i) => <g key={i}>{fn(i)}</g>)
const shadow = '#281f1a'
function Brewery({ abbey }) {
  return (
    <g>
      {lines(6, (i) => (
        <g transform={'translate(' + (260 + 38 * i) + ' ' + (73 + (i % 3) * 5) + ')'}>
          <path d="M0 36V0L19 -19L38 0V36Z" fill={shadow} />
          <path d="M-3 2L19 -22L41 2M0 1H38M0 4H38M12 -3H26M14 -6H24" />
          {lines(3, (j) => (
            <path
              transform={'translate(' + (6 + 11 * j) + ' 9)'}
              d="M-2 8V1Q0 -3 2 1V8ZM-2 21V13H2V21Z"
              fill="#b8823e"
            />
          ))}
        </g>
      ))}
      {[-1, 1].map((s, i) => (
        <g key={s} transform={'translate(' + (357 + s * 31) + ' ' + i * 5 + ')'}>
          <path d="M-11 113V46H-14L-9 40L-8 33 0 11 8 33 9 40 14 46H11V113Z" fill={shadow} />
          <path d="M0 6V39M-4 10H4M-8 35L0 15 8 35M-11 39H11M-11 49H11M-11 66H11M-6 62V55Q-4 50 -2 55V62ZM2 62V55Q4 50 6 55V62Z" />
          <circle cy="73" r="3" />
        </g>
      ))}
      <path d="M333 114V71L357 44L381 71V114Z" fill="#36261c" />
      <path d="M329 73L357 41L385 73M357 31V45M352 36H362M346 114V98Q357 78 368 98V114M334 85H380" />
      <circle cx="357" cy="70" r="9" />
      <circle cx="357" cy="70" r="6" />
      <path d="M357 64V70L362 72" />
      {!abbey && (
        <g>
          <path d="M426 86V35H423V30H440V35H437V86Z" fill={shadow} />
          <path d="M426 44H437M426 47H437M426 70H437M426 73H437M431 23C430 10 457 24 466 12M422 15C439 6 465 17 481 5" />
        </g>
      )}
    </g>
  )
}
function Ship() {
  return (
    <g fill={shadow}>
      <path d="M232 109Q345 104 452 108M260 121H436M278 128H345M347 125H392M290 116H489" fill="none" />
      <path d="M259 83Q337 106 438 79L403 110 306 111Z" />
      <path
        d="M278 93Q343 108 420 90M294 101Q351 113 404 98M270 84L231 68M267 88L246 73M313 91L249 74M348 96V7M396 88V28M293 88V26"
        fill="none"
      />
      {[293, 348, 396].map((x, i) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + (i === 1 ? 12 : 31) + ') scale(' + (i === 1 ? 1 : 0.74) + ')'}
        >
          <path d="M-37 78L0 0L36 78M-25 78L0 0L20 78M0 0L18 5L0 9Z" fill="none" />
          {lines(3, (j) => (
            <g transform={'translate(0 ' + (10 + j * 22) + ') scale(' + (j * 0.2 + 0.6) + ' 1)'}>
              <path d="M-25 0Q0 3 24 0Q14 13 20 22Q1 19 -29 22Q-20 10 -25 0Z" fill="#5c3f27" />
              <path d="M-18 4L-20 17M-11 4L-13 17M-5 4L-6 17M1 4V16M7 4L6 17M13 4L11 17" opacity=".6" />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}
function Casks() {
  return (
    <g>
      {[
        [-42, 90],
        [36, 90],
        [-2, 44],
      ].map(([x, y]) => (
        <g key={x} transform={'translate(' + (356 + x) + ' ' + y + ')'}>
          <path d="M-22 -26Q14 -39 48 -30A21 28 0 0 1 48 24Q15 30 -22 26Z" fill={shadow} />
          {lines(8, (i) => (
            <path d={'M-22 ' + (i * 7 - 25) + ' Q10 ' + (i * 8 - 34) + ' 49 ' + (i * 7 - 28)} fill="none" />
          ))}
          {lines(3, (i) => (
            <path d={'M' + (i * 25 - 13) + ' -30q32 25 0 56h4q32 -31 0 -56Z'} fill="#a46f35" />
          ))}
          <ellipse cx="-21" rx="26" ry="27" fill="#38291e" />
          <circle cx="-21" r="23" />
          <path d="M-37 -16V16M-29 -21V21M-22 -22V22M-14 -21V21M-6 -17V17" />
          <circle cx="-18" cy="-5" r="3" fill="#261c12" />
        </g>
      ))}
    </g>
  )
}
function Script() {
  return (
    <g>
      <path d="M252 47Q291 19 352 48Q385 18 455 41L450 107Q399 89 352 119Q304 95 248 112Z" fill="#2c2019" />
      <path d="M256 45V39Q305 18 352 44Q393 14 452 34L449 101Q391 86 352 112Q296 91 254 106Z" fill="#493523" />
      <path d="M352 44V112M349 46V110M356 46V109" />
      {lines(10, (i) => (
        <path
          transform={'translate(0 ' + i * 5.6 + ')'}
          d="M266 42Q296 30 338 46M364 45Q391 30 438 37"
          opacity=".76"
        />
      ))}
      <path d="M307 101Q358 34 417 10Q415 37 388 47L396 38Q374 61 356 56Q341 75 307 101Z" fill={shadow} />
      <path d="M310 99Q341 59 410 16" />
      <circle cx="403" cy="88" r="15" fill="#67361d" />
      <circle cx="403" cy="88" r="11" />
      <path d="M397 85L403 80 410 85 403 96Z" />
    </g>
  )
}
function Products({ type }) {
  const glass = type === 'glass',
    can = type === 'can'
  return (
    <g transform="translate(353 0)">
      {[-1, 1].map((s) => (
        <g key={s} transform={'scale(' + s + ' 1)'}>
          <path d="M55 114Q86 83 90 19M56 114Q63 83 58 66M69 99Q102 78 117 77" />
          {lines(9, (i) => (
            <g
              transform={
                'translate(' +
                (91 - i * 1.4 - i * i * 0.14) +
                ' ' +
                (27 + i * 7) +
                ') rotate(' +
                (13 + i * 2) +
                ')'
              }
            >
              <path d="M0 0Q-11 -3 -9 -14Q1 -6 0 0Q10 -4 10 -14Q1 -9 0 0Z" fill="#694423" />
            </g>
          ))}
        </g>
      ))}
      {glass || can ? (
        <g>
          <path
            d={
              can
                ? 'M-26 20H26L28 30V99L24 109H-24L-28 99V30Z'
                : 'M-34 19H34L23 84Q22 88 6 91V103L29 109V112H-29V109L-6 103V91Q-22 88 -23 84Z'
            }
            fill={shadow}
          />
          <ellipse cy="19" rx={can ? 26 : 34} ry="5" fill="#825c37" />
          <path
            d={
              can
                ? 'M-26 24H26M-26 31H26M-26 98H26M-26 103H26M-19 34V95M19 34V95M-22 30V97'
                : 'M-28 39H28L19 82Q0 92 -19 82Z'
            }
            fill={can ? 'none' : '#96622e'}
          />
          {glass ? (
            <>
              <path d="M-29 30Q-23 18 -15 26Q-7 17 4 25Q19 18 28 31V39H-28Z" fill="#dfba7b" />
              {lines(16, (i) => (
                <circle cx={11 * Math.cos(i * 3.6)} cy={45 + i * 2.2} r={(i % 2) + 1} />
              ))}
            </>
          ) : (
            <>
              <circle cy="65" r="16" />
              <path d="M0 51L4 61L15 62L7 69L10 78L0 72L-10 78L-7 69L-15 62L-4 61Z" fill="#976333" />
            </>
          )}
        </g>
      ) : type === 'hops' ? (
        <g>
          {lines(6, (i) => (
            <g transform={'translate(0 ' + (86 - 13 * i) + ') scale(' + (1 - Math.abs(i - 2) * 0.11) + ')'}>
              <path d="M0 2Q-5 23 -28 28Q-33 7 -21 -6M0 2Q5 23 28 28Q33 7 21 -6" fill="#684929" />
              <path d="M0 -7Q28 4 0 32Q-29 7 0 -7Z" fill="#3a2a19" />
              <path d="M0 2V25M-6 10L0 16L6 10" />
            </g>
          ))}
          <path d="M0 21Q0 9 16 8" />
        </g>
      ) : (
        <g fill="#53351d">
          <path d="M-45 106V65Q-45 44 -12 37V15H12V37Q45 44 45 65V106Z" />
          <path d="M-48 62H48V69H-48ZM-46 98H46V103H-46ZM-16 15H16V20H-16Z" fill="#a37844" />
          <path d="M-37 100V73M-33 100V73M33 100V73M37 100V73M-33 59Q-31 47 -8 39M-29 60Q-28 51 -10 43M0 36V20M-8 36V20" />
          <circle cy="84" r="12" fill={shadow} />
          <circle cy="84" r="9" />
          <path d="M0 84L5 80" />
        </g>
      )}
    </g>
  )
}

export default function Engraving({ type }) {
  const id = useId()
  return (
    <svg aria-hidden="true" className="engraving" viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#211c19" />
          <stop offset="1" stopColor="#513925" />
        </linearGradient>
        <linearGradient id={id + 'v'}>
          <stop stopColor="#1c1918" />
          <stop offset=".47" stopColor="#261f18" stopOpacity="0" />
          <stop offset="1" stopColor="#090803" stopOpacity=".17" />
        </linearGradient>
      </defs>
      <rect width="512" height="140" fill={'url(#' + id + ')'} />
      <g stroke="#edbd7d" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g opacity=".48">
          {lines(18, (i) => (
            <path
              key={i}
              d={'M0 ' + (14 + i * 6) + 'h' + (220 + (i % 4) * 24) + 'm115 0h180'}
              opacity={0.24 + (i % 3) * 0.1}
            />
          ))}
          {lines(6, (i) => (
            <circle key={i} cx="342" cy="96" r={57 + i * 5} opacity={1 - i * 0.14} />
          ))}
          <path d="M127 89L233 58L294 83L340 66L372 77L487 46L542 67V128H100Z" fill="#312216" />
          <path
            d="M139 97L189 80L212 84L247 71L274 86L359 69L395 78L461 61L482 70L549 49V132H120Z"
            fill="#2a2019"
          />
          {lines(12, (i) => (
            <path key={i} d={'M0 ' + (108 + i * 2.8) + 'h' + (490 - (i % 5) * 39)} opacity=".66" />
          ))}
        </g>
        {type === 'harbor' ? (
          <Ship />
        ) : type === 'city' || type === 'abbey' ? (
          <Brewery abbey={type === 'abbey'} />
        ) : type === 'book' ? (
          <Script />
        ) : type === 'barrels' ? (
          <Casks />
        ) : (
          <Products type={type} />
        )}
        <rect width="512" height="140" fill={'url(#' + id + 'v)'} stroke="none" />
      </g>
    </svg>
  )
}
