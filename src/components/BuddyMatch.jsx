import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ClipboardPaste,
  LockKeyhole,
  Users,
  Utensils,
  Check,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { groups, profiles, personalities, parseShare, barsFor, resultHash } from '../data/beerMbti'
import { compareBuddies, buddyShare } from '../data/beerBuddy'
import { useCellar } from '../useCellar'
import BeerMedal from './BeerMedal'
import BrandList from './BrandList'
import BuddyPoster from './BuddyPoster'
import PosterActions from './PosterActions'

function Dial({ comparison }) {
  const reduce = useReducedMotion()
  const { score, archetype } = comparison
  return (
    <div
      className="duo-dial"
      role="meter"
      aria-label="双人合拍指数"
      aria-valuenow={score}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r="96"
          fill="none"
          stroke="#B58B4B"
          strokeWidth="5"
          strokeDasharray="1 5.0319"
          opacity=".56"
        />
        <circle cx="100" cy="100" r="84" fill="none" stroke="#45403B" strokeWidth="5" />
        <motion.circle
          cx="100"
          cy="100"
          r="84"
          fill="none"
          stroke="#EEBD6A"
          strokeWidth="5"
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: score / 100 }}
          transition={{ duration: 0.63, ease: 'easeOut' }}
        />
        <path d="M94 39 100 32 106 39 100 46Z" fill="#D5A667" />
      </svg>
      <div>
        <small>合拍指数</small>
        <b>
          {score}
          <i>%</i>
        </b>
        <span>{archetype}</span>
      </div>
    </div>
  )
}
function Choices({ friend, change }) {
  const [group, setGroup] = useState(friend.groupId)
  const [input, setInput] = useState('')
  const parsed = parseShare(input)
  useEffect(() => {
    setGroup(friend.groupId)
  }, [friend])
  function paste(text) {
    setInput(text)
    const type = parseShare(text)
    if (type) {
      setGroup(profiles[type.code].groupId)
      change(type.code)
    }
  }
  return (
    <div className="friend-picker">
      <h2 className="display-type">你的酒搭子是哪一型？</h2>
      <label className="friend-code">
        <ClipboardPaste size={17} />
        <input
          type="search"
          aria-label="朋友的类型或分享文案"
          placeholder="输入四个字母，或粘贴朋友的分享文案"
          value={input}
          onChange={(event) => paste(event.target.value)}
        />
        {parsed && <Check size={16} />}
      </label>
      <div className="friend-note" aria-live="polite">
        {parsed
          ? '已识别 ' + parsed.code + ' · ' + profiles[parsed.code].title
          : input
            ? '还未找到完整类型码，例如 ENTJ。'
            : '也可以按族群选择，点击类型即刻对比。'}
      </div>
      <div className="friend-families" role="group" aria-label="选择朋友的族群">
        {groups.map((g) => (
          <button
            key={g.id}
            style={{ '--friend': g.color }}
            aria-pressed={group === g.id}
            onClick={() => setGroup(g.id)}
          >
            <b>{g.id}</b>
            {g.name}
          </button>
        ))}
      </div>
      <div className="friend-types" role="group" aria-label="选择朋友的类型">
        {personalities
          .filter((p) => p.groupId === group)
          .map((p) => (
            <button
              key={p.code}
              aria-pressed={friend === p}
              onClick={() => {
                setInput('')
                change(p.code)
              }}
              style={{ '--friend': p.color }}
            >
              <b>{p.code}</b>
              <span>{p.title}</span>
              {friend === p && <Check size={15} />}
            </button>
          ))}
      </div>
    </div>
  )
}
export default function BuddyMatch({ result, route, update, saved, audio, votes, vote }) {
  const { achieve } = useCellar()
  const a = profiles[result.code],
    b = profiles[route.partner]
  const pair = useMemo(() => compareBuddies(a.code, b.code), [a, b])
  const initial = useRef({ code: a.code, bars: route.bars })
  const mine = saved?.code === a.code && barsFor(saved) === route.bars
  useEffect(() => {
    achieve('buddy')
  }, [achieve])
  function changeSelf(code) {
    if (code === a.code) return
    audio.select()
    update({
      type: code,
      bars: code === initial.current.code ? initial.current.bars : code === saved?.code ? barsFor(saved) : '',
    })
  }
  function changeFriend(code) {
    if (code === b.code) return
    audio.select()
    update({ partner: code })
  }
  return (
    <section
      className="buddy-view"
      aria-labelledby="buddy-title"
      style={{ '--tone': '#EDBB70', '--ink': '#463022' }}
    >
      <div className="profile-topline">
        <a className="m-text-link" href={mine ? '#/mbti' : resultHash(result)}>
          <ArrowLeft size={15} />
          {mine ? '我的测试结果' : '查看 ' + a.code + ' 档案'}
        </a>
        <a className="m-text-link" href={mine ? '#/tavern' : '#/mbti'}>
          {mine ? '我的瓶盖集邮册' : saved ? '我的啤酒 MBTI' : '我也来测'}
          <ArrowRight size={15} />
        </a>
      </div>
      <div className="buddy-lead">
        <div>
          <div className="eyebrow">TASTING FOR TWO</div>
          <h1 className="display-type" id="buddy-title">
            双人酒搭子合拍对比
          </h1>
        </div>
        <button
          type="button"
          className="m-text-link"
          onClick={() => document.getElementById('duo-order')?.scrollIntoView()}
        >
          <Users size={16} />
          看今晚的拼单酒单 <ArrowRight size={16} />
        </button>
      </div>
      <div className="match-layout">
        <div className="paired-study">
          <div className="paired-visual">
            <div style={{ '--partner': a.color }}>
              <BeerMedal type={a} />
              <strong>{a.title}</strong>
              <label className="change-player">
                <LockKeyhole size={13} />
                <span>
                  {mine ? '我的' : '左侧'} · {a.code}
                </span>
                <ChevronDown size={13} />
                <select
                  aria-label="切换我的对比类型"
                  value={a.code}
                  onChange={(e) => changeSelf(e.target.value)}
                >
                  {personalities.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code} · {p.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Dial comparison={pair} />
            <div style={{ '--partner': b.color }}>
              <BeerMedal type={b} />
              <strong>{b.title}</strong>
              <small>搭子 · {b.code}</small>
            </div>
          </div>
          <div aria-live="polite" className="duo-title">
            <h2 className="display-type">{pair.title}</h2>
            <p>{pair.comment}</p>
          </div>
        </div>
        <Choices friend={b} change={changeFriend} />
      </div>
      <div className="duo-analysis">
        {pair.dimensions.map((d) => (
          <article key={d.label} className={d.same ? 'aligned' : 'offset-pair'}>
            <div>
              <b>{d.label}</b>
              <span>{d.title}</span>
            </div>
            <div className="duo-track">
              <strong>{d.left}</strong>
              <span />
              <strong>{d.right}</strong>
            </div>
            <p>{d.reason}</p>
          </article>
        ))}
      </div>
      <details className="duo-why">
        <summary>合拍指数怎么算？</summary>
        <p>
          这是馆内的选酒游戏。基础 68 分，社交、感知、决策和秩序同向时分别加 5、10、6、7
          分。同型或彼此之一是推荐酒搭子再加 3 分，其他组合若有同向项且决策互补，另加 2
          分。交换左右不改变总分。
        </p>
        <p>
          共识瓶兼顾双方推荐酒款的风味和入手价位。第二瓶来自左边的推荐，第三瓶从右边的推荐里选反差较大的款式。三瓶都是搭配备选，挑一款就好。
        </p>
      </details>
      <header className="pick-heading" id="duo-order">
        <h2 className="display-type">今晚双人 3 瓶拼单酒单</h2>
        <span>
          <Utensils size={16} />
          一起点一份{pair.dish}
        </span>
      </header>
      <BrandList bottles={pair.bottles} {...{ votes, vote, audio }} />
      <PosterActions
        key={a.code + b.code}
        title="双人酒搭子合拍海报"
        caption="带走两枚人格徽章、合拍指数和三款搭配。"
        filename={'双人酒搭子-' + a.code + '-' + b.code}
        share={buddyShare(pair, result, location.href)}
        draw={(svgRef) => <BuddyPoster pair={pair} svgRef={svgRef} />}
      />
    </section>
  )
}
