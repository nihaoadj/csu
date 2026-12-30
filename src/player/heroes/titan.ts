import * as T from 'three'
import {projected} from './materials'
import {complexion} from './face'
import {cable,edge,gold,joint,loft,metal,mirror,node,oval,rim,shadow,sides,steel,type Shell,type Section} from './geometry'

export const skin=metal(0x7e688e,.02,.63)
const lip=metal(0x301634,.03,.74)
const wrinkle=metal(0x68486c,.04,.74)
const bone=metal(0xc5babb,.03,.52)
const bronze=metal(0x876139,.48,.39)
const alloy=metal(0xc19853,.48,.32)
const graphite=metal(0x24252e,.36,.4)
const pupil=metal(0x427399,.16,.28)

export function titanHead(head:T.Group) {
  const profile:Section[]=[
    [0,1,1,-6],[.4,5.5,4,-5.8],[1.4,7.1,7,-3.9],[3,8.06,8.64,-2.65],
    [5.84,8.34,9.48,-1.9],[7.42,8.4,9.59,-1.21],[9,8.84,9.86,-.94],
    [12,9.16,10.17,-.29],[15.1,8.93,9.89,-.12],[16.4,9,10.33,-.24],
    [18,9.02,10.61,-.04],[21.7,8.75,10.15,.38],[24,7.77,9.1,.5],
    [25.6,5.93,7.2,.67],[26.5,3.87,4.7,.44],[27,.01,.01,.42],
  ]
  const rows:Section[]=[]
  for(let i=1;i<profile.length;i++) {
    const p=profile[i-1]!,q=profile[i]!
    const n=Math.ceil((q[0]-p[0])*4)
    for(let j=0;j<n;j++) rows.push(p.map((x,k)=>x!+(q[k]!-x!)*j/n) as Section)
  }
  rows.push(profile.at(-1)!)
  // Sculpt cheekbones, brow, nasal bridge, lips and the furrows of the chin
  // into the same surface so the profile remains continuous in side views.
  const face=loft(head,skin,rows,{segments:176,flatness:.87,shade:complexion,deform(v,a,y){
    if(Math.abs(a)>1.58) return
    const x=Math.abs(v.x)
    const bump=(u:number,h:number,w:number,d:number)=>Math.exp(-(((x-u)/w)**2+((y-h)/d)**2))
    v.z-=1.28*bump(4.7,13,2.8,1.56)+1.69*bump(3,15.89+.25*x,3.4,1.21)
    v.z+=.94*bump(3.6,15.19,2.34,.91)+.55*bump(6.1,9.9,1.72,2.68)
    v.z-=3.3*bump(0,12.46,1.45,1.62)+.99*bump(0,14.8,1.66,2.5)+1.81*bump(1.7,11.69,1.11,.89)
    v.z-=.71*bump(1.6,9.1,2.31,.89)+.57*bump(.7,7.82,3.15,.55)
    v.z+=.35*bump(.72,18.85,.24,1.53)
    if(y<7) v.z+=Math.cos(x*4.19)*.39*bump(2.66,3.76,4.72,2.92)
  }})
  const ears=node(head,'alternate')
  for(const s of sides) {
    const sx=s*3.42
    oval(ears,skin,s*8.87,12.41,.2,1.23,2.64,1.64)
    oval(ears,wrinkle,s*9.47,12.78,.02,.73,1.82,1.12)
    oval(head,lip,sx,15.12,-9.73,1.89,.56,.44).rotation.z=s*.14
    oval(head,bone,sx,15.12,-9.98,1.29,.35,.33).rotation.z=s*.11
    oval(head,pupil,sx,15.1,-10.24,.598,.39,.23)
    oval(head,shadow,sx,15.12,-10.36,.26,.3,.14)
    oval(head,bone,sx-.12,15.28,-10.5,.079,.08,.056)
    oval(head,lip,s*1.64,11.54,-12.17,.73,.23,.35)
    face.line(wrinkle,mirror([[13,11.7],[18,11],[25,9.38],[29,7.12]],s),.092,.081)
    face.line(wrinkle,mirror([[4,17.2],[5.6,18.2],[4.2,19.81]],s),.084,.063)
    face.line(wrinkle,mirror([[3,20.04],[16,20.4],[32,20.1]],s),.065,.064)
    face.line(lip,mirror([[0,8.49],[7,8.6],[17,8.37],[22,7.91]],s),.152,.126)
    for(const a of [7,17,28,40]) face.line(wrinkle,mirror([[a,6.33],[a+.55,4.6],[a+1,2.66],[a,.95]],s),.081,.078)
  }
  face.line(lip,[[-16,7.47],[0,7.65],[16,7.47]],.083,.057)

  const helmet=node(head,'standard')
  const h=loft(helmet,graphite,[[16.75,9.6,11.97,-.22],[19.4,10.18,12.08],[22.8,9.5,11.5],
    [25.71,7.39,9.25,.56],[27.42,4.67,5.8,.77],[28.08,.04,.1,.64]],{flatness:.88,project:'thanos-helm'})
  for(const s of sides) {
    h.plate(alloy,mirror([[0,16.78],[9,17.47],[10,24],[25,27.4],[0,28]],s),.85)
    h.plate(alloy,mirror([[16,18],[38,19],[60,21.5],[76,24.87],[44,26],[30,24.75]],s),.6)
    h.line(edge,mirror([[0,16.95],[6,17.69],[7,23.99],[16,26]],s),.24,1.05)
    h.line(gold,mirror([[46,18.5],[66,21],[100,22],[166,20]],s),.55,1.01)
    h.plate(bronze,mirror([[72,17],[146,17],[172,22],[106,24.5],[83,23]],s),.59)
  }
  const guard=node(head,'standard')
  // Keep the sculpt under both helmets. On the armoured variant the colour
  // layer follows the same deformed cheeks, nose and chin as the base mesh.
  const skinMap=projected('thanos-face')
  if(skinMap) {
    const sculpt=head.children[0] as T.Mesh<T.BufferGeometry>
    const guardFace=new T.Mesh(sculpt.geometry,skinMap)
    sculpt.name='alternate'
    guardFace.castShadow=guardFace.receiveShadow=true
    guard.add(guardFace)
  }
  for(const s of sides) {
    h.line(graphite,mirror([[13,17],[22,22],[37,25],[42,26.54]],s),.54,.87)
    h.plate(graphite,mirror([[42,17],[82,19],[112,20],[152,18],[180,17],[180,9.3],[131,7.8],[99,8.19],[77,13.33]],s),.2,true)
    h.plate(bronze,mirror([[65,18],[99,20],[151,19],[169,17],[107,15],[91,12]],s),.53,true)
    h.line(alloy,mirror([[68,17],[90,15.4],[122,14.8],[172,16.8]],s),.53,.58)
    h.line(steel,mirror([[99,10],[144,12],[180,13]],s),.48,.48)
  }
  // The sides of the helmet leave the sculpted mouth and jaw visible.
  for(const s of sides) {
    const cheek=(a:number,y:number)=>face.at(a*s,y,1.42)
    const contour=[[46,4],[35,10],[50,12],[56,16.6],[101,20],[117,14],[91,8],[62,7]] as const
    const vs:number[]=[],idx:number[]=[]
    for(const [a,y] of contour) vs.push(...cheek(a,y).toArray())
    vs.push(...cheek(73,12).toArray())
    for(let j=0;j<8;j++) idx.push(8,j,(j+1)%8)
    const side=new T.BufferGeometry()
    side.setAttribute('position',new T.Float32BufferAttribute(vs,3))
    side.setIndex(idx)
    side.computeVertexNormals()
    const m=graphite.clone()
    m.side=T.DoubleSide
    guard.add(new T.Mesh(side,m))
    const strip=(a:number,y:number)=>face.at(a*s,y,1.52)
    cable(guard,bronze,.43,[strip(41,8),strip(48,10.7),strip(60,15.8),strip(90,18)])
    cable(guard,alloy,.21,[strip(47,5.8),strip(70,10.3),strip(86,13.2),strip(91,17)])
  }
}

export function titanChest(c:Shell,armored:boolean) {
  for(const s of sides) {
    if(!armored) {
      c.plate(alloy,mirror([[0,29],[6,30],[9,42],[43,50],[56,60],[28,62],[0,55]],s),.89)
      c.line(edge,mirror([[0,29],[6,30],[9,42],[44,50],[56,60]],s),.34,1.02)
      c.line(bronze,mirror([[4,44],[32,51],[37,56],[30,60],[4,53],[4,44]],s),.45,1.16)
      c.line(steel,mirror([[6,35],[38,40],[72,46]],s),.56,.36)
      for(let i=0;i<3;i++) {
        const y=45+i*2.53
        c.line(bronze,mirror([[7,y],[17,y+1.78],[31,y+5.09]],s),.16,1.08)
        c.line(edge,mirror([[8,y+.28],[17,y+2.07],[31,y+5.39]],s),.095,1.11)
        c.line(graphite,mirror([[0,31-i*7],[23,33-i*7],[58,40-i*7],[89,44-i*6]],s),.25,.055)
      }
      c.plate(bronze,mirror([[38,55],[47,62],[63,59],[79,51],[68,51]],s),.93)
      c.plate(bronze,mirror([[115,56],[146,62],[180,57],[180,49],[128,51]],s))
      continue
    }
    c.plate(graphite,mirror([[0,34],[29,35],[73,46],[89,63],[54,65],[25,57],[0,54]],s),1.03)
    c.plate(alloy,mirror([[1,35],[17,42],[43,49],[77,52],[87,61],[63,60],[39,54],[11,50],[1,50]],s),1.82)
    c.plate(gold,mirror([[2,49],[25,53],[42,61],[33,64],[19,58],[2,54]],s),1.31)
    c.plate(bronze,mirror([[3,35],[38,46],[76,51],[54,45],[15,33]],s),1.08)
    c.line(edge,mirror([[2,36],[8,40],[29,46],[56,50],[81,52]],s),.37,2.19)
    c.line(edge,mirror([[8,42],[19,46],[51,52],[66,53]],s),.2,2.09)
    c.line(bronze,mirror([[2,35],[3,49],[22,53]],s),.47,2.1)
    c.plate(alloy,mirror([[146,35],[148,50],[160,58],[110,63],[95,56],[118,51]],s),1.19)
    c.line(edge,mirror([[101,55],[123,52],[144,39]],s),.51,1.51)
    c.plate(graphite,mirror([[149,31],[141,44],[133,49],[179,61],[180,21]],s),.81)
    c.line(steel,mirror([[133,49],[155,44],[180,37]],s),.41,1.05)
    for(let j=0;j<3;j++) {
      const y=37-j*6.85
      c.plate(armorShade(j),mirror([[0,y-5],[6,y-5],[22,y],[37,y-.7],[33,y-4],[15,y-7],[0,y-10]],s),1.03)
      if(!c.overlay) c.line(gold,mirror([[0,y-5],[6,y-5],[22,y],[37,y-.7]],s),.38,1.34)
      if(!c.overlay) c.line(shadow,mirror([[0,y-10],[15,y-7],[34,y-4]],s),.39,1.18)
    }
    c.plate(alloy,mirror([[31,12],[40,22],[76,31],[60,21],[51,19],[46,12]],s),.57)
    c.line(bronze,mirror([[44,15],[68,23],[82,32]],s),.67,.76)
    c.line(steel,mirror([[170,36],[180,31],[190,36]],s),.62,.67)
  }
}
const armorShade=(i:number)=>i===1?bronze:alloy

export function titanGauntlet(shell:Shell) {
  for(const side of sides) {
    shell.plate(bronze,mirror([[5,-24],[39,-23],[70,-8],[37,-4],[2,-6]],side),.65)
    shell.line(edge,mirror([[0,-23],[26,-21],[42,-9],[24,-6],[0,-7]],side),.4,.98)
    shell.line(gold,mirror([[51,-23],[81,-11],[133,-7]],side),.32,.96)
    for(let i=0;i<5;i++) shell.line(gold,mirror([[0,-10-i*2.37],[19,-9-i*2.48]],side),.32,1.06)
  }
  shell.line(edge,[[-175,-5],[0,-5],[175,-5]],.55,.45)
  shell.line(gold,[[-175,-23],[0,-23],[175,-23]],.36,.59)
}

const stones=[0xff7821,0xf63538,0x238bff,0x9c4aff,0xfaca19,0x35ea70]
export function infinityStones(hand:T.Group) {
  for(const [i,color] of stones.entries()) {
    const r=i===4?1.73:.79
    const socket=node(hand,'Stone'+(i+1),i===4?0:i===5?5.72:(i-1.5)*2.97,i===4?-5.27:i===5?-6.8:-10.32,i===5?-2.38:i===4?-4.17:-3.38)
    if(i===5) socket.rotation.y=-1.05
    oval(socket,joint,0,0,0,r*1.36,r*1.39,.83)
    rim(socket,alloy,r*1.23,.185,0,0,-.59)
    rim(socket,edge,r*1.04,.092,0,0,-.81)
    rim(socket,bronze,r*1.48,.18,0,0,-.33)
    // The crown, girdle and inset facets catch the light independently.
    const gem=new T.MeshPhysicalMaterial({color,emissive:color,emissiveIntensity:.19,metalness:.19,
      roughness:.12,clearcoat:1,clearcoatRoughness:.065,flatShading:true})
    const crown=node(socket,'Crown',0,0,-.83)
    crown.rotation.x=-Math.PI/2
    crown.scale.set(.91*r,r,1.04*r)
    loft(crown,gem,[[-.36,.52,.52],[-.08,1,1],[.1,.99,.99],[.47,.78,.78],[.67,.46,.46]],{segments:10})
    if(i===4) for(let j=0;j<8;j++) {
      const a=Math.PI*(j+.5)/4
      oval(socket,alloy,Math.cos(a)*2.04,Math.sin(a)*2.04,-.69,.19,.45,.19).rotation.z=a-Math.PI/2
    }
  }
}
