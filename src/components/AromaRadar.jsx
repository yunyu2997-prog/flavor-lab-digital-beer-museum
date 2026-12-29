import { useState } from 'react'
import { ChartNoAxesCombined, Droplet } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { aromaValues, axes } from '../data/hops'

const point = (i, value) => {
  const rad = (Math.PI * i * 2) / 5,
    r = 16.4 * value
  return [172 + Math.sin(rad) * r, 119 - Math.cos(rad) * r]
}
const polygon = (values) =>
  values
    .map((v, i) =>
      point(i, v)
        .map((c) => c.toFixed(2))
        .join(',')
    )
    .join(' ')
const labels = [
  [172, 17],
  [280, 93],
  [246, 218],
  [98, 218],
  [64, 93],
]
const bases = [
  ['cone', '原花'],
  ['pale', '浅色麦芽'],
  ['dark', '深色麦芽'],
]

export function AromaRadar({ hop }) {
  const [base, setBase] = useState('cone')
  const [focus, setFocus] = useState(-1)
  const values = aromaValues(hop, base)
  const still = useReducedMotion()
  const transition = { duration: still ? 0 : 0.5, ease: [0.2, 0.63, 0.37, 1] }
  const malt =
    base === 'cone'
      ? '烘焙香来自麦芽，原花这一项记为 0。'
      : base === 'pale'
        ? '浅色麦芽带出面包香，保留酒花主调。'
        : '深色麦芽带出咖啡、烤谷物香，果香相对减弱。'
  const active = focus >= 0 ? axes[focus] + '　' + values[focus].toFixed(1) + ' / 5' : malt
  return (
    <section className="radar">
      <div className="part-heading">
        <h2>
          <ChartNoAxesCombined />
          香气雷达
        </h2>
        <span>示意 · 0 至 5</span>
      </div>
      <div className="radar-options" role="group" aria-label="配方对照">
        {bases.map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setBase(id)
              setFocus(-1)
            }}
            aria-pressed={base === id}
          >
            {label}
          </button>
        ))}
      </div>
      <svg
        className="aroma-plot"
        viewBox="0 0 344 238"
        role="group"
        aria-label={hop.name + axes.map((v, i) => v + values[i].toFixed(1)).join('，')}
      >
        {[1, 2, 3, 4, 5].map((level) => (
          <polygon
            key={level}
            points={polygon(axes.map(() => level))}
            fill={level % 2 ? '#ffffff03' : 'none'}
            stroke={level === 5 ? '#c5b89f5e' : '#c5b89f32'}
          />
        ))}
        {axes.map((key, i) => {
          const [x, y] = point(i, 5)
          return <line key={key} x1="172" y1="119" x2={x} y2={y} stroke={i === focus ? hop.tint : '#c5b89f3c'} />
        })}
        {base !== 'cone' && (
          <polygon points={polygon(hop.profile)} stroke="#e5d8b7a1" strokeDasharray="4,4" fill="none" />
        )}
        <motion.polygon
          initial={false}
          animate={{ points: polygon(values) }}
          transition={transition}
          stroke={hop.tint}
          fill={hop.tint}
          fillOpacity=".213"
          strokeWidth="1.86"
          strokeLinejoin="round"
        />
        {values.map((value, i) => {
          const [x, y] = point(i, value)
          const [tx, ty] = labels[i]
          return (
            <g
              key={i}
              onPointerEnter={() => setFocus(i)}
              onPointerLeave={() => setFocus(-1)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(-1)}
              onClick={() => setFocus(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setFocus(i)
                }
                if (e.key === 'Escape') setFocus(-1)
              }}
              tabIndex={0}
              role="button"
              aria-label={axes[i] + ' ' + value.toFixed(1) + '，满分 5'}
            >
              <motion.circle
                initial={false}
                animate={{ cx: x, cy: y, r: focus === i ? 5 : 3.6 }}
                transition={transition}
                fill={hop.light}
                stroke="#171a1b"
                strokeWidth="1.2"
              />
              <rect
                x={i === 1 ? tx - 3 : i === 4 ? tx - 60 : tx - 46}
                y={ty - 16}
                width={i === 1 || i === 4 ? 64 : 92}
                height={32}
                fill="transparent"
              />
              <text
                x={tx}
                y={ty + 4}
                fill={focus === i ? hop.light : '#cecbc5'}
                textAnchor={i === 1 ? 'start' : i === 4 ? 'end' : 'middle'}
              >
                {axes[i]}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="radar-comment">{active}</p>
    </section>
  )
}

export function Water({ water }) {
  const [help, setHelp] = useState(false)
  return (
    <section className="water">
      <div className="part-heading">
        <h2>
          <Droplet />
          酿造用水
        </h2>
        <button onClick={() => setHelp((v) => !v)} aria-pressed={help}>
          {help ? '返回案例' : '硬度与口感'}
        </button>
      </div>
      <div>
        {help ? (
          <>
            <h3>钙镁决定硬度</h3>
            <p>口感也受其他离子影响。硫酸根能突出干爽苦感，氯离子有助于酒体圆润。酒厂可按配方调整水质。</p>
          </>
        ) : (
          <>
            <h3>
              {water.place} · {water.type}
              <small>当地水源案例</small>
            </h3>
            <p>{water.info}</p>
          </>
        )}
      </div>
    </section>
  )
}
