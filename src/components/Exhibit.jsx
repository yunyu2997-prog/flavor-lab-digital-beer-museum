import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react'

export class CanvasBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

let cached
export function hasWebGL() {
  if (cached !== undefined) return cached
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    cached = Boolean(context)
  } catch {
    cached = false
  }
  return cached
}

// 低配设备、浏览器禁用 WebGL 和建立绘图上下文失败时保留展品及科普交互。
export function Exhibit({ scene: Scene, fallback, onSupport, ...props }) {
  const [supported, setSupported] = useState(hasWebGL)
  const [ready, setReady] = useState(false)
  const frame = useRef(0)
  const onReady = useCallback(() => {
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => setReady(true))
    })
  }, [])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  useEffect(() => {
    onSupport?.(supported)
  }, [supported, onSupport])
  return (
    <>
      {(!supported || !ready) && <div className="model-backup">{fallback}</div>}
      {supported && (
        <CanvasBoundary onFailure={() => setSupported(false)}>
          <Suspense fallback={null}>
            <Scene {...props} onReady={onReady} />
          </Suspense>
        </CanvasBoundary>
      )}
    </>
  )
}

export function HallTitle({ number, children }) {
  return (
    <div className="hall-title">
      <div className="eyebrow flex items-center">GALLERY 0{number}</div>
      <h1 className="display-type">{children}</h1>
    </div>
  )
}

export function Slider({
  label,
  icon: Icon,
  value,
  min = 0,
  max = 100,
  unit = '',
  readout,
  from,
  to,
  onChange,
  children,
}) {
  const shown = readout || value + ' ' + unit
  return (
    <div className="scale-control">
      <label>
        <span className="scale-title">
          <span>
            <Icon size={18} />
            {label}
          </span>
          <output>{shown}</output>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          step="1"
          value={value}
          aria-label={label}
          aria-valuetext={shown}
          style={{ '--fill': ((value - min) / (max - min)) * 100 + '%' }}
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
      </label>
      <div className="ends">
        <span>{from}</span>
        {children}
        <span>{to}</span>
      </div>
    </div>
  )
}
