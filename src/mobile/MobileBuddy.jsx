import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronDown,
  Utensils,
  UsersRound,
  Compass,
  ShoppingBag,
  CalendarDays,
} from 'lucide-react'
import { compareBuddies, buddyShare } from '../data/beerBuddy'
import { profiles, barsFor, resultHash } from '../data/beerMbti'
import { useCellar } from '../useCellar'
import BeerMedal from '../components/BeerMedal'
import BuddyPoster from '../components/BuddyPoster'
import MobileBottles from './MobileBottles'
import MobilePoster from './MobilePoster'
import MobileTypePicker from './MobileTypePicker'
import Icon from './MobileIcon'

const fields = [UsersRound, Compass, ShoppingBag, CalendarDays]
function Person({ type, change, who }) {
  return (
    <button
      className="m-person"
      type="button"
      aria-haspopup="dialog"
      aria-label={'切换' + who + '的人格 ' + type.code}
      onClick={change}
    >
      <BeerMedal compact type={type} />
      <strong style={{ color: type.color }}>{type.code}</strong>
      <span>
        {who}
        <Icon as={ChevronDown} />
      </span>
    </button>
  )
}
function Compatibility({ score }) {
  return (
    <div
      className="m-match-score"
      role="meter"
      aria-label="合拍指数"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="#f6c36826" strokeWidth="4" />
        <circle
          cx="50"
          cy="50"
          r="46"
          pathLength="100"
          strokeDasharray={score + ' 100'}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <strong>
        {score}
        <small>%</small>
      </strong>
      <span>合拍指数</span>
    </div>
  )
}

export default function MobileBuddy({ museum }) {
  const {
    route,
    session: { result },
    saved,
    update,
    audio,
  } = museum
  const [side, choose] = useState('')
  const { achieve } = useCellar()
  const a = profiles[result.code],
    b = profiles[route.partner]
  const pair = useMemo(() => compareBuddies(a.code, b.code), [a, b])
  const first = useRef({ code: a.code, bars: route.bars })
  const mine = saved?.code === a.code && barsFor(saved) === route.bars
  useEffect(() => {
    achieve('buddy')
  }, [achieve])
  function change(code, sharedBars) {
    if (side === 'self') {
      const bars =
        sharedBars ||
        (code === a.code
          ? route.bars
          : code === first.current.code
            ? first.current.bars
            : code === saved?.code
              ? barsFor(saved)
              : '')
      update({ type: code, bars })
    } else update({ partner: code })
    choose('')
    audio.select()
  }
  return (
    <div className="m-page m-stack m-buddy">
      <a className="m-link m-back" href={mine ? '#/mbti' : resultHash(result)}>
        <Icon as={ChevronLeft} />
        {mine ? '我的测验结果' : a.code + ' 人格档案'}
      </a>
      <section className="m-panel m-pair">
        <p>双人酒搭子合拍</p>
        <div className="m-pair-dial">
          <Person type={a} change={() => choose('self')} who="我" />
          <Compatibility score={pair.score} />
          <Person type={b} change={() => choose('friend')} who="朋友" />
        </div>
        <small>{pair.archetype}</small>
        <h1 className="m-serif">{pair.title}</h1>
        <p>{pair.comment}</p>
      </section>
      <section className="m-compatibility" aria-label="四维合拍明细">
        {pair.dimensions.map((row, i) => (
          <article className="m-panel" key={row.letters}>
            <h2>
              <Icon as={fields[i]} />
              {row.label}
            </h2>
            <div>
              <strong>{row.same ? '同频' : '互补'}</strong>
              <span>
                {row.left} × {row.right}
              </span>
            </div>
            <p>{row.reason}</p>
          </article>
        ))}
      </section>
      <div className="m-duo-order">
        <div className="m-dish">
          <Icon as={Utensils} />
          共享下酒菜 <strong>{pair.dish}</strong>
        </div>
        <MobileBottles
          key={a.code + b.code}
          museum={museum}
          title="今晚双人 3 瓶拼单酒单"
          bottles={pair.bottles}
        />
      </div>
      <MobilePoster
        title="双人酒搭子合拍海报"
        filename={'双人酒搭子-' + a.code + '-' + b.code}
        share={buddyShare(pair, result, location.href)}
        draw={(svgRef) => <BuddyPoster pair={pair} svgRef={svgRef} />}
      />
      {side && (
        <MobileTypePicker
          {...{ side, pick: change }}
          value={side === 'self' ? a.code : b.code}
          onClose={() => choose('')}
        />
      )}
    </div>
  )
}
