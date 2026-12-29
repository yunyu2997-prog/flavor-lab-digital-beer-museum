import { useCellar } from '../useCellar'
import { lazy, useEffect, useRef, useState } from 'react'
import { useReducedMotion, motion } from 'framer-motion'
import { Hand, Layers, MapPin, Rotate3D, RotateCcw, Sprout } from 'lucide-react'
import { families, hops } from '../data/hops'
import { createTouch } from '../scene/touch'
import { exhibitImage } from '../images'
import { Exhibit, HallTitle } from './Exhibit'
import { AromaRadar, Water } from './AromaRadar'

const HopScene = lazy(() => import('../scene/HopScene'))

// 四枚线刻产区图案。远山、田垄和肯特的烘花塔都是可缩放的本地路径。
function Country({ index }) {
  return (
    <svg
      className="country"
      viewBox="0 0 118 86"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth=".98"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx={index === 3 ? 34 : 91} cy={index === 2 ? 19 : 21} r={index === 2 ? 11 : 8} opacity=".63" />
      <path d="M6 24h25m-20-5h28M84 28h25M97 32h16" opacity=".45" />
      {index === 0 && (
        <>
          <path d="M-5 59L22 39l6 2L55 11l11 12 5 1 14 14 8-4 34 28M21 53L54 17l-6 15 10-6 6 7 8-2 8 8M42 49L55 27l-1 14 7-6 7 9 4-6 7 5" />
          <path d="M8 64Q65 25 112 60M0 65q35-8 74-1" />
          {[27, 48, 85, 96, 107, 114].map((x, i) => (
            <path
              key={x}
              transform={
                'translate(' +
                x +
                ' ' +
                [62, 56, 62, 63, 67, 65][i] +
                ') scale(' +
                [0.68, 0.44, 0.55, 0.95, 0.66, 0.79][i] +
                ')'
              }
              d="M0 3v-34M0-32l-4 13 3-2-6 11 5-2-7 10h18L2-12l5 2-6-11 3 2Z"
            />
          ))}
        </>
      )}
      {index === 1 && (
        <>
          <path d="M0 49Q23 28 42 36T85 39L119 33M15 58q42-37 108 2M0 51q49-12 98 13" />
          <path d="M44 48V34h21v18M39 34l10-11h16l6 11zM49 38v5m6-5v5m5-5v5M72 51V24h9v31M70 24l6-17 7 17zM75 30h3v10h-3z" />
          {[7, 17, 28, 87, 97, 107].map((x, i) => (
            <path
              key={x}
              transform={'translate(' + x + ' ' + (i < 3 ? 48 : 55) + ')'}
              d="M0 0v-19Q-5-14 0-12Q5-10 0-8Q-5-5 0-2M0-19h12"
            />
          ))}
        </>
      )}
      {index === 2 && (
        <>
          <path d="M0 48L19 39l5 1 24-20 22 23 12-9 8 4 4-2 25 13M12 49l19-9 9 1 10-13 21 18m-31-5 3 2 6-8 6 8 9 1" />
          <path d="M-2 56Q16 44 66 53t58-4M4 62Q47 53 97 65m-17-8q8 4 31-1M95 62h20" />
          <path d="M30 54l6-18 6 18m-6 0v-17m8 17 5-13 4 13m-4 0v-13" />
        </>
      )}
      {index === 3 && (
        <>
          <path d="M-3 55Q35 33 64 47T115 44M8 58L41 49l40 9 23-4 24 1" />
          <path d="M59 57V33h20v28M55 33l14-23 14 23zm13-22 2-7 10 3-9 5M63 39h5v6h-5zm9 0h4v6h-4zM85 56V41h17v14M82 41l12-20 12 20zM93 22l3-7 9 3-9 4m-6 23v6m6-6v6M30 54V41h26v16M25 41l12-9h16l3 9m-20 5h3m5 0h3" />
        </>
      )}
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          opacity={1 - i * 0.107}
          d={'M-4 ' + (61 + i * 5) + 'Q52 ' + (43 + i * 3) + ' 128 ' + (73 + i * 6)}
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} opacity=".65" d={'M' + (46 + i * 14) + ' 83 L' + (66 + i * 7) + ' ' + (61 + i * 2)} />
      ))}
    </svg>
  )
}

function Regions({ hop, select }) {
  const family = families[hop.family]
  return (
    <div className="instrument">
      <HallTitle number={2}>产地酒花香气实验室</HallTitle>
      <section className="areas" aria-label="产区与酒花选择">
        <div className="region-list" role="group" aria-label="酒花产区">
          {families.map((f, i) => (
            <button
              key={f.id}
              className="region-card"
              aria-pressed={hop.family === i}
              onClick={() => {
                if (i !== hop.family) select(f.pair[0])
              }}
            >
              <Country index={i} />
              <span>{f.name}</span>
              <small lang="en">{f.pair.map((id) => hops[id].english).join(' / ')}</small>
            </button>
          ))}
        </div>
        <div className="cultivars">
          <h2>
            <Sprout size={18} />
            酒花品种
          </h2>
          <div className="grid grid-cols-2" role="group" aria-label={family.name + '的品种'}>
            {family.pair.map((i) => (
              <button
                className="outline-action"
                key={hops[i].id}
                aria-pressed={hop.id === hops[i].id}
                onClick={() => select(i)}
                lang="en"
              >
                {hops[i].english}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function HopStage({ hop, audio }) {
  const { achieve } = useCellar()
  const [touch] = useState(createTouch)
  const [opened, setOpened] = useState(false)
  const [supported, setSupported] = useState(true)
  const [pulse, setPulse] = useState(0)
  const pointer = useRef(null),
    lastRub = useRef(0)
  const still = useReducedMotion()
  function rub() {
    audio.rub()
    achieve('hop')
    touch.activate(1)
    setPulse((value) => value + 1)
  }
  function point(e) {
    if (!e.isPrimary || !supported) return
    if (e.type === 'pointerdown') {
      if (e.button !== 0) return
      audio.unlock()
      pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, d: 0 }
      touch.vx = touch.vy = 0
      touch.grabbed = true
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }
    const prior = pointer.current
    if (!prior || e.pointerId !== prior.id) return
    const dx = e.clientX - prior.x,
      dy = e.clientY - prior.y
    const dt = Math.min(0.08, Math.max(0.009, (e.timeStamp - prior.t) * 0.001))
    if (Math.abs(dx) + Math.abs(dy) < 1) return
    const unit = 5.34 / e.currentTarget.clientWidth
    touch.turn(dx * unit, dy * unit, dt)
    if (e.timeStamp - lastRub.current > 415) {
      audio.rub()
      achieve('hop')
      lastRub.current = e.timeStamp
    }
    prior.x = e.clientX
    prior.y = e.clientY
    prior.t = e.timeStamp
    prior.d += Math.hypot(dx, dy)
  }
  function end(e) {
    if (e && pointer.current?.id !== e.pointerId) return
    if (e?.type === 'pointerup' && pointer.current?.d < 4) rub()
    pointer.current = null
    touch.grabbed = false
  }
  function key(e) {
    const arrows = { ArrowLeft: [-0.27, 0], ArrowRight: [0.27, 0], ArrowUp: [0, -0.18], ArrowDown: [0, 0.18] }
    if (Object.hasOwn(arrows, e.key)) {
      e.preventDefault()
      touch.turn(...arrows[e.key], 0.17)
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) rub()
    } else if (e.key === 'Home') {
      e.preventDefault()
      touch.reset()
    }
  }
  function section() {
    touch.reset()
    if (!opened) touch.yaw = 0
    setOpened(!opened)
  }
  useEffect(() => {
    const stop = () => {
      pointer.current = null
      touch.grabbed = false
      audio.stop()
    }
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('blur', stop)
      stop()
    }
  }, [audio, touch])
  return (
    <section className="display-field hop-field" aria-label="酒花香气解构台">
      <div className="orbit" aria-hidden="true">
        <div />
        <i />
      </div>
      <div className="dust" aria-hidden="true" />
      <div
        className="hop-view"
        tabIndex={supported ? 0 : -1}
        role="group"
        aria-label={hop.name + '酒花球果，拖动或按方向键旋转，空格揉搓，Home 复位'}
        onPointerDown={point}
        onPointerMove={point}
        onPointerUp={end}
        onLostPointerCapture={end}
        onPointerCancel={end}
        onKeyDown={key}
      >
        <Exhibit
          scene={HopScene}
          touch={touch}
          hop={hop}
          opened={opened}
          still={still}
          onSupport={setSupported}
          fallback={
            <img src={exhibitImage(opened ? 'section' : 'cone')} alt={opened ? '球果纵向展开' : '酒花球果'} />
          }
        />
      </div>
      {opened && (
        <div className="section-caption">
          <b>金黄色蛇麻腺</b>藏在苞片基部，富含树脂和精油。
        </div>
      )}
      <div className="hop-actions">
        {supported && (
          <motion.button className="rub" onClick={rub} whileTap={{ scale: 0.965 }}>
            <motion.span key={pulse} animate={pulse && !still ? { rotate: [0, -14, 15, -12, 0] } : {}}>
              <Hand size={20} />
            </motion.span>
            揉搓酒花
          </motion.button>
        )}
        <button className="outline-action" aria-pressed={opened} onClick={section}>
          <Layers size={17} />
          {opened ? '合拢苞片' : '展开苞片'}
        </button>
      </div>
      <div className="center-hint">
        {supported ? (
          <>
            <span>
              <Rotate3D size={17} />
              拖动旋转，释放香气
            </span>
            <i />
            <button
              onClick={() => {
                touch.reset()
                if (opened) touch.yaw = 0
              }}
            >
              <RotateCcw size={15} />
              重置视角
            </button>
          </>
        ) : (
          '静态展品 · 展开查看苞片与蛇麻腺'
        )}
      </div>
    </section>
  )
}

export default function HopLab({ index, select, audio }) {
  const hop = hops[index]
  return (
    <div className="lab exhibit-lab hop-lab grid mx-auto" style={{ '--aroma': hop.tint }}>
      <Regions hop={hop} select={select} />
      <HopStage audio={audio} hop={hop} />
      <aside className="exhibit-readings hop-panel">
        <motion.section
          key={hop.id}
          className="hop-entry"
          aria-live="polite"
          initial={{ opacity: 0.12 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.31 }}
        >
          <div className="origin flex items-center">
            <MapPin size={16} />
            {hop.local}
          </div>
          <h2 className="display-type">{hop.name}</h2>
          <span className="cultivar-en" lang="en">
            {hop.full || hop.english}
          </span>
          <div className="notes flex flex-wrap">
            {hop.notes.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <p>{hop.aroma}</p>
        </motion.section>
        <AromaRadar hop={hop} />
        <Water key={'water-' + hop.id} water={hop.water} />
      </aside>
    </div>
  )
}
