import { lazy, useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Beer,
  ChartNoAxesColumn,
  Cherry,
  ChevronRight,
  Coffee,
  Compass,
  Citrus,
  Feather,
  GlassWater,
  Hand,
  Hop,
  RotateCcw,
  Sprout,
  Wheat,
} from 'lucide-react'
import { Exhibit, HallTitle, Slider } from './Exhibit'
import { Stats } from './FlavorLab'
import { exhibitImage } from '../images'
import { defaultTaste, preferences, orderFlight } from '../data/flight'
import { hops } from '../data/hops'
import { vessels } from '../data/containers'

const TapRoom = lazy(() => import('../scene/TapRoom'))
const icons = [Compass, Wheat, Citrus, Coffee, Sprout, Cherry]
const weight = (val) => (val < 20 ? '轻盈' : val < 39 ? '偏轻' : val < 61 ? '中等' : val < 81 ? '饱满' : '厚重')

function Tastes({ taste, change, counts }) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
  return (
    <div className="instrument">
      <HallTitle number={4}>酒馆风向标</HallTitle>
      <section className="taste-adjust" aria-label="个人口味偏好">
        <div className="part-heading">
          <h2>口味偏好</h2>
          <button onClick={() => change(defaultTaste)}>
            <RotateCcw size={14} />
            重置
          </button>
        </div>
        <div className="taste-options grid grid-cols-2" role="group" aria-label="风味方向">
          {preferences.map((pref, i) => {
            const Icon = icons[i]
            return (
              <button
                className="outline-action"
                key={pref.id}
                onClick={() => change({ style: pref.id })}
                aria-pressed={taste.style === pref.id}
              >
                <Icon size={17} />
                {pref.name}
              </button>
            )
          })}
        </div>
        <Slider
          icon={ChartNoAxesColumn}
          label="期望苦度"
          min={0}
          max={50}
          value={taste.ibu}
          unit="IBU"
          from="低苦"
          to="明显苦味"
          onChange={(ibu) => change({ ibu })}
        />
        <Slider
          icon={Feather}
          label="酒体厚度"
          value={taste.body}
          readout={weight(taste.body)}
          from="轻盈"
          to="厚重"
          onChange={(body) => change({ body })}
        />
        <div className="my-cheers">
          <div className="part-heading">
            <h2>
              <Beer />
              我的干杯
            </h2>
            <span>{total} 次</span>
          </div>
          {total ? (
            <button
              className="history-toggle"
              role="switch"
              aria-checked={taste.favorites}
              onClick={() => change({ favorites: !taste.favorites })}
            >
              推荐时参考我的干杯记录
              <i />
            </button>
          ) : (
            <p className="subnote">
              在<a href="#/flavor">一号馆</a>为喜欢的酒干杯，回来后可将记录加入推荐。
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

function Flight({ flight, active, serve, ticket }) {
  const still = useReducedMotion()
  const [supported, support] = useState(true)
  return (
    <section className="display-field tavern-field" aria-label="三杯品鉴台">
      <div className="dust" aria-hidden="true" />
      <div className="bar-heading">
        <h2 className="display-type">你的品鉴酒单</h2>
        <p>按口味匹配顺序，从八款馆藏中选出三杯</p>
      </div>
      <div className="product-group">
        <div className="cast-shadow" aria-hidden="true" />
        <div className="models">
          <Exhibit
            scene={TapRoom}
            {...{ flight, active, ticket, still }}
            onSupport={support}
            fallback={
              <div className="static-flight">
                <img src={exhibitImage('bar')} alt="" />
                <div className="static-samples">
                  {flight.map(({ beer }) => (
                    <img key={beer.id} src={exhibitImage(beer.id, 'glasses')} alt={beer.name} />
                  ))}
                </div>
              </div>
            }
          />
        </div>
        <div className="vessel-targets">
          {flight.map(({ beer, desc }, rank) => (
            <button
              key={rank}
              aria-pressed={rank === active}
              aria-label={'第' + (rank + 1) + '杯，接一杯' + beer.name}
              onClick={() => serve(rank)}
            >
              <span>{desc.short}</span>
              <small>{beer.abv.toFixed(1)}% ABV</small>
            </button>
          ))}
        </div>
      </div>
      <div className="center-hint">
        <Hand size={16} />
        {supported ? '点击酒头或酒杯，接一杯试试' : '静态展品 · 选择酒杯查看品鉴笔记'}
      </div>
    </section>
  )
}

function Notes({ sample, active }) {
  const { beer, desc } = sample
  const hop = hops.find((h) => h.id === desc.hop),
    vessel = vessels.find((v) => v.id === desc.vessel)
  return (
    <aside className="exhibit-readings flight-notes">
      <motion.div
        key={beer.id}
        initial={{ opacity: 0.24 }}
        animate={{ opacity: 1 }}
        className="title-area"
        aria-live="polite"
      >
        <div className="origin flex items-center">
          <Compass size={17} />第 0{active + 1} 杯　·　{beer.origin}
        </div>
        <h2 className="display-type">{beer.name}</h2>
        <p lang="en">{beer.english}</p>
      </motion.div>
      <Stats beer={beer} />
      <div className="notes flex flex-wrap">
        {beer.aromaNotes.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <div className="part-heading">
        <h2>
          <GlassWater />
          品鉴笔记
        </h2>
        <span>{weight(desc.body)}酒体</span>
      </div>
      <p className="tasting-text">{desc.tasting}</p>
      <div className="journey">
        <a href={'#/brewing?vessel=' + vessel.id}>
          <GlassWater />
          <span>了解包装</span>
          <b>{vessel.name}</b>
          <ChevronRight />
        </a>
        <a href={'#/atlas?beer=' + beer.id + '&hop=' + hop.id}>
          <Hop />
          <span>{desc.compare || '认识酒花'}</span>
          <b lang="en">{hop.english}</b>
          <ChevronRight />
        </a>
      </div>
      <a className="cheers flex items-center justify-center" href={'#/flavor?beer=' + beer.id}>
        去一号馆体验这杯酒
        <ArrowUpRight size={19} />
      </a>
    </aside>
  )
}

export default function Tavern({ audio, taste, setTaste, counts }) {
  const [ticket, setTicket] = useState(null)
  const [active, setActive] = useState(0)
  const flight = useMemo(() => orderFlight(taste, counts), [taste, counts])
  useEffect(() => () => audio.stop(), [audio])
  function change(patch) {
    if (ticket) audio.stop()
    setTaste((old) => ({ ...old, ...patch }))
    setTicket(null)
    setActive(0)
  }
  function serve(rank) {
    setTicket({ rank, id: flight[rank].beer.id })
    setActive(rank)
    audio.stop()
    audio.dispense('keg')
  }
  return (
    <div className="lab exhibit-lab tavern grid mx-auto">
      <Tastes {...{ taste, change, counts }} />
      <Flight {...{ flight, active, serve, ticket }} />
      <Notes active={active} sample={flight[active]} />
    </div>
  )
}
