import type { Vector3 } from 'three'
import type { Part } from '../world/campus'
import type { Aim } from '../player/aim'
import type { Physics } from '../physics/world'
import type { Round } from '../core/reset'

export interface Impact {
  round: number
  point: Vector3
  normal: Vector3
  part?: Part
  distance: number
}

const recovery = .24

export class Pulse {
  elapsed = 1
  get ready() { return Math.min(1,this.elapsed / recovery) }
  get kick() { return Math.max(0,1 - this.elapsed/.2) ** 2 }

  fire(round: Round, physics: Physics, aim: Aim, muzzle: Vector3): Impact {
    this.elapsed = 0
    const part = aim.collider ? physics.byHandle.get(aim.collider.handle) : undefined
    if (part) round.parts.hit(part, aim.point)
    return {
      round: round.serial,
      point: aim.point, normal: aim.normal, part,
      distance: aim.point.distanceTo(muzzle),
    }
  }
}
