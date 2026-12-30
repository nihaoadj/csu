import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { DEBRIS } from '../physics/world'
import { orientation, type Part } from '../world/campus'
import type { Impact } from '../weapons/pulse'

const limit = 72
const heldLimit = 32
const up = new T.Vector3(0,1,0)
const zero = new T.Vector3()
const lifetime = () => 1.25+Math.random()*.65
const rand = () => Math.random() - .5
interface Shard {
  body: RAPIER.RigidBody
  size: T.Vector3
  material: Part['material']
  life: number
  held: boolean
  floatTime: number
  plate:boolean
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
  private held = 0
  private velocity = new T.Vector3()
  get heldCount() { return this.held }
  private batches = {
    masonry: batch(new T.BoxGeometry(2,2,2),{color:0xc8b8a1,roughness:.94}),
    frame: batch(new T.BoxGeometry(2,2,2),{color:0x627883,metalness:.53,roughness:.28}),
    glass: batch(new T.CylinderGeometry(1,1,2,3).rotateX(Math.PI/2),
      { color: 0x74e3fe, roughness: .16, emissive: 0x205578, transparent: true, opacity: .81 }),
    metal: batch(bentStrip(), { color: 0x65778a, metalness: .45, roughness: .35 }),
    wood: batch(new T.CylinderGeometry(.59,.95,2,7),{color:0x875233,flatShading:true}),
    foliage: batch(new T.IcosahedronGeometry(1,0),{color:0x7aa53e,flatShading:true}),
    stone: batch(new T.IcosahedronGeometry(1,0), { color: 0xdfceb5, flatShading: true }),
  }
  private meshes = Object.values(this.batches)
  private object = new T.Object3D()

  constructor(scene: T.Scene, private world: RAPIER.World) {
    scene.add(...this.meshes)
  }

  launch(part: Part, hit: Impact, gather = false, burst = false) {
    const { point, normal, part: target } = hit
    const { material, size, center } = part
    const glass = material === 'glass'
    const metal = material === 'metal'
    const n = material==='foliage' ? 3 : glass ? 7 : metal ? 3 : 5
    // Direct hits displace the oldest fragments. A chain reaction only uses spare slots.
    const priority = burst || part === target || (gather && this.held < heldLimit)
    const count = priority ? n : Math.min(n,limit-this.active.length)
    if (!count) return
    const rotation = orientation(part)
    const origin = new T.Vector3(...center)
    const offset = point.clone().sub(origin).applyQuaternion(rotation.clone().invert())
    for(let i=0; i<count; i++) {
      const width = .08 + Math.random()*(glass ? .25 : .47)
      // Preserve a strip of the original beam or panel among the smaller chips.
      const plate = i===0 && (metal || material==='stone') && Math.max(...size)>1.4
      const scale = material==='foliage' ? new T.Vector3(width*.69,width*.38,width*.58)
        : material==='wood' ? new T.Vector3(.046+width*.1,width*1.32,.061)
        : plate ? new T.Vector3(...size).multiplyScalar(.38).clampScalar(.045,metal?.91:.65)
        : metal ? new T.Vector3(width*1.45,.055,.036)
        : new T.Vector3(glass ? width*.68 : width,width*(1.15+rand()),glass ? .012 : width*.7)
      const start = new T.Vector3()
      for (const axis of [0,1,2] as const) {
        const radius = Math.max(0, size[axis]/2-.05)
        const spread = Math.min(radius,1.2)
        const maxOffset = radius-spread
        const delta = T.MathUtils.clamp(offset.getComponent(axis),-maxOffset,maxOffset)
        start.setComponent(axis, delta + rand()*spread*2)
      }
      start.applyQuaternion(rotation).add(origin)
      start.addScaledVector(normal,plate?.48:.25)
      const velocity = start.clone().sub(point).normalize().multiplyScalar(3 + Math.random()*3)
      velocity.addScaledVector(normal, 3+Math.random()*5)
      if (hit.wave) velocity.multiplyScalar(1.4 + hit.wave*.046)
      if (hit.end) velocity.addScaledVector(normal,(i%2 ? -16 : 4)*(1+(hit.power ?? 0)*.6))
      if (hit.weapon==='arc') velocity.y += 4
      velocity.y += 2 + Math.random()*4
      if(hit.implosion) velocity.subVectors(point,start).multiplyScalar(3.6).clampLength(4,35)
      const tumble = plate ? rotation : new T.Quaternion().setFromEuler(new T.Euler(rand(),rand(),rand()*Math.PI*2))
      const spin = plate ? 7 : 19
      const angular = { x: rand()*spin, y: rand()*spin, z: rand()*spin }
      const half = scale.clone().multiplyScalar(.8)
      let body: RAPIER.RigidBody
      if (this.active.length === limit) {
        // Recycle the oldest free body in place, including the gravity of a recent throw.
        const index = this.active.findIndex(piece => !piece.held)
        body = this.active.splice(index,1)[0]!.body
        body.collider(0).setHalfExtents(half)
        body.setGravityScale(1,true)
        body.setRotation(tumble,true)
        body.setTranslation(start,true)
        body.setLinvel(velocity,true)
        body.setAngvel(angular,true)
      } else {
        body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setRotation(tumble)
          .setTranslation(start.x,start.y,start.z)
          .setLinvel(velocity.x,velocity.y,velocity.z).setAngvel(angular))
        this.world.createCollider(RAPIER.ColliderDesc.cuboid(half.x,half.y,half.z)
          .setRestitution(.32).setCollisionGroups(DEBRIS),body)
      }
      const held = gather && this.held < heldLimit
      if (held) this.held++
      this.active.push({body,size:scale,material,life:lifetime(),held,floatTime:0,plate})
    }
  }

  gather(muzzle: T.Vector3, point: T.Vector3, radius: number) {
    const segment = new T.Line3(muzzle,point)
    const position = new T.Vector3()
    const closest = new T.Vector3()
    for (const piece of this.active) {
      if (this.held >= heldLimit) break
      if (piece.held) continue
      position.copy(piece.body.translation())
      segment.closestPointToPoint(position,true,closest)
      if (position.distanceToSquared(closest) > radius * radius) continue
      piece.held = true
      this.held++
    }
  }

  pull(focus: T.Vector3) {
    let i = 0
    for (const {body,held} of this.active) {
      if (!held) continue
      const phase = i * 2.4
      const r = .28 + .12*Math.sqrt(i++)
      this.velocity.set(Math.cos(phase)*r, Math.sin(phase)*r, Math.cos(phase*2)*.48)
        .add(focus).sub(body.translation()).multiplyScalar(10).clampLength(0,64)
      body.setGravityScale(0,true)
      body.setLinvel(this.velocity,true)
    }
  }

  release(direction?: T.Vector3) {
    if (!this.held) return
    let i = 0
    for (const piece of this.active) {
      if (!piece.held) continue
      piece.held = false
      piece.floatTime = direction ? .24 : 0
      piece.body.setGravityScale(direction ? 0 : 1,true)
      if (!direction) {
        piece.body.setLinvel(zero,true)
        continue
      }
      const angle = ((i++ + .5) / this.held - .5) * 1.2
      this.velocity.copy(direction).applyAxisAngle(up,angle).multiplyScalar(23 + Math.random()*8)
      this.velocity.y += 1.8 + Math.random()*4
      piece.body.setLinvel(this.velocity,true)
      piece.life = lifetime()
    }
    this.held = 0
  }

  step(dt: number) {
    const { active, object } = this
    if (!active.length) return
    for (let i=active.length-1; i>=0; i--) {
      const piece = active[i]!
      if (piece.held) continue
      if (piece.floatTime > 0) {
        piece.floatTime -= dt
        if (piece.floatTime <= 0) piece.body.setGravityScale(1,true)
      }
      piece.life -= dt
      if (piece.life <= 0 || piece.body.isSleeping()) {
        this.world.removeRigidBody(piece.body)
        active.splice(i,1)
      }
    }
    for (const mesh of this.meshes) mesh.count = 0
    for (const {body,size,material,life,held,plate} of active) {
      const mesh = this.batches[plate ? (material==='metal'?'frame':'masonry') : material]
      object.position.copy(body.translation())
      object.quaternion.copy(body.rotation())
      object.scale.copy(size).multiplyScalar(held ? 1 : Math.min(1,life*4))
      object.updateMatrix()
      mesh.setMatrixAt(mesh.count++,object.matrix)
    }
    for (const mesh of this.meshes) if (mesh.count) mesh.instanceMatrix.needsUpdate = true
  }

  clear() {
    for(const {body} of this.active) this.world.removeRigidBody(body)
    this.active.length = 0
    this.held = 0
    for (const mesh of this.meshes) mesh.count = 0
  }
}
