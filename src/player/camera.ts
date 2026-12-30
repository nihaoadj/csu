import RAPIER from '@dimforge/rapier3d-compat'
import { PerspectiveCamera, Vector3, MathUtils } from 'three'
import { PLAYER } from '../physics/world'
import { trace, traceAim } from './aim'

const lens = new RAPIER.Ball(.15)
const upright = { x: 0, y: 0, z: 0, w: 1 }
// Frame the entrance from the plaza without steering the lens as a pane breaks.
const framingDistance = 58

export class CameraRig {
  third = true
  private reach = 1
  private dip = 0
  private view = new Vector3()
  readonly muzzle = new Vector3()
  private right = new Vector3()
  private ray = new Vector3()
  private offset = new Vector3()

  constructor(readonly camera: PerspectiveCamera) {}

  toggle() { this.third = !this.third }
  reset() {
    this.third = true
    this.reach = 1
    this.dip = 0
  }

  update(world: RAPIER.World, eye: Vector3, dir: Vector3, dt: number, framing:'armor'|'mascot'|'welcome'|'hero'='armor',swingSpeedY?:number) {
    const { camera, right, ray, offset, muzzle } = this
    right.set(-dir.z, 0, dir.x).normalize()
    // Orbit the third-person lens down toward the roofs on a dive. Keep the
    // actual aim ray independent so switching views never steers the player.
    const slope=swingSpeedY===undefined?0:.36-MathUtils.clamp(swingSpeedY*.006,-.11,.14)
    this.dip=this.third?MathUtils.damp(this.dip,slope,5,dt):0
    const tilt=this.dip*(1-MathUtils.smoothstep(Math.abs(dir.y),.22,.75))
    const view=this.view.copy(dir).applyAxisAngle(right,-tilt)
    camera.position.copy(eye)
    if (this.third) {
      const welcome=framing==='welcome'
      const distance=framing==='hero'?4.49+tilt*1.7:welcome?4.6:framing==='mascot'?3.52:2.10
      const side = Math.min(welcome?1.7:framing==='mascot'?1.31:framing==='hero'?1.16-tilt*1.27:.92, distance*.27 * camera.aspect)
      // Lift along the screen's up axis when looking down, clear of the helmet.
      const lift = .205 + Math.max(0, -dir.y) * 1.1
      offset.crossVectors(right,view).multiplyScalar(lift).addScaledVector(view,-distance).addScaledVector(right,side)
      if(welcome) offset.y=-.13
      offset.y = Math.max(-1.32, offset.y)
      const wall = world.castShape(eye, upright, offset, lens, .01, 1, true, undefined, PLAYER)
      const available = wall?.time_of_impact ?? 1
      this.reach = Math.min(available, MathUtils.damp(this.reach, available, 12, dt))
      camera.position.addScaledVector(offset, this.reach)
    }
    ray.copy(eye).addScaledVector(view, framingDistance)
    if(framing==='welcome') ray.y=eye.y+(camera.aspect<1?-.075:.034)*framingDistance
    camera.lookAt(ray)
    camera.updateMatrixWorld()
    if (this.third) {
      const target = trace(world, eye, dir)
      ray.subVectors(target.point, camera.position).normalize()
    } else {
      ray.copy(dir)
    }
    muzzle.copy(eye).addScaledVector(right,.22)
    muzzle.y -= .17
    return traceAim(world, camera.position, ray, muzzle)
  }

  get showBody() { return this.third && this.reach > .37 }
}
