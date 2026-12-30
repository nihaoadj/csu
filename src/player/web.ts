import {MathUtils,Vector3} from 'three'
import type {Physics} from '../physics/world'
import {trace,type Aim} from './aim'

const maxSpan=92
const gravity=22
const maxSpeed=38
const takeUpSpeed=19
const maxLength=32

// Cast only on a new shot or a timed hand-off. Every candidate must be the
// first physical surface along its ray, including when the camera can see
// over a wall. A clear high hit always takes precedence over assisted aim.
export function findWeb(physics:Physics,from:Vector3,direction:Vector3,hit?:Aim,previous?:Aim) {
  const valid=(a:Aim)=>{
    const distance=from.distanceTo(a.point)
    return a.collider && physics.byHandle.has(a.collider.handle) && distance>4 && distance<=maxSpan &&
      a.point.y>from.y+2 && (!previous || previous.point.distanceToSquared(a.point)>100)
  }
  const direct=hit && valid(hit)?hit:undefined
  if(direct && direct.point.y-from.y>Math.min(16,from.distanceTo(direct.point)*.42)) return direct
  const yaw=Math.atan2(direction.x,-direction.z)
  const ray=new Vector3()
  let best=direct,score=-Infinity
  for(const angle of [0,-.32,.32,-.7,.7,-1.12,1.12]) {
    const x=Math.sin(yaw+angle),z=-Math.cos(yaw+angle)
    for(const rise of [.35,.5,.68,1.1,1.95]) {
      ray.set(x,rise,z).normalize()
      const aim=trace(physics.world,from,ray,maxSpan)
      if(!valid(aim)) continue
      const d=aim.point.distanceTo(from)
      const h=aim.point.y-from.y
      const quality=Math.min(h,32)-.25*Math.abs(d-31)-8*Math.abs(angle)+4*ray.dot(direction)
      if(quality>score) {
        score=quality
        best=aim
      }
    }
  }
  return best
}

export class WebSwing {
  tension=0
  active=false
  links=0
  time=0
  private length=0
  private limit=0
  private toward=new Vector3()
  private offset=new Vector3()

  clear() {
    this.active=false
    this.links=this.tension=this.time=0
  }

  attach(point:Vector3,position:Vector3,v:Vector3,airborne=false) {
    this.time=0
    this.links++
    this.length=position.distanceTo(point)
    // Only take up the excess line during entry. Thereafter the strand
    // keeps its length so gravity carries the player back past the pivot.
    this.limit=MathUtils.clamp(point.y-3.5,4,Math.min(maxLength,this.length))
    this.tension=1
    const toward=this.toward.subVectors(point,position)
    toward.y=0
    toward.normalize()
    if(!this.active && !airborne) {
      v.addScaledVector(toward,12)
      v.y=MathUtils.clamp(this.length*.33,10,18)
    } else {
      // A new web catches existing momentum without resetting the flight.
      if(v.y<0) v.y*=.55
      v.addScaledVector(toward,MathUtils.clamp(14-v.dot(toward),0,4))
    }
    this.active=true
  }

  // Guide a head-on approach along an actual facade. There is no steering
  // assist when the web is attached to a free beam with open air below it.
  bank(physics:Physics,from:Vector3,v:Vector3,wish:Vector3) {
    const dir=this.offset.set(v.x,0,v.z)
    const speed=dir.length()
    if(speed<3) {
      if(!wish.lengthSq()) return
      dir.copy(wish)
    }
    const wall=trace(physics.world,from,dir.normalize(),Math.min(14,4+speed*.42))
    if(!wall.collider || Math.abs(wall.normal.y)>.32) return
    const n=wall.normal
    n.y=0
    n.normalize()
    const inward=-v.dot(n)
    const gap=from.distanceTo(wall.point)
    if(!wish.lengthSq()) {
      if(inward>4 && gap<8) {
        v.addScaledVector(n,inward*1.7)
        v.y=Math.max(v.y,Math.min(12,inward*.5))
      }
      return
    }
    const lateral=v.x*n.z-v.z*n.x
    const steer=wish.x*n.z-wish.z*n.x
    const sign=Math.sign(Math.abs(steer)>.48?steer:lateral)||1
    if(wish.dot(n)<-.35) {
      // Aim the next strand along the wall instead of at another pane
      // directly above a blocked capsule.
      wish.set(n.z*sign,0,-n.x*sign)
      if(speed<6 && gap<3) {
        v.addScaledVector(n,8).addScaledVector(wish,12)
        v.y=Math.max(v.y,7)
        return
      }
    }
    if(inward<2) return
    const remaining=Math.min(inward,Math.max(-4,(gap-6)*1.32))
    const slide=sign*Math.sqrt(Math.max(0,speed*speed-remaining*remaining))
    v.x=slide*n.z-remaining*n.x
    v.z=-slide*n.x-remaining*n.z
  }

  swing(dt:number,position:Vector3,v:Vector3,wish:Vector3,anchor?:Aim) {
    this.time+=dt
    v.y-=gravity*dt
    if(!anchor) {
      this.tension=0
      v.addScaledVector(wish,dt*10).clampLength(0,maxSpeed)
      return
    }
    const {toward,offset}=this
    toward.subVectors(anchor.point,position).normalize()
    // Project player input onto the tangent plane, preserving the other
    // components of momentum when steering around the anchor.
    wish.addScaledVector(toward,-wish.dot(toward))
    const reeling=this.length>this.limit
    if(reeling) wish.y=Math.max(0,wish.y)
    v.addScaledVector(wish,dt*20).clampLength(0,maxSpeed)
    // A long shallow launch crosses the plaza before the line is taut.
    // Ease into the first arc rather than dragging the capsule on the ground.
    if(reeling) v.y=Math.max(v.y,Math.min(7,(5.5-position.y)*2.5))
    this.length=Math.max(this.limit,this.length-takeUpSpeed*dt)
    offset.subVectors(position,anchor.point).addScaledVector(v,dt)
    const distance=offset.length()
    this.tension=MathUtils.clamp(1-(this.length-distance)/2.4,0,1)
    // Correct only the forbidden outward displacement. Rapier clips this
    // velocity against solid objects and writes back the realised velocity.
    if(distance>this.length) {
      v.addScaledVector(offset,(this.length-distance)/(distance*dt)).clampLength(0,maxSpeed)
    }
  }
}
