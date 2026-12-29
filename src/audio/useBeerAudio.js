import { useCallback, useEffect, useState } from 'react'

const muteKey = 'beer-museum:muted'

function readMute() {
  try {
    return localStorage.getItem(muteKey) === '1'
  } catch {
    return false
  }
}

// 一次生成白噪声。稀疏和密集两层用随机短包络模拟大小气泡破裂，
// 改变两层的混合比例即可改变可听到的气泡密度，无需逐帧创建节点。
function noise(ctx, burstsPerSecond = 0) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.round(rate * 2.73), rate)
  const data = buffer.getChannelData(0)
  let amplitude = burstsPerSecond ? 0 : 1,
    decay = 1
  for (let i = 0; i < data.length; i++) {
    if (burstsPerSecond && Math.random() < burstsPerSecond / rate) {
      amplitude = 0.28 + 0.72 * Math.random()
      decay = Math.exp(-1 / (rate * (0.001 + Math.random() * 0.005)))
    }
    data[i] = (Math.random() * 2 - 1) * amplitude
    amplitude *= decay
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start()
  return source
}

function hold(param, time) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(time)
  else {
    const value = param.value
    param.cancelScheduledValues(time)
    param.setValueAtTime(value, time)
  }
}

function createGraph(ctx) {
  const white = noise(ctx)
  const fine = noise(ctx, 138)
  const coarse = noise(ctx, 28)
  function band(source, hz, q) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = q
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(filter).connect(level).connect(ctx.destination)
    return level.gain
  }
  const tab = band(white, 1260, 1.6)
  const vent = band(white, 4780, 0.88)
  const hiss = band(white, 3940, 0.84)
  const pops = band(coarse, 1580, 2.3)
  const spray = band(fine, 2940, 1.5)
  const metal = band(white, 6870, 4.1)
  const neck = band(white, 536, 2.5)
  const tap = band(white, 731, 1.7)
  const flow = band(white, 934, 0.74)
  const gurgle = band(fine, 540, 0.86)
  const leaves = band(fine, 5240, 0.81)
  const voices = [tab, vent, hiss, pops, spray, metal, neck, tap, flow, gurgle, leaves]
  let previous = 0

  function fade(param, target, seconds) {
    const t = ctx.currentTime
    hold(param, t)
    param.setTargetAtTime(target, t, seconds)
  }

  // 每条包络用相对时间描述触发、撞击、泄压和余声。重复点击只重排现有节点。
  function shape(param, ...points) {
    const t = ctx.currentTime
    hold(param, t)
    for (const [delay, value] of points) param.linearRampToValueAtTime(value, t + delay)
  }
  // 拨片与玻璃瓶口的短时共振。白噪声激励后，阻尼振荡频率随时间滑落。
  const tones = ctx.createGain()
  tones.gain.value = 1
  tones.connect(ctx.destination)
  const ringing = new Set()
  function resonance(hz, target, delay, duration, level) {
    const t = ctx.currentTime + delay
    const o = ctx.createOscillator(),
      gain = ctx.createGain()
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(target, t + duration)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(gain).connect(tones)
    ringing.add(o)
    o.onended = () => {
      ringing.delete(o)
      o.disconnect()
      gain.disconnect()
    }
    o.start(t)
    o.stop(t + duration + 0.005)
  }
  return {
    select() {
      // 冰凉玻璃的短促碰响。与开封音共用阻尼共振及全局静音控制。
      resonance(1550, 1340, 0, 0.095, 0.062)
      resonance(2920, 2810, 0.002, 0.063, 0.023)
      shape(neck, [0.002, 0.053], [0.025, 0])
    },
    open() {
      // 拉环的短促双击与稍迟的泄压声共用一个噪声源。反复切换时重排包络。
      const t = ctx.currentTime
      hold(tab, t)
      tab.linearRampToValueAtTime(0.32, t + 0.003)
      tab.exponentialRampToValueAtTime(0.004, t + 0.026)
      tab.linearRampToValueAtTime(0.19, t + 0.037)
      tab.setTargetAtTime(0, t + 0.037, 0.009)
      hold(vent, t)
      vent.linearRampToValueAtTime(0, t + 0.027)
      vent.linearRampToValueAtTime(0.145, t + 0.048)
      vent.setTargetAtTime(0, t + 0.048, 0.155)
      resonance(4350, 3890, 0, 0.053, 0.035)
      resonance(2540, 2200, 0.038, 0.105, 0.04)
    },
    dispense(id) {
      if (id === 'can') {
        shape(metal, [0.003, 0.36], [0.015, 0], [0.09, 0], [0.093, 0.34], [0.162, 0])
        this.open()
        resonance(780, 335, 0.09, 0.124, 0.052)
      } else if (id === 'glass') {
        shape(metal, [0.005, 0.16], [0.049, 0], [0.06, 0.33], [0.078, 0])
        shape(neck, [0.044, 0], [0.05, 0.57], [0.08, 0.12], [0.19, 0])
        resonance(416, 107, 0.053, 0.156, 0.148)
        resonance(2110, 2055, 0.058, 0.197, 0.038)
        shape(vent, [0.052, 0], [0.064, 0.14], [0.145, 0.053], [0.427, 0])
      } else if (id === 'keg') {
        shape(
          tap,
          [0.006, 0.44],
          [0.027, 0.018],
          [0.082, 0.18],
          [0.11, 0],
          [1.24, 0],
          [1.25, 0.25],
          [1.29, 0]
        )
        shape(flow, [0.077, 0], [0.16, 0.12], [0.45, 0.072], [0.74, 0.089], [1.19, 0.105], [1.33, 0])
        shape(gurgle, [0.09, 0], [0.219, 0.29], [0.55, 0.23], [1.22, 0.32], [1.38, 0])
        shape(vent, [0.074, 0], [0.14, 0.064], [0.28, 0.019], [1.22, 0.023], [1.5, 0])
        for (let i = 0; i < 16; i++) {
          const pitch = 331 + 164 * Math.random() + 24 * i
          resonance(
            pitch,
            pitch * 1.6,
            0.153 + 0.069 * i + Math.random() * 0.04,
            0.038 + 0.032 * Math.random(),
            0.029
          )
        }
      }
    },
    rub() {
      shape(leaves, [0.03, 0.124], [0.13, 0.031], [0.215, 0.18], [0.37, 0.02], [0.55, 0])
    },
    fizz(value) {
      const energy = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
      if (energy === previous || (energy > 0 && Math.abs(energy - previous) < 0.003)) return
      const tau = energy > previous ? 0.028 : 0.105
      fade(hiss, 0.074 * Math.pow(energy, 1.3), tau)
      fade(pops, 0.225 * Math.sqrt(energy), tau)
      fade(spray, 0.165 * energy * energy, tau)
      previous = energy
    },
    stop() {
      previous = 0
      for (const param of voices) fade(param, 0, 0.012)
      for (const o of ringing) o.stop()
    },
  }
}

function makeAudio(initialMute) {
  let muted = initialMute
  let ctx, graph
  function close() {
    graph = null
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    ctx = null
  }
  function unlock() {
    if (muted || document.hidden) return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio()
        graph = createGraph(ctx)
      }
      if (ctx.state !== 'running') {
        const current = ctx
        current.resume().catch(() => {
          if (ctx === current) close()
        })
      }
      return graph
    } catch {
      close()
    }
  }
  return {
    unlock,
    select() {
      unlock()?.select()
    },
    open() {
      unlock()?.open()
    },
    dispense(id) {
      unlock()?.dispense(id)
    },
    rub() {
      unlock()?.rub()
    },
    fizz(energy) {
      if (!muted && !document.hidden) graph?.fizz(energy)
    },
    stop() {
      graph?.stop()
    },
    toggle() {
      muted = !muted
      if (muted) graph?.stop()
      else unlock()
      try {
        localStorage.setItem(muteKey, muted ? '1' : '0')
      } catch {
        /* 存储不可用时，当前页面的静音开关仍然有效。 */
      }
      return muted
    },
    close,
  }
}

export function useBeerAudio() {
  const [muted, setMuted] = useState(readMute)
  const [audio] = useState(() => makeAudio(muted))
  const toggle = useCallback(() => setMuted(audio.toggle()), [audio])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) audio.stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', audio.stop)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', audio.stop)
      audio.close()
    }
  }, [audio])
  return { muted, toggle, audio }
}
