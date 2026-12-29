import { lazy, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  Clock3,
  Droplets,
  FlaskConical,
  Hand,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Pause,
  Play,
  Sun,
  Thermometer,
  TriangleAlert,
  X,
} from 'lucide-react'
import { cooling, defaultLab, formatAge, glassTypes, simulate, vessels } from '../data/containers'
import { beers } from '../data/beers'
import { exhibitImage } from '../images'
import { Exhibit, HallTitle, Slider } from './Exhibit'

const ContainerScene = lazy(() => import('../scene/Containers'))
const formatT = (value) => value.toFixed(1) + '°C'

function ClockButton({ playing, play }) {
  const Icon = playing ? Pause : Play
  return (
    <button
      className="play-cooling"
      type="button"
      aria-pressed={playing}
      title="每秒演示冰水中的 4 分钟"
      onClick={play}
    >
      <Icon size={12} />
      {playing ? '暂停' : '播放冷却'}
    </button>
  )
}

function CoolingGraph({ readings, minutes, change, playing, play }) {
  const x = (t) => 31 + (289 * t) / 45
  const y = (temp) => 142 - temp * 5.85
  const axisX = x(minutes)
  function scrub(e) {
    if (e.type !== 'pointerdown' && !e.currentTarget.hasPointerCapture(e.pointerId)) return
    if (e.type === 'pointerdown') {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse()).x
    change(Math.round(45 * Math.min(1, Math.max(0, (pos - 31) / 289))))
  }
  return (
    <section className="curves" aria-label="冰水冷却曲线">
      <div className="part-heading">
        <h2>
          <Thermometer />
          冷却曲线
        </h2>
        <ClockButton {...{ playing, play }} />
        <span>{minutes} 分钟</span>
      </div>
      <svg
        viewBox="0 0 334 179"
        role="img"
        aria-label={readings.map((v) => v.name + formatT(v.t)).join('，')}
        onPointerDown={scrub}
        onPointerMove={scrub}
        className="cooling-plot"
      >
        {[0, 5, 10, 15, 20].map((t) => (
          <g key={t}>
            <line x1="31" x2="320" y1={y(t)} y2={y(t)} stroke="#ffffff21" strokeDasharray={t ? '3 4' : ''} />
            <text textAnchor="end" x="24" y={y(t) + 4}>
              {t}°
            </text>
          </g>
        ))}
        {[0, 15, 30, 45].map((t) => (
          <text key={t} x={x(t)} y="165" textAnchor="middle">
            {t}
          </text>
        ))}
        <line x1={axisX} x2={axisX} y1="9" y2="142" stroke="#e9d3b78c" strokeDasharray="3 3" />
        {readings.map((v) => (
          <g key={v.id}>
            <path
              d={Array.from({ length: 46 }, (_, t) => (t ? 'L' : 'M') + x(t) + ' ' + y(cooling(v, t))).join(
                ' '
              )}
              stroke={v.color}
              strokeWidth="2.15"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx={axisX} cy={y(v.t)} r="4.2" stroke="#131518" strokeWidth="1.5" fill={v.color} />
          </g>
        ))}
      </svg>
      <dl className="temps grid grid-cols-3">
        {readings.map((v) => (
          <div key={v.id}>
            <dt>
              <i style={{ background: v.color }} />
              {v.short}
            </dt>
            <dd style={{ color: v.color }}>
              {v.t.toFixed(1)}
              <small>°C</small>
            </dd>
          </div>
        ))}
      </dl>
      <p className="subnote">2 L 钢桶与 330 mL 瓶罐，从 22°C 放入 1°C 冰水，图示为估算值。</p>
    </section>
  )
}

function Detail({ selected, close, readings, lab }) {
  const v = readings[selected]
  const beer = beers.find((b) => b.id === v.beer)
  return (
    <motion.section initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="insight" aria-live="polite">
      <div className="part-heading">
        <h2>
          <FlaskConical />
          {v.title}
        </h2>
        <button onClick={close} aria-label="返回储存对照" title="返回储存对照">
          <X size={18} />
        </button>
      </div>
      <p className="mini-entry">
        {v.seal}　·　{v.size}　·　{v.lightStatus}
      </p>
      <dl className="deep-lines">
        <div>
          <dt>密封</dt>
          <dd>{v.isolation}。</dd>
        </div>
        <div>
          <dt>冷却</dt>
          <dd>{v.thermal}</dd>
        </div>
        <div>
          <dt>储存</dt>
          <dd>{v.note}</dd>
        </div>
        <div>
          <dt>选酒</dt>
          <dd>
            {v.id === 'keg'
              ? '酒馆现场喝，观察出酒是否平稳、泡层是否细密。'
              : v.id === 'can'
                ? '户外聚会选新鲜听装 IPA，关注灌装日期和冷链。'
                : '慢品修道院浓啤，找有瓶中再发酵说明的深色瓶。'}
          </dd>
        </div>
      </dl>
      <p className="detail-age">
        {formatAge(lab.days)}　·　{v.age[0]}
      </p>
      <a className="inline-link" href={'#/flavor?beer=' + v.beer}>
        看看{beer.name}
        <ArrowUpRight size={15} />
      </a>
    </motion.section>
  )
}

function Storage({ readings, days, inspect }) {
  return (
    <section className="storage">
      <div className="part-heading">
        <h2>
          <Clock3 />
          储存对照
        </h2>
        <span>{formatAge(days)}</span>
      </div>
      <div className="storage-list">
        {readings.map((v, i) => (
          <button key={v.id} onClick={() => inspect(i)} title={'查看' + v.title + '详情'}>
            <div>
              <b>
                <i style={{ background: v.color }} />
                {v.short}
              </b>
              <strong>{v.age[0]}</strong>
            </div>
            <p>{v.age[1]}</p>
          </button>
        ))}
      </div>
      <p className="subnote">钢桶以现打分装后冷藏为例。玻璃瓶选用可瓶中发酵、适合陈年的配方。</p>
    </section>
  )
}

// 窄屏把展签移到相应输入之后，让滑块、结果和键盘焦点顺序保持一致。
function useSingleColumn() {
  const [media] = useState(() => window.matchMedia('(max-width: 1023px)'))
  const [matches, setMatches] = useState(media.matches)
  useEffect(() => {
    const sync = () => setMatches(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [media])
  return matches
}

export default function ContainerLab({ audio, lab, setLab, initial }) {
  const [shot, setShot] = useState(null)
  const [selected, setSelected] = useState(initial)
  const [supported, setSupported] = useState(true)
  const [playing, setPlaying] = useState(false)
  const still = useReducedMotion()
  const detailRef = useRef()
  const update = (field, value) => setLab((old) => ({ ...old, [field]: value }))
  const finished = lab.minutes === 45
  function play() {
    if (playing) return setPlaying(false)
    if (finished) update('minutes', 0)
    setPlaying(true)
  }
  function chooseTime(value) {
    setPlaying(false)
    update('minutes', value)
  }
  useEffect(() => {
    if (!playing) return
    if (finished) {
      setPlaying(false)
      return
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) setLab((old) => ({ ...old, minutes: Math.min(45, old.minutes + 1) }))
    }, 250)
    return () => window.clearInterval(timer)
  }, [playing, finished, setLab])
  const readings = simulate(lab)
  const risk = readings[1].risk
  const danger = lab.glass !== 0 && lab.light > 0
  const previewId = 'containers-' + glassTypes[lab.glass].id + (danger && risk > 0.18 ? '-uv' : '')
  useEffect(() => {
    setSelected(initial)
  }, [initial])
  useEffect(() => () => audio.stop(), [audio])
  function inspect(i, play = false) {
    if (play) {
      audio.stop()
      audio.dispense(vessels[i].id)
      setShot({ index: i })
      if (i === 1) update('glass', (lab.glass + 1) % glassTypes.length)
    }
    setSelected(i)
  }
  function reset() {
    setPlaying(false)
    setLab(defaultLab)
    setSelected(-1)
    setShot(null)
    audio.stop()
  }
  const v = readings[selected]
  const singleColumn = useSingleColumn()
  const bottleSettings = (
    <>
      <fieldset className="swatches">
        <legend>玻璃瓶颜色{singleColumn && <span>{readings[1].lightStatus}</span>}</legend>
        <div className="grid grid-cols-3">
          {glassTypes.map((g, i) => (
            <button
              key={g.id}
              aria-pressed={lab.glass === i}
              aria-label={g.name + '玻璃'}
              onClick={() => update('glass', i)}
            >
              <i style={{ background: g.swatch }}>{lab.glass === i && <Check size={11} />}</i>
              {g.name}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="adj-note">
        <Lightbulb size={16} />
        <span>
          {danger
            ? '近紫外线和蓝光能触发酒花苦味物质的光化学反应，产生带臭鼬气味的 3-MBT。'
            : v?.tip || '切到透明瓶，拉高光照，观察哪种包装最先出现日光臭风险。'}
        </span>
      </p>
    </>
  )
  const coolingPlot = (
    <CoolingGraph readings={readings} minutes={lab.minutes} change={chooseTime} {...{ playing, play }} />
  )
  const dewNote = (
    <div className="dew-note">
      <Droplets size={14} />
      {readings.some((v) => v.dew)
        ? '低于露点的容器取出后会出现凝露。'
        : '试把冰镇时间调到 15 分钟，观察凝露。'}
    </div>
  )
  return (
    <div className="lab exhibit-lab container-lab mx-auto grid">
      <div className="instrument">
        <HallTitle number={3}>容器对比实验台</HallTitle>
        <section className="adjust" aria-label="环境模拟">
          <div className="part-heading">
            <h2>环境模拟</h2>
            <button onClick={reset}>
              <RotateCcw size={14} />
              重置
            </button>
          </div>
          <Slider
            icon={Sun}
            label="紫外线光照"
            value={lab.light}
            unit="%"
            from="避光"
            to="强光"
            onChange={(val) => update('light', val)}
          />
          {singleColumn && bottleSettings}
          <Slider
            icon={Snowflake}
            label="冰镇冷却"
            value={lab.minutes}
            max={45}
            unit="分钟"
            from="0 分钟"
            to="45 分钟"
            onChange={chooseTime}
          >
            <ClockButton {...{ playing, play }} />
          </Slider>
          {singleColumn && coolingPlot}
          {singleColumn && dewNote}
          <Slider
            icon={Clock3}
            label="储存时间"
            value={lab.days}
            min={1}
            max={540}
            readout={formatAge(lab.days)}
            from="1 天"
            to="18 个月"
            onChange={(val) => {
              update('days', val)
              setSelected(-1)
            }}
          >
            <button
              className="quick-time"
              onClick={() => {
                update('days', 3)
                setSelected(-1)
              }}
            >
              72 小时
            </button>
          </Slider>
          {!singleColumn && bottleSettings}
        </section>
      </div>

      <section className="container-display display-field" aria-label="三种包装对比展台">
        <div className="dust" aria-hidden="true" />
        <div className="packing-status" role="status">
          {danger ? (
            <span className="warning">
              <TriangleAlert size={17} />
              日光臭 / 臭鼬味预警
            </span>
          ) : (
            <span>
              <ShieldCheck size={17} />
              {lab.light ? '棕色玻璃减弱光解' : '避光存放，三种容器均稳定'}
            </span>
          )}
          <p>
            {danger ? '淡绿色粒子标记光解风险，酒液实际不会变绿。' : '金属完全遮光，玻璃透光率随颜色而变。'}
          </p>
        </div>
        <div className="product-group">
          <div className="cast-shadow" aria-hidden="true" />
          <div className="models">
            <Exhibit
              scene={ContainerScene}
              readings={readings}
              glass={lab.glass}
              shot={shot}
              still={still}
              onSupport={setSupported}
              fallback={<img src={exhibitImage(previewId)} alt="钢桶、玻璃酒瓶与铝罐" />}
            />
          </div>
          <div className="vessel-targets">
            {readings.map((item, i) => (
              <button
                key={item.id}
                aria-label={'开封' + item.title + (i === 1 ? '并切换瓶色' : '')}
                aria-pressed={selected === i}
                title={item.seal + ' · ' + item.size}
                onClick={() => inspect(i, true)}
              >
                <span>{item.name}</span>
                <small className={i === 1 && risk > 0.08 ? 'at-risk' : ''}>{item.lightStatus}</small>
                <small className="temp-mobile" style={{ color: item.color }}>
                  {formatT(item.t)}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="center-hint">
          <Hand size={16} />
          {supported ? '点击容器开封，再点酒瓶切换颜色' : '静态展品 · 点击开封或切换瓶色'}
        </div>
        {v && (
          <button
            className="mobile-jump"
            onClick={() =>
              detailRef.current?.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' })
            }
          >
            {v.title} · 查看详情 ↓
          </button>
        )}
      </section>

      <aside className="exhibit-readings">
        {!singleColumn && coolingPlot}
        <div className="comparison" ref={detailRef}>
          {v ? (
            <Detail
              key={v.id}
              selected={selected}
              readings={readings}
              lab={lab}
              close={() => setSelected(-1)}
            />
          ) : (
            <Storage days={lab.days} readings={readings} inspect={inspect} />
          )}
        </div>
        {!singleColumn && dewNote}
      </aside>
    </div>
  )
}
