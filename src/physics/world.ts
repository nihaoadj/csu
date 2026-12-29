import RAPIER from '@dimforge/rapier3d-compat'
import type { Part, Vec3 } from '../world/campus'

// The upper 16 bits select membership, the lower 16 the permitted contacts.
export const SOLID = 0x0001_ffff
export const PLAYER = 0x0002_0001
export const DEBRIS = 0x0004_0001

export function buildWorld(parts: Part[]) {
  const world = new RAPIER.World({ x: 0, y: -12, z: 0 })
  const byId = new Map<string, RAPIER.Collider>()
  const byHandle = new Map<number, Part>()
  function box(center: Vec3, [x, y, z]: Vec3) {
    return world.createCollider(RAPIER.ColliderDesc.cuboid(x / 2, y / 2, z / 2)
      .setTranslation(...center).setCollisionGroups(SOLID))
  }
  box([0, -0.25, 10], [356, 0.5, 320])
  for (const part of parts) {
    const collider = box(part.center, part.size)
    byId.set(part.id, collider)
    byHandle.set(collider.handle, part)
  }
  return { world, byId, byHandle, box }
}
export type Physics = ReturnType<typeof buildWorld>
