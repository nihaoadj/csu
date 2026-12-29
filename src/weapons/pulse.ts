import type { Vector3 } from 'three'
import type { Part } from '../world/campus'
import type { Aim } from '../player/aim'
import type { Physics } from '../physics/world'
import type { Round } from '../core/reset'

export type Weapon = 'pulse' | 'cutter' | 'gravity'

export interface Impact {
  round: number
  point: Vector3
  normal: Vector3
  part?: Part
  distance: number
  weapon?: Weapon
  strength?: number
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
