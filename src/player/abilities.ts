import RAPIER from '@dimforge/rapier3d-compat'
import {Quaternion, Vector3} from 'three'
import type {Round} from '../core/reset'
import type {Physics} from '../physics/world'
import {impactFor,type Impact} from '../weapons/pulse'
import {eachPart} from '../weapons/special'
import type {Part} from '../world/campus'
import {trace,type Aim} from './aim'
import {Snap,snapRadius} from './snap'
import {SkySwing} from './sky-swing'
import {WebSwing,findWeb} from './web'
import {flightCeiling,type Player} from './controller'
import {isSpecialist,type Character} from './characters'

const recovery={iron:.46,spider:1.2,thanos:2.8}

export class Abilities {
  flying=false
  anchor?:Aim
  charge=0
  private delay={iron:0,spider:0,thanos:0}
  get cooldown() { return isSpecialist(this.id)?this.delay[this.id]:0 }
  flash=0
  missed=0
  private liftOff=0
  private web=new WebSwing()
  private sky=new SkySwing()
  private snap?:Snap
  private nextSearch=0
  private chaining=false
  private velocity=new Vector3()
  private direction=new Vector3()
  private wish=new Vector3()

  constructor(public id:Character) {}
  get skyPhase() { return this.sky.phase }
  get webPoint() { return this.id==='spider'?this.sky.point??this.anchor?.point:undefined }
  get attached() { return !!this.webPoint }
  get verticalSpeed() { return this.velocity.y }
  get ready() { return isSpecialist(this.id)?1-this.cooldown/recovery[this.id]:1 }
  get moving() { return this.flying||this.web.active||this.sky.active }
  get tension() { return this.sky.point?1:this.web.tension }
  get speed() { return this.velocity.length() }
  get links() { return this.sky.active?this.sky.links:this.web.links }
  get snapRadius() { return snapRadius(this.charge) }

  cancelSnap() { this.snap=undefined }

  clear(reset=false) {
    this.anchor=undefined
    this.flying=this.chaining=false
    this.web.clear()
    this.sky.clear()
    if(reset) this.cancelSnap()
    this.velocity.setScalar(0)
    this.liftOff=this.charge=this.flash=this.missed=0
    if(reset) this.delay={iron:0,spider:0,thanos:0}
  }

  startSky(physics:Physics,player:Player) {
    if(this.id!=='spider') return
    this.release('surface')
    this.missed=0
    this.sky.start(physics,player,this.velocity,this.moving)
    this.web.clear()
  }

  release(mode:'surface'|'sky'|'both'='both') {
    if(mode!=='surface') this.sky.release()
    if(mode!=='sky') {
      this.chaining=false
      if(this.id==='spider') this.anchor=undefined
    }
  }

  kickOff() {
    if(!this.attached || this.sky.phase==='launch') return false
    this.release()
    const v=this.velocity
    v.x*=1.13
    v.z*=1.13
    v.y=Math.max(10,v.y+6)
    v.clampLength(0,38)
    return true
  }

  // Holding F plus a direction requests another real surface as the
  // current anchor passes overhead. Without steering the same thread
  // remains attached through both halves of the pendulum.
  connect(physics:Physics,player:Player,right:number,forward:number) {
    if(!this.chaining || this.nextSearch>0) return
    const {position,yaw}=player
    const {anchor,direction}=this
    const s=Math.sin(yaw),c=Math.cos(yaw)
    direction.set(right*c-forward*s,0,-right*s-forward*c).normalize()
    const from=position.clone()
    from.y+=.55
    this.nextSearch=.15
    if(anchor) {
      this.web.bank(physics,from,this.velocity,direction)
      const to=anchor.point.clone().sub(from)
      const hit=trace(physics.world,from,to.clone().normalize(),Math.max(0,to.length()-.75))
      if(hit.collider && hit.collider!==anchor.collider && hit.point.distanceToSquared(anchor.point)>1) this.anchor=undefined
      else if(this.web.time<.52 || !direction.lengthSq() || to.dot(direction)>4) return
    }
    if(!direction.lengthSq()) direction.copy(player.direction)
    const target=findWeb(physics,from,direction,undefined,anchor)
    if(target) this.activate(target,position,physics)
  }

  advance(dt:number) {
    this.flash=Math.max(0,this.flash-dt)
    for(const id of ['iron','spider','thanos'] as const) this.delay[id]=Math.max(0,this.delay[id]-dt)
    this.missed=Math.max(0,this.missed-dt)
    if(this.anchor && !this.anchor.collider?.collisionGroups()) this.anchor=undefined
    this.charge=this.anchor && this.id==='thanos'?Math.min(1,this.charge+dt/2):0
    this.nextSearch-=dt
    const stage=this.snap?.advance(dt)
    if(this.snap?.finished) this.cancelSnap()
    return stage
  }

  activate(aim:Aim|undefined,position:Vector3,physics:Physics) {
    if(!isSpecialist(this.id)) return
    if(this.id==='iron') {
      this.flying=!this.flying
      this.liftOff=this.flying ? .32 : 0
      this.velocity.setScalar(0)
      return
    }
    const valid=aim?.collider && physics.byHandle.has(aim.collider.handle) &&
      (this.id!=='spider' || (aim.point.y>position.y+1 && aim.point.distanceTo(position)>=4))
    if(this.id==='spider' && (valid || !this.sky.active)) {
      this.chaining=true
      this.nextSearch=.15
    }
    if(!valid) {
      this.missed=1
      return
    }
    this.missed=0
    this.anchor=aim
    this.charge=0
    if(this.id==='spider') {
      this.web.attach(aim.point,position,this.velocity,this.sky.active)
      this.sky.clear()
    }
  }

  // Velocity is clipped by the same capsule sweep as walking. A slack rope
  // never pushes outwards. Only the taut radial component is constrained.
  motion(dt:number,player:Player,right:number,forward:number,lift:number) {
    if(!this.moving) return
    if(this.sky.active) return this.sky.step(dt,player,this.velocity,right,forward)
    const {velocity:v,wish,anchor}=this
    const {yaw,position}=player
    const s=Math.sin(yaw),c=Math.cos(yaw)
    wish.set(right*c-forward*s,0,-right*s-forward*c).normalize()
    if(this.flying) {
      wish.multiplyScalar(23)
      wish.y=(lift || (this.liftOff>0?1:0))*13
      this.liftOff=Math.max(0,this.liftOff-dt)
      v.lerp(wish,1-Math.exp(-dt*9))
    } else {
      if(!anchor && player.grounded && v.y<=.01) {
        this.web.clear()
        v.setScalar(0)
        return
      }
      this.web.swing(dt,position,v,wish,anchor)
    }
    v.y=Math.min(v.y,Math.max(0,(flightCeiling-position.y)/dt))
    return v
  }

  strike(aim:Aim,origin:Vector3,physics:Physics,round:Round,detach:(part:Part,hit:Impact)=>void) {
    const {id,anchor}=this
    if(!isSpecialist(id)||this.cooldown>0) return
    const target=anchor??aim
    const hit=impactFor(id==='thanos'?'nova':id==='spider'?'arc':'pulse',round,physics,target,origin)
    if(!hit.part && id!=='iron') {
      this.missed=1
      return
    }
    this.flash=.29
    this.delay[id]=recovery[id]
    this.missed=0
    const center=hit.point
    hit.strength=1.35
    if(!hit.part) return hit
    if(id==='thanos') {
      hit.implosion=true
      hit.wave=this.snapRadius
      hit.power=this.charge
      this.snap=new Snap(hit,hit.wave,physics,round,detach)
      this.snap.advance(0)
      this.charge=0
      this.anchor=undefined
      return hit
    }
    detach(hit.part,hit)
    if(id==='spider') {
      // The cutting wire sweeps in the tangent plane of the hit surface.
      const width=anchor?10:5
      const rotation=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),hit.normal)
      const axis=new Vector3(width,0,0).applyQuaternion(rotation)
      hit.links=[[center.clone().sub(axis),center.clone().add(axis)]]
      eachPart(physics,center,new RAPIER.Cuboid(width,1.25,2),part=>detach(part,hit),rotation)
      if(anchor) {
        this.velocity.subVectors(origin,center).normalize().multiplyScalar(14)
        this.velocity.y=12
        this.release()
      }
    } else {
      eachPart(physics,center,new RAPIER.Ball(3.8),part=>detach(part,hit))
    }
    return hit
  }
}
