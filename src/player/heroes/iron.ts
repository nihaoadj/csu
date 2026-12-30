import * as T from 'three'
import {arc,crimson,glow,gold,joint,loft,metal,mirror,oval,rim,shadow,sides,steel,wine,type Shell} from './geometry'

const enamel=metal(0xb01a28,.34,.24)
const face=metal(0xedbf83,.44,.27)
const whiteHot=glow(0xf3ffff)
const carbon=metal(0x303745,.52,.32)

export function ironHead(head:T.Group) {
  const h=loft(head,crimson,[
    [0,.8,1.1,-6],[.32,3.2,4,-5],[2.5,5.7,7.6,-2],[6.2,7.2,9.8,-.46],
    [10.2,8.47,10.65,0],[14,8.53,10.52,.24],[18.1,8.22,10.24,.55],
    [20.4,7.21,9.2,.62],[22.38,5.19,6.7,.56],[23.51,2.61,3.7,.32],[23.9,.05,.1],
  ],{flatness:.8,segments:48,project:'iron-mask'})
  const outline:[number,number][]=[
    [0,17.06],[10,17.06],[22,19.56],[43,18.45],[46,13.21],[56,12.31],[58,8.5],
    [42,6.53],[29,2.15],[18,1.15],[0,1.15],
  ]
  for(const s of sides) {
    const side=mirror(outline,s)
    h.plate(face,side,.4)
    h.line(wine,side,.18,.58)
    h.plate(shadow,mirror([[10,11.95],[18,12.63],[33,12.96],[50,13.1],[37,11.46],[14,11.32]],s),.76,true)
    h.plate(whiteHot,mirror([[13.4,11.98],[18,12.28],[42,12.76],[35.8,11.98],[18,11.67]],s),.97)
    h.line(gold,mirror([[10,12.53],[13,13.8],[39,17.96]],s),.12,.56)
    h.line(wine,mirror([[0,4.2],[17,4.2],[30,2.4],[39,3.2]],s),.19,.65)
    h.line(carbon,mirror([[42,6.53],[29,2.15],[19,1.18]],s),.23,.67)
    h.line(wine,mirror([[45,17.24],[56,12.31],[60,10],[68,7.44]],s),.23,.6)
    h.plate(steel,mirror([[34,2],[50,6.75],[65,7.26],[63,4.5],[50,2.08]],s),.5)
    h.plate(carbon,mirror([[57,8.25],[67,12.4],[101,10.4],[109,7.2],[68,2.55]],s),.37)
    oval(head,wine,8.23*s,10.4,0,1.09,4,3.18)
    oval(head,crimson,8.58*s,10.42,0,.95,3.3,2.84)
    rim(head,steel,1.97,.18,9.38*s,10.5,0).rotation.y=Math.PI/2
    h.line(wine,mirror([[44,18.3],[62,20.8],[121,21],[151,19],[180,18.6]],s),.14,.18)
    h.line(wine,mirror([[102,11],[153,12],[180,12]],s),.19,.14)
    h.plate(wine,mirror([[109,9.4],[180,10.3],[180,3.2],[127,4.4]],s))
  }
  h.plate(enamel,[[-18,1.54],[-15,3.85],[15,3.85],[18,1.54],[10,.58],[-10,.58]],.88)
}

export function ironTorso(t:Shell) {
  for(const s of sides) {
    t.plate(enamel,mirror([[0,64],[35,62],[66,55],[70,47],[41,38],[23,36],[12,38],[17,48],[0,48]],s),.49)
    t.line(wine,mirror([[0,37],[15,37],[36,36],[66,43],[84,52]],s),.48,.59)
    t.plate(gold,mirror([[24,49],[36,57],[64,61],[82,59],[45,54]],s),1.05)
    t.plate(steel,mirror([[33,54],[40,58],[57,54],[52,51]],s),1.34)
    t.plate(joint,mirror([[39,35],[79,44],[89,41],[59,34],[44,32]],s),.96)
    t.plate(arc,mirror([[50,36.5],[69,40.3],[65,38.4],[53,35.8]],s),1.14)
    t.plate(gold,mirror([[42,31],[92,41],[100,38],[60,31],[53,26]],s),.8)
    t.plate(carbon,mirror([[55,23],[77,35],[90,34],[79,15],[50,7]],s),.44)
    for(let i=0;i<3;i++) {
      const y=33-i*8.22
      t.plate(i===1?enamel:crimson,mirror([[0,y],[30,y+2],[51,y+5],[46,y-2],[26,y-7],[0,y-7]],s),.52)
      t.line(wine,mirror([[0,y-7],[26,y-7],[48,y-2]],s),.29,.62)
      t.plate(steel,mirror([[44,y-1],[52,y+2],[49,y-1],[40,y-4]],s),.94)
    }
    t.plate(steel,mirror([[34,7],[49,13],[65,9],[60,5],[43,4]],s),.82)
    t.plate(arc,mirror([[43,7],[48,9],[51,8.7],[51,7]],s),1)
    t.plate(wine,mirror([[113,57],[168,61],[176,41],[133,32],[99,43]],s),.59)
    t.plate(enamel,mirror([[114,54],[159,57],[173,44],[147,38],[120,42]],s),1.04)
    t.line(steel,mirror([[172,62],[165,58],[172,50],[180,48]],s),.48,1.23)
    t.plate(gold,mirror([[114,56],[132,62],[140,60],[136,54],[160,49],[132,52]],s),1.48)
    t.plate(gold,mirror([[107,41],[145,35],[149,29],[112,32]],s),.84)
    t.plate(steel,mirror([[112,38],[132,35],[142,31],[121,34]],s),1.1)
    t.line(arc,mirror([[118,36],[132,34]],s),.2,1.48)
    for(let i=0;i<3;i++) {
      const y=30-i*7
      t.plate(crimson,mirror([[108,y],[165,y],[178,y-4],[172,y-8],[115,y-5]],s),.6)
      t.line(wine,mirror([[94,y],[153,y-2],[177,y-8]],s),.44,.59)
    }
    t.plate(steel,mirror([[168,17],[174,25],[180,14],[180,6]],s),.9)
  }
  // The arc reactor sits below the clavicles, in a three-layer metal recess.
  for(const [scale,m,lift] of [[1.34,shadow,1],[1.19,steel,1.3],[.98,carbon,1.52],[.74,arc,1.79],[.6,whiteHot,1.87]] as const) {
    const top=43.6+3.32*scale,base=43.6-4*scale
    t.plate(m,[[-10*scale,top],[10*scale,top],[12*scale,44],[6*scale,base],
      [-6*scale,base],[-12*scale,44]],lift,true)
  }
  t.line(steel,[[-10,47.53],[10,47.53]],.28,1.5)
  t.line(joint,[[174,45],[180,41],[186,45]],.44,.9)
  for(let i=0;i<6;i++) t.line(steel,[[177,43-i*3],[183,43-i*3]],.32,.94)
}

export function ironArm(upper:Shell,lower:Shell,s:number) {
  upper.plate(gold,mirror([[-12,-7],[94,-12],[147,-9],[137,-21],[78,-23],[21,-17],[-20,-15]],s),.58)
  upper.plate(crimson,mirror([[-26,-13],[17,-12],[54,-16],[50,-23],[8,-28],[-46,-23]],s),.82)
  upper.plate(steel,mirror([[56,-13],[80,-12],[91,-17],[71,-18]],s),.94)
  upper.line(arc,mirror([[64,-14],[80,-16]],s),.25,1.08)
  lower.plate(wine,mirror([[28,-7],[66,-3],[103,-4],[95,-13],[49,-23]],s),.32)
  lower.plate(gold,mirror([[33,-11],[63,-13],[86,-24],[49,-25]],s),.71)
  lower.line(steel,mirror([[30,-7],[28,-11],[49,-25]],s),.37,.85)
  lower.line(arc,mirror([[36,-10],[59,-11]],s),.32,.93)
  for(let i=0;i<3;i++) lower.line(joint,mirror([[98,-6-i*2],[165,-4-i*2]],s),.28,.41)
}

export function ironLeg(thigh:Shell,shin:Shell,s:number) {
  thigh.plate(gold,mirror([[43,-7],[88,-2],[120,-5],[146,-13],[107,-29],[96,-29],[103,-16],[61,-12],[49,-25]],s),.56)
  thigh.plate(steel,mirror([[41,-14],[51,-27],[81,-30],[68,-35],[38,-37]],s),.63)
  thigh.line(wine,mirror([[2,-3],[20,-11],[18,-30],[31,-38]],s),.3,.29)
  thigh.plate(carbon,mirror([[138,-34],[180,-30],[219,-34],[211,-40],[150,-40]],s),.55)
  shin.plate(wine,mirror([[-35,1],[0,4],[32,1],[29,-9],[0,-13],[-31,-9]],s),.74)
  shin.plate(steel,mirror([[26,-9],[52,-6],[42,-19],[18,-37],[-10,-37]],s),.63)
  shin.plate(crimson,mirror([[55,-13],[89,-11],[91,-24],[40,-35]],s),.9)
  shin.line(arc,mirror([[53,-12],[68,-10]],s),.26,1.02)
  shin.line(wine,mirror([[98,-15],[146,-22],[180,-23]],s),.42,.45)
  for(let i=0;i<4;i++) shin.line(steel,mirror([[126,1-i*2],[180,-2-i*2],[224,1-i*2]],s),.42,.55)
  shin.plate(carbon,mirror([[155,-32],[180,-26],[205,-32],[192,-37],[165,-37]],s))
}
