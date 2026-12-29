const STEP = 1 / 60

export class FixedClock {
  private previous?: number
  private carry = 0

  reset() {
    this.previous = undefined
    this.carry = 0
  }

  advance(now: number, step: (dt: number) => void) {
    const elapsed = (now - (this.previous ?? now)) / 1000
    this.previous = now
    this.carry += Math.min(elapsed, STEP * 4)
    while (this.carry >= STEP) {
      this.carry -= STEP
      step(STEP)
    }
    return this.carry / STEP
  }
}
