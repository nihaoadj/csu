import * as T from 'three'
import {expressions, type Character, type Specialist, type Expression} from './characters'
import type {Vec3} from '../world/campus'
import {texture} from '../world/surfaces'

type Mascot=Exclude<Character,'scout'|Specialist>
const sphere=new T.SphereGeometry(1,40,28)
const paint=(color:number,roughness=.54)=>new T.MeshStandardMaterial({color,roughness})
const ink=paint(0x181b22,.49)
const charcoal=paint(0x302335)
const cream=paint(0xfff4dc)
const copper=paint(0xe45826)
const violet=paint(0x7563de,.35)
const white=paint(0xf4f5ff)
const pink=paint(0xff9ba7)
const gold=paint(0xffb336,.33)
const glow=new T.MeshBasicMaterial({color:0x6dfff7})
const eyes=paint(0x181426,.17)

function oval(parent:T.Object3D,material:T.Material,center:Vec3,radii:Vec3) {
  const mesh=new T.Mesh(sphere,material)
  mesh.position.set(...center)
  mesh.scale.set(...radii)
  mesh.castShadow=true
  parent.add(mesh)
  return mesh
}
function ring(parent:T.Object3D,material:T.Material,center:Vec3,r:number,tube:number) {
  const mesh=new T.Mesh(new T.TorusGeometry(r,tube,10,56),material)
  mesh.position.set(...center)
  parent.add(mesh)
  return mesh
}

// Project the painted expression onto a curved face instead of a floating quad.
function faceMap(expression:Expression) {
  return texture(512,448,c=>{
    const skin=c.createRadialGradient(230,150,52,256,234,298)
    skin.addColorStop(0,'#fff0d9')
    skin.addColorStop(1,'#f4ab82')
    c.fillStyle=skin
    c.fillRect(0,0,512,448)
    const path=(d:string,color:string)=>{
      c.fillStyle=color
      c.fill(new Path2D(d))
    }
    for(const side of [-1,1]) {
      const x=256+side*151
      const blush=c.createRadialGradient(x,307,3,x,307,54)
      blush.addColorStop(0,'#ff7474')
      blush.addColorStop(1,'#ff818100')
      c.fillStyle=blush
      c.fillRect(x-55,252,110,110)
    }
    path('M256 181 C211 181 179 124 120 132 C48 140 37 232 78 279 C132 338 198 252 256 252 C314 252 380 338 434 279 C475 232 464 140 392 132 C333 124 301 181 256 181Z','#241f23')
    c.strokeStyle='#fff9ea'
    c.lineCap='round'
    c.lineWidth=12
    if(expression==='happy') {
      for(const x of [152,360]) c.stroke(new Path2D('M'+(x-31)+' 226 q31 26 62 0'))
      path('M212 296 Q256 318 300 296 C290 392 222 392 212 296Z','#782b21')
      path('M225 341 Q256 316 287 341 Q256 394 225 341','#ff675e')
    } else if(expression==='focused') {
      c.stroke(new Path2D('M114 196 l74 24 M398 196 l-74 24'))
      c.strokeStyle='#672e28'
      c.stroke(new Path2D('M227 334 Q256 322 285 334'))
    } else {
      for(const x of [152,360]) {
        c.beginPath()
        c.ellipse(x,213,18,32,0,0,Math.PI*2)
        c.fillStyle='#fff9ea'
        c.fill()
      }
      path('M234 333 a22 30 0 1 0 44 0 a22 30 0 1 0 -44 0','#782b21')
    }
  })
}
function faces(parent:T.Group) {
  const geometry=new T.SphereGeometry(1,64,40)
  const uv=geometry.getAttribute('uv')
  const pos=geometry.getAttribute('position')
  for(let i=0;i<pos.count;i++) uv.setXY(i,.5-pos.getX(i)*.5,.5+pos.getY(i)*.5)
  for(const key of Object.keys(expressions) as Expression[]) {
    const face=new T.Mesh(geometry,new T.MeshStandardMaterial({
      map:faceMap(key),roughness:.86,emissive:0x281b13,
    }))
    face.name=key
    face.visible=key==='happy'
    face.position.set(0,.052,-.373)
    face.scale.set(.399,.347,.185)
    parent.add(face)
  }
}

export function setExpression(model:T.Group,expression:Expression) {
  for(const key of Object.keys(expressions)) model.getObjectByName(key)!.visible=key===expression
}

function panda(parent:T.Group) {
  const tail=new T.Group()
  parent.add(tail)
  tail.position.set(-.17,-.24,.33)
  for(let i=0;i<6;i++) {
    const r=.142+Math.sin(i*.65)*.064
    oval(tail,i===5?cream:i%2?copper:charcoal,[-i*.104,.015*i*i,.082+i*.047],[r,r,r])
  }
  for(const s of [-1,1]) {
    const ear=oval(parent,charcoal,[s*.344,.407,-.014],[.185,.218,.098])
    ear.rotation.z=-s*.56
    oval(ear,cream,[0,0,-.45],[.74,.78,.66])
    oval(ear,copper,[0,-.17,-.97],[.46,.55,.17])
    oval(parent,cream,[s*.236,.042,-.352],[.221,.205,.132]).rotation.z=s*.5
    oval(parent,charcoal,[s*.205,.073,-.434],[.145,.121,.086]).rotation.z=s*.46
    oval(parent,eyes,[s*.179,.084,-.504],[.045,.057,.031])
    oval(parent,white,[s*.179-.01,.104,-.532],[.014,.014,.008])
    oval(parent,cream,[s*.145,.251,-.399],[.074,.027,.027]).rotation.z=-s*.36
    oval(parent,cream,[s*.073,-.028,-.477],[.111,.092,.069])
  }
  oval(parent,charcoal,[0,.018,-.543],[.055,.036,.027])
  oval(parent,charcoal,[0,-.345,0],[.433,.224,.38])
  oval(parent,gold,[0,-.264,-.393],[.072,.072,.032])
  return tail
}

function bunny(parent:T.Group) {
  const ears=new T.Group()
  parent.add(ears)
  for(const s of [-1,1]) {
    const ear=oval(ears,white,[s*.194,.55,0],[.114,.34,.091])
    ear.rotation.z=-s*.27
    oval(ear,pink,[0,.14,-.7],[.62,.68,.43])
    oval(parent,violet,[s*.478,.022,0],[.117,.198,.185])
    oval(parent,glow,[s*.58,.022,0],[.023,.115,.107])
    oval(parent,eyes,[s*.164,.045,-.451],[.048,.075,.039])
    oval(parent,white,[s*.164-.009,.075,-.484],[.017,.019,.009])
    oval(parent,pink,[s*.271,-.046,-.395],[.07,.034,.034])
    oval(parent,cream,[s*.056,-.048,-.472],[.078,.066,.047])
  }
  oval(parent,pink,[0,-.012,-.512],[.041,.026,.024])
  oval(parent,violet,[0,-.36,0],[.435,.177,.407])
  oval(parent,white,[0,-.284,.395],[.147,.147,.147])
  const halo=ring(ears,gold,[0,.73,0],.404,.018)
  halo.rotation.x=Math.PI*.48
  return ears
}

export function mascot(id:Mascot) {
  const root=new T.Group(),body=new T.Group()
  root.add(body)
  const coat=id==='ink'?ink:id==='ember'?copper:white
  const paw=id==='ink'?ink:id==='ember'?charcoal:violet
  oval(body,coat,[0,0,0],[.537,.547,.482])
  let feature:T.Object3D
  if(id==='ink') {
    faces(body)
    feature=oval(body,ink,[0,.628,0],[.099,.101,.099])
    oval(body,ink,[0,.554,0],[.032,.064,.032])
  } else feature=id==='ember'?panda(body):bunny(body)
  const shoes:T.Mesh[]=[],hands:T.Mesh[]=[]
  for(const side of [-1,1]) {
    const hand=oval(body,paw,[side*.46,-.26,0],[.105,.232,.129])
    hands.push(hand)
    const foot=oval(root,id==='ember'?charcoal:white,[side*.194,.112,-.03],[.158,.119,.207])
    shoes.push(foot)
  }
  function pose(time:number,step:number,pitch:number,kick:number,armed:boolean) {
    const breathe=Math.sin(time*2.8)*.012
    body.position.set(0,.694+breathe+Math.abs(step)*(id==='luna'?.108:.049),kick*.028)
    body.rotation.set(pitch*.27+kick*.065,0,step*.048)
    for(const [i,foot] of shoes.entries()) {
      const side=i===0?-1:1
      foot.position.z=-.04+side*step*.159
      foot.position.y=.118+Math.max(0,side*step)*.108
      foot.rotation.x=-side*step*.42
      const hand=hands[i]!
      hand.rotation.z=side*(.37+breathe*3)
      hand.rotation.x=side*.18*step
      hand.rotation.y=0
      hand.position.set(side*.47,-.258,-.012)
      if(armed && side===1) {
        hand.position.set(.472,.122,-.31)
        hand.rotation.set(.92,-.12,.28)
      }
    }
    if(id==='ember') feature.rotation.x=.2+Math.sin(time*3.3)*.22+step*.5
    if(id==='luna') feature.rotation.z=Math.sin(time*2.4)*.046-step*.13
    if(id==='ink') feature.position.x=step*.071
  }
  pose(0,0,0,0,false)
  return {root,pose,paw}
}
