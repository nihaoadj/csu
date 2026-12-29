import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { PLAYER } from '../physics/world'

export function trace(world: RAPIER.World, from: Vector3, dir: Vector3, far = 180) {
  const hit = world.castRayAndGetNormal(new RAPIER.Ray(from, dir), far, true, undefined, PLAYER)
  return {
    point: from.clone().addScaledVector(dir, hit?.timeOfImpact ?? far),
    normal: hit ? new Vector3().copy(hit.normal) : dir.clone().negate(),
    collider: hit?.collider,
    blocked: false,
  }
}

export function traceAim(world: RAPIER.World, camera: Vector3, direction: Vector3, muzzle: Vector3) {
  const target = trace(world, camera, direction)
  const to = target.point.clone().sub(muzzle)
  const hit = trace(world, muzzle, to.clone().normalize(), to.length() + .025)
  if (!hit.collider) return target
  hit.blocked = hit.point.distanceToSquared(target.point) > .01
  return hit
}
export type Aim = ReturnType<typeof traceAim>
