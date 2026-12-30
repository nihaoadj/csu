import * as T from 'three'
import { texture } from '../world/surfaces'
import { colors, type Impact } from '../weapons/pulse'
import { orientation, type Part, type Substance } from '../world/campus'

const jitter = () => Math.random() - .5
const additive = { transparent: true, blending: T.AdditiveBlending, depthWrite: false }
const sparks = { glass: 0x69ebff, metal: 0xff8a28, stone: 0xffddac, wood:0xe9ad62, foliage:0x81c93f }
const whiteSpark = new T.Color(0xffffff).multiplyScalar(1.7)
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

// The cannon can fire four times within a dust cloud's 0.85 s lifetime.
const dustLife = .85
const sparkDecay = 1.9

class ImpactTrail {
  readonly group = new T.Group()
  private streaks = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(additive),110)
  private speeds = Array.from({length:this.streaks.instanceMatrix.count},()=>new T.Vector3())
  private offsets = new T.BufferAttribute(new Float32Array(18*3),3)
  private cloud: T.Points<T.BufferGeometry,T.PointsMaterial>
  private axis = new T.Vector3()
  private particle = new T.Object3D()
  private tint = new T.Color()
  private size = 1
  private age = 0

  constructor(glow: T.Texture) {
    const geometry = new T.BufferGeometry().setAttribute('position',this.offsets)
    this.cloud = new T.Points(geometry, new T.PointsMaterial({
      map:glow, transparent:true, depthWrite:false,
    }))
    this.cloud.frustumCulled = this.streaks.frustumCulled = false
    this.streaks.setColorAt(0,this.tint)
    this.group.add(this.streaks,this.cloud)
    this.group.visible = false
  }

  emit(center: T.Vector3, normal: T.Vector3, material: Substance, size: number) {
    this.age = 0
    this.size = size
    this.group.position.copy(center)
    this.group.visible = true
    this.streaks.count = material==='foliage' ? 0 : material==='wood' ? 18 : material === 'metal' ? this.speeds.length : 72
    this.tint.setHex(sparks[material]).multiplyScalar(1.7)
    for (let i=0;i<this.streaks.count;i++) {
      const speed = this.speeds[i]!
      speed.set(jitter(),jitter(),jitter()).normalize()
      speed.addScaledVector(normal,.85).multiplyScalar((.45+Math.random())*size*5)
      speed.y += material === 'stone' ? 3 : 1
      this.streaks.setColorAt(i, i%3===0 ? whiteSpark : this.tint)
    }
    if (this.streaks.instanceColor) this.streaks.instanceColor.needsUpdate = true
    this.cloud.visible = material !== 'glass' && material!=='foliage'
    if (!this.cloud.visible) return
    this.cloud.material.color.setHex(material==='wood' ? 0xb88c62 : material === 'stone' ? 0xe4caae : 0x9eacb6)
    for (let i=0;i<this.offsets.count;i++) {
      this.axis.set(jitter(),jitter()+.16,jitter()).addScaledVector(normal,.38)
      this.offsets.setXYZ(i,this.axis.x,this.axis.y,this.axis.z)
    }
    this.offsets.needsUpdate = true
  }

  update(dt: number) {
    if (!this.group.visible) return
    const t = this.age += dt
    this.streaks.visible = t * sparkDecay < 1
    this.group.visible = this.streaks.visible || (this.cloud.visible && t < dustLife)
    if (this.cloud.visible) {
      this.cloud.scale.setScalar(Math.sqrt(t)*1.59*this.size)
      this.cloud.material.size = (.72+3.6*t)*this.size
      this.cloud.material.opacity = Math.max(0,1-t/dustLife)*.56
    }
    if (!this.streaks.visible) return
    for (let i=0;i<this.streaks.count;i++) {
      const speed = this.speeds[i]!
      const life = Math.max(0,1-t*(sparkDecay+(i%7)*.34))
      const p = this.particle
      p.position.copy(speed).multiplyScalar(t)
      p.position.y -= 6*t*t
      this.axis.copy(speed)
      this.axis.y -= 12*t
      p.quaternion.setFromUnitVectors(up,this.axis.normalize())
      p.scale.set(.018,(.12+.082*(i%6))*life,.018).multiplyScalar(this.size*life)
      p.updateMatrix()
      this.streaks.setMatrixAt(i,p.matrix)
    }
    this.streaks.instanceMatrix.needsUpdate = true
  }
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
  private trails = Array.from({length:4},()=>new ImpactTrail(this.glow))
  private secondary = Array.from({length:3},()=>new ImpactTrail(this.glow))
  private nextSecondary = 0
  private cooldown = 0
  private nextTrail = 0
  private particle = new T.Object3D()
  private center = new T.Vector3()
  private size = 1
  private age = 2
  private reduced = false

  constructor(scene: T.Scene) {
    this.repaired.frustumCulled = false
    this.group.add(...this.bolts,...this.rings,this.cracks,this.flash,this.muzzle)
    for (const trail of [...this.trails,...this.secondary]) scene.add(trail.group)
    // Keep the light count stable so firing does not recompile the whole scene.
    scene.add(this.group, this.light, this.repaired)
    this.clear()
  }

  repair(parts: Part[]) {
    const outline = this.repaired
    outline.count = Math.min(parts.length,outline.instanceMatrix.count)
    for (let i=0;i<outline.count;i++) {
      const part = parts[parts.length-1-i]!
      this.particle.scale.set(...part.size)
      outline.setMatrixAt(i,this.particle.matrix.makeRotationFromQuaternion(orientation(part))
        .scale(this.particle.scale).setPosition(...part.center))
    }
    outline.instanceMatrix.needsUpdate = true
    outline.material.opacity = .88
    outline.visible = outline.count > 0
  }

  cascade(parts:Part[],eye:T.Vector3) {
    if(parts.length<2 || this.cooldown>0) return
    // Sample a second break away from the first hit. Limit the extra burst rate
    // independently so dragging across a lattice cannot erase the pulse trails.
    const part=parts[parts.length-1]!
    const source=new T.Vector3(...part.center)
    const normal=eye.clone().sub(source)
    const distance=normal.length()
    if(distance<2 || distance>185) return
    this.cooldown=.11
    this.secondary[this.nextSecondary]!.emit(source,normal.normalize(),part.material,
      T.MathUtils.clamp(distance*.027,.34,1.65))
    this.nextSecondary=(this.nextSecondary+1)%this.secondary.length
  }

  private boltWidth=1
  private handShot=false
  private end=new T.Vector3()
  get palmActive() { return this.handShot && this.group.visible && this.bolts[0]!.visible }

  // During flight only the origin follows the glove. Keep the physics hit
  // fixed even if the player turns or changes view before the flash fades.
  placeBolt(start:T.Vector3) {
    this.muzzle.position.copy(start)
    for(const bolt of this.bolts) {
      bolt.position.lerpVectors(start,this.end,.5)
      bolt.lookAt(this.end)
      bolt.scale.z = start.distanceTo(this.end)
    }
  }

  emit(start: T.Vector3, hit: Impact, reduced: boolean, hand=false) {
    this.repaired.visible = false
    this.reduced = reduced
    this.age = 0
    this.group.visible = true
    this.size = T.MathUtils.clamp(hit.distance*.066,.64,3.2) * (hit.strength ?? 1)
    const { part, point, normal } = hit
    const material = part?.material
    this.center.copy(point).addScaledVector(normal,.09)
    this.boltWidth=(hit.strength??1)>1?2.8:1
    const pulse = !hit.weapon || hit.weapon === 'pulse'
    const shot = pulse || hit.weapon==='rail' || hit.weapon==='arc' || hit.weapon==='nova'
    this.muzzle.visible = shot && !hit.wave
    for(const bolt of this.bolts) bolt.visible = pulse
    this.handShot=hand && pulse
    this.end.copy(point)
    this.placeBolt(start)
    this.flash.position.copy(this.center)
    const color=colors[hit.weapon ?? 'pulse']
    this.muzzle.material.color.setHex(color)
    this.rings[0]!.material.color.setHex(color)
    this.flash.material.color.setHex(material==='stone'?0xffd6ac:color)
    this.light.color.setHex(color)
    this.light.position.copy(this.center).addScaledVector(normal,1.15)
    for(const ring of this.rings) {
      ring.visible = !!part
      ring.position.copy(this.center)
      ring.quaternion.setFromUnitVectors(forward,normal)
    }
    this.rings[1]!.material.color.setHex(material ? sparks[material] : 0xffffff)
    this.cracks.visible = material === 'glass'
    this.cracks.position.copy(this.center)
    this.cracks.quaternion.copy(this.rings[0]!.quaternion)
    if (material) {
      this.trails[this.nextTrail]!.emit(this.center, normal, material, this.size)
      this.nextTrail = (this.nextTrail + 1) % this.trails.length
    }
    this.flash.visible = shot && !!part && !reduced
    this.update(0)
  }

  reduceMotion() {
    if (this.reduced || !this.group.visible) return
    this.reduced = true
    this.flash.visible = false
    this.update(0)
  }

  update(dt: number) {
    this.cooldown=Math.max(0,this.cooldown-dt)
    for (const trail of this.secondary) trail.update(dt)
    for (const trail of this.trails) trail.update(dt)
    if (this.repaired.visible) {
      this.repaired.material.opacity -= dt*2.6
      if (this.repaired.material.opacity <= 0) this.repaired.visible = false
    }
    if(!this.group.visible) return
    const t = this.age += dt
    if (t > .33) {
      this.group.visible = false
      this.light.intensity = 0
      return
    }
    const duration = this.reduced ? .09 : .18
    const pulse = Math.max(0,1-t/duration)
    const size = this.size
    this.muzzle.visible &&= !this.reduced && t < .12
    this.muzzle.scale.setScalar(.3 + .28*pulse)
    this.muzzle.material.opacity = pulse*pulse
    this.bolts.forEach((bolt,i) => {
      bolt.visible &&= pulse > 0
      bolt.scale.x = bolt.scale.y = (.012+.05*i) * (pulse+.15) * this.boltWidth
      bolt.material.opacity = pulse*(i === 0 ? 1 : .42)
    })
    this.flash.scale.setScalar((1.55 + t * 14)*size)
    this.flash.material.opacity = pulse
    this.light.intensity = this.flash.visible ? 46*pulse : 0
    this.rings.forEach((ring,i) => {
      ring.scale.setScalar(size*(.17+Math.sqrt(t*4)*(1.33-i*.46)))
      ring.material.opacity = Math.max(0,1-t*3) * (this.reduced ? .32 : 1)
    })
    this.cracks.scale.setScalar(size*(.42+t*3.6))
    this.cracks.material.opacity = Math.max(0,1-t*4)
  }

  clear() {
    this.cooldown=0
    for (const trail of this.secondary) trail.group.visible=false
    for (const trail of this.trails) trail.group.visible = false
    this.repaired.visible = false
    this.group.visible = false
    this.light.intensity = 0
  }
}
