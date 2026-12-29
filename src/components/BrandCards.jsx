import { CollectStrip } from './CellarTools'
import { useState, useEffect, useRef } from 'react'
import BrandLogo from './BrandLogo'
import { ChevronDown, Star } from 'lucide-react'

// 同一张展签可沿地图返回对应品牌。年份注明首酿、始建或首见记载。
export function brandDate(b) {
  if (b.yearNote.length <= 4) return b.yearNote
  if (/记载|文献|可溯/.test(b.yearNote)) return '史料记载'
  if (/租约/.test(b.yearNote)) return '签约'
  if (/许可/.test(b.yearNote)) return '获许可'
  if (/前身/.test(b.yearNote)) return '前身创立'
  if (/开始酿酒/.test(b.yearNote)) return '始酿'
  return '创立'
}
export default function BrandCards({ beer, initial = '', compact = false }) {
  const [current, open] = useState(initial)
  const group = useRef()
  useEffect(() => {
    if (!current) return
    const id = requestAnimationFrame(() => {
      const page = group.current?.closest('.label-pages')
      const card = group.current?.querySelector('button[aria-expanded=true]')
      if (!page || !card || page.scrollHeight <= page.clientHeight) return
      const bounds = page.getBoundingClientRect()
      const rect = card.parentElement.getBoundingClientRect()
      const overflow = rect.bottom - bounds.bottom + 4
      if (overflow > 0) {
        // 尽量让翻到的段落从头显示，避免在抽屉顶部切开半行数据。
        const anchor = [...page.querySelectorAll('.notes,.foam-lesson,.plate-kicker,.brand-plate')]
          .map((node) => node.getBoundingClientRect().top - bounds.top - 3)
          .find((offset) => offset >= overflow && offset <= rect.top - bounds.top)
        page.scrollTop += anchor ?? overflow
      } else if (rect.top < bounds.top) page.scrollTop += rect.top - bounds.top - 3
    })
    return () => cancelAnimationFrame(id)
  }, [current])
  return (
    <section ref={group} className={'brand-cards' + (compact ? ' medal-row' : '')} aria-label="知名代表品牌">
      {beer.iconicBrands.map((b) => (
        <div key={b.id} className="plate-wrap">
          <button
            className="brand-plate"
            aria-expanded={b.id === current}
            onClick={() => open(current === b.id ? '' : b.id)}
          >
            <BrandLogo brand={b} decorative />
            <span className="plate-copy">
              <span className="plate-head">
                <strong>{b.name}</strong>
                <small title={b.yearNote}>
                  {b.foundedYear} {brandDate(b)}
                </small>
              </span>
              <span className="plate-product" lang="en">
                {b.flagship}
              </span>
            </span>
            <ChevronDown size={14} />
            {current === b.id && (
              <span className="plate-detail">
                <span>
                  <Star size={13} />
                  {b.englishName} · {b.place}
                </span>
                {b.foundedYear} 年{b.yearNote}。{b.flavor}
                <span className="plate-shopping">
                  <b>
                    {b.priceTier} · {b.whereToBuy}
                  </b>
                  <span>
                    {b.servingTemp} · 配{b.foodPairings.join('、')}
                  </span>
                  <span>{b.buyingTip}</span>
                </span>
              </span>
            )}
          </button>
          {current === b.id && <CollectStrip compact id={b.id} />}
        </div>
      ))}
    </section>
  )
}
