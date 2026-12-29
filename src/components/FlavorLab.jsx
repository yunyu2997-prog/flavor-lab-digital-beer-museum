import { useCellar } from '../useCellar'
import { profiles } from '../data/beerMbti'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Beer,
  Bubbles,
  ChevronRight,
  Hop,
  MapPin,
  Wine,
  Globe2,
  Wheat,
  Droplets,
  Microscope,
  Thermometer,
} from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { matches } from '../data/flight'
import { beers, fermentationGroups, specimen, chapterYear } from '../data/beerMuseumData'
import BrandCards from './BrandCards'
import Stage from './Stage'
import { exhibitImage } from '../images'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function Cheers({ beer, votes, vote }) {
  const reduce = useReducedMotion()
  const [pulse, setPulse] = useState(0)
  const count = votes.styles[beer.id] || 0
  function toast() {
    vote(beer.id)
    setPulse((n) => n + 1)
  }
  return (
    <div className="cheers-row relative">
      <motion.button
        className="cheers relative flex w-full items-center justify-center"
        onClick={toast}
        whileTap={{ scale: 0.974 }}
        aria-label={'为' + beer.name + '干杯，已干杯 ' + count + ' 次'}
      >
        <motion.span
          key={'mug' + pulse}
          animate={pulse && !reduce ? { rotate: [0, -18, 13, 0], y: [0, -5, 0] } : {}}
          transition={{ duration: 0.43 }}
        >
          <Beer size={21} />
        </motion.span>
        <span>干杯喜爱</span>
        <i />
        <span aria-live="polite" aria-atomic="true" className="count">
          <motion.span
            key={count}
            initial={pulse && !reduce ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
          >
            {count.toLocaleString('zh-CN')}
          </motion.span>
        </span>
        {pulse > 0 && !reduce && (
          <motion.span
            aria-hidden="true"
            className="plus"
            key={pulse}
            animate={{ opacity: [0, 1, 0], y: [0, -39, -55] }}
            transition={{ duration: 0.7 }}
          >
            +1
          </motion.span>
        )}
      </motion.button>
      {votes.temporary && <small role="status">浏览器未允许保存本次记录</small>}
    </div>
  )
}

export function Stats({ beer, extended = false }) {
  const metrics = [
    ['IBU', '苦度', beer.ibu, 100],
    ['ABV', '酒精度', beer.abv.toFixed(1), 15],
    ...(extended ? [['OG', '原麦汁', beer.ogPlato, 26]] : []),
    ['SRM', beer.variant ? '基酒' : '色度', beer.srm, 40],
  ]
  return (
    <dl className={extended ? 'metrics grid grid-cols-4' : 'metrics grid grid-cols-3'}>
      {metrics.map(([id, title, value, upper]) => (
        <div className="metric" key={id}>
          <dt>
            {id} <span>{title}</span>
          </dt>
          <dd>
            {value}
            {id === 'ABV' && <small>%</small>}
            {id === 'OG' && <small>°P</small>}
          </dd>
          <div aria-hidden="true" className="scale">
            <motion.div
              initial={false}
              animate={{ scaleX: Math.min(1, value / upper) }}
              transition={{ duration: 0.62, ease: [0.22, 0.61, 0.36, 1] }}
            />
          </div>
        </div>
      ))}
    </dl>
  )
}

const sections = [
  ['identity', '理化与品牌'],
  ['science', '酿造科学'],
  ['story', '时空故事'],
]
const science = [
  ['yeastMechanism', '酵母与发酵', Microscope],
  ['colorAndMalt', '麦芽与酒色', Wheat],
  ['waterChemistry', '水与口感', Droplets],
  ['hopsProfile', '酒花香气', Hop],
]
function Identity({ beer, brand }) {
  return (
    <>
      <Stats beer={beer} extended />
      <div className="notes flex flex-wrap" aria-label="香气特征">
        {beer.aromaNotes.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <section className="foam-lesson">
        <h3>
          <Bubbles size={17} />
          {beer.foamTitle}
        </h3>
        <p>{beer.foamProfile.scienceNote}</p>
      </section>
      <div className="plate-kicker">
        <span>代表品牌</span>
        <small>点开展签，查看风味</small>
      </div>
      <BrandCards beer={beer} initial={brand} />
    </>
  )
}
function Science({ beer }) {
  const { vessel, hop, compare } = matches[beer.id]
  const [lo, hi] = beer.temperatureBand
  return (
    <div className="sciences">
      <div className="ferment-scale">
        <h3>
          <Thermometer size={17} />
          {beer.fermentationType}
          <span>{beer.fermentationTemp}</span>
        </h3>
        <div>
          <i style={{ left: (lo * 100) / 30 + '%', width: ((hi - lo) * 100) / 30 + '%' }} />
        </div>
        <footer>
          <small>0°C</small>
          <small>10°C</small>
          <small>20°C</small>
          <small>30°C</small>
        </footer>
      </div>
      {science.map(([key, label, Icon]) => (
        <section key={key}>
          <h3>
            <Icon size={17} />
            {label}
            {key === 'colorAndMalt' && <i className="swatch" style={{ backgroundColor: beer.srmColor }} />}
          </h3>
          <p>{beer.scienceDeepDive[key]}</p>
          {key === 'hopsProfile' && (
            <a className="museum-link" href={'#/atlas?beer=' + beer.id + '&hop=' + hop}>
              {compare || beer.hopsOrigin}
              <ArrowUpRight size={15} />
            </a>
          )}
        </section>
      ))}
      <section>
        <h3>
          <Wine size={17} />
          饮用容器
        </h3>
        <p>{beer.containerReason}</p>
        <a className="museum-link" href={'#/brewing?vessel=' + vessel}>
          {beer.bestContainer}
          <ArrowUpRight size={15} />
        </a>
      </section>
    </div>
  )
}
function Timeline({ beer }) {
  return (
    <>
      <a
        className="atlas-link"
        href={'#/atlas?beer=' + beer.id + (beer.variant ? '&variant=' + beer.variant : '')}
      >
        <Globe2 size={18} />
        在世界地图中定位它
        <ArrowUpRight size={17} />
      </a>
      <ol className="story-timeline">
        {beer.storyChapters.map((ch) => (
          <li key={ch.year}>
            <h3>
              <time>{chapterYear(ch)}</time>
              {ch.title}
            </h3>
            <p>{ch.story}</p>
          </li>
        ))}
      </ol>
    </>
  )
}
function ExhibitLabel({ beer, route, update, votes, vote }) {
  const { tab, brand } = route
  const reduce = useReducedMotion()
  const ref = useRef()
  const panel = useRef()
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const current = panel.current
    const observer = new IntersectionObserver(([entry]) => setPinned(entry.isIntersecting), {
      rootMargin: '0px 0px -225px 0px',
    })
    observer.observe(current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const box = ref.current
    const thumb = box.parentElement.querySelector('.page-track')
    function refresh() {
      const ratio = box.clientHeight / box.scrollHeight
      thumb.hidden = ratio >= 0.996
      thumb.style.setProperty('--thumb', Math.max(8, ratio * 100) + '%')
      thumb.style.setProperty('--top', (box.scrollTop * 100) / box.scrollHeight + '%')
    }
    const watch = new ResizeObserver(refresh)
    watch.observe(box)
    watch.observe(box.firstElementChild)
    box.addEventListener('scroll', refresh)
    refresh()
    return () => {
      watch.disconnect()
      box.removeEventListener('scroll', refresh)
    }
  }, [tab, beer, brand])
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0
  }, [tab, beer])
  return (
    <article ref={panel} className={'label-panel min-w-0' + (pinned ? ' docked' : '')} aria-label="啤酒档案">
      <div className="title-area" aria-live="polite" aria-atomic="true">
        <div className="origin flex items-center">
          <MapPin size={15} />
          <span>{beer.origin}</span>
          {beer.id === 'lambic' && (
            <div className="mini-toggle ml-auto">
              {[
                ['', '贵兹'],
                ['kriek', '樱桃'],
              ].map(([id, n]) => (
                <button key={n} aria-pressed={id === route.variant} onClick={() => update({ variant: id })}>
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
        <motion.div
          key={beer.name}
          initial={reduce ? false : { opacity: 0.35, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="display-type" style={{ '--chars': beer.name.length }}>
            {beer.name}
          </h2>
          <p lang="en">{beer.englishName}</p>
        </motion.div>
      </div>
      <div className="dossier-tabs" role="group" aria-label="档案内容">
        {sections.map(([id, label]) => (
          <button key={id} aria-pressed={id === tab} onClick={() => update({ tab: id })}>
            {label}
          </button>
        ))}
      </div>
      <div className="page-wrap">
        <div
          ref={ref}
          className="label-pages"
          tabIndex={0}
          role="region"
          aria-label={sections.find((s) => s[0] === tab)[1]}
        >
          <motion.div
            key={beer.name + tab + brand}
            initial={reduce ? false : { opacity: 0.35, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
          >
            {tab === 'story' ? (
              <Timeline beer={beer} />
            ) : tab === 'science' ? (
              <Science beer={beer} />
            ) : (
              <Identity beer={beer} brand={brand} />
            )}
          </motion.div>
        </div>
        <i className="page-track" aria-hidden="true" hidden />
      </div>
      <Cheers key={beer.id} beer={beer} votes={votes} vote={vote} />
    </article>
  )
}

export default function FlavorLab({ route, update, audio, votes, vote }) {
  const { saved } = useCellar()
  const recommended = profiles[saved?.code]?.recommendedBrands || []
  const { index } = route
  const beer = specimen(beers[index].id, route.variant)
  const lab = useRef(null),
    list = useRef(null)
  const reduce = useReducedMotion()
  function select(n) {
    const next = (n + beers.length) % beers.length
    if (next === index) return
    audio.open()
    update({ index: next, variant: '', brand: '' })
  }
  useGSAP(
    () => {
      if (reduce) return
      gsap.from('.style-card', {
        y: 6,
        duration: 0.36,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'transform',
      })
      gsap.from('.label-panel', {
        scrollTrigger: { trigger: '.label-panel', start: 'top 96%', once: true },
        y: 12,
        duration: 0.5,
        clearProps: 'transform',
        ease: 'power2.out',
      })
    },
    { scope: lab, dependencies: [reduce], revertOnUpdate: true }
  )

  useEffect(() => {
    const container = list.current
    const active = container.querySelector('button[aria-pressed=true]')
    const center = () => {
      if (container.scrollWidth > container.clientWidth) {
        container.scrollTo({
          left:
            container.scrollLeft +
            active.getBoundingClientRect().left -
            container.getBoundingClientRect().left -
            (container.clientWidth - active.offsetWidth) / 2,
          behavior: reduce ? 'instant' : 'smooth',
        })
      }
    }
    const resize = new ResizeObserver(center)
    resize.observe(container)
    return () => resize.disconnect()
  }, [index, reduce])

  return (
    <div className="lab mx-auto grid flavor-lab" ref={lab}>
      <section className="collection min-w-0">
        <div className="eyebrow flex items-center">GALLERY 01</div>
        <h1 className="display-type">风味与泡沫实验室</h1>
        <div className="styles relative flex" ref={list} role="group" aria-label="八种啤酒风格">
          {fermentationGroups.map((type, g) => (
            <div className="style-family" key={type}>
              <h3>
                <b>
                  {['拉格', '艾尔', '自然发酵'][g]}
                  <span lang="en">{['Lager', 'Ale', 'Spontaneous'][g]}</span>
                </b>
              </h3>
              {beers.map(
                (item, i) =>
                  item.fermentationType === type && (
                    <button
                      key={item.id}
                      className="style-card relative flex shrink-0 items-center text-left"
                      aria-pressed={i === index}
                      onClick={() => select(i)}
                      title={item.name + ' · ' + item.english}
                    >
                      <img
                        width="46"
                        height="64"
                        src={exhibitImage((i === index && beer.variant) || item.id, 'glasses')}
                        alt=""
                        draggable={false}
                      />
                      <span className="min-w-0">
                        <strong className="block">{item.shortName || item.name}</strong>
                        <span className="style-brand block">
                          {item.iconicBrands
                            .slice(0, 2)
                            .map((b) => b.name)
                            .join(' · ')}
                        </span>
                      </span>
                      {item.iconicBrands.some((b) => recommended.includes(b.id)) && (
                        <span className="personal-tag">MBTI 推荐</span>
                      )}
                      {index === i && <ChevronRight size={15} className="ml-auto" />}
                    </button>
                  )
              )}
            </div>
          ))}
        </div>
      </section>
      <Stage {...{ beer, index, select, audio }} />
      <ExhibitLabel {...{ beer, route, update, votes, vote }} />
    </div>
  )
}
