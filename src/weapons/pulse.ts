import type { Vector3 } from 'three'
import type { Part } from '../world/campus'
import type { Aim } from '../player/aim'
import type { Physics } from '../physics/world'
import type { Round } from '../core/reset'

export const weapons = ['pulse','cutter','gravity','rail','arc','nova'] as const
export type Weapon = typeof weapons[number]
export const colors = {
  pulse:0x4deaff, cutter:0xff913e, gravity:0xbc8aff,
  rail:0xff326e, arc:0x36ffbf, nova:0xffac28,
}

export interface Impact {
  round: number
  point: Vector3
  normal: Vector3
  part?: Part
  distance: number
  weapon?: Weapon
  strength?: number
  power?: number
  end?: Vector3
  links?: [Vector3,Vector3][]
  wave?: number
  implosion?: boolean
}

export function impactFor(weapon: Weapon, round: Round, physics: Physics, aim: Aim, muzzle: Vector3): Impact {
  return {
    weapon, round: round.serial,
    strength: weapon === 'pulse' ? 1 : weapon === 'gravity' ? .7 : .4,
    point: aim.point, normal: aim.normal,
    part: aim.collider ? physics.byHandle.get(aim.collider.handle) : undefined,
    distance: aim.point.distanceTo(muzzle),
  }
}

const recovery = .24

export class Pulse {
  elapsed = 1
  get ready() { return Math.min(1,this.elapsed / recovery) }
  get kick() { return Math.max(0,1 - this.elapsed/.2) ** 2 }

  fire(round: Round, physics: Physics, aim: Aim, muzzle: Vector3): Impact {
    this.elapsed = 0
    const hit = impactFor('pulse',round,physics,aim,muzzle)
    if (hit.part) round.parts.hit(hit.part, aim.point)
    return hit
  }
}
