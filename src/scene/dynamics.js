// 状态以秒、弧度和杯腔高度比例计。UI 只送入手势，物理量不走 React 的逐帧渲染。
const clamp = (v, n = 1) => Math.max(-n, Math.min(v, n))
const spring = (x, v, to, frequency, damping) => frequency * frequency * (to - x) - 2 * damping * frequency * v

export function createRig() {
  const rig = {
    wake: null,
    sample: null,
    held: false,
    pourId: 0,
    rightX: 1,
    rightZ: 0,
    reset() {
      rig.pourId++
      Object.assign(rig, {
        held: false,
        clock: 0,
        drive: 0,
        tilt: 0,
        omega: 0,
        refilling: false,
        surface: 0,
        rate: 0,
        energy: 0,
        foam: 0,
        peak: 0,
        burst: 0,
      })
      rig.wake?.()
    },
    refill() {
      rig.reset()
      rig.refilling = true
      rig.wake?.()
    },
    // 先将速度按视口换算为杯宽/秒。水平加速与反向冲击贡献大于竖直分量。
    strike(vx, vy) {
      if (rig.refilling) return
      const speed = Math.hypot(vx, vy * 0.26)
      const impulse = Math.min(1, (speed / 6) ** 2)
      const sign = Math.sign(vx)
      rig.drive = clamp(rig.drive + sign * Math.sqrt(impulse))
      rig.omega = clamp(rig.omega - sign * 2.1 * impulse, 3)
      rig.rate = clamp(rig.rate - sign * 2.6 * impulse, 4)
      rig.energy = Math.min(1, rig.energy + impulse * 0.91)
      rig.burst = Math.min(1, rig.burst + impulse)
      rig.foam = Math.min(1, rig.foam + impulse * 0.16)
      rig.wake?.()
    },
    hold(active) {
      if (rig.refilling) return
      if (active && !rig.held) {
        rig.clock = 0
        rig.strike(4.6, 0)
      }
      rig.held = active
      rig.wake?.()
    },
  }
  rig.reset()
  return rig
}

// 半隐式欧拉积分。低帧率时细分到 1/120 秒，两个振子共用加速度，但有不同固有频率。
export function advance(rig, profile, elapsed) {
  const total = Math.max(0, Math.min(elapsed, 0.2))
  const steps = Math.max(1, Math.ceil(total * 120))
  const dt = total / steps
  for (let i = 0; i < steps; i++) {
    rig.clock += dt
    const phase = rig.clock * 13.4
    const drive = rig.held ? Math.cos(phase) : rig.drive
    rig.drive *= Math.exp(-11 * dt)
    const accel = spring(rig.tilt, rig.omega, -0.121 * drive, 21, 0.49)
    rig.omega += accel * dt
    rig.tilt = clamp(rig.tilt + rig.omega * dt, 0.165)
    // 杯壁加速时液面落后；松手后液体仍有余振。重力项抵消杯身转角。
    const rest = -Math.tan(rig.tilt) + 0.0036 * accel
    // 杯壁上的泡层会耗散一部分晃荡能量，泡层越厚衰减越快。
    rig.rate += spring(rig.surface, rig.rate, rest, 10.6, 0.225 + 0.058 * rig.foam) * dt
    rig.surface = clamp(rig.surface + rig.rate * dt, 0.248)

    const kinetic = Math.min(1, (rig.omega / 1.9) ** 2 + (rig.rate / 3.3) ** 2)
    rig.energy = Math.max(rig.energy * Math.exp(-3.25 * dt), kinetic * 0.47)
    if (rig.held) rig.energy = Math.min(1, rig.energy + dt * 6)
    const fleeting = profile.type === 'lambic-fleeting'
    rig.burst = Math.max(
      rig.burst * Math.exp(-(fleeting ? 4.7 : 1.78) * dt),
      rig.held ? 0.76 + 0.24 * Math.abs(drive) : rig.energy * (fleeting ? 0.38 : 0.81)
    )

    // 起泡与消散分开积分。停止后，超出静置高度的泡层按该酒款的指数速率衰减。
    const supply = rig.held ? 1 : Math.max(0, rig.energy - 0.22)
    if (supply > 0) rig.foam = Math.min(1, rig.foam + dt * supply * (fleeting ? 5.7 : 2.15))
    else rig.foam *= Math.exp(-profile.decayRate * dt)
    rig.peak = profile.lacing ? Math.max(rig.foam, rig.peak * Math.exp(-0.048 * dt)) : 0
  }
  if (rig.burst < 0.001) rig.burst = 0
  if (rig.energy < 0.002) rig.energy = 0
  if (rig.foam < 0.0008) rig.foam = 0
  if (rig.peak < 0.005) rig.peak = 0
  return profile.baseHeight + (profile.maxShakeHeight - profile.baseHeight) * rig.foam
}

// 慢拖保持 OrbitControls 的旋转行为。快速水平拖动或在杯内来回扫动才注入能量。
export function createStrokeTracker() {
  let last,
    direction = 0,
    distance = 0,
    previousSpeed = 0,
    lastImpact = -Infinity
  return {
    reset() {
      last = null
      distance = direction = previousSpeed = 0
      lastImpact = -Infinity
    },
    move(x, y, ms, width, pressed, rig) {
      const old = last
      last = { x, y, ms }
      if (!old || ms - old.ms > 185) {
        direction = distance = previousSpeed = 0
        return false
      }
      const dx = (x - old.x) / width,
        dy = (y - old.y) / width
      const dt = Math.max(0.004, (ms - old.ms) / 1000)
      const vx = dx / dt,
        vy = dy / dt
      if (Math.abs(vx) < 1.45 || Math.abs(vx) < Math.abs(vy) * 1.45) return false
      const reversal = direction && Math.sign(vx) !== direction && distance > 0.081
      const hit =
        (reversal || (pressed && distance + Math.abs(dx) > 0.14 && Math.abs(vx) > 3.2)) && ms - lastImpact > 65
      if (hit) {
        rig.strike(vx - (reversal ? previousSpeed * 0.62 : 0), vy)
        lastImpact = ms
      }
      if (direction !== Math.sign(vx) || hit) distance = 0
      direction = Math.sign(vx)
      distance += Math.abs(dx)
      previousSpeed = vx
      return Boolean(hit)
    },
  }
}
