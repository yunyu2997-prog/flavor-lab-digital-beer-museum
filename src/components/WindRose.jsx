import { useId, useMemo, useRef, useState, useEffect } from 'react'
import { useArchive } from '../cloud/context'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Beer, ChartNoAxesColumn, ChartScatter, MapPin, ScanFace } from 'lucide-react'
import { profiles } from '../data/beerMbti'
import { beers } from '../data/beerMuseumData'
import { dimensions, rankings } from '../data/votes'
import { exhibitImage } from '../images'
import { HallTitle } from './Exhibit'
import Passport from './Passport'
import BrandLogo from './BrandLogo'

// 坐标为展杯的感官印象，纵轴表达麦香和酒花苦韵的相对侧重，不能由 IBU 直接替代。
const map = {
  pilsner: [0.283, 0.79, '皮尔森', '#efbc4d'],
  japan: [0.099, 0.618, '日式干爽', '#f4d785'],
  china: [0.19, 0.363, '中国拉格', '#e0a24d'],
  stout: [0.796, 0.596, '干世涛', '#c48a6a'],
  ipa: [0.618, 0.868, '浑浊 IPA', '#fd9b47'],
  quad: [0.89, 0.202, '修道院四料', '#d37a49'],
  weiss: [0.54, 0.284, '小麦白啤', '#f5b540'],
  lambic: [0.356, 0.12, '兰比克', '#b5b776'],
}

function VoteButton({ onVote, label, full = false }) {
  const [splash, set] = useState(0)
  const still = useReducedMotion()
  return (
    <motion.button
      type="button"
      className={'cast-cheer' + (full ? ' wide' : '')}
      whileTap={{ scale: 0.92 }}
      onClick={() => {
        onVote()
        set((i) => i + 1)
      }}
      aria-label={'为' + label + '干杯'}
    >
      <motion.span
        animate={!still && splash ? { rotate: [0, -16, 10, 0] } : {}}
        transition={{ duration: 0.41 }}
        key={'clink' + splash}
      >
        <Beer size={full ? 18 : 15} />
      </motion.span>
      干杯
      {splash > 0 && !still && (
        <span key={splash} className="spray" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => {
            const theta = (i / 10) * 2.9 + 0.12
            const scale = 17 + (i % 4) * 8
            return (
              <motion.i
                key={i}
                animate={{
                  opacity: [0, 1, 0.88, 0],
                  x: [0, scale * Math.cos(theta)],
                  y: [0, -scale * Math.sin(theta) - 12, -scale * Math.sin(theta) + 2],
                  scale: [0.45, 1, 0.52],
                }}
                transition={{ duration: 0.55 + 0.05 * (i % 3) }}
              />
            )
          })}
          <motion.b animate={{ y: [0, -32, -43], opacity: [0, 1, 0] }} transition={{ duration: 0.79 }}>
            +1
          </motion.b>
        </span>
      )}
    </motion.button>
  )
}
function Quadrants({ votes, selected, select, dimension, vote }) {
  const id = useId()
  const regions = useMemo(() => rankings(votes, dimension, 'region'), [votes, dimension])
  const min = regions.at(-1).score,
    max = regions[0].score
  const dots = regions.map(({ beer, score, own }) => {
    const [body, hops, label, tint] = map[beer.id]
    const radius = 10 + 9 * Math.sqrt((score - min) / Math.max(1, max - min))
    return { beer, score, own, cx: 55 + body * 476, cy: 38 + (1 - hops) * 247, radius, label, tint }
  })
  const beer = selected.beer
  const brand = selected.brand
  const url = '#/flavor?beer=' + beer.id + (brand ? '&brand=' + brand.id : '')
  return (
    <section className="taste-map">
      <header className="trend-part">
        <h2>
          <ChartScatter size={18} />
          风味偏好热力图
        </h2>
        <small>气泡大小 · 产区{dimensions[dimension]}</small>
      </header>
      <svg
        className="quadrants"
        viewBox="0 0 586 334"
        role="group"
        aria-label="风味象限，横轴由清爽到醇厚，纵轴由麦芽甜香到酒花苦韵"
      >
        <defs>
          <pattern id={id + 'dot'} width="19" height="19" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".85" fill="#d3bb91" opacity=".24" />
          </pattern>
          <clipPath id={id + 'clip'}>
            <rect x="18" y="17" width="550" height="300" rx="12" />
          </clipPath>
          {dots.map((d) => (
            <radialGradient id={id + d.beer.id} key={d.beer.id}>
              <stop stopColor={d.tint} stopOpacity=".54" />
              <stop offset=".5" stopColor={d.tint} stopOpacity=".17" />
              <stop offset="1" stopColor={d.tint} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        <g clipPath={'url(#' + id + 'clip)'}>
          <rect x="18" y="17" width="550" height="300" fill={'url(#' + id + 'dot)'} />
          {dots.map((d) => (
            <circle
              key={d.beer.id}
              cx={d.cx}
              cy={d.cy}
              r={d.radius * 5.9}
              fill={'url(#' + id + d.beer.id + ')'}
              opacity={d.beer.id === beer.id ? 0.82 : 0.57}
            />
          ))}
        </g>
        <path d="M22 161H564M293 36V294" stroke="#a9997e" strokeOpacity=".54" strokeWidth="1.05" />
        <path d="M286 161H300M293 154V168M293 36l-3 6m3-6 3 6M564 161l-6 -3m6 3-6 3" stroke="#dac7a2" />
        <g className="quadrant-axes">
          <text x="293" y="21" textAnchor="middle">
            酒花苦韵
          </text>
          <text x="293" y="322" textAnchor="middle">
            麦芽甜香
          </text>
          <text x="15" y="151">
            清爽脆爽
          </text>
          <text x="571" y="151" textAnchor="end">
            醇厚浓郁
          </text>
        </g>
        {dots.map((d) => {
          const { cx, cy, radius, label, tint } = d
          const focus = d.beer.id === beer.id
          function pick() {
            select({ beer: d.beer, brand: null })
          }
          return (
            <g
              key={d.beer.id}
              role="button"
              tabIndex={0}
              aria-label={d.beer.name + '，人气 ' + d.score}
              aria-pressed={focus}
              className="taste-dot"
              onClick={pick}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  pick()
                }
              }}
            >
              <title>{d.beer.name + ' · ' + d.beer.origin + ' · ' + d.score}</title>
              <circle cx={cx} cy={cy} fill="transparent" r="28" />
              <motion.circle
                cx={cx}
                cy={cy}
                initial={false}
                animate={{ r: radius + 6 }}
                transition={{ duration: 0.42 }}
                className="selection-ring"
                stroke={tint}
                strokeOpacity={focus ? 1 : 0}
                strokeDasharray="2 3"
                fill="none"
              />
              <motion.circle
                cx={cx}
                cy={cy}
                initial={false}
                animate={{ r: radius, fillOpacity: focus ? 0.88 : 0.49 }}
                stroke={tint}
                fill={tint}
                strokeWidth={focus ? 1.7 : 1.2}
              />
              <path
                d={'M' + (cx - radius * 0.63) + ' ' + (cy - 2) + 'q1 -8 9 -8'}
                stroke="#fff1c8"
                strokeOpacity=".69"
                strokeLinecap="round"
                fill="none"
              />
              <text x={cx} y={cy + radius + 22} textAnchor="middle" fill={focus ? '#ffd48b' : '#e7ddce'}>
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="selected-pour" aria-label="选择与品鉴">
        <img src={exhibitImage(beer.id, 'glasses')} alt="" />
        <div>
          <h3>{brand?.name || beer.shortName || beer.name}</h3>
          <p>{brand ? brand.flagship : beer.iconicBrands[0].name + ' · ' + beer.city}</p>
        </div>
        <div className="selected-actions">
          <a href={url}>
            品鉴
            <ArrowUpRight size={15} />
          </a>
          <VoteButton full label={brand?.name || beer.name} onVote={() => vote(beer.id, brand?.id)} />
        </div>
      </div>
      <p className="axes-note">横向看酒体，纵向看麦香与酒花苦韵。兰比克的酸感需另行品鉴。</p>
    </section>
  )
}
function Tables({ votes, vote, dimension, setDimension, select, selected, source }) {
  const [scope, setScope] = useState('brand')
  const list = useRef()
  const still = useReducedMotion()
  const rows = rankings(votes, dimension, scope)
  function change(fn) {
    fn()
    list.current.scrollTop = 0
  }
  return (
    <section className="trend-table">
      <header className="trend-part">
        <h2>
          <ChartNoAxesColumn size={18} />
          人气榜
        </h2>
        <div className="mini-toggle" role="group" aria-label="人气榜范围">
          <button aria-pressed={scope === 'brand'} onClick={() => change(() => setScope('brand'))}>
            知名品牌
          </button>
          <button aria-pressed={scope === 'region'} onClick={() => change(() => setScope('region'))}>
            全球产区
          </button>
        </div>
      </header>
      <div className="sort-options" role="group" aria-label="人气榜排序">
        {dimensions.map((d, i) => (
          <button key={d} aria-pressed={i === dimension} onClick={() => change(() => setDimension(i))}>
            {d}
          </button>
        ))}
      </div>
      <div className="rank-header">
        <span>排名</span>
        <span>{scope === 'brand' ? '品牌与酒款' : '产区与风格'}</span>
        <span>人气</span>
        <span>投票</span>
      </div>
      <motion.ol
        ref={list}
        className="table-scroll"
        layoutScroll
        aria-label={dimensions[dimension] + '排名'}
        tabIndex={0}
      >
        {rows.map((row, i) => {
          const { beer, brand } = row
          const chosen = selected.beer.id === beer.id && (!brand || brand.id === selected.brand?.id)
          function preview() {
            select({ beer, brand })
          }
          return (
            <motion.li
              key={scope + row.id}
              layout={still ? false : 'position'}
              transition={{ layout: { type: 'spring', stiffness: 475, damping: 46 } }}
              data-id={row.id}
              data-score={row.score}
              className={chosen ? 'selected' : ''}
            >
              <span className="place-number">{String(i + 1).padStart(2, '0')}</span>
              <button
                className={'rank-subject' + (brand ? ' ranked-brand' : '')}
                aria-pressed={chosen}
                aria-label={'选择' + row.name}
                onClick={preview}
                title={brand ? brand.englishName + ' · ' + brand.flagship : beer.name}
              >
                {brand && <BrandLogo brand={brand} decorative />}
                <strong>
                  {row.name}
                  {row.own > 0 && <small>+{row.own}</small>}
                </strong>
                <span>{brand ? brand.place + ' · ' + brand.flagship : beer.shortName || beer.name}</span>
              </button>
              <span className="tally" title={'示例基准 ' + row.base + ' + ' + source + ' ' + row.own}>
                {row.score.toLocaleString('zh-CN')}
              </span>
              <VoteButton
                label={row.name}
                onVote={() => {
                  preview()
                  vote(beer.id, brand?.id)
                }}
              />
            </motion.li>
          )
        })}
      </motion.ol>
      <div className="rank-footer">
        <span>
          滚动查看 {rows.length} 个{scope === 'brand' ? '品牌' : '产区'}
        </span>
        <a className="museum-link" href={'#/atlas?beer=' + selected.beer.id}>
          <MapPin size={14} />
          定位{selected.beer.city}
          <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  )
}
export default function WindRose({ votes, vote, route, update, saved }) {
  const archive = useArchive()
  const client = archive?.client
  const board = archive?.publicVotes ?? votes
  const source = archive?.publicVotes ? '全站' : archive?.id ? '个人' : votes.temporary ? '本次' : '本机'
  useEffect(() => {
    if (!client) return
    const refresh = () => {
      if (!document.hidden) void client.refreshVotes()
    }
    refresh()
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [client])
  const [dimension, setDimension] = useState(0)
  const [brand, setBrand] = useState(null)
  const [message, report] = useState('')
  const selected = {
    beer: beers[route.index],
    brand: beers[route.index].iconicBrands.includes(brand) ? brand : null,
  }
  function select({ beer, brand }) {
    update({ index: beers.indexOf(beer), brand: brand?.id || '', variant: '' })
    setBrand(brand)
  }
  function cheer(id, brandId) {
    vote(id, brandId)
    const beer = beers.find((b) => b.id === id)
    const who = beer.iconicBrands.find((b) => b.id === brandId)?.name || beer.name
    report(who + '已干杯，' + (((brandId ? votes.brands[brandId] : votes.styles[id]) || 0) + 1) + ' 次')
  }
  return (
    <div className="wind-rose">
      <div className="trend-title">
        <HallTitle number={4}>酒馆风向标</HallTitle>
        <div>
          <p>策展示例基准 ＋ {source}干杯</p>
          <span>
            {archive?.voteIssue
              ? '本次投票未确认，请以全站榜单为准。'
              : archive?.publicVotes
                ? '汇总站内匿名干杯，个人护照单独计算。'
                : archive
                  ? '全站榜单暂不可用，当前展示个人票。'
                  : votes.temporary
                    ? '浏览器未允许保存，仅在本次参观期间有效。'
                    : '人气用于展内比较，未接入全球实时投票。'}
          </span>
        </div>
      </div>
      <div role="status" className="sr-only">
        {message}
      </div>
      <div className="trend-grid">
        <Quadrants {...{ votes: board, selected, select, dimension }} vote={cheer} />
        <Tables {...{ votes: board, dimension, setDimension, select, selected, source }} vote={cheer} />
      </div>
      <Passport votes={votes} />
      <a className="taste-invite" href="#/mbti">
        <ScanFace size={29} />
        <span>
          <strong className="display-type">测测你的啤酒 MBTI</strong>
          <small>
            {saved
              ? '上次测出 ' + saved.code + ' · ' + profiles[saved.code].title
              : '12 个日常选择，找到合你口味的 3 款啤酒。'}
          </small>
        </span>
        <b>
          {saved ? '查看我的酒单' : '开始测试'} <ArrowUpRight size={17} />
        </b>
      </a>
    </div>
  )
}
