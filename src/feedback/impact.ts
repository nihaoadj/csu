import * as T from 'three'
import { texture } from '../world/surfaces'
import type { Impact } from '../weapons/pulse'
import type { Part } from '../world/campus'

const jitter = () => Math.random() - .5
const additive = { transparent: true, blending: T.AdditiveBlending, depthWrite: false }
const sparks = { glass: 0x69ebff, metal: 0xff8a28, stone: 0xffddac }
const forward = new T.Vector3(0,0,1)
const up = new T.Vector3(0,1,0)

function flare() {
  return texture(128,128, c => {
    const grad = c.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#fff')
    grad.addColorStop(.16,'#ffffffcd')
    grad.addColorStop(.48,'#ffffff55')
    grad.addColorStop(1,'#ffffff00')
    c.fillStyle = grad
    c.fillRect(0,0,128,128)
  })
}

function radialCracks() {
  const vertices: T.Vector3[] = []
  for(let i=0; i<16; i++) {
    const a = i*Math.PI/8+jitter()*.24
    let p = new T.Vector3()
    for(let j=0;j<4;j++) {
      const t = a + jitter()*.22
      const q = new T.Vector3(Math.cos(t),Math.sin(t),.01).multiplyScalar(.26*(j+1))
      vertices.push(p,q)
      if(j>1) vertices.push(p,p.clone().addScaledVector(new T.Vector3(Math.cos(t+.9),Math.sin(t+.9),0),.21))
      p=q
    }
  }
  return new T.LineSegments(new T.BufferGeometry().setFromPoints(vertices),
    new T.LineBasicMaterial({ ...additive, color: 0x9effff }))
}

export class ImpactFX {
  private group = new T.Group()
  private repaired = new T.InstancedMesh(new T.BoxGeometry(),
    new T.MeshBasicMaterial({ ...additive, color: 0x51ffbc, wireframe: true }), 128)
  private glow = flare()
  private flash = new T.Sprite(new T.SpriteMaterial({ ...additive, map:this.glow, color:0x4deaff }))
  private muzzle = new T.Sprite(new T.SpriteMaterial({ ...additive, map:this.glow, color:0x65edff }))
  private light = new T.PointLight(0x6afaff,0,9)
  private bolts = [0xffffff,0x18bcff].map(color =>
    new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ ...additive, color })))
  private rings = [0x7cfaff,0xffffff].map(color =>
    new T.Mesh(new T.RingGeometry(.963,1,72),new T.MeshBasicMaterial({ ...additive, color, side:T.DoubleSide })))
  private cracks = radialCracks()
  private streaks = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(additive),110)
  private speeds = Array.from({length:this.streaks.instanceMatrix.count},()=>new T.Vector3())
  private clouds = Array.from({length:18},()=>({
    velocity: new T.Vector3(),
    puff: new T.Sprite(new T.SpriteMaterial({ map:this.glow, transparent:true, depthWrite:false })),
  }))
  private axis = new T.Vector3()
  private particle = new T.Object3D()
  private center = new T.Vector3()
  private tint = new T.Color()
  private size = 1
  private age = 2
  private reduced = false

  constructor(scene: T.Scene) {
    this.streaks.frustumCulled = false
    this.repaired.frustumCulled = false
    this.streaks.setColorAt(0,this.tint)
    this.group.add(...this.bolts,...this.rings,this.cracks,this.streaks,this.flash,this.muzzle)
    for (const {puff} of this.clouds) this.group.add(puff)
    // Keep the light count stable so firing does not recompile the whole scene.
    scene.add(this.group, this.light, this.repaired)
    this.clear()
  }

  repair(parts: Part[]) {
    const outline = this.repaired
    outline.count = Math.min(parts.length,outline.instanceMatrix.count)
    for (let i=0;i<outline.count;i++) {
      const { center, size } = parts[parts.length-1-i]!
      outline.setMatrixAt(i,this.particle.matrix.makeScale(...size).setPosition(...center))
    }
    outline.instanceMatrix.needsUpdate = true
    outline.material.opacity = .88
    outline.visible = outline.count > 0
  }

  emit(start: T.Vector3, hit: Impact, reduced: boolean) {
    this.repaired.visible = false
    this.reduced = reduced
    this.age = 0
    this.group.visible = true
    this.size = T.MathUtils.clamp(hit.distance*.066,.64,3.2)
    const { part, point, normal } = hit
    const material = part?.material
    this.center.copy(point).addScaledVector(normal,.09)
    this.muzzle.position.copy(start)
    this.flash.position.copy(this.center)
    this.light.position.copy(this.center).addScaledVector(normal,1.15)
    for(const bolt of this.bolts) {
      bolt.position.lerpVectors(start,point,.5)
      bolt.lookAt(point)
      bolt.scale.z = start.distanceTo(point)
    }
    for(const ring of this.rings) {
      ring.position.copy(this.center)
      ring.quaternion.setFromUnitVectors(forward,normal)
    }
    this.rings[1]!.material.color.setHex(material ? sparks[material] : 0xffffff)
    this.cracks.visible = material === 'glass'
    this.cracks.position.copy(this.center)
    this.cracks.quaternion.copy(this.rings[0]!.quaternion)
    this.streaks.count = material ? material === 'metal' ? this.speeds.length : 72 : 0
    for(let i=0;i<this.streaks.count;i++) {
      const speed = this.speeds[i]!
      speed.set(jitter(),jitter(),jitter()).normalize()
      speed.addScaledVector(normal,.85).multiplyScalar((.45+Math.random())*this.size*5)
      speed.y += material === 'stone' ? 3 : 1
      this.streaks.setColorAt(i,this.tint.setHex(i%3===0 ? 0xffffff : sparks[material!]).multiplyScalar(1.7))
    }
    if (this.streaks.instanceColor) this.streaks.instanceColor.needsUpdate = true
    for (const {puff,velocity} of this.clouds) {
      puff.visible = material === 'stone' || material === 'metal'
      puff.material.color.setHex(material === 'stone' ? 0xe4caae : 0x9eacb6)
      velocity.set(jitter(),jitter()+.16,jitter()).addScaledVector(normal,.38).multiplyScalar(this.size*3)
    }
    this.flash.visible = !!part && !reduced
    this.update(0)
  }

  reduceMotion() {
    if (this.reduced || !this.group.visible) return
    this.reduced = true
    this.flash.visible = false
    this.update(0)
  }

  update(dt: number) {
    if (this.repaired.visible) {
      this.repaired.material.opacity -= dt*2.6
      if (this.repaired.material.opacity <= 0) this.repaired.visible = false
    }
    if(!this.group.visible) return
    const t = this.age += dt
    if(t > .85) return this.clear()
    const duration = this.reduced ? .09 : .18
    const pulse = Math.max(0,1-t/duration)
    const size = this.size
    this.muzzle.visible = !this.reduced && t < .12
    this.muzzle.scale.setScalar(.3 + .28*pulse)
    this.muzzle.material.opacity = pulse*pulse
    this.bolts.forEach((bolt,i) => {
      bolt.visible = pulse > 0
      bolt.scale.x = bolt.scale.y = (.012+.05*i) * (pulse+.15)
      bolt.material.opacity = pulse*(i === 0 ? 1 : .42)
    })
    this.flash.scale.setScalar((1.55 + t * 14)*size)
    this.flash.material.opacity = pulse
    this.light.intensity = this.flash.visible ? 46*pulse : 0
    this.rings.forEach((ring,i) => {
      ring.visible = this.streaks.count > 0 && t < .33
      ring.scale.setScalar(size*(.17+Math.sqrt(t*4)*(1.33-i*.46)))
      ring.material.opacity = Math.max(0,1-t*3) * (this.reduced ? .32 : 1)
    })
    this.cracks.scale.setScalar(size*(.42+t*3.6))
    this.cracks.material.opacity = Math.max(0,1-t*4)
    for (let i=0;i<this.streaks.count;i++) {
      const speed=this.speeds[i]!
      const life=Math.max(0,1-t*(1.9+(i%7)*.34))
      const p = this.particle
      p.position.copy(this.center).addScaledVector(speed,t)
      p.position.y -= 6*t*t
      this.axis.copy(speed)
      this.axis.y -= 12*t
      p.quaternion.setFromUnitVectors(up,this.axis.normalize())
      p.scale.set(.018,(.12+.082*(i%6))*life,.018).multiplyScalar(size*life)
      p.updateMatrix()
      this.streaks.setMatrixAt(i,p.matrix)
    }
    this.streaks.instanceMatrix.needsUpdate = true
    for (const {puff, velocity} of this.clouds) {
      if (!puff.visible) continue
      puff.position.copy(this.center).addScaledVector(velocity,Math.sqrt(t)*.53)
      puff.scale.setScalar((.4+2*t)*size)
      puff.material.opacity = (1-t/.85)*.56
    }
  }

  clear() {
    this.repaired.visible = false
    this.group.visible = false
    this.light.intensity = 0
  }
}
