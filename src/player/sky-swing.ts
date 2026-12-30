import RAPIER from '@dimforge/rapier3d-compat'
import {MathUtils,Vector3} from 'three'
import {PLAYER,type Physics} from '../physics/world'
import {flightCeiling,type Player} from './controller'

const gravity=26 // m/s²
const span=32 // m
const cruise=18 // m/s horizontally
const catchSpeed=19 // m/s downwards, about 47° at cruise speed
const down=new Vector3(0,-1,0)

type Phase='idle'|'launch'|'flight'|'swing'|'released'

// Only sample the departure corridor on takeoff. The extra headroom covers
// the ballistic drop and the vertical depth of the first arc. The capsule
// still sweeps the whole path, including obstacles missed by these rays.
function launchApex(world:RAPIER.World,position:Vector3,heading:Vector3) {
  const ray=new RAPIER.Ray({x:0,y:flightCeiling,z:0},down)
  let apex=Math.max(position.y+25,32)
  for(let d=12;d<=112;d+=4) {
    ray.origin.x=position.x+heading.x*d
    ray.origin.z=position.z+heading.z*d
    const roof=world.castRay(ray,flightCeiling,true,undefined,PLAYER)
    if(roof) apex=Math.max(apex,flightCeiling-roof.timeOfImpact+24)
  }
  return Math.min(flightCeiling-5,apex)
}

// Sky knots are temporary points in space. Only the surface web has an Aim
// and a collider, so shooting a knot never damages an arbitrary part.
export class SkySwing {
  phase:Phase='idle'
  links=0
  private world?:RAPIER.World
  private pivot=new Vector3()
  private radial=new Vector3()
  private heading=new Vector3()
  private side=new Vector3()
  private sweep=new Vector3()
  private expected=new Vector3()
  private checked=false
  private length=span
  private entryHeight=0
  private launchTime=0
  private ray=new RAPIER.Ray(new Vector3(),new Vector3())

  get active() { return this.phase!=='idle' }
  get point() { return this.phase==='launch'||this.phase==='swing'?this.pivot:undefined }

  clear() {
    this.phase='idle'
    this.world=undefined
    this.links=0
    this.checked=false
  }

  release() {
    if(this.active) this.phase='released'
  }

  start(physics:Physics,player:Player,v:Vector3,moving:boolean) {
    const {position,yaw}=player
    const heading=this.heading.set(-Math.sin(yaw),0,-Math.cos(yaw))
    const launch=player.grounded || (!this.active && position.y<10)
    this.world=physics.world
    this.phase='flight'
    if(!launch) {
      if(!moving) v.copy(heading).multiplyScalar(cruise).setY(player.verticalSpeed)
      return
    }
    this.checked=false
    const apex=launchApex(this.world,position,heading)
    v.copy(heading).multiplyScalar(cruise)
    v.y=Math.sqrt(2*gravity*Math.max(0,apex-position.y))
    // A brief launch strand opens into a free leap before the first catch.
    this.pivot.copy(position).addScaledVector(heading,24).setY(apex+12)
    this.launchTime=.62
    if(this.visible(position)) this.phase='launch'
  }

  private visible(p:Vector3) {
    const line=this.radial.subVectors(this.pivot,p)
    const length=line.length()
    this.ray.origin=p
    this.ray.dir=line.normalize()
    return !this.world!.castRay(this.ray,length,true,undefined,PLAYER)
  }

  private catchLine(p:Vector3,v:Vector3) {
    const speed=v.length()
    const flat=Math.hypot(v.x,v.z)
    if(flat<1) return
    // Choose the pivot perpendicular to incoming velocity. The line is
    // already taut at contact, so there is no radial impulse or reeling.
    const cosine=flat/speed
    this.length=Math.min(span,(p.y-2)/Math.max(.01,1-cosine))
    if(this.length<6) return
    this.pivot.set(v.x,0,v.z).multiplyScalar(-this.length*v.y/(speed*flat))
      .setY(this.length*cosine).add(p)
    if(!this.visible(p)) return
    this.entryHeight=p.y
    this.links++
    this.phase='swing'
  }

  private arc(dt:number,p:Vector3,v:Vector3) {
    const {radial,side,heading,length}=this
    radial.subVectors(p,this.pivot).normalize()
    // Half gravity kick, exact great-circle drift, half kick. Parallel
    // transport the tangent velocity so projection never drains momentum.
    const kick=gravity*dt*.5
    v.y-=kick
    v.addScaledVector(radial,-radial.dot(v))
    side.crossVectors(radial,v).normalize()
    v.applyAxisAngle(radial,side.dot(heading)*dt*.72)
    const speed=v.length()
    const angle=speed*dt/length
    const c=Math.cos(angle),s=Math.sin(angle)
    side.copy(v)
    v.multiplyScalar(c).addScaledVector(radial,-speed*s)
    radial.multiplyScalar(c).addScaledVector(side,s/Math.max(speed,1e-6))
    v.y-=kick
    v.addScaledVector(radial,-radial.dot(v))
    this.expected.copy(this.pivot).addScaledVector(radial,length)
    if(v.y>0 && this.expected.y>=this.entryHeight) this.phase='flight'
  }

  private drift(dt:number,p:Vector3,v:Vector3,forward:number,right:number) {
    if(this.phase!=='released') {
      const speed=Math.hypot(v.x,v.z)
      const target=cruise+(forward>0?6*forward:5*forward)
      const flat=speed+MathUtils.clamp(target-speed,-6*dt,6*dt)
      const turn=Math.atan2(this.heading.x*v.z-this.heading.z*v.x,
        v.x*this.heading.x+v.z*this.heading.z)
      const yaw=Math.atan2(v.x,v.z)+MathUtils.clamp(turn,-1.65*dt,1.65*dt)
      v.x=flat*Math.sin(yaw)
      v.z=flat*Math.cos(yaw)
    } else if(forward || right) {
      v.addScaledVector(this.heading,dt*8)
    }
    v.y-=gravity*dt*.5
    this.expected.copy(p).addScaledVector(v,dt)
    v.y-=gravity*dt*.5
  }

  step(dt:number,player:Player,v:Vector3,right:number,forward:number) {
    const {position:p,yaw}=player
    if(this.checked && this.expected.distanceToSquared(p)>.0001) {
      // Player.step wrote the clipped displacement back into sweep.
      // Drop the strand instead of correcting through a wall on the next tick.
      v.copy(this.sweep)
      this.release()
    }
    if(player.grounded && v.y<=.01) {
      this.clear()
      v.setScalar(0)
      return
    }
    const along=this.phase==='released'?forward:1
    const s=Math.sin(yaw),c=Math.cos(yaw)
    this.heading.set(right*c-along*s,0,-right*s-along*c).normalize()
    if(this.phase==='launch') {
      this.launchTime-=dt
      if(this.launchTime<=0 || !this.visible(p)) this.phase='flight'
    } else if(this.phase==='swing' && !this.visible(p)) this.release()
    // Reserve some of the remaining drop for the pendulum on a low catch.
    // A near-zero descent at the apex would detach again one tick later.
    const threshold=MathUtils.clamp(Math.sqrt(gravity*Math.max(0,p.y-2)),8,catchSpeed)
    if(this.phase==='flight' && v.y<=-threshold) this.catchLine(p,v)
    if(this.phase==='swing') this.arc(dt,p,v)
    else this.drift(dt,p,v,forward,right)
    if(this.expected.y>flightCeiling) {
      this.expected.y=flightCeiling
      v.y=0
    }
    this.checked=true
    // The capsule travels along the chord. Keep the instantaneous tangent
    // separately for a release between ticks or a switch to the surface web.
    return this.sweep.subVectors(this.expected,p).divideScalar(dt)
  }
}
