import type { Vector3 } from 'three'
import type { Round } from '../core/reset'
import type { Debris } from '../destruction/debris'
import type { Physics } from '../physics/world'
import { trace, type Aim } from '../player/aim'
import type { Part } from '../world/campus'
import { Cutter } from './cutter'
import { Gravity, fieldRadius } from './gravity'
import { Pulse, impactFor, type Impact, type Weapon } from './pulse'

export class Loadout {
  readonly pulse = new Pulse()
  readonly gravity = new Gravity()
  private cutter = new Cutter()
  private blast?: Impact
  private detached = new Map<Part,Impact>()
  private gathering?: Impact
  private throwing = false
  private pressed = false
  weapon: Weapon = 'pulse'
  contact?: Impact

  constructor(private physics: Physics, private round: Round, private debris: Debris) {}

  get active() { return this.pressed }
  get ready() { return this.weapon === 'pulse' ? this.pulse.ready : 1 }

  advance(dt: number) { this.pulse.elapsed += dt }

  select(weapon: Weapon) {
    if (weapon === this.weapon) return
    this.cancel()
    this.weapon = weapon
  }

  press() {
    if (this.throwing) this.finishThrow()
    this.pressed = true
  }

  release() {
    if (!this.pressed) return
    this.throwing = this.weapon === 'gravity'
    this.pressed = false
    this.contact = undefined
    this.cutter.clear()
  }

  cancel() {
    this.release()
    this.throwing = false
    this.gathering = undefined
    this.debris.release()
  }

  reset() {
    this.cancel()
    this.detached.clear()
    this.blast = undefined
    this.pulse.elapsed = 1
  }

  private finishThrow() {
    const count = this.debris.heldCount
    this.debris.release(this.gravity.direction)
    this.throwing = false
    this.gathering = undefined
    return count
  }

  sample(aim: Aim, muzzle: Vector3): Impact[] {
    if (!this.pressed) return []
    const { physics, round, weapon } = this
    if (weapon === 'pulse') {
      if (this.pulse.ready < 1) return []
      const hit = this.pulse.fire(round,physics,aim,muzzle)
      if (hit.part) this.blast = hit
      return [hit]
    }
    const contact = this.contact = impactFor(weapon,round,physics,aim,muzzle)
    if (weapon === 'gravity') {
      this.gravity.aim(muzzle,contact)
      if (this.gathering) return []
      this.gathering = contact
      this.gravity.peel(physics,contact,part => {
        this.detached.set(part,contact)
        round.parts.detach(part)
      })
      this.debris.gather(muzzle,contact.point,fieldRadius)
      return contact.part ? [contact] : []
    }
    const hits: Impact[] = []
    this.cutter.sweep(muzzle,aim.point,(origin,dir) => {
      const hit = origin === muzzle ? contact : impactFor(weapon,round,physics,trace(physics.world,origin,dir),origin)
      if (!hit.part || this.detached.has(hit.part)) return
      this.detached.set(hit.part,hit)
      round.parts.detach(hit.part)
      hits.push(hit)
    })
    return hits
  }

  // Include the newly detached shards even on a down/up pair within one simulation step.
  settle(parts: Part[]) {
    for (const part of parts) {
      const hit = this.detached.get(part) ?? this.blast
      if (hit?.round === this.round.serial) this.debris.launch(part,hit,hit === this.gathering)
    }
    this.detached.clear()
    if (this.throwing) return this.finishThrow()
    if (this.gathering) this.debris.pull(this.gravity.focus)
    return 0
  }
}
