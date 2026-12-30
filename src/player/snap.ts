import RAPIER from '@dimforge/rapier3d-compat'
import type {Round} from '../core/reset'
import type {Physics} from '../physics/world'
import type {Impact} from '../weapons/pulse'
import {eachPart} from '../weapons/special'
import type {Part} from '../world/campus'

const phases=[[0,.35],[.18,.67],[.44,1]] as const
export const snapRadius=(charge:number)=>9+15*charge

// The mark is spent on the first impact. Keep the subsequent waves in
// world space and query the remaining live colliders at each arrival.
export class Snap {
  private elapsed=0
  private next=0
  constructor(private hit:Impact,private radius:number,private physics:Physics,
    private round:Round,private detach:(part:Part,hit:Impact)=>void) {}

  get finished() { return this.next===phases.length || this.round.serial!==this.hit.round }

  advance(dt:number) {
    this.elapsed+=dt
    let stage=0
    while(!this.finished && this.elapsed>=phases[this.next]![0]) {
      const reach=this.radius*phases[this.next]![1]
      const force=this.next===2?{...this.hit,implosion:false}:this.hit
      eachPart(this.physics,this.hit.point,new RAPIER.Ball(reach),part=>this.detach(part,force))
      stage=++this.next
    }
    return stage
  }
}
