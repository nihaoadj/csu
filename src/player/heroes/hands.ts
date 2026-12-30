import * as T from 'three'
import type {Specialist} from '../characters'
import {arc,crimson,edge,gold,joint,loft,metal,mirror,node,oval,rim,shadow,sides,steel,wine} from './geometry'
import {gloveRed,spiderFabric} from './spider'
import {infinityStones,skin} from './titan'

const agedGold=metal(0x9a692e,.43,.37)
const ivory=metal(0xcad4e2,.09,.58)
const nail=metal(0x94779b,.05,.48)
const crease=metal(0x4f3c62,.02,.65)

export function handModel(parent:T.Group,id:Specialist,side:number) {
  const left=side===-1
  const titan=id==='thanos',heavy=titan && left,iron=id==='iron'
  const main=heavy?agedGold:titan?skin:iron?crimson:gloveRed
  const hand=node(parent,left?'LeftHand':'RightHand',0,-26)
  if(!left) hand.scale.x=-1
  if(id==='spider') hand.scale.multiplyScalar(.79)
  if(iron) hand.scale.multiplyScalar(.92)
  if(titan) hand.scale.multiplyScalar(heavy?1.24:.974)
  const fingers:T.Group[]=[],tips:T.Group[]=[]
  const palm=loft(hand,id==='spider'?spiderFabric('palm'):main,[[-11,.18,.2],[-10.7,5.21,2.76],[-8,5.7,3.3],[-4,5.25,3.4],[0,4.21,3.13],[1,3.9,2.92]],{flatness:.68,segments:20,project:iron?'iron-palm':undefined})
  if(heavy) {
    loft(hand,gold,[[-3.05,5.48,4.32],[-1.36,5.26,4.83],[.96,4.83,4.61],[2.93,4.93,4.9]],
      {flatness:.73,project:'thanos-bracer',range:[-21,4]})
    palm.plate(agedGold,[[-65,-2],[-20,-.2],[20,-.2],[65,-2],[61,-9],[-61,-9]],.3)
    for(const s of [-1,1]) {
      palm.line(edge,[[2*s,-1.86],[21*s,-2.5],[38*s,-5],[27*s,-7.24],[15*s,-8.4]],.18,.55)
      palm.line(joint,[[23*s,-.33],[66*s,-2.4],[58*s,-7.38],[76*s,-9.31]],.26,.39)
      palm.line(gold,[[14*s,-8.2],[51*s,-6.35],[65*s,-4.03]],.26,.64)
    }
    infinityStones(hand)
  } else if(titan) {
    for(let i=0;i<4;i++) {
      const angle=(i-1.5)*24
      palm.line(skin,[[angle*.42,-1],[angle*.67,-4.77],[angle,-9.21]],.21,-.032)
      const knuckle=palm.at(angle,-9.64,-.51)
      oval(hand,skin,knuckle.x,-9.77,knuckle.z,1.16,1.22,.88)
    }
    loft(hand,joint,[[-2,5.13,3.77],[-.71,5.27,3.92],[1.54,5.31,4.09],[2,4.15,3.43]],{project:'thanos-vambrace',range:[-2,18]})
  } else if(iron) {
    oval(hand,joint,0,-5.68,3.04,3.62,3.65,.59)
    rim(hand,steel,3.14,.45,0,-5.7,3.6)
    rim(hand,gold,2.49,.13,0,-5.7,3.76)
    oval(hand,arc,0,-5.7,3.69,2.28,2.28,.39)
    // On the knuckle side, stack the trapezoidal housings above the wrist.
    for(const s of sides) {
      palm.plate(wine,mirror([[6,-.12],[53,-1.77],[67,-7.42],[38,-9.61],[0,-7.92],[0,-1]],s),.28,true)
      palm.plate(crimson,mirror([[33,-1.86],[53,-3],[56,-7.28],[35,-8.46],[18,-7],[33,-5]],s),.46,true)
      palm.line(steel,mirror([[31,-1.5],[52,-2.92],[58,-7.66]],s),.19,.52)
      palm.line(joint,mirror([[21,-7.3],[31,-8.49],[49,-8.22]],s),.17,.54)
    }
    for(const [m,k,h] of [[joint,1.58,.52],[steel,1.37,.62],[shadow,1.08,.74],[arc,.94,.83]] as const) {
      palm.plate(m,[[-13*k,-5],[-7*k,-5+k],[7*k,-5+k],[13*k,-5],[7*k,-5-k],[-7*k,-5-k]],h,true)
    }
  } else if(!titan) {
    const patch=palm.plate(ivory,[[-52,.18],[39,.18],[54,-1.6],[57,-8.59],[26,-9.99],[-30,-9.99],[-59,-8.51]],.084)
    patch.name='alternate'
    rim(hand,shadow,1.99,.42,0,-1,3.21)
    oval(hand,steel,0,-1,3.26,1.81,1.81,.33)
  }

  for(let i=0;i<4;i++) {
    const x=(i-1.5)*2.68
    const finger=node(hand,'Knuckle'+i,x,-9.78,0)
    const length=[3.3,4,4.64,4.31][i]!
    fingers.push(finger)
    const tip=node(finger,'Distal'+i,0,-length)
    tips.push(tip)
    for(const segment of [finger,tip]) {
      const l=segment===finger?length:length*.96
      const end=segment===tip
      const knuckle=loft(segment,heavy||iron?joint:main,[
        [-l-.52,.12,.12],[-l-.27,.82,.9],[-l+.07,1.04,1.18],[-l*.62,1.11,1.21],
        [-.65,1.22,1.36],[.11,1.21,1.36],[.75,.83,.91],[.98,.12,.13],
      ],{segments:14})
      if(!heavy&&!iron) {
        knuckle.line(titan?crease:shadow,[[-118,-l*.34],[0,-l*.45],[118,-l*.36]],titan?.034:.064,.035)
        if(titan&&end) {
          knuckle.plate(nail,[[-31,-l*.5],[-20,-l*.42],[21,-l*.42],[31,-l*.51],[26,-l+.24],[-26,-l+.24]],.066)
        } else if(!titan) {
          knuckle.line(shadow,[[-15,-l+.09],[0,-l*.41],[7,0]],.052,.044)
          const panel=knuckle.plate(ivory,[[-59,-.03],[51,-.03],[47,-l+.32],[21,-l+.12],[-41,-l+.21]],.10)
          panel.name='alternate'
        }
      }
      if(titan&&!heavy){
        oval(segment,skin,0,-.65,0,1.24,1.41,1.39)
      }
      if(heavy||iron) {
        const panel=loft(segment,heavy?agedGold:crimson,[
          [end?-l-.58:-l+.07,.48,.62],[end?-l-.31:-l+.24,1.03,1.19],
          [-l+.52,1.21,1.36],[-l*.55,1.24,1.49],[-.65,1.31,1.47],[-.3,1.22,1.4],
        ],{flatness:.73,segments:12})
        panel.plate(heavy?gold:end?crimson:steel,[[-57,-.57],[54,-.57],[35,-l+.65],[0,-l+.31],[-39,-l+.7]],.12)
        panel.line(heavy?edge:joint,[[-74,-l+.88],[0,-l+.74],[74,-l+.88]],.102,.117)
      }
    }
  }
  const thumb=node(hand,'Thumb',4.52,-4.1,.68)
  if(heavy || iron) {
    oval(thumb,joint,0,-3.69,.48,1.56,1.83,1.78)
    const base=loft(thumb,main,[[-3.79,1.42,1.64,.44],[-3.06,1.89,2.05,.3],[-1.04,2,2.26],[.58,1.47,1.7],[1,.31,.44]],{flatness:.77,segments:16})
    base.line(heavy?edge:steel,[[-55,-2.79],[9,-3.25],[93,-2.53]],.12,.11)
    const pad=node(thumb,'ThumbTip',0,-3.92,.61)
    pad.rotation.x=-.51
    const cap=loft(pad,main,[[-4.63,.26,.41],[-4.37,1.11,1.38],[-3.46,1.51,1.67],[-1.8,1.67,1.92],[-.62,1.59,1.86],[-.17,1.29,1.39]],{flatness:.75,segments:16})
    cap.plate(heavy?gold:wine,[[-31,-1],[12,-.57],[64,-1.12],[55,-3.5],[12,-4.12],[-23,-3.38]],.15)
    cap.line(heavy?edge:steel,[[-25,-1.4],[12,-.99],[56,-1.48]],.088,.21)
  } else {
    oval(thumb,main,0,-1.57,0,1.98,3.2,2.32)
    oval(thumb,main,0,-5.35,1.75,1.59,3.15,1.84).rotation.x=-.51
  }
  const emitter=node(hand,'Emitter',0,iron?-5.68:-1,4)
  function gesture(cast:boolean,phase:number) {
    for(const [i,finger] of fingers.entries()) {
      const web=cast && id==='spider'
      const curl=iron && cast?.04:web && (i===0||i===3)?.09:heavy && cast && i===3?.12+phase:heavy?1.52:cast?1.26:iron?1.31:.38
      finger.rotation.x=-curl
      finger.rotation.z=(i-1.5)*(curl<.21?.18:curl<.5?.086:.033)
      tips[i]!.rotation.x=-Math.min(1.67,curl*1.53)
    }
    thumb.rotation.set(heavy && cast?-.98+phase*.6:-.29,0,cast && iron?.71:heavy?-.26:iron?-.38:.23)
  }
  gesture(false,0)
  return {hand,gesture,emitter}
}
