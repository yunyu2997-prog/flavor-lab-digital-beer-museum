import { useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  Bookmark,
  Check,
  Beer,
  Store,
  Thermometer,
  Utensils,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
} from 'lucide-react'
import { roles } from '../data/beerMbti'
import { brandById } from '../data/beerMuseumData'
import { useCellar } from '../useCellar'
import BrandLogo from '../components/BrandLogo'
import Icon from './MobileIcon'

function Pick({ id, reason, role, museum }) {
  const { brand, beer } = brandById[id]
  const { records, updateRecord } = useCellar()
  const status = records[id]?.status || 0
  const {
    poll: { votes, vote },
    audio,
  } = museum
  const count = votes.brands[id] || 0
  const mark = (level) => updateRecord(id, { status: status === level ? 0 : level })
  return (
    <article className="m-panel m-pick" data-brand-card={id}>
      <div className="m-pick-line">
        <span>{role}</span>
        <span>{brand.priceTier}</span>
      </div>
      <div className="m-brand-head">
        <BrandLogo brand={brand} decorative />
        <div>
          {status === 3 && <small>本命回购</small>}
          <h3>{brand.name}</h3>
          <p>{brand.flagship}</p>
        </div>
      </div>
      <p className="m-pick-note">{reason || brand.flavor}</p>
      <dl>
        {[
          [Store, '渠道', brand.whereToBuy],
          [Thermometer, '饮温', brand.servingTemp],
          [Utensils, '配餐', brand.foodPairings.join('、')],
        ].map(([icon, label, text]) => (
          <div key={label}>
            <dt>
              <Icon as={icon} />
              {label}
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="m-tip">
        <Icon as={Lightbulb} />
        {brand.buyingTip}
      </p>
      <div className="m-pick-collect" role="group" aria-label={brand.name + '集邮与干杯'}>
        <button type="button" aria-pressed={status === 1} onClick={() => mark(1)}>
          <Icon as={Bookmark} />
          想喝
        </button>
        <button type="button" aria-pressed={status === 2} onClick={() => mark(2)}>
          <Icon as={Check} />
          喝过
        </button>
        <button
          type="button"
          onClick={() => {
            vote(beer.id, id)
            audio.select()
          }}
          aria-label={brand.name + '干杯，已投 ' + count + ' 票'}
        >
          <Icon as={Beer} />
          干杯
          {count > 0 && (
            <b aria-live="polite" key={count}>
              {count}
            </b>
          )}
        </button>
      </div>
      <a className="m-soft" href={'#/flavor?beer=' + beer.id + '&brand=' + id}>
        去实验室摇杯
        <Icon as={ArrowUpRight} />
      </a>
    </article>
  )
}

// 横向滚动交给浏览器和 scroll-snap。只有整张换页时才改变指示器。
export default function MobileBottles({ title, museum, bottles, action }) {
  const track = useRef(null)
  const index = useRef(0)
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const { temporary } = useCellar()
  const step = () => track.current.children[1].offsetLeft - track.current.children[0].offsetLeft
  function move(i) {
    track.current.scrollTo({ left: i * step(), behavior: reduce ? 'instant' : 'smooth' })
  }
  function sync() {
    const i = Math.max(0, Math.min(bottles.length - 1, Math.round(track.current.scrollLeft / step())))
    if (i !== index.current) {
      index.current = i
      setActive(i)
    }
  }
  return (
    <section className="m-picks" aria-label={title}>
      <div className="m-section-head">
        <h2>{title}</h2>
        {action}
      </div>
      <div className="m-swiper" ref={track} onScroll={sync}>
        {bottles.map(({ brandId, reason, role }, i) => (
          <Pick key={brandId} id={brandId} reason={reason} role={role || roles[i]} museum={museum} />
        ))}
      </div>
      <div className="m-swiper-controls">
        <button type="button" aria-label="上一款" disabled={active === 0} onClick={() => move(active - 1)}>
          <Icon as={ChevronLeft} />
        </button>
        <span aria-live="polite" aria-label={'第 ' + (active + 1) + ' 款，共 ' + bottles.length + ' 款'}>
          {bottles.map(({ brandId }, i) => (
            <i key={brandId} data-current={i === active} />
          ))}
        </span>
        <button
          type="button"
          aria-label="下一款"
          disabled={active === bottles.length - 1}
          onClick={() => move(active + 1)}
        >
          <Icon as={ChevronRight} />
        </button>
      </div>
      {(temporary || museum.poll.votes.temporary) && (
        <p className="m-hint" role="status">
          浏览器限制本地存储，本次改动暂存于当前页面。
        </p>
      )}
    </section>
  )
}
