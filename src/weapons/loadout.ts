import type { Vector3 } from 'three'
import type { Round } from '../core/reset'
import type { Debris } from '../destruction/debris'
import type { Physics } from '../physics/world'
import { trace, type Aim } from '../player/aim'
import type { Part } from '../world/campus'
import { rail, arc, Nova } from './special'
import { Cutter } from './cutter'
import { Gravity, fieldRadius } from './gravity'
import { Pulse, impactFor, type Impact, type Weapon } from './pulse'

export class Loadout {
  readonly pulse = new Pulse()
  readonly gravity = new Gravity()
  private nova = new Nova()
  private cooldown = { rail:0, arc:0, nova:0 }
  private recoil = 0
  private charging = 0
  private cutter = new Cutter()
  private blast?: Impact
  private detached = new Map<string,Impact>()
  private gathering?: Impact
  private throwing = false
  private pressed = false
  weapon: Weapon = 'pulse'
  contact?: Impact

  constructor(private physics: Physics, private round: Round, private debris: Debris) {}

  get active() { return this.pressed }
  get charge() { return this.charging }
  get kick() { return this.weapon==='pulse' ? this.pulse.kick : this.recoil }
  get ready() {
    switch (this.weapon) {
      case 'pulse': return this.pulse.ready
      case 'rail': return 1-this.cooldown.rail/.68
      case 'arc': return 1-this.cooldown.arc/.41
      case 'nova': return 1-this.cooldown.nova/2.1
      default: return 1
    }
  }

  private detach = (part:Part,hit:Impact) => {
    this.detached.set(part.id,hit)
    this.round.parts.detach(part)
  }

  advance(dt: number) {
    this.pulse.elapsed += dt
    for (const key of ['rail','arc','nova'] as const) {
      this.cooldown[key] = Math.max(0,this.cooldown[key]-dt)
    }
    this.recoil *= Math.exp(-dt*14)
    if (this.weapon==='rail' && this.pressed && this.ready===1) {
      this.charging=Math.min(1,this.charging+dt/.95)
    }
    return this.nova.advance(dt,this.physics,this.round.serial,this.detach)
  }

  select(weapon: Weapon) {
    if (weapon === this.weapon) return
    this.cancel()
    this.recoil = 0
    this.weapon = weapon
  }

  press() {
    if (this.throwing) this.finishThrow()
    this.pressed = true
  }

  release() {
    if (!this.pressed) return
    this.throwing = this.weapon === 'gravity'
    this.charging = 0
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
    this.recoil = 0
    this.cooldown = {rail:0,arc:0,nova:0}
    this.nova.clear()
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

  sample(aim: Aim, muzzle: Vector3, releasing=false): Impact[] {
    if (!this.pressed || this.ready<1) return []
    const { physics, round, weapon } = this
    if (weapon === 'pulse') {
      const hit = this.pulse.fire(round,physics,aim,muzzle)
      if (hit.part) this.blast = hit
      return [hit]
    }
    if (weapon==='rail' && !releasing) return []
    const contact = impactFor(weapon,round,physics,aim,muzzle)
    if (weapon==='rail') {
      rail(physics,contact,muzzle,this.charging,this.detach)
      this.recoil = 1.25+this.charging*1.22
      this.cooldown.rail=.68
      return [contact]
    }
    if (weapon==='arc') {
      arc(physics,contact,this.detach)
      this.recoil=.65
      this.cooldown.arc=.41
      return [contact]
    }
    if (weapon==='nova') {
      this.nova.plant(contact,this.detach)
      this.recoil=1.45
      this.cooldown.nova=2.1
      return [contact]
    }
    this.contact = contact
    if (weapon === 'gravity') {
      this.gravity.aim(muzzle,contact)
      if (this.gathering) return []
      this.gathering = contact
      this.gravity.peel(physics,contact,part=>this.detach(part,contact))
      this.debris.gather(muzzle,contact.point,fieldRadius)
      return contact.part ? [contact] : []
    }
    const hits: Impact[] = []
    this.cutter.sweep(muzzle,aim.point,(origin,dir) => {
      const hit = origin === muzzle ? contact : impactFor(weapon,round,physics,trace(physics.world,origin,dir),origin)
      if (!hit.part || this.detached.has(hit.part.id)) return
      this.detach(hit.part,hit)
      hits.push(hit)
    })
    return hits
  }

  // Include the newly detached shards even on a down/up pair within one simulation step.
  settle(parts: Part[]) {
    // Large impacts can span multiple rooms. Sample throughout the broken
    // surface instead of consuming the entire body budget on the first pane.
    const stride=Math.max(1,Math.ceil(parts.length/14))
    for (const [i,part] of parts.entries()) {
      const parent=part.support && this.detached.get(part.support)
      if (parent && !this.detached.has(part.id)) this.detached.set(part.id,parent)
      const hit=this.detached.get(part.id) ?? this.blast
      if (hit?.round !== this.round.serial) continue
      const burst=!!(hit.wave || hit.links || hit.end)
      if (burst && i%stride && part!==hit.part) continue
      this.debris.launch(part,hit,hit === this.gathering,burst)
    }
    this.detached.clear()
    if (this.throwing) return this.finishThrow()
    if (this.gathering) this.debris.pull(this.gravity.focus)
    return 0
  }
}
