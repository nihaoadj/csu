import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { DEBRIS } from '../physics/world'
import type { Part } from '../world/campus'

const limit = 72
const rand = () => Math.random() - .5
interface Shard {
  body: RAPIER.RigidBody
  size: T.Vector3
  tint: T.Color
  life: number
}

export class Debris {
  private active: Shard[] = []
  private batch = new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({ flatShading: true }), limit)
  private object = new T.Object3D()

  constructor(scene: T.Scene, private world: RAPIER.World) {
    this.batch.frustumCulled = false
    this.batch.castShadow = true
    this.batch.count = 0
    this.batch.setColorAt(0,new T.Color())
    scene.add(this.batch)
  }

  launch(part: Part, point: T.Vector3, normal: T.Vector3) {
    const { material, size, center } = part
    const glass = material === 'glass'
    const metal = material === 'metal'
    const n = glass ? 7 : metal ? 3 : 5
    for(let i=0; i<n && this.active.length < limit; i++) {
      const width = .09 + Math.random()*(glass ? .26 : .46)
      const scale = new T.Vector3(width,metal ? .075 : width*(1+rand()),glass ? .028 : width*.7)
      const start = new T.Vector3(...center)
      for (const axis of [0,1,2] as const) {
        const radius = Math.max(0, size[axis]/2-.05)
        const delta = point.getComponent(axis) - center[axis] + rand()*2.4
        start.setComponent(axis, center[axis] + T.MathUtils.clamp(delta,-radius,radius))
      }
      start.addScaledVector(normal,.25)
      const velocity = start.clone().sub(point).normalize().multiplyScalar(3 + Math.random()*3)
      velocity.addScaledVector(normal, 3+Math.random()*5)
      velocity.y += 2 + Math.random()*4
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(start.x,start.y,start.z)
        .setLinvel(velocity.x,velocity.y,velocity.z)
        .setAngvel({ x: rand()*19, y: rand()*19, z: rand()*19 }))
      this.world.createCollider(RAPIER.ColliderDesc.cuboid(scale.x*.8,scale.y*.8,scale.z*.8)
        .setRestitution(.32).setCollisionGroups(DEBRIS),body)
      const tint = new T.Color(glass ? 0x8cdffa : metal ? 0x435367 : 0xdfceb5)
      this.active.push({body,size:scale,tint,life:1.25+Math.random()*.65})
    }
  }

  step(dt: number) {
    const { active, batch, object } = this
    for (let i=active.length-1; i>=0; i--) {
      const piece = active[i]!
      piece.life -= dt
      if (piece.life <= 0 || piece.body.isSleeping()) {
        this.world.removeRigidBody(piece.body)
        active.splice(i,1)
      }
    }
    batch.count = active.length
    active.forEach(({body,size,tint,life},i) => {
      object.position.copy(body.translation())
      object.quaternion.copy(body.rotation())
      object.scale.copy(size).multiplyScalar(Math.min(1,life*4))
      object.updateMatrix()
      batch.setMatrixAt(i,object.matrix)
      batch.setColorAt(i,tint)
    })
    if (!active.length) return
    batch.instanceMatrix.needsUpdate = true
    batch.instanceColor!.needsUpdate = true
  }

  clear() {
    for(const {body} of this.active) this.world.removeRigidBody(body)
    this.active.length = this.batch.count = 0
  }
}
