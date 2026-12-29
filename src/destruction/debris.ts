import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { DEBRIS } from '../physics/world'
import type { Part } from '../world/campus'
import type { Impact } from '../weapons/pulse'

const limit = 72
const rand = () => Math.random() - .5
interface Shard {
  body: RAPIER.RigidBody
  size: T.Vector3
  material: Part['material']
  life: number
}

function bentStrip() {
  const geometry = new T.BoxGeometry(2,2,2,2)
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getX(i) === 0) vertices.setZ(i,vertices.getZ(i) + 1.8)
  }
  geometry.computeVertexNormals()
  return geometry
}

function batch(geometry: T.BufferGeometry, options: T.MeshStandardMaterialParameters) {
  const mesh = new T.InstancedMesh(geometry,new T.MeshStandardMaterial(options),limit)
  mesh.frustumCulled = false
  mesh.castShadow = true
  mesh.count = 0
  return mesh
}

export class Debris {
  private active: Shard[] = []
  private batches = {
    glass: batch(new T.CylinderGeometry(1,1,2,3).rotateX(Math.PI/2),
      { color: 0x74e3fe, roughness: .16, emissive: 0x205578, transparent: true, opacity: .81 }),
    metal: batch(bentStrip(), { color: 0x65778a, metalness: .45, roughness: .35 }),
    stone: batch(new T.IcosahedronGeometry(1,0), { color: 0xdfceb5, flatShading: true }),
  }
  private meshes = Object.values(this.batches)
  private object = new T.Object3D()

  constructor(scene: T.Scene, private world: RAPIER.World) {
    scene.add(...this.meshes)
  }

  launch(part: Part, { point, normal, part: target }: Impact) {
    const { material, size, center } = part
    const glass = material === 'glass'
    const metal = material === 'metal'
    const n = glass ? 7 : metal ? 3 : 5
    // Direct hits displace the oldest fragments. A chain reaction only uses spare slots.
    if (part === target) {
      while (this.active.length + n > limit) this.world.removeRigidBody(this.active.shift()!.body)
    }
    for(let i=0; i<n && this.active.length < limit; i++) {
      const width = .08 + Math.random()*(glass ? .25 : .47)
      const scale = metal ? new T.Vector3(width*1.45,.055,.036)
        : new T.Vector3(glass ? width*.68 : width,width*(1.15+rand()),glass ? .012 : width*.7)
      const start = new T.Vector3(...center)
      for (const axis of [0,1,2] as const) {
        const radius = Math.max(0, size[axis]/2-.05)
        const spread = Math.min(radius,1.2)
        const maxOffset = radius-spread
        const delta = T.MathUtils.clamp(point.getComponent(axis) - center[axis],-maxOffset,maxOffset)
        start.setComponent(axis, center[axis] + delta + rand()*spread*2)
      }
      start.addScaledVector(normal,.25)
      const velocity = start.clone().sub(point).normalize().multiplyScalar(3 + Math.random()*3)
      velocity.addScaledVector(normal, 3+Math.random()*5)
      velocity.y += 2 + Math.random()*4
      const rotation = new T.Quaternion().setFromEuler(new T.Euler(rand(),rand(),rand()*Math.PI*2))
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setRotation(rotation)
        .setTranslation(start.x,start.y,start.z)
        .setLinvel(velocity.x,velocity.y,velocity.z)
        .setAngvel({ x: rand()*19, y: rand()*19, z: rand()*19 }))
      this.world.createCollider(RAPIER.ColliderDesc.cuboid(scale.x*.8,scale.y*.8,scale.z*.8)
        .setRestitution(.32).setCollisionGroups(DEBRIS),body)
      this.active.push({body,size:scale,material,life:1.25+Math.random()*.65})
    }
  }

  step(dt: number) {
    const { active, object } = this
    if (!active.length) return
    for (let i=active.length-1; i>=0; i--) {
      const piece = active[i]!
      piece.life -= dt
      if (piece.life <= 0 || piece.body.isSleeping()) {
        this.world.removeRigidBody(piece.body)
        active.splice(i,1)
      }
    }
    for (const mesh of this.meshes) mesh.count = 0
    for (const {body,size,material,life} of active) {
      const mesh = this.batches[material]
      object.position.copy(body.translation())
      object.quaternion.copy(body.rotation())
      object.scale.copy(size).multiplyScalar(Math.min(1,life*4))
      object.updateMatrix()
      mesh.setMatrixAt(mesh.count++,object.matrix)
    }
    for (const mesh of this.meshes) if (mesh.count) mesh.instanceMatrix.needsUpdate = true
  }

  clear() {
    for(const {body} of this.active) this.world.removeRigidBody(body)
    this.active.length = 0
    for (const mesh of this.meshes) mesh.count = 0
  }
}
