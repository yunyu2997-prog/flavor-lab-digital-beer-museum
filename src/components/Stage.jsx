import { useCellar } from '../useCellar'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Mouse, Rotate3D, RotateCcw, Vibrate, RefreshCw } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { exhibitImage } from '../images'

import { CanvasBoundary, hasWebGL } from './Exhibit'
import { createRig, createStrokeTracker } from '../scene/dynamics.js'

const BeerScene = lazy(() => import('../scene/BeerScene'))
export default function Stage({ beer, index, select, audio }) {
  const { achieve } = useCellar()
  const controls = useRef(),
    meter = useRef(),
    button = useRef()
  const pointer = useRef(null),
    dragging = useRef(false)
  const [rig] = useState(createRig)
  const [tracker] = useState(createStrokeTracker)
  const still = useReducedMotion()
  const [supported, setSupported] = useState(hasWebGL)
  const [ready, setReady] = useState(false)
  const [held, setHeld] = useState(false)
  const [spilled, setSpilled] = useState(false)
  const [refilling, setRefilling] = useState(false)
  const profile = beer.foamProfile
  function release() {
    if (rig.held) rig.hold(false)
    setHeld(false)
  }
  function endStroke() {
    if (dragging.current) controls.current?.lockDrag(false)
    dragging.current = false
    pointer.current = null
    tracker.reset()
  }
  function hold() {
    if (rig.held || rig.refilling) return
    audio.unlock()
    rig.hold(true)
    setHeld(true)
  }
  useLayoutEffect(() => {
    let lastText, previousSpill, wasPouring
    rig.sample = (fraction, count, energy, loss = 0) => {
      if (!meter.current) return
      if (wasPouring !== rig.refilling) {
        setRefilling(rig.refilling)
        wasPouring = rig.refilling
      }
      const overflow = loss > 0.002
      if (overflow !== previousSpill) {
        setSpilled(overflow)
        if (overflow) achieve('foam')
        previousSpill = overflow
      }
      const label = (fraction * 100).toFixed(1).replace(/\.0$/, '') + '%'
      if (lastText !== label) {
        meter.current.textContent = label
        lastText = label
      }
      button.current.style.setProperty(
        '--foam',
        Math.min(100, (fraction / profile.maxShakeHeight) * 100) + '%'
      )
      button.current.dataset.bubbles = count
      button.current.dataset.agitation = energy.toFixed(2)
      button.current.dataset.loss = loss.toFixed(4)
    }
    release()
    endStroke()
    rig.reset()
    rig.sample(profile.baseHeight, 0, 0)
    audio.fizz(0)
    return () => {
      rig.sample = null
    }
  }, [rig, audio, profile, ready, achieve])
  useEffect(() => {
    function stop() {
      release()
      endStroke()
      audio.stop()
      rig.energy = 0
    }
    window.addEventListener('blur', stop)
    document.addEventListener('visibilitychange', stop)
    return () => {
      window.removeEventListener('blur', stop)
      document.removeEventListener('visibilitychange', stop)
      audio.stop()
    }
  }, [audio, rig])
  function onKey(e) {
    if (!controls.current) return
    const actions = {
      ArrowLeft: () => controls.current.rotate(-1),
      ArrowRight: () => controls.current.rotate(1),
      '+': () => controls.current.zoom(0.9),
      '=': () => controls.current.zoom(0.9),
      '-': () => controls.current.zoom(1.1),
      Home: () => controls.current.reset(),
    }
    if (Object.hasOwn(actions, e.key)) {
      e.preventDefault()
      actions[e.key]()
    }
  }

  // 仅杯身范围内开始的动作可触发摇晃。触控双指始终让给 OrbitControls 缩放。
  function onStroke(e) {
    if (
      !ready ||
      rig.refilling ||
      !e.isPrimary ||
      (e.type !== 'pointerdown' && pointer.current === null && e.pointerType !== 'mouse')
    )
      return
    const box = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - box.left - box.width / 2
    const y = e.clientY - box.top
    const width = Math.min(box.width * 0.55, box.height * 0.38)
    const overGlass = Math.abs(x) < width * 0.59 && y > 0.066 * box.height && y < 0.82 * box.height
    if (e.type === 'pointerdown') {
      if (!overGlass || e.button !== 0) return
      audio.unlock()
      pointer.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
      tracker.reset()
    }
    const pressed = pointer.current === e.pointerId
    if (!pressed && (e.buttons || !overGlass)) return
    if (tracker.move(x, y, e.timeStamp, width, pressed, rig)) {
      if (!pressed && navigator.userActivation?.hasBeenActive) audio.unlock()
      if (pressed) {
        dragging.current = true
        controls.current?.lockDrag(true)
      }
    }
  }
  return (
    <section className="stage relative min-w-0" aria-label="酒杯展台">
      <div className="dust" aria-hidden="true" />
      <div className="orbit" aria-hidden="true">
        <div />
        <i />
      </div>
      <div className="cast-shadow" aria-hidden="true" />
      <div
        className="viewport"
        tabIndex={supported ? 0 : -1}
        onKeyDown={onKey}
        onPointerDownCapture={(e) => (e.isPrimary ? onStroke(e) : endStroke())}
        onPointerMoveCapture={onStroke}
        onPointerUp={endStroke}
        onLostPointerCapture={endStroke}
        onPointerCancel={endStroke}
        role="group"
        aria-label={
          beer.name +
          (supported ? '三维酒杯，快速左右拖动摇晃，左右键旋转，加减键缩放，Home 复位' : '静态酒杯')
        }
      >
        {(!supported || !ready) && (
          <img className="poster" src={exhibitImage(beer.variant || beer.id)} alt={beer.name} />
        )}
        {supported && (
          <CanvasBoundary onFailure={() => setSupported(false)}>
            <Suspense fallback={null}>
              <BeerScene
                beer={beer}
                controls={controls}
                still={still}
                rig={rig}
                audio={audio}
                onReady={() => requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))}
              />
            </Suspense>
          </CanvasBoundary>
        )}
      </div>
      <button className="switch prev" aria-label="上一款啤酒" onClick={() => select(index - 1)}>
        <ChevronLeft />
      </button>
      <button className="switch next" aria-label="下一款啤酒" onClick={() => select(index + 1)}>
        <ChevronRight />
      </button>
      {supported && spilled && (
        <button
          className="refill"
          onClick={() => {
            release()
            endStroke()
            audio.dispense('keg')
            if (still) rig.reset()
            else rig.refill()
            setSpilled(false)
          }}
        >
          <RefreshCw size={14} />
          重新斟满
        </button>
      )}
      {supported && (
        <button
          className="shake"
          ref={button}
          type="button"
          disabled={!ready || refilling}
          aria-label="按住摇晃酒杯"
          aria-pressed={held}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            hold()
          }}
          onPointerUp={release}
          onLostPointerCapture={release}
          onPointerCancel={release}
          onBlur={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === ' ' || event.key === 'Enter') {
              event.preventDefault()
              if (!event.repeat) hold()
            }
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') release()
          }}
          onClick={(event) => {
            if (event.detail === 0 && !rig.held) {
              audio.unlock()
              rig.strike(6, 0)
            }
          }}
        >
          <Vibrate size={21} />
          <span>{!ready ? '展台准备中' : refilling ? '正在斟酒' : held ? '松开看回落' : '按住摇晃酒杯'}</span>
          <i />
          <span className="readout">
            泡层 <b ref={meter} />
          </span>
        </button>
      )}
      <div className="stage-tools flex items-center justify-center">
        {supported ? (
          <>
            <span>
              <Rotate3D />
              <span className="desktop-tip">慢拖旋转</span>
              <span className="touch-tip">滑动旋转</span>
            </span>
            <i />
            <span>
              <Mouse />
              <span className="desktop-tip">滚轮缩放</span>
              <span className="touch-tip">双指缩放</span>
            </span>
            <i />
            <button onClick={() => controls.current?.reset()} disabled={!ready}>
              <RotateCcw />
              重置视角
            </button>
          </>
        ) : (
          <span>当前浏览器不支持 3D 展示，已切换为静态展品</span>
        )}
      </div>
    </section>
  )
}
