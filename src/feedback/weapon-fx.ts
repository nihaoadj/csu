import * as T from 'three'
import type { Impact } from '../weapons/pulse'
import { fieldRadius } from '../weapons/gravity'

const options = { transparent: true, depthWrite: false }
const forward = new T.Vector3(0,0,1)
const amber = 0xff7924
const violet = 0xcfa0ff

export class WeaponFX {
  private beam = new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial(options))
  private field = [1,.93,.73].map(r => new T.Mesh(new T.RingGeometry(r-.016,r,64),
    new T.MeshBasicMaterial({ ...options, color: violet, side:T.DoubleSide })))
  private heat = Array.from({length:22},() => new T.Mesh(new T.TorusGeometry(1,.085,5,24),
    new T.MeshBasicMaterial({ ...options, color:amber })))
  private cursor = 0
  private time = 0

  constructor(scene: T.Scene) {
    scene.add(this.beam,...this.field,...this.heat)
    this.clear()
  }

  mark(hit: Impact) {
    const spot = this.heat[this.cursor]!
    this.cursor = (this.cursor+1)%this.heat.length
    spot.visible = true
    spot.position.copy(hit.point).addScaledVector(hit.normal,.05)
    spot.quaternion.setFromUnitVectors(forward,hit.normal)
    spot.scale.setScalar(T.MathUtils.clamp(hit.distance*.007,.13,.64))
    spot.material.opacity = .93
  }

  update(dt: number) {
    this.time += dt
    for (const spot of this.heat) {
      if (!spot.visible) continue
      spot.material.opacity -= dt*1.1
      spot.visible = spot.material.opacity > 0
    }
  }

  show(start: T.Vector3, contact: Impact, focus: T.Vector3, held: number, reduced: boolean) {
    const cutting = contact.weapon === 'cutter'
    const end = cutting ? contact.point : focus
    this.beam.visible = cutting || !!held
    this.beam.material.color.setHex(cutting ? amber : violet)
    this.beam.material.opacity = reduced ? .64 : .92
    this.beam.position.lerpVectors(start,end,.5)
    this.beam.lookAt(end)
    this.beam.scale.set(.025,.025,start.distanceTo(end))
    for(const [i,ring] of this.field.entries()) {
      ring.visible = !cutting
      if (cutting) continue
      ring.position.copy(focus)
      ring.lookAt(start)
      const phase = reduced ? i/3 : (this.time*.74+i/3)%1
      ring.scale.setScalar(held ? 1.5-phase*.55 : Math.min(1.3,fieldRadius*7/contact.distance))
      ring.material.opacity = held ? .84-phase*.54 : .6
    }
  }

  stop() {
    this.beam.visible = false
    for (const ring of this.field) ring.visible = false
  }

  clear() {
    this.stop()
    for (const spot of this.heat) spot.visible = false
  }
}
