import RAPIER from '@dimforge/rapier3d-compat'
import { MathUtils, Vector3 } from 'three'
import { PLAYER } from '../physics/world'

const spawn = new Vector3(-29.6, .91, 58.1)
const yaw = -.323
const pitch = .146

export class Player {
  readonly position = spawn.clone()
  readonly previous = spawn.clone()
  readonly direction = new Vector3()
  readonly body: RAPIER.RigidBody
  private readonly capsule: RAPIER.Collider
  private readonly controller: RAPIER.KinematicCharacterController
  yaw = yaw
  pitch = pitch
  private falling = 0
  private readonly motion = new Vector3()
  stride = 0
  moving = false

  constructor(world: RAPIER.World) {
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(...spawn.toArray()))
    this.capsule = world.createCollider(RAPIER.ColliderDesc.capsule(.56, .32).setCollisionGroups(PLAYER), this.body)
    this.controller = world.createCharacterController(.02)
    this.controller.enableAutostep(.23,.26,false)
    this.look(0, 0)
  }

  look(x: number, y: number) {
    this.yaw -= x * .002
    this.pitch = MathUtils.clamp(this.pitch - y * .002, -1.35, 1.35)
    const c = Math.cos(this.pitch)
    this.direction.set(-Math.sin(this.yaw)*c, Math.sin(this.pitch), -Math.cos(this.yaw)*c)
  }

  step(dt: number, right: number, forward: number) {
    this.previous.copy(this.position)
    const { motion, yaw, controller, position } = this
    const s = Math.sin(yaw), c = Math.cos(yaw)
    motion.set(right*c-forward*s, 0, -right*s-forward*c).normalize().multiplyScalar(7.6*dt)
    this.falling = Math.max(-15, this.falling - 18*dt)
    motion.y = this.falling*dt
    controller.computeColliderMovement(this.capsule, motion, undefined, PLAYER)
    motion.copy(controller.computedMovement())
    if (controller.computedGrounded()) this.falling = 0
    position.add(motion)
    position.x = MathUtils.clamp(position.x, -1442, 401)
    position.z = MathUtils.clamp(position.z, -683, 1301)
    this.body.setNextKinematicTranslation(position)
    const distance = Math.hypot(motion.x, motion.z)
    this.stride += distance * 2.25
    this.moving = distance > .001
  }

  reset() {
    this.place(spawn,yaw,pitch)
  }

  place(point:Vector3, heading:number, elevation:number) {
    this.previous.copy(point)
    this.position.copy(point)
    this.body.setTranslation(point, true)
    this.body.setNextKinematicTranslation(point)
    this.yaw = heading
    this.pitch = elevation
    this.look(0, 0)
    this.falling = this.stride = 0
    this.moving = false
  }
}
