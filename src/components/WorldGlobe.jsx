import { useCellar } from '../useCellar'
import { lazy, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Focus, Minus, MousePointer2, Plus, Rotate3D } from 'lucide-react'
import { beers } from '../data/beerMuseumData'
import { clamp, shortest, placeLabels, passages } from '../scene/geography'
import { Exhibit, hasWebGL } from './Exhibit'

const GlobeScene = lazy(() => import('../scene/GlobeScene'))
function controller([lat, lon]) {
  return {
    lat: lat * 0.55,
    lon: lon + 73,
    zoom: 0.78,
    toLat: lat,
    toLon: lon,
    toZoom: 1,
    points: [],
    visible: true,
    still: false,
    draw() {},
    step(dt) {
      const dx = shortest(this.toLon - this.lon),
        dy = this.toLat - this.lat,
        dz = this.toZoom - this.zoom
      const delta = Math.abs(dx) + Math.abs(dy) + Math.abs(dz) * 85
      if (delta < 1e-7) return false
      const k = this.still || delta < 0.01 ? 1 : 1 - Math.exp(-dt * (this.drag ? 19 : 4.6))
      this.lat += dy * k
      this.lon = shortest(this.lon + dx * k)
      this.zoom += dz * k
      return true
    },
    adjust(dx, dy, factor = 1) {
      this.toLat = clamp(this.toLat + dy, -89.6, 89.6)
      this.toLon = shortest(this.toLon + dx)
      this.toZoom = clamp(this.toZoom * factor, 0.69, 2.85)
      this.wake?.()
    },
    focus(coordinates) {
      this.toLat = coordinates[0]
      this.toLon = coordinates[1]
      this.toZoom = 1
      this.wake?.()
    },
  }
}

// 没有 WebGL 时复用同一张本地海岸线画布和经纬度，保留定位、平移、缩放和选点。
function FlatMap({ control, active }) {
  const canvas = useRef()
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    let sheet,
      disposed = false
    import('../scene/mapTexture').then(({ atlasSheet }) => {
      if (!disposed) {
        sheet = atlasSheet()
        draw()
      }
    })
    function draw() {
      const w = el.clientWidth,
        h = el.clientHeight
      if (!w || !h || !sheet) return
      control.step(1)
      const scale = Math.min(2, window.devicePixelRatio || 1)
      el.width = w * scale
      el.height = h * scale
      ctx.scale(scale, scale)
      const ww = Math.max(w, h * 1.75) * control.zoom,
        hh = ww / 2
      const top = (h - hh) / 2 + (control.lat * hh) / 180,
        left = w / 2 - (0.5 + control.lon / 360) * ww
      for (let j = -1; j < 2; j++) ctx.drawImage(sheet, left + j * ww, top, ww, hh)
      control.draw(
        beers.map(({ id, city, coordinates: [lat, lon] }) => ({
          id,
          city,
          x: w / 2 + (shortest(lon - control.lon) * ww) / 360,
          y: h / 2 + ((control.lat - lat) * hh) / 180,
          depth: 1,
          visible: true,
        })),
        w,
        h
      )
    }
    const resize = new ResizeObserver(draw)
    control.wake = draw
    resize.observe(el)
    return () => {
      disposed = true
      resize.disconnect()
      control.wake = null
    }
  }, [control, active])
  return <canvas ref={canvas} style={{ width: '100%', height: '100%' }} />
}

const marks = Array.from({ length: 120 }, (_, i) => (
  <path
    key={i}
    transform={'rotate(' + i * 3 + ' 250 250)'}
    d={'M250 4V' + (i % 10 === 0 ? '16' : i % 5 === 0 ? '11' : '8')}
    stroke={i % 10 === 0 ? '#edbc76' : '#bf986266'}
  />
))
export default function WorldGlobe({ beer, trip, choose }) {
  const { stats } = useCellar()
  const [control] = useState(() => controller(beer.coordinates))
  const [supported, setSupported] = useState(hasWebGL)
  const [filter, setFilter] = useState(0)
  const field = useRef(),
    marksLayer = useRef(),
    pointers = useRef(new Map())
  const still = useReducedMotion()
  const active = beer.id
  useEffect(() => {
    control.still = still || !supported
    control.focus(beer.coordinates)
  }, [control, beer, active, trip, still, supported])
  useEffect(() => {
    const el = field.current
    const layers = Array.from(marksLayer.current.children).map((button) => ({
      button,
      line: button.querySelector('.pin-wire'),
      target: button.querySelector('.pin-dot'),
      label: button.querySelector('.pin-label'),
    }))
    control.draw = (points, w, h) => {
      control.points = points
      const positions = placeLabels(points, active, w, h)
      layers.forEach(({ button, line, target, label }, i) => {
        const id = beers[i].id,
          p = positions.find((q) => id === q.id)
        button.hidden = !p
        if (!p) return
        const dx = p.cx - p.x,
          dy = p.cy - p.y
        button.style.transform =
          'translate3d(' + (p.cx - p.width / 2) + 'px,' + (p.cy - p.height / 2) + 'px,0)'
        button.style.width = p.width + 'px'
        button.style.height = p.height + 'px'
        line.style.transform = 'rotate(' + Math.atan2(-dy, -dx) + 'rad)'
        line.style.width = Math.hypot(dx, dy) + 'px'
        target.style.transform = 'translate3d(' + -dx + 'px,' + -dy + 'px,0)'
        label.style.minWidth = p.width + 'px'
      })
    }
    const observer = new IntersectionObserver(([entry]) => {
      control.visible = entry.isIntersecting
      if (control.visible) control.wake?.()
    })
    observer.observe(el)
    const wheel = (e) => {
      if (e.ctrlKey || e.metaKey) return
      e.preventDefault()
      control.adjust(0, 0, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 26 : 1), -225, 225) * 0.00135))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    control.wake?.()
    return () => {
      control.draw = () => {}
      el.removeEventListener('wheel', wheel)
      observer.disconnect()
    }
  }, [active, control, supported])
  function reset() {
    control.focus(beer.coordinates)
  }
  function key(e) {
    const dirs = {
      ArrowUp: [0, 13],
      ArrowDown: [0, -13],
      ArrowRight: [15, 0],
      ArrowLeft: [-15, 0],
      '+': [0, 0, 1.23],
      '=': [0, 0, 1.23],
      '-': [0, 0, 0.81],
    }
    if (e.key === 'Home') reset()
    else if (Object.hasOwn(dirs, e.key)) control.adjust(...dirs[e.key])
    else return
    e.preventDefault()
  }
  function start(e) {
    if (e.button !== 0) return
    const points = pointers.current
    if (!points.size) {
      control.toLat = control.lat
      control.toLon = control.lon
      control.toZoom = control.zoom
    }
    points.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 })
    if (points.size > 1) points.forEach((p) => (p.d = 20))
    control.drag = true
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const points = pointers.current
    const prev = points.get(e.pointerId)
    if (!prev) return
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y
    const other = [...points.values()].find((q) => q !== prev)
    if (other) {
      const before = Math.hypot(prev.x - other.x, prev.y - other.y)
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
      if (before > 5 && after > 5) control.adjust(0, 0, after / before)
    } else {
      const scale = 149 / (Math.min(field.current.clientWidth, field.current.clientHeight) * control.zoom)
      control.adjust(-dx * scale, dy * scale)
    }
    prev.x = e.clientX
    prev.y = e.clientY
    prev.d += Math.hypot(dx, dy)
  }
  function release(e) {
    const point = pointers.current.get(e.pointerId)
    if (point?.d < 5 && e.type === 'pointerup') {
      const rect = field.current.getBoundingClientRect()
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top
      const near = control.points
        .filter((p) => p.visible)
        .map((p) => ({ ...p, dist: Math.hypot(p.x - x, p.y - y) }))
        .sort((a, b) => a.dist - b.dist)[0]
      if (near?.dist < 16) choose(near.id)
    }
    pointers.current.delete(e.pointerId)
    control.drag = pointers.current.size > 0
  }
  return (
    <section className="world-case" aria-label="世界啤酒星图">
      <div className="globe-dust" />
      <div className="globe-field" ref={field}>
        {supported && (
          <svg className="graticule" viewBox="0 0 500 500" fill="none" aria-hidden="true">
            <circle cx="250" cy="250" r="235" stroke="#cca36a40" />
            <circle cx="250" cy="250" r="245" stroke="#cca36a27" strokeDasharray="2 7" />
            {marks}
            <path d="M245 17 250 5 255 17 250 14Z" fill="#ecbc72" />
          </svg>
        )}
        <div
          className="globe-lens"
          tabIndex={0}
          role="group"
          aria-label="产区地图，拖动或方向键转动，加减键缩放，Home 定位"
          onKeyDown={key}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={release}
          onLostPointerCapture={release}
          onPointerCancel={release}
        >
          {supported ? (
            <Exhibit
              scene={GlobeScene}
              onSupport={setSupported}
              {...{ control, still, active, filter }}
              fallback={<div className="loading-orb" />}
            />
          ) : (
            <FlatMap {...{ control, active }} />
          )}
        </div>
        <div ref={marksLayer} className="pin-layer">
          {beers.map((b) => (
            <button
              key={b.id}
              className="pin"
              aria-label={'定位' + b.city + (stats.regions.includes(b.id) ? '，已点亮' : '')}
              aria-pressed={b.id === active}
              onClick={() => choose(b.id)}
              hidden
            >
              <i className="pin-wire" />
              <i className="pin-dot" />
              <span className="pin-label">
                {b.city}
                {stats.regions.includes(b.id) && <i className="lit-place" title="已点亮" />}
              </span>
            </button>
          ))}
        </div>
        <div className="globe-tools">
          <button aria-label="放大地图" onClick={() => control.adjust(0, 0, 1.27)}>
            <Plus size={16} />
          </button>
          <button aria-label="缩小地图" onClick={() => control.adjust(0, 0, 1 / 1.27)}>
            <Minus size={16} />
          </button>
          <button aria-label="回到选定产区" onClick={reset}>
            <Focus size={17} />
          </button>
        </div>
      </div>
      <footer className="world-key">
        <span>
          {supported ? <Rotate3D size={15} /> : <MousePointer2 size={15} />}
          {supported ? '拖动旋转 · 滚轮缩放' : '平面地图 · 拖动查看'}
        </span>
        {supported && (
          <div>
            {passages.slice(0, 2).map((p, i) => (
              <button
                key={p.id}
                aria-pressed={filter === i + 1}
                onClick={() => setFilter(filter === i + 1 ? 0 : i + 1)}
                style={{ '--lane': p.color }}
                title={p.note}
              >
                <i />
                {p.label}
              </button>
            ))}
          </div>
        )}
      </footer>
      {supported && filter > 0 && (
        <div className="route-caption">{passages[filter - 1].note}　·　传播示意</div>
      )}
    </section>
  )
}
