import RAPIER from '@dimforge/rapier3d-compat'
import { Quaternion, Vector3 } from 'three'
import { PLAYER, type Physics } from '../physics/world'
import type { Part } from '../world/campus'
import type { Impact } from './pulse'

type Detach = (part: Part, hit: Impact) => void
const up = new Vector3(0,1,0)
const identity = new Quaternion()

export function eachPart(physics: Physics, point: Vector3, shape: RAPIER.Shape,
  visit: (part: Part, collider: RAPIER.Collider) => void, rotation = identity) {
  // Rapier traversal order changes as debris moves. Keep tie breaks and
  // material combo multipliers stable across resets.
  const found: { part:Part; collider:RAPIER.Collider }[]=[]
  physics.world.intersectionsWithShape(point,rotation,shape,collider => {
    const part = physics.byHandle.get(collider.handle)
    if (part) found.push({part,collider})
    return true
  },undefined,PLAYER)
  found.sort((a,b)=>a.part.id<b.part.id ? -1 : a.part.id>b.part.id ? 1 : 0)
  for (const {part,collider} of found) visit(part,collider)
}

// Start at the muzzle-confirmed contact. Charge increases both width and reach.
export function rail(physics: Physics, hit: Impact, muzzle: Vector3, charge: number, detach: Detach) {
  hit.strength = .9 + charge*.75
  hit.power = charge
  if (!hit.part) return
  const axis = hit.point.clone().sub(muzzle).normalize()
  const length = Math.max(0,Math.min(11+charge*56,180-hit.distance))
  const radius = 1.15+charge*3.75
  hit.end = hit.point.clone().addScaledVector(axis,length)
  const center = hit.point.clone().lerp(hit.end,.5)
  detach(hit.part,hit)
  eachPart(physics,center,new RAPIER.Cylinder(length/2,radius),part=>detach(part,hit),
    new Quaternion().setFromUnitVectors(up,axis))
}

// Spread along the surface, with a bias toward conductive elements. Only
// existing colliders can relay an arc. Every branch has a finite jump length.
export function arc(physics: Physics, hit: Impact, detach: Detach) {
  hit.strength = .84
  if (!hit.part) return
  const candidates: { part: Part; point: Vector3 }[] = []
  const nodes = [hit.point]
  const links: [Vector3,Vector3][] = []
  hit.links=links
  eachPart(physics,hit.point,new RAPIER.Ball(14),(part,collider)=>{
    if (part===hit.part) return
    const projection = collider.projectPoint(hit.point,true)
    if (projection) candidates.push({part,point:new Vector3().copy(projection.point)})
  })
  detach(hit.part,hit)
  for (let jump=0;jump<11;jump++) {
    let best=0
    let target: typeof candidates[number] | undefined
    let start=nodes[0]!
    for (const candidate of candidates) {
      let closest = Infinity
      let from = start
      for (const node of nodes) {
        const d = candidate.point.distanceToSquared(node)
        if (d < closest) { closest=d; from=node }
      }
      if (closest<1 || closest>49) continue
      const weight = closest*(candidate.part.material==='metal'?1.45:1)
      if (weight>best) { target=candidate; best=weight; start=from }
    }
    if (!target) break
    links.push([start.clone().addScaledVector(hit.normal,.32),target.point.clone().addScaledVector(hit.normal,.32)])
    nodes.push(target.point)
  }
  const field = new RAPIER.Ball(3.1)
  for (const point of nodes) {
    const local = {...hit,point}
    eachPart(physics,point,field,part=>detach(part,local))
  }
}

const waves = [[.42,5],[.62,10],[.84,16]] as const
export class Nova {
  private seed?: Impact
  private age = 0
  private index = 0

  clear() { this.seed=undefined }

  plant(hit:Impact,detach:Detach) {
    hit.strength=.6
    if (!hit.part) return
    this.seed=hit
    this.index=this.age=0
    detach(hit.part,hit)
  }

  // Keep the seed in world coordinates even when the shooter turns or switches.
  advance(dt:number, physics:Physics, serial:number, detach:Detach) {
    const seed=this.seed
    if (!seed || seed.round!==serial) return
    this.age+=dt
    const wave=waves[this.index]
    if (!wave || this.age<wave[0]) return
    const hit:Impact={...seed,wave:wave[1],strength:1.15+this.index*.28,part:undefined}
    eachPart(physics,hit.point,new RAPIER.Ball(wave[1]),part=>{
      hit.part ??= part
      detach(part,hit)
    })
    if (++this.index===waves.length) this.clear()
    return hit
  }
}
