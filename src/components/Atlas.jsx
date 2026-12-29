import { useCellar } from '../useCellar'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Expand,
  Hop,
  Pause,
  Play,
  MapPin,
  ChevronDown,
} from 'lucide-react'
import { beers, chapterYear, specimen } from '../data/beerMuseumData'
import { hops, families } from '../data/hops'
import { matches } from '../data/flight'
import { coordinateLabel } from '../scene/geography'
import HopLab, { HopStage } from './HopLab'
import { AromaRadar } from './AromaRadar'
import BrandLogo from './BrandLogo'
import { brandDate } from './BrandCards'
import WorldGlobe from './WorldGlobe'
import Engraving from './Engraving'
import { HallTitle } from './Exhibit'

function Locations({ beer, choose }) {
  const { stats } = useCellar()
  const list = useRef()
  useEffect(() => {
    const parent = list.current
    const btn = parent.querySelector('[aria-pressed=true]')
    if (parent.scrollWidth > parent.clientWidth)
      parent.scrollLeft = btn.offsetLeft + btn.offsetWidth / 2 - parent.clientWidth / 2
  }, [beer])
  return (
    <div ref={list} className="atlas-stops" role="group" aria-label="国家与产区快捷栏">
      {beers.map((b) => (
        <button
          key={b.id}
          onClick={() => choose(b.id)}
          aria-label={b.origin + (stats.regions.includes(b.id) ? '，已点亮' : '')}
          aria-pressed={b.id === beer.id}
        >
          <span>
            {b.country}
            {stats.regions.includes(b.id) && <i className="lit-place" title="已点亮" />}
          </span>
          <small>{b.city}</small>
        </button>
      ))}
    </div>
  )
}
function WaterIndex({ water }) {
  return (
    <details className="water-index">
      <summary>
        <Droplets size={16} />
        <span>{water.place}</span>
        <span className="water-meter" aria-label={water.hardness + '，示意刻度' + water.level + ' / 5'}>
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} className={n <= water.level ? 'lit' : ''} />
          ))}
        </span>
        <strong>{water.hardness}</strong>
        <ChevronDown size={14} />
      </summary>
      <p>
        {water.note}{' '}
        硬度主要反映钙镁含量。皮尔森的软水利于表现细致的麦香，英国伯顿的高硫酸根水则能衬出利落的苦韵。
      </p>
    </details>
  )
}
function Medals({ beer }) {
  const [choice, set] = useState(0)
  const brand = beer.iconicBrands[choice]
  return (
    <section className="local-medals">
      <div className="medals" role="group" aria-label="品牌勋章">
        {beer.iconicBrands.map((b, i) => (
          <button key={b.id} onClick={() => set(i)} aria-pressed={choice === i}>
            <BrandLogo brand={b} decorative />
            <span>
              {b.name}
              <small title={b.yearNote}>
                {b.foundedYear} {brandDate(b)}
              </small>
            </span>
          </button>
        ))}
      </div>
      <motion.div key={brand.id} className="local-brand" initial={{ opacity: 0.45 }} animate={{ opacity: 1 }}>
        <strong>{brand.flagship}</strong>
        <small>
          {' '}
          · {brand.place} · {brand.foundedYear} 年{brand.yearNote}
        </small>
        <p>{brand.flavor}</p>
      </motion.div>
    </section>
  )
}
function Theater({ beer }) {
  const [frame, setFrame] = useState(0)
  const [play, setPlay] = useState(false)
  const reduce = useReducedMotion()
  const chapters = beer.storyChapters,
    ch = chapters[frame]
  const n = chapters.length
  function go(i) {
    setPlay(false)
    setFrame((i + n) % n)
  }
  useEffect(() => {
    if (!play) return
    const schedule = window.setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) setFrame((i) => (i + 1) % n)
    }, 7600)
    return () => clearInterval(schedule)
  }, [play, n])
  return (
    <section className="theater" aria-label="历史分镜故事剧场">
      <header>
        <h3>
          <BookOpen size={16} />
          故事剧场
        </h3>
        <div className="reel-controls">
          <button aria-label="上一幕" onClick={() => go(frame - 1)}>
            <ChevronLeft size={17} />
          </button>
          <button
            aria-label={play ? '暂停故事' : '自动播放故事'}
            aria-pressed={play}
            onClick={() => setPlay((v) => !v)}
          >
            {play ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button aria-label="下一幕" onClick={() => go(frame + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </header>
      <div className="story-scale">
        {chapters.map((c, i) => (
          <button key={c.year} aria-pressed={i === frame} onClick={() => go(i)}>
            {c.year}
            {c.year === 1950 ? 's' : ''}
          </button>
        ))}
      </div>
      <div aria-live={play ? 'off' : 'polite'} className="reel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={ch.year}
            initial={{ opacity: 0.32, x: reduce ? 0 : 7 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.21 }}
          >
            <div className="reel-plate">
              <Engraving type={ch.illustration} />
              <div>
                <small>
                  ACT 0{frame + 1} ／ 0{n}
                </small>
                <time aria-label={chapterYear(ch)}>{ch.year === 1950 ? '1950s' : ch.year}</time>
              </div>
            </div>
            <h4 className="display-type">{ch.title}</h4>
            <p>{ch.story}</p>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}
function Aroma({ hopIndex, select, beer, audio }) {
  const hop = hops[hopIndex],
    family = families[hop.family]
  return (
    <section className="aroma-tasting" style={{ '--aroma': hop.tint }} aria-label="产地酒花香气实验室">
      <div className="aroma-areas" role="group" aria-label="酒花产区">
        {families.map((f, i) => (
          <button
            key={f.id}
            onClick={() => select(f.pair[0])}
            aria-label={f.name}
            aria-pressed={hop.family === i}
          >
            {['美西北', '德捷', '澳新', '英国肯特'][i]}
          </button>
        ))}
      </div>
      <div className="variety-row" role="group" aria-label="酒花品种">
        {family.pair.map((i) => (
          <button key={i} onClick={() => select(i)} aria-pressed={i === hopIndex}>
            {hops[i].english} <small>{hops[i].name}</small>
          </button>
        ))}
      </div>
      <div className="aroma-pair">
        <HopStage hop={hop} audio={audio} />
        <AromaRadar hop={hop} />
      </div>
      <motion.div
        className="aroma-findings"
        key={hop.id}
        initial={{ opacity: 0.25 }}
        animate={{ opacity: 1 }}
      >
        <h3>
          <Hop size={16} />
          {hop.local} · {hop.notes.join(' / ')}
        </h3>
        <p>{hop.aroma}</p>
      </motion.div>
      <a
        className="museum-link"
        href={
          '#/atlas?view=specimen&beer=' +
          beer.id +
          (beer.variant ? '&variant=' + beer.variant : '') +
          '&hop=' +
          hop.id
        }
      >
        <Expand size={15} />
        放大观察苞片与水质对照
        <ArrowUpRight size={15} />
      </a>
    </section>
  )
}
export default function Atlas({ route, update, audio }) {
  const { index, hopIndex, view } = route
  const [trip, setTrip] = useState(0)
  const beer = specimen(beers[index].id, route.variant)
  const aroma = view === 'aroma'
  const mode = view === 'specimen'
  const jumpHop = (hopIndex) => update({ hopIndex, view: mode ? 'specimen' : 'aroma' })
  function choose(id) {
    const i = beers.findIndex((b) => b.id === id)
    if (i < 0) return
    setTrip((t) => t + 1)
    update({
      index: i,
      variant: i === index ? route.variant : '',
      brand: '',
      hopIndex: aroma ? hops.findIndex((h) => h.id === matches[id].hop) : hopIndex,
    })
  }
  if (mode)
    return (
      <div className="supplement-lab">
        <div className="supplement-back">
          <a
            className="museum-link"
            href={
              '#/atlas?beer=' +
              beer.id +
              (beer.variant ? '&variant=' + beer.variant : '') +
              '&hop=' +
              hops[hopIndex].id
            }
          >
            <ArrowLeft size={16} />
            返回世界啤酒星图
          </a>
        </div>
        <HopLab index={hopIndex} select={jumpHop} audio={audio} />
      </div>
    )
  return (
    <div className="atlas-hall">
      <header className="atlas-heading">
        <HallTitle number={2}>世界啤酒星图与故事馆</HallTitle>
        <Locations {...{ beer, choose }} />
      </header>
      <div className="atlas-layout">
        <WorldGlobe {...{ beer, trip, choose }} />
        <aside className="terroir">
          <div className="place-title" aria-live="polite">
            <div>
              <p>
                <MapPin size={15} />
                {beer.country}
                <span>{coordinateLabel(beer.coordinates)}</span>
              </p>
              <h2 className="display-type">
                {beer.city}
                <em lang="en">{beer.cityEn}</em>
              </h2>
            </div>
            <a href={'#/flavor?beer=' + beer.id + (beer.variant ? '&variant=' + beer.variant : '')}>
              {beer.shortName || beer.name}
              <ArrowUpRight size={15} />
            </a>
          </div>
          <WaterIndex key={'water-' + beer.id} water={beer.water} />
          <div className="dossier-tabs" role="group" aria-label="风土与故事">
            <button aria-pressed={!aroma} onClick={() => update({ view: 'story' })}>
              <BookOpen size={16} />
              品牌与传奇故事
            </button>
            <button
              aria-pressed={aroma}
              onClick={() => {
                if (!aroma) jumpHop(hops.findIndex((h) => h.id === matches[beer.id].hop))
              }}
            >
              <Hop size={16} />
              酒花香气实验室
            </button>
          </div>
          {aroma ? (
            <Aroma {...{ hopIndex, beer, audio }} select={jumpHop} />
          ) : (
            <div key={beer.id}>
              <Medals beer={beer} />
              <Theater beer={beer} />
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
