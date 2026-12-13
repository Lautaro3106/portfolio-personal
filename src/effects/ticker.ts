type Tick = (time: number) => void
const pending = new Set<Tick>()
let frame = 0

function flush(time: number) {
  frame = 0
  const batch = Array.from(pending)
  for (const tick of batch) {
    if (pending.delete(tick)) tick(time)
  }
}

// One-shot subscriptions. Only an unsettled spring requests another frame.
export function schedule(tick: Tick) {
  pending.add(tick)
  if (!frame) frame = requestAnimationFrame(flush)
}

export function cancel(tick: Tick) {
  pending.delete(tick)
  if (!pending.size && frame) {
    cancelAnimationFrame(frame)
    frame = 0
  }
}

export class Spring {
  value = 0
  velocity = 0

  readonly tension: number
  readonly friction: number

  constructor(tension: number, friction: number) {
    this.tension = tension
    this.friction = friction
  }

  step(goal: number, elapsed: number) {
    for (let i = 0; i < Math.min(64, Math.round(elapsed)); i++) {
      this.velocity += (this.tension * (goal - this.value) - this.friction * this.velocity) / 1000
      this.value += this.velocity / 1000
    }
    if (Math.abs(goal - this.value) < .0005 && Math.abs(this.velocity) < .005) {
      this.reset(goal)
      return false
    }
    return true
  }

  reset(value: number) {
    this.value = value
    this.velocity = 0
  }
}
