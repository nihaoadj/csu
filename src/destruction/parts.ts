import { Box3, Vector3 } from 'three'
import type { Part } from '../world/campus'

export class Parts {
  private gone = new Set<Part>()
  private pending = new Map<Part, number>()
  private zones: { part: Part; bounds: Box3 }[]

  constructor(parts: Part[]) {
    this.zones = parts.map(part => ({
      part, bounds: new Box3().setFromCenterAndSize(new Vector3(...part.center), new Vector3(...part.size)),
    }))
  }
  get count() { return this.gone.size }

  hit(target: Part, point: Vector3) {
    if (this.gone.has(target)) return
    this.pending.set(target, 0)
    for (const {part, bounds} of this.zones) {
      if (part === target || this.gone.has(part)) continue
      if (target.material === 'glass' && part.material !== 'glass') continue
      const distance = bounds.distanceToPoint(point)
      if (distance > (target.material === 'glass' ? 1.55 : 3.2)) continue
      const delay = .045 + distance * .046
      if ((this.pending.get(part) ?? Infinity) > delay) this.pending.set(part, delay)
    }
  }

  advance(dt: number) {
    const detached: Part[] = []
    for (const [part, time] of this.pending) {
      if (time > dt) {
        this.pending.set(part, time - dt)
        continue
      }
      this.gone.add(part)
      this.pending.delete(part)
      detached.push(part)
    }
    return detached
  }

  reset() {
    this.pending.clear()
    const restore = [...this.gone]
    this.gone.clear()
    return restore
  }
}
