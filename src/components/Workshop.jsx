import { lazy, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Award,
  Beer,
  BookOpen,
  ChevronDown,
  ChevronRight,
  MapPin,
  Pin,
  X,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Flame,
  Hop,
  Microscope,
  Rotate3D,
  RotateCcw,
  Thermometer,
  Wheat,
  Wine,
} from 'lucide-react'
import { Exhibit, Slider } from './Exhibit'
import { additions, finishes, steps, currentDemo } from '../data/brewing'
import { byId } from '../data/beerMuseumData'
import { exhibitImage } from '../images'
import { useBrewGame } from '../useBrewGame'
import {
  brewRegions,
  brewStyles,
  brewAchievements,
  regionById,
  previewBrew,
  recipeSummary,
  finishNames,
  batchTag,
} from '../data/brewGame'
import BrewModal from './BrewModal'
import { BrewGlass } from './BrewGlass'

gsap.registerPlugin(useGSAP, ScrollTrigger)
const WorkshopScene = lazy(() => import('../scene/WorkshopScene'))
const icons = [Wheat, Thermometer, Hop, Microscope, Wine]

const finishOptions = finishNames.map((title) => ({ title }))
const decisions = [
  '想要清新的麦香，还是一口深焙咖啡？',
  '收口要干脆，还是多留一点厚度？',
  '让苦味先打底，还是留住新鲜花果香？',
  '走清爽的冷酵路线，还是让果香冒出来？',
  '滤出透亮酒色，留住云雾，还是让细泡在瓶中长大？',
]

function Terroir({ state, setState, audio, game }) {
  const region = regionById[state.region]
  const { log } = game
  function locate(id) {
    if (id === state.region) return
    setState((s) => ({ ...s, region: id }))
    audio.select()
  }
  return (
    <header className="brew-head">
      <div className="brew-heading">
        <div>
          <span className="eyebrow flex items-center">GALLERY 03</span>
          <h1 className="display-type">风土酿酒师</h1>
        </div>
        <button type="button" className="journal-open" onClick={() => game.openBook()} aria-haspopup="dialog">
          <BookOpen size={16} />
          <span>
            酿酒图鉴{' '}
            <b>
              {log.unlocked.length} / {brewStyles.length}
            </b>
          </span>
          <i />
          <Award size={16} />
          <span>
            酿酒成就{' '}
            <b>
              {log.achievements.length} / {brewAchievements.length}
            </b>
          </span>
          <ChevronRight size={14} />
        </button>
      </div>
      <div className="brew-sites">
        <div role="group" aria-label="选择风土产区" className="region-strip">
          {brewRegions.map((site) => (
            <button
              type="button"
              key={site.id}
              aria-label={site.name}
              title={site.name + ' · ' + site.waterTag}
              aria-pressed={site.id === region.id}
              onClick={() => locate(site.id)}
            >
              <span>{site.city}</span>
              {site.compact && <span>{site.compact}</span>}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          <MapPin size={14} />
          <span>
            <strong>
              {region.name.split(' · ')[0]} · {region.waterTag}
            </strong>
            　{region.terroirHint}
          </span>
        </p>
      </div>
    </header>
  )
}

function BrewDock({ state, game, goToSites, replica }) {
  const preview = previewBrew(state)
  const { style } = preview
  const hidden = style.category === 'secret' && !game.log.best[style.id]
  const leaning = hidden ? '隐藏实验配方' : style.category === 'flop' ? '翻车预警 · 极黑重苦' : style.name
  return (
    <div className="brew-dock">
      <BrewGlass beer={preview} small className="brew-sample" />
      <div className="live-beer" aria-live="polite" aria-atomic="true">
        <span>
          {replica ? '已复刻 ' + batchTag(replica) : '风格倾向'} · {preview.bodyLabel}酒体
        </span>
        <strong className="display-type">{leaning}</strong>
      </div>
      <button
        type="button"
        className="seal-brew"
        aria-haspopup="dialog"
        onClick={() => game.seal(state)}
        disabled={game.screen?.pending}
      >
        <Beer size={20} />
        封罐酿造 · 开杯揭晓
      </button>
      <button type="button" className="brew-recipe" onClick={goToSites} title="回到选址，切换风土">
        <MapPin size={14} />
        <span>{recipeSummary(state)}</span>
        <ChevronDown size={13} />
      </button>
    </div>
  )
}

function Meters({ values }) {
  return (
    <div className="brew-meters">
      {values.map(([name, value, color]) => (
        <div key={name}>
          <label>{name}</label>
          <span>
            <i style={{ background: color, width: value + '%' }} />
          </span>
          <small>
            {value < 25 ? '低' : value < 48 ? '较低' : value < 65 ? '中' : value < 81 ? '较高' : '高'}
          </small>
        </div>
      ))}
    </div>
  )
}

function Choices({ options, value, pick, label }) {
  return (
    <div role="group" className="brew-choices" aria-label={label}>
      {options.map(({ title }, i) => (
        <button onClick={() => pick(i)} aria-pressed={value === i} key={title}>
          {title}
        </button>
      ))}
    </div>
  )
}
function Chain({ demo }) {
  const n = Math.round(((demo.sugar - 58) / 25) * 4) + 2
  return (
    <div className="chains">
      <div>
        {Array.from({ length: 8 }, (_, i) => (
          <span className={i < n ? 'short' : ''} key={i}>
            {Array.from({ length: i < n ? 2 : 4 }, (_, j) => (
              <i key={j} />
            ))}
          </span>
        ))}
      </div>
      <small>
        <i />
        可发酵短糖 <i />
        较长糊精
      </small>
    </div>
  )
}
function Biology({ i, state, setState }) {
  const demo = currentDemo(i, state)
  const set = (key) => (value) => setState((s) => ({ ...s, [key]: value }))
  const { roast, mash, addition, temp, finish } = state
  return (
    <div className="brew-adjust">
      {i === 0 && (
        <>
          <Slider
            label="烘焙温度"
            min={80}
            max={225}
            value={roast}
            unit="°C"
            icon={Flame}
            onChange={set('roast')}
            from="80°C · 烘干"
            to="225°C · 深焙"
          />
          <div className="roast-spectrum">
            <i style={{ left: ((roast - 80) / 145) * 100 + '%', backgroundColor: demo.color }} />
          </div>
        </>
      )}
      {i === 1 && (
        <>
          <Slider
            label="糖化温度"
            min={62}
            max={68}
            value={mash}
            unit="°C"
            icon={Thermometer}
            onChange={set('mash')}
            from="62°C · 倾向短糖"
            to="68°C · 糊精增加"
          />
          <Chain demo={demo} />
        </>
      )}
      {i === 2 && (
        <>
          <Choices options={additions} label="酒花投放阶段" pick={set('addition')} value={addition} />
          <Meters
            values={[
              ['异构化苦度', demo.bitter, '#db9c49'],
              ['精油保留', demo.aroma, '#96bc90'],
            ]}
          />
        </>
      )}
      {i === 3 && (
        <>
          <div className="yeast-presets" role="group" aria-label="发酵温区比较">
            <button onClick={() => set('temp')(10)} aria-pressed={temp < 14}>
              拉格 · 7–13°C
            </button>
            <button onClick={() => set('temp')(20)} aria-pressed={temp >= 16}>
              艾尔 · 16–24°C
            </button>
          </div>
          <Slider
            label="发酵温度"
            min={7}
            max={24}
            value={temp}
            unit="°C"
            icon={Thermometer}
            onChange={set('temp')}
            from="7°C"
            to="24°C"
          />
          <div className="glucose-equation" aria-label="一个葡萄糖分子生成两个乙醇分子与两个二氧化碳分子">
            <span>葡萄糖</span>
            <b>→</b>
            <span>乙醇</span>
            <i>＋</i>
            <span>二氧化碳</span>
          </div>
          <Meters
            values={[
              ['酒精生成', demo.ethanol, '#e6a649'],
              ['CO₂ 释放', demo.gas, '#dee7df'],
              ['果香酯', demo.ester, '#df9381'],
            ]}
          />
        </>
      )}
      {i === 4 && (
        <>
          <Choices label="熟成工艺" options={finishOptions} pick={set('finish')} value={finish} />
          <div className="filled-comparison" role="group" aria-label="三种熟成工艺的馆藏示例">
            {finishes.map((f, j) => (
              <button
                key={f.beer}
                aria-label={f.title + '展杯'}
                aria-pressed={j === finish}
                onClick={() => set('finish')(j)}
              >
                <img src={exhibitImage(f.beer, 'glasses')} alt="" />
                <span>{f.title}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="brew-result" aria-live="polite">
        <h4>
          {i === 4 ? finishNames[finish] : demo.title}
          {demo.note && <span>{i === 4 ? '样本 · ' + demo.note : demo.note}</span>}
        </h4>

        {i === 4 && (
          <a className="museum-link" href={'#/flavor?beer=' + demo.beer}>
            品鉴{byId[demo.beer].name}
            <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </div>
  )
}
function Miniature({ step, state, jump, still, game, goToSites, replica }) {
  const [supported, setSupported] = useState(true)
  const angle = useRef(-0.196),
    start = useRef(null)
  const [pose, repaint] = useState(0)
  const plate = useRef(null)
  const active = steps[step]
  const demo = currentDemo(step, state)
  const title = [
    state.roast + '°C',
    state.mash + '°C',
    demo.title,
    state.temp + '°C',
    finishNames[state.finish],
  ][step]
  useGSAP(
    () => {
      if (!still)
        gsap.fromTo(
          plate.current,
          { opacity: 0.4, y: 6 },
          { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out', clearProps: 'opacity,transform' }
        )
    },
    { scope: plate, dependencies: [step, still], revertOnUpdate: true }
  )
  function rotate(degrees) {
    angle.current = Math.max(-1.03, Math.min(1.03, degrees))
    if (still) repaint((n) => n + 1)
  }
  function key(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      rotate(angle.current + (e.key === 'ArrowLeft' ? -0.16 : 0.16))
    else if (e.key === 'Home') rotate(-0.196)
    else return
    e.preventDefault()
  }
  return (
    <div className="brew-mini">
      <div className="mini-machine">
        <div className="kiln-spots" />
        <div className="mini-orbit" />
        <div
          ref={plate}
          className="mini-screen"
          role="group"
          aria-label={active.machine + '，拖动或左右键旋转，Home 复位'}
          tabIndex={supported ? 0 : -1}
          onPointerDown={(e) => {
            if (!supported || !e.isPrimary || e.button !== 0) return
            start.current = { x: e.clientX, angle: angle.current }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!start.current || !e.isPrimary) return
            rotate(start.current.angle + ((e.clientX - start.current.x) / e.currentTarget.clientWidth) * 3.4)
          }}
          onPointerUp={() => (start.current = null)}
          onLostPointerCapture={() => (start.current = null)}
          onPointerCancel={() => (start.current = null)}
          onKeyDown={key}
        >
          <Exhibit
            scene={WorkshopScene}
            onSupport={setSupported}
            {...{ step, state, angle, still, pose }}
            fallback={<img src={exhibitImage('brew-' + active.id)} alt={active.machine} />}
          />
        </div>
        <div className="mini-caption">
          <p>{step === 2 && state.addition === 2 ? '冷端浸泡罐' : active.machine}</p>
          <strong>{title}</strong>
        </div>
        {supported && (
          <>
            <span className="mini-turn">
              <Rotate3D size={14} />
              拖动旋转
            </span>
            <button className="mini-reset" aria-label="重置设备视角" onClick={() => rotate(-0.196)}>
              <RotateCcw size={17} />
            </button>
          </>
        )}
      </div>
      <nav className="process-rail" aria-label="五步酿造">
        {steps.map((s, i) => {
          const Icon = i < step ? Check : icons[i]
          return (
            <button
              key={s.id}
              className={i < step ? 'done' : ''}
              onClick={() => jump(i)}
              aria-current={step === i ? 'step' : undefined}
            >
              <span>
                <Icon size={17} />
              </span>
              {s.short}
            </button>
          )
        })}
      </nav>
      <BrewDock {...{ state, game, goToSites, replica }} />
    </div>
  )
}
function ScrollChapter({ i, state, setState, jump, target, unpin }) {
  const data = steps[i]
  const demo = currentDemo(i, state)
  return (
    <section className="scroll-chapter" data-step={data.id} aria-labelledby={'step-' + data.id}>
      <div className="chapter-body">
        <div className="brew-index">
          0{i + 1}
          <i />
          {data.en}
        </div>
        <h2 className="display-type" id={'step-' + data.id}>
          {data.title}
        </h2>
        {target ? (
          <div className="brew-clue">
            <Pin size={15} />
            <span>{target.hint}</span>
            <button aria-label="收起线索" type="button" onClick={unpin}>
              <X size={16} />
            </button>
          </div>
        ) : (
          <h3>{decisions[i]}</h3>
        )}
        <Biology {...{ i, state, setState }} />
        <div className="step-actions">
          <details className="brew-science">
            <summary>
              <BookOpen size={16} />
              查看酿造原理
              <ChevronDown size={14} />
            </summary>
            <div>
              <h3>
                <CircleHelp size={17} />
                {data.question}
              </h3>
              <p>{data.intro}</p>
              <p>{demo.info}</p>
              <p className="chapter-note">
                <span>{data.principle}</span>
                {data.caution}
              </p>
              <p className="chapter-note">
                <span>观察设备</span>
                {data.look}
              </p>
            </div>
          </details>
          {i < 4 ? (
            <button type="button" className="next-step" onClick={() => jump(i + 1)}>
              下一步 · {steps[i + 1].short} <ArrowDown size={15} />
            </button>
          ) : (
            <a className="next-step" href="#/brewing?lab=containers">
              容器对比实验台 <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Workshop({ state, setState, audio }) {
  const area = useRef()
  const [step, setStep] = useState(0)
  const [replica, setReplica] = useState(null)
  const still = useReducedMotion()
  const game = useBrewGame(audio, still)
  useEffect(() => {
    if (!replica) return
    const clear = setTimeout(() => setReplica(null), 2600)
    return () => clearTimeout(clear)
  }, [replica])
  function offset() {
    const root = area.current
    const stand = root.querySelector('.brew-mini')
    const layout = getComputedStyle(stand)
    if (layout.position !== 'sticky')
      return document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0
    const stacked = getComputedStyle(stand.parentElement).display === 'block'
    return (parseFloat(layout.top) || 0) + (stacked ? stand.offsetHeight : 0)
  }
  function jump(i) {
    const chapter = area.current.querySelectorAll('.scroll-chapter')[i]
    const y = chapter.getBoundingClientRect().top + window.scrollY - offset()
    window.scrollTo({ top: Math.max(0, y), behavior: still ? 'instant' : 'smooth' })
  }
  function goToSites() {
    if (!area.current) return
    const selected = area.current.querySelector('.region-strip [aria-pressed="true"]')
    window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })
    selected?.focus({ preventScroll: true })
  }
  function pinHint(style) {
    game.setTarget(style)
    game.close()
    audio.select()
    requestAnimationFrame(goToSites)
  }
  function replicate(beer) {
    setState({ ...beer.recipe })
    game.setTarget(null)
    setReplica(beer.batchNumber)
    game.close()
    audio.select()
    requestAnimationFrame(goToSites)
  }
  function adjust(next) {
    setReplica(null)
    setState(next)
  }
  useGSAP(
    () => {
      const chapters = gsap.utils.toArray('.scroll-chapter', area.current)
      function showCurrent() {
        if (!area.current) return
        const limit = offset()
        const dock = area.current.querySelector('.brew-dock')
        const base = getComputedStyle(dock).position === 'fixed' ? dock.offsetHeight : 0
        const threshold = limit + Math.max(40, (window.innerHeight - limit - base) * 0.45)
        let current = 0
        for (let j = 1; j < chapters.length; j++)
          if (chapters[j].getBoundingClientRect().top <= threshold) current = j
        if (window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2) current = 4
        setStep((old) => (old === current ? old : current))
      }
      // sticky 保持设备的位置，ScrollTrigger 只管理滚动进度，避免固定元素重复占位。
      const trigger = ScrollTrigger.create({
        trigger: area.current,
        start: 'top bottom',
        end: 'bottom top',
        invalidateOnRefresh: true,
        onUpdate: showCurrent,
        onRefresh: showCurrent,
        onEnterBack: showCurrent,
        onLeaveBack: () => setStep(0),
      })
      const resize = new ResizeObserver(() => trigger.refresh())
      resize.observe(area.current.querySelector('.brew-mini'))
      chapters.forEach((c) => resize.observe(c))
      showCurrent()
      return () => {
        resize.disconnect()
        trigger.kill()
      }
    },
    { scope: area, dependencies: [still], revertOnUpdate: true }
  )
  return (
    <div ref={area} className="workshop">
      <Terroir state={state} setState={adjust} audio={audio} game={game} />
      <div className="brew-bench">
        <Miniature {...{ step, state, jump, still, game, goToSites, replica }} />
        <div className="brew-chapters">
          {steps.map((item, i) => (
            <ScrollChapter
              key={item.id}
              {...{ i, state, jump }}
              setState={adjust}
              target={game.target}
              unpin={() => game.setTarget(null)}
            />
          ))}
        </div>
      </div>
      <BrewModal {...{ game, pinHint, replicate }} />
    </div>
  )
}
