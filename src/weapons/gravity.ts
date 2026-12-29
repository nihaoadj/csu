import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { PLAYER, type Physics } from '../physics/world'
import type { Impact } from './pulse'
import type { Part } from '../world/campus'

export const fieldRadius = 5
const field = new RAPIER.Ball(fieldRadius)
const upright = { x:0, y:0, z:0, w:1 }

export class Gravity {
  readonly focus = new Vector3()
  readonly direction = new Vector3()

  aim(muzzle: Vector3, hit: Impact) {
    this.direction.subVectors(hit.point,muzzle).normalize()
    this.focus.copy(muzzle).addScaledVector(this.direction,Math.min(7,hit.distance*.74))
    this.focus.y = Math.max(1.1,this.focus.y)
  }

  peel(physics: Physics, hit: Impact, detach: (part: Part) => void) {
    if (!hit.part) return
    detach(hit.part)
    physics.world.intersectionsWithShape(hit.point,upright,field,collider => {
      const part = physics.byHandle.get(collider.handle)
      if (part && part !== hit.part) detach(part)
      return true
    },undefined,PLAYER)
  }
}
