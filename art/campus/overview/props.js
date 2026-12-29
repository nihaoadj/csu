import {T,scene,dusk,surface,map} from './core.js'
import {parked} from './bicycle.js'
import {baskets} from './athletics.js'
import {scooter,bay} from './prop-scooter.js'
import {basket} from './prop-court.js'
import {kit} from './prop-kit.js'
import {bench,bins,lamp,notice,sign} from './prop-furniture.js'
import {bike,rack,shelter,rail,bollard,cone,sphere} from './prop-mobility.js'
import {tree,pit,hedge,flowers} from './prop-greenery.js'
import {ring,vending,study,balls,guide} from './prop-extras.js'
import {layout} from './prop-layout.js'

// Adapted from the local CSU campus props v1. Keep locations independent of
// mesh detail. Each variant with custom lettering gets its own panel artwork.
const kinds={
 scooter:['电动两轮车',scooter],bay:['电动车停放区',bay],
 bench:['木质长椅',bench],bins:['分类垃圾箱',bins],lamp:['双头路灯',lamp],
 notice:['校园导览栏',notice],sign:['步行指路牌',sign],tree:['常绿乔木',tree],
 pit:['树池格栅',pit],hedge:['修剪绿篱',hedge],flowers:['木质花箱',flowers],
 bike:['通勤自行车',bike],rack:['六位车架',rack],shelter:['弧顶车棚',shelter],
 rail:['滨水护栏',rail],bollard:['反光路桩',bollard],cone:['交通锥',cone],sphere:['花岗岩石墩',sphere],
 ring:['救生圈',ring],vending:['饮料机',vending],study:['阅读桌',study],balls:['篮球车',balls],basket:['篮球架',basket]
}
function groupsByKind(){
 const sets=new Map()
 for(const p of [...layout,...parked,...baskets]){
  const key=p.id+':'+(p.labels||p.place?p.x:p.color??p.style??'')
  if(!sets.has(key))sets.set(key,[])
  const matrix=new T.Matrix4().makeRotationY(-p.r).setPosition(p.x,p.y,p.z)
  sets.get(key).push({...p,matrix})
 }
 return sets.values()
}
function make(p,far){
 const k=kit(p.id,far)
 kinds[p.id][1](k,p.place?(c,w,h)=>guide(c,w,h,p):p.labels??p.color??p.style)
 const root=k.build()
 for(const child of root.children){
  child.updateMatrix()
  if(child.material.name.endsWith('-glow'))child.material.emissiveIntensity=.18
 }
 return root
}
// Put a local transform on each object. Cloning a Three group keeps its
// geometries and materials shared, so a row of bikes needs just one wheel set
// per colour in glTF. These are ordinary glTF nodes, editable individually.
export function exportProps(model,groups){
 for(const items of groupsByKind()){
  const p=items[0],label=kinds[p.id][0]
  const name=p.id==='basket'?'运动场 · 篮球架':'道具 · '+label
  if(!groups.has(name)){
   const group=new T.Group()
   group.name=name;groups.set(name,group);model.add(group)
  }
  const parent=groups.get(name),prototype=make(p,false)
  for(const item of items){
   const copy=prototype.clone()
   copy.name=label+' '+(parent.children.length+1)
   copy.position.set(item.x-1000,item.y,item.z-1000)
   copy.rotation.y=-item.r
   parent.add(copy)
  }
 }
}
export function campusProps(){
 const batches=[],glow=[]
 for(const items of groupsByKind()){
  const p=items[0]
  function batch(far){
   const nodes=make(p,far).children.map(m=>{
    const inst=new T.InstancedMesh(m.geometry,m.material,items.length)
    inst.castShadow=!m.material.transparent;inst.receiveShadow=true
    inst.name='道具 · '+kinds[p.id][0]
    inst.count=0
    if(m.material.name.endsWith('-glow'))glow.push(m.material)
    scene.add(inst)
    return {inst,offset:m.matrix}
   })
   return nodes
  }
  const near=batch(false),far=batch(true)
  batches.push({items,near,far})
 }
 const lights=layout.filter(p=>p.id==='lamp'||p.id==='vending')
 const ctx=surface(128),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#ffcf89a6');grad.addColorStop(.55,'#ffb56641');grad.addColorStop(1,'#ffb96600')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:map(ctx,false),transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending
 }),lights.length)
 lights.forEach(({x,z,id},i)=>{
  const d=id==='lamp'?8.4:3.15
  pools.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).scale(new T.Vector3(d,d,1)).setPosition(x,.069,z))
 })
 scene.add(pools)
 const m=new T.Matrix4()
 const stats=Object.fromEntries(Object.keys(kinds).filter(id=>id!=='basket').map(id=>[id,layout.filter(p=>p.id===id).length]))
 console.info('Campus props',layout.length,JSON.stringify(stats),'legacy bikes',parked.length,'hoops',baskets.length)
 return camera=>{
  const eye=camera.position
  let revised=false
  if(pools.visible!==!!dusk.value||!pools.userData.ready){
   pools.visible=!!dusk.value;pools.userData.ready=true
   for(const mat of glow)mat.emissiveIntensity=dusk.value?1.71:.18
  }
  for(const {items,near,far} of batches){
   let changed=false
   for(const p of items){
    const distanceSq=(p.x-eye.x)**2+(p.z-eye.z)**2+(p.y+1-eye.y)**2
    const range=p.row?14:p.id==='scooter'?22:p.id==='basket'?33:46
    const close=distanceSq<(range+(p.close?5:0))**2
    if(close!==p.close){p.close=close;changed=true}
   }
   if(!changed)continue
   revised=true
   for(const nodes of [near,far])for(const {inst,offset} of nodes){
    let n=0
    for(const p of items)if(p.close===(nodes===near))inst.setMatrixAt(n++,m.multiplyMatrices(p.matrix,offset))
    inst.count=n;inst.visible=!!n;inst.instanceMatrix.needsUpdate=true
    if(n)inst.computeBoundingSphere()
   }
  }
  return revised
 }
}
