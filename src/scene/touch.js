// 三批独立的释放时刻，反复揉搓可叠加香气，不会把先前的粒子强行拉回球果。
export function createTouch() {
  return {
    energy: 0,
    release: 0,
    times: [10, 10, 10],
    next: 0,
    clock: 0,
    last: -10,
    seconds: 0,
    yaw: -0.34,
    pitch: 0,
    vx: 0,
    vy: 0,
    grabbed: false,
    spread: 0,
    wake: null,
    lastPower: 0,
    activate(amount = 1) {
      this.energy = Math.min(1.25, this.energy + amount)
      this.lastPower = amount
      if (this.clock - this.last >= 0.29 || amount > 0.97) {
        this.times[this.next] = 0
        this.next = (this.next + 1) % 3
        this.last = this.clock
        this.release++
      }
      this.wake?.()
    },
    turn(dx, dy, dt) {
      this.yaw += dx
      this.pitch = Math.max(-0.98, Math.min(0.98, this.pitch + dy))
      this.vx = Math.max(-4, Math.min(4, dx / dt))
      this.vy = Math.max(-2, Math.min(2, dy / dt))
      this.activate(Math.min(0.68, 0.11 + Math.hypot(dx, dy) * 1.25))
    },
    reset() {
      this.yaw = -0.34
      this.pitch = this.vx = this.vy = 0
      this.grabbed = false
      this.times.fill(10)
      this.last = -10
      this.energy = 0
      this.wake?.()
    },
  }
}

export function progress(touch, dt, opened, still) {
  touch.clock += dt
  if (!still) touch.seconds += dt
  for (let i = 0; i < 3; i++) touch.times[i] += dt
  touch.energy *= Math.exp(-dt * 2.51)
  touch.spread = still ? +opened : touch.spread + (+opened - touch.spread) * (1 - Math.exp(-dt * 6.19))
  if (Math.abs(+opened - touch.spread) < 0.001) touch.spread = +opened
  if (!touch.grabbed && !still) {
    const damping = Math.exp(-dt * 4.43)
    touch.yaw += (touch.vx * (1 - damping)) / 4.43
    touch.pitch = Math.max(-0.98, Math.min(0.98, touch.pitch + (touch.vy * (1 - damping)) / 4.43))
    touch.vx *= damping
    touch.vy *= damping
  }
}
