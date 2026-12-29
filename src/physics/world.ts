import RAPIER from '@dimforge/rapier3d-compat'
import { orientation, type Part, type Vec3 } from '../world/campus'

// The upper 16 bits select membership, the lower 16 the permitted contacts.
export const SOLID = 0x0001_ffff
export const PLAYER = 0x0002_0001
export const DEBRIS = 0x0004_0001

// Rapier 0.21 World.step remaps all collider handles for soft-body topology
// changes. In this rigid-only world, creation and removal already update the
// JS handles. Use the same public pipeline without the two full campus scans.
export function stepWorld(world: RAPIER.World) {
  if (world.softBodies.len()) return world.step()
  world.physicsPipeline.step(
    world.gravity, world.integrationParameters, world.islands, world.broadPhase,
    world.narrowPhase, world.bodies, world.colliders, world.softBodies,
    world.impulseJoints, world.multibodyJoints, world.ccdSolver,
  )
}

export function buildWorld(parts: Part[]) {
  const world = new RAPIER.World({ x: 0, y: -12, z: 0 })
  const byId = new Map<string, RAPIER.Collider>()
  const byHandle = new Map<number, Part>()
  function box(center: Vec3, [x, y, z]: Vec3) {
    return world.createCollider(RAPIER.ColliderDesc.cuboid(x / 2, y / 2, z / 2)
      .setTranslation(...center).setCollisionGroups(SOLID))
  }
  // An exact plane avoids lateral drift when sweeping a capsule over a very wide box.
  const ground = new RAPIER.HalfSpace({ x: 0, y: 1, z: 0 })
  world.createCollider(new RAPIER.ColliderDesc(ground).setCollisionGroups(SOLID))
  function add(part:Part) {
    if(byId.has(part.id)) throw new Error('重复碰撞体 '+part.id)
    const [w,h,d]=part.size
    const shape=part.triangles
      ? RAPIER.ColliderDesc.trimesh(part.triangles,Uint32Array.from({length:part.triangles.length/3},(_,i)=>i))
      : part.finish==='trunk' ? RAPIER.ColliderDesc.cylinder(h/2,w/2)
      : part.finish==='crown' ? RAPIER.ColliderDesc.capsule(Math.max(0,(h-w)/2),w/2)
      : RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2)
    const collider=world.createCollider(shape.setTranslation(...part.center).setCollisionGroups(SOLID))
    if (part.yaw || part.roll) collider.setRotation(orientation(part))
    byId.set(part.id, collider)
    byHandle.set(collider.handle, part)
  }
  for (const part of parts) add(part)
  return { world, byId, byHandle, box, add }
}
export type Physics = ReturnType<typeof buildWorld>
