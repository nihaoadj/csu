import { Vector3 } from 'three'

// Interpolate rays, not surface points. A hole may suddenly move the endpoint far behind the wall.
const range = 180
const spacing = .06

export class Cutter {
  private lastOrigin = new Vector3()
  private lastDirection = new Vector3()
  private origin = new Vector3()
  private direction = new Vector3()
  private next = new Vector3()
  private sweeping = false

  clear() { this.sweeping = false }

  sweep(muzzle: Vector3, point: Vector3, visit: (origin: Vector3, direction: Vector3) => void) {
    const next = this.next.subVectors(point,muzzle).normalize()
    if (this.sweeping) {
      const travel = this.lastOrigin.distanceTo(muzzle) + range * this.lastDirection.distanceTo(next)
      const samples = Math.ceil(travel / spacing)
      for (let i=1; i<samples; i++) {
        this.origin.lerpVectors(this.lastOrigin,muzzle,i/samples)
        this.direction.lerpVectors(this.lastDirection,next,i/samples).normalize()
        visit(this.origin,this.direction)
      }
    }
    visit(muzzle,next)
    this.lastOrigin.copy(muzzle)
    this.lastDirection.copy(next)
    this.sweeping = true
  }
}
