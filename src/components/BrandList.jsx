import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Store, Thermometer, Utensils, Lightbulb, ArrowUpRight, Beer, BookOpen } from 'lucide-react'
import { brandById } from '../data/beerMuseumData'
import { roles } from '../data/beerMbti'
import BrandLogo from './BrandLogo'
import { CollectStrip } from './CellarTools'
const number = (n) => String(n).padStart(2, '0')
function BrandPick({ id, role, reason, index, vote, votes, audio, scene }) {
  const { brand: b, beer } = brandById[id]
  const count = votes.brands[b.id] || 0
  const [bump, kick] = useState(0)
  const reduce = useReducedMotion()
  function toast() {
    vote(beer.id, id)
    kick((n) => n + 1)
    audio.select()
  }
  return (
    <article className="drink-pick" data-brand-card={id}>
      <div className="pick-tag">
        <span>{role || (scene ? '本场推荐 ' + number(index + 1) : roles[index])}</span>
        <b>{b.priceTier}</b>
      </div>
      <div className="pick-main">
        <BrandLogo brand={b} decorative />
        <div>
          <h3 className="display-type">{b.name}</h3>
          <p>{b.flagship}</p>
        </div>
      </div>
      <p className="pick-sense">{reason || b.flavor}</p>
      <dl className="buy-data">
        <div>
          <dt>
            <Store size={15} />
            哪里买
          </dt>
          <dd>{b.whereToBuy}</dd>
        </div>
        <div>
          <dt>
            <Thermometer size={16} />
            饮用温度
          </dt>
          <dd>{b.servingTemp}</dd>
        </div>
        <div>
          <dt>
            <Utensils size={15} />
            灵魂配餐
          </dt>
          <dd>
            {b.foodPairings.map((dish) => (
              <span key={dish}>{dish}</span>
            ))}
          </dd>
        </div>
      </dl>
      <p className="pick-tip">
        <Lightbulb size={17} />
        <span>{b.buyingTip}</span>
      </p>
      <div className="pick-actions">
        <a href={'#/flavor?beer=' + beer.id + '&brand=' + b.id} aria-label={'去 1 号馆摇杯试喝' + b.name}>
          去 1 号馆摇杯试喝
          <ArrowUpRight size={14} />
        </a>
        <motion.button
          type="button"
          onClick={toast}
          className={count ? 'voted' : ''}
          whileTap={reduce ? undefined : { scale: 0.95 }}
          aria-label={'顺手干杯收藏' + b.name + '，已干杯 ' + count + ' 次'}
        >
          <Beer size={16} />
          {count ? '已干杯 ' + count : '顺手干杯收藏'}
          {bump > 0 && !reduce && (
            <motion.b
              key={bump}
              aria-hidden="true"
              initial={{ y: -10, opacity: 1 }}
              animate={{ y: -38, opacity: 0 }}
              transition={{ duration: 0.75 }}
            >
              +1
            </motion.b>
          )}
        </motion.button>
      </div>
      <CollectStrip id={id} />
      <span className="sr-only" role="status">
        {bump ? b.name + '已计入风味护照，累计 ' + count + ' 次' : ''}
      </span>
    </article>
  )
}

export default function BrandList({ type, selection, bottles, ...props }) {
  const ids = bottles?.map((b) => b.brandId) || selection || type.recommendedBrands
  return (
    <>
      <div className="pick-list">
        {ids.map((id, i) => (
          <BrandPick
            key={id}
            id={id}
            index={i}
            role={bottles?.[i].role}
            reason={bottles?.[i].reason || type?.reasons[i]}
            scene={!!selection}
            {...props}
          />
        ))}
      </div>
      <div className="buy-note">
        <p>
          价位为单瓶或单罐参考，随容量和渠道浮动。
          {props.votes.temporary ? '干杯仅保留至本次参观结束。' : '干杯同步至个人风味护照。'}
        </p>
        <a href="#/tavern?view=trends" className="m-text-link">
          <BookOpen size={15} />
          查看风味护照
          <ArrowUpRight size={14} />
        </a>
      </div>
    </>
  )
}
