import { useId, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Ticket,
  HeartHandshake,
  Bubbles,
  Hop,
  ShoppingBasket,
  Church,
  Earth,
  Trophy,
  Crown,
  Bookmark,
  Check,
  ChevronRight,
} from 'lucide-react'
import { useCellar } from '../useCellar'
import { achievements, statuses } from '../data/cellar'
import { brandById } from '../data/beerMuseumData'

const art = {
  ticket: Ticket,
  buddy: HeartHandshake,
  foam: Bubbles,
  hop: Hop,
  bargain: ShoppingBasket,
  abbey: Church,
  global: Earth,
  half: Trophy,
}
export function StampMark({ id, on, ...props }) {
  const Symbol = art[id]
  const uid = 'badge' + useId().replace(/[^a-z0-9]/gi, '')
  const fg = on ? '#F7CE82' : '#797974'
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2=".74" y2="1">
          <stop stopColor="#9B6430" />
          <stop offset=".38" stopColor="#FFE1A4" />
          <stop offset=".58" stopColor="#C6893A" />
          <stop offset="1" stopColor="#FFE3A4" />
        </linearGradient>
      </defs>
      <path
        d="M48 3 60 9 73 10 80 21 89 30 88 43 92 55 85 66 80 79 66 82 56 91 43 89 30 88 22 78 10 72 9 59 4 47 9 35 11 23 23 17 32 8Z"
        fill={on ? 'url(#' + uid + ')' : '#303439'}
      />
      <circle
        cx="48"
        cy="47"
        r="37.5"
        fill={on ? '#392A18' : '#1B1E21'}
        stroke={on ? '#704323' : '#484A4B'}
        strokeWidth="2"
      />
      <circle cx="48" cy="47" r="32" fill="none" stroke={fg} strokeWidth="1.4" strokeDasharray="1.6 3" />
      <Symbol x="27" y="25" width="42" height="42" color={fg} strokeWidth="1.65" />
      <path d="M44 73 48 69 52 73 48 77Z" fill={fg} />
    </svg>
  )
}
export function AchievementToast({ current, catalog = achievements, heading = '解锁探索成就', icon }) {
  const [dialog, set] = useState(null)
  useEffect(() => {
    if (!current) return
    const sync = () => set([...document.querySelectorAll('dialog[open]')].at(-1))
    sync()
    const watch = new MutationObserver(sync)
    watch.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    })
    return () => watch.disconnect()
  }, [current])
  if (!current) return null
  const names = current.map((id) => catalog.find((a) => a.id === id).title).join(' · ')
  const content = (
    <div className="award-toast" role="status" key={names}>
      {icon ?? <StampMark id={current[0]} on />}
      <div>
        <small>{heading}</small>
        <strong>{names}</strong>
      </div>
    </div>
  )
  return createPortal(content, dialog?.isConnected ? dialog : document.body)
}
export function CollectStrip({ id, compact = false }) {
  const { records, updateRecord, temporary } = useCellar()
  const state = records[id]?.status || 0
  const label = brandById[id].brand.name
  const levels = compact || state === 3 ? [1, 2, 3] : [1, 2]
  return (
    <div className={'collect-strip' + (compact ? ' tight' : '')} role="group" aria-label={label + '集邮状态'}>
      {levels.map((level) => {
        const chosen = state === level
        const Icon = level === 1 ? Bookmark : level === 2 ? Check : Crown
        const name =
          compact || state === 3 ? ['', '想喝', '喝过', '回购'][level] : ['', '想喝种草', '已喝打卡'][level]
        return (
          <button
            type="button"
            key={level}
            aria-pressed={chosen}
            aria-label={label + ' ' + name}
            title={chosen ? '再次点击恢复未启封，保留笔记' : statuses[level]}
            onClick={() => updateRecord(id, { status: chosen ? 0 : level })}
          >
            <Icon size={15} fill={chosen && level !== 2 ? 'currentColor' : 'none'} />
            {name}
          </button>
        )
      })}
      <a className="to-cellar" href="#/tavern" aria-label="打开瓶盖集邮册" title="打开瓶盖集邮册">
        <span>集邮册</span>
        <ChevronRight size={15} />
      </a>
      <span className="sr-only" role="status">
        {label + statuses[state] + (temporary ? '，仅本次保存' : '')}
      </span>
    </div>
  )
}
