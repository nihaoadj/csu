import { Box3, Vector3, type Quaternion } from 'three'
import { orientation, type Part } from '../world/campus'

interface Zone { part: Part; bounds: Box3; inverse?: Quaternion }
const cell = 16
const key = (x:number,z:number) => x*10000+z

export class Parts {
  private gone = new Set<Part>()
  private pending = new Map<Part, number>()
  private zones = new Map<number,Zone[]>()
  private local = new Vector3()
  private wings = new Map<string,number>()
  private bridges = new Map<string,Part[]>()
  private attached = new Map<string,Part[]>()
  private removed = new Map<string,number>()

  constructor(parts: Part[]) {
    const ids = new Set(parts.map(p=>p.id))
    for (const part of parts) {
      if (part.support) {
        if (!ids.has(part.support)) throw new Error('缺少支承部件 '+part.support)
        const items = this.attached.get(part.support) ?? []
        items.push(part)
        this.attached.set(part.support,items)
      }
      const wing=part.id.split('.')[0]!
      if (/^[ABCD]$/.test(wing) && !part.id.includes('.classroom.')) {
        this.wings.set(wing,(this.wings.get(wing)??0)+1)
      }
      if (['AB','BC','CD'].includes(wing)) {
        for (const end of wing) {
          const links=this.bridges.get(end)??[]
          links.push(part)
          this.bridges.set(end,links)
        }
      }
      const center = new Vector3(...part.center)
      const size = new Vector3(...part.size)
      const zone: Zone = { part, bounds: new Box3().setFromCenterAndSize(center,size) }
      if (part.yaw || part.roll) zone.inverse = orientation(part).invert()
      // Insert all cells reachable by a pulse, even across a tile boundary.
      const radius = size.length()/2 + 3.2
      for (let x=Math.floor((center.x-radius)/cell);x<=Math.floor((center.x+radius)/cell);x++) {
        for (let z=Math.floor((center.z-radius)/cell);z<=Math.floor((center.z+radius)/cell);z++) {
          const k = key(x,z)
          if (!this.zones.has(k)) this.zones.set(k,[])
          this.zones.get(k)!.push(zone)
        }
      }
    }
  }
  get count() { return this.gone.size }

  detach(part: Part) {
    if (!this.gone.has(part)) this.pending.set(part,0)
  }

  hit(target: Part, point: Vector3) {
    if (this.gone.has(target)) return
    this.pending.set(target, 0)
    const nearby = this.zones.get(key(Math.floor(point.x/cell),Math.floor(point.z/cell)))
    for (const {part, bounds, inverse} of nearby ?? []) {
      if (part === target || this.gone.has(part)) continue
      if (target.material === 'glass' && part.material !== 'glass') continue
      if (target.material === 'foliage' && part.material !== 'foliage') continue
      if (target.material === 'wood' && part.material !== 'foliage') continue
      this.local.copy(point)
      if (inverse) {
        const [x,y,z] = part.center
        this.local.sub({x,y,z}).applyQuaternion(inverse).add({x,y,z})
      }
      const distance = bounds.distanceToPoint(this.local)
      if (distance > (target.material === 'glass' ? 1.55 : target.material==='foliage' ? .8 : 3.2)) continue
      const delay = .045 + distance * .046
      if ((this.pending.get(part) ?? Infinity) > delay) this.pending.set(part, delay)
    }
  }

  advance(dt: number) {
    const detached: Part[] = []
    for (const [part, time] of this.pending) {
      if (time > dt) {
        this.pending.set(part, time - dt)
        continue
      }
      this.gone.add(part)
      this.pending.delete(part)
      detached.push(part)
      for(const child of this.attached.get(part.id) ?? []) this.detach(child)
      const wing = part.id.split('.')[0]
      if (wing && this.wings.has(wing) && !part.id.includes('.classroom.')) {
        const n=(this.removed.get(wing)??0)+1
        this.removed.set(wing,n)
        if(n===this.wings.get(wing)) {
          for(const link of this.bridges.get(wing)??[]) this.detach(link)
        }
      }
    }
    return detached
  }

  reset() {
    this.removed.clear()
    this.pending.clear()
    const restore = [...this.gone]
    this.gone.clear()
    return restore
  }
}
