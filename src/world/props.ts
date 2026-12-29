import * as T from 'three'
import type { Physics } from '../physics/world'
import type { Vec3 } from './campus'
import type { Vegetation } from './vegetation'
import { loadModel } from './assets'

const ids = ['bench','bins','lamp','notice','bike','rack','shelter','sign','tree','pit','hedge','flowers',
  'rail','bollard','cone','sphere'] as const
type Prop = typeof ids[number]
type Box = {center:Vec3,size:Vec3}

export function placements() {
  const layout = new Map<Prop,T.Matrix4[]>()
  function put(id:Prop,x:number,z:number,yaw=0) {
    const row=layout.get(id) ?? []
    row.push(new T.Matrix4().makeRotationY(yaw).setPosition(x,.025,z))
    layout.set(id,row)
  }
  for(const [x,z] of [[-59,28],[-48,26],[-36,33],[19,13],[36,10],[51,2],[67,-4]] as const) {
    put('bench',x,z+2.7)
    put('lamp',x+3.8,z)
    put('bins',x-1.9,z+2.7)
  }
  for(const x of [-114,-102,-90,-82,-66,-50,-9,0]) put('lamp',x,46.5)
  for(let i=0;i<44;i++) {
    const first=i<28
    put('bike',first?-43+i%14*.8:-1.2,first?14+Math.floor(i/14)*5:9+(i-28)*.87,
      (first?1.26:.25)+.09*Math.sin(i))
  }
  for(const z of [12.97,17.97]) for(let i=0;i<4;i++) put('rack',-42+i*2.95,z)
  for(const x of [-46,-29]) put('shelter',x,20.6)
  put('notice',-45,32)
  put('sign',-12.8,47.5)
  for(const x of [-27,-24,-10,-7]) put('sphere',x,35)
  for(const x of [-41,-38,-35]) put('bollard',x,36)
  for(const x of [-47,-44]) put('cone',x,35)
  for(const side of [-1,1]) {
    const x=-123, z=254+side*17
    put('notice',x,z,-Math.PI/2)
    put('sign',x-6,z,-Math.PI/2)
    put('bins',x+3,z,-Math.PI/2)
    for(let i=0;i<5;i++) {
      const at=z+side*(4+i*2)
      put('flowers',x-1,at,-Math.PI/2)
      put('hedge',x,at,-Math.PI/2)
      put('rail',-120,254+side*(10+i*2.6),Math.PI/2)
    }
    for(const offset of [18,30,42,54,66]) {
      const at=254+side*offset
      put('lamp',-129,at,-Math.PI/2)
      put('bench',-127,at,-Math.PI/2)
      put('tree',-126,at+side*3)
      put('pit',-126,at+side*3)
    }
    for(let i=0;i<8;i++) {
      const z=-565+i*23, x=-119+i*4.6+side*15
      put('tree',x,z)
      put('pit',x,z)
      if(i%2===0) put('lamp',x,z+4)
    }
  }
  return layout
}

function vector(v:unknown):v is Vec3 {
  return Array.isArray(v) && v.length===3 && v.every(Number.isFinite)
}
function boxes(scene:T.Group,id:Prop) {
  const root = scene.getObjectByName(id)
  const raw:unknown = root?.userData.colliderBoxes
  if(root?.userData.assetId!=='campus.prop.'+id) throw new Error(id+' · 道具编号错误')
  return propBoxes(id,raw)
}
export function propBoxes(id:Prop,raw:unknown) {
  if(!Array.isArray(raw)) throw new Error(id+' · 缺少碰撞清单')
  return raw.map((b):Box=>{
    if(b?.type!=='box'||!vector(b.center)||!vector(b.size)||b.size.some((v:number)=>v<=0))
      throw new Error(id+' · 无效碰撞框')
    return {center:b.center,size:b.size}
  })
}

export function placeColliders(physics:Physics,poses:T.Matrix4[],colliders:Box[]) {
  const point=new T.Vector3()
  for(const matrix of poses) {
    const rotation=new T.Quaternion().setFromRotationMatrix(matrix)
    for(const {center,size} of colliders) {
      point.set(...center).applyMatrix4(matrix)
      physics.box([point.x,point.y,point.z],size).setRotation(rotation)
    }
  }
}

export async function props(plants:Vegetation) {
  const layout=placements()
  const group=new T.Group()
  let dirty=true
  const models=await Promise.all(ids.map(async id=>{
    const [near,far]=await Promise.all([loadModel('props/'+id+'.glb'),loadModel('props/'+id+'-far.glb')])
    const colliders=boxes(near,id)
    if(JSON.stringify(colliders)!==JSON.stringify(boxes(far,id))) throw new Error(id+' · 近远景碰撞不一致')
    const poses=layout.get(id)!
    const green=id==='tree'||id==='hedge'||id==='flowers'
    const states=poses.map(matrix=>{
      const state:{body:boolean;crown:boolean;fall?:T.Matrix4;leaves?:T.Matrix4}={body:true,crown:true}
      if(!green) return state
      const base=new T.Vector3().setFromMatrixPosition(matrix)
      const key='plant.prop.'+id+'.'+base.x+'.'+base.z
      const yaw=new T.Euler().setFromRotationMatrix(matrix,'YXZ').y
      const box=colliders[0]!
      const center=new T.Vector3(...box.center).applyMatrix4(matrix)
      const tree=id==='tree'
      plants.add(key,tree?'trunk':id==='flowers'?'flowers':'bush',
        [center.x,center.y+(tree?0:.08),center.z],tree ? box.size :
          [box.size[0],id==='flowers' ? .81 : .88,box.size[2]],undefined,yaw)
      plants.onVisibility(key,on=>{state.body=on; dirty=true},motion=>{
        state.fall=motion && (state.fall ?? new T.Matrix4()).multiplyMatrices(motion,matrix)
        dirty=true
      })
      if(tree) {
        plants.add(key+'.leaves','crown',[base.x,base.y+3.8,base.z],[4,4,4],key)
        plants.onVisibility(key+'.leaves',on=>{state.crown=on; dirty=true},motion=>{
          state.leaves=motion && (state.leaves ?? new T.Matrix4()).multiplyMatrices(motion,matrix)
          dirty=true
        })
      }
      return state
    })
    const batches=[near,far].map(model=>{
      const meshes:T.InstancedMesh[]=[]
      model.updateMatrixWorld()
      model.traverse(node=>{
        if(!(node instanceof T.Mesh)) return
        const batch=new T.InstancedMesh(node.geometry,node.material,poses.length)
        batch.castShadow = batch.receiveShadow = true
        batch.frustumCulled=false
        batch.count=0
        group.add(batch)
        meshes.push(batch)
        batch.userData.local=node.matrixWorld.clone()
        if(id==='tree') {
          node.geometry.computeBoundingBox()
          batch.userData.crown=node.geometry.boundingBox!.min.y>1
        }
      })
      return meshes
    })
    return {poses,colliders,batches,states,green}
  }))
  const point=new T.Vector3(), pose=new T.Matrix4()
  const last=new T.Vector3(Infinity,0,0)
  return {
    group,
    collide(physics:Physics) {
      for(const {poses,colliders,green} of models) if(!green) placeColliders(physics,poses,colliders)
    },
    update(eye:T.Vector3) {
      if(!dirty && last.distanceToSquared(eye)<4) return
      dirty=false
      last.copy(eye)
      for(const {poses,batches,states} of models) {
        for(const list of batches) for(const mesh of list) mesh.count=0
        for(const [index,matrix] of poses.entries()) {
          const d=point.setFromMatrixPosition(matrix).distanceToSquared(eye)
          if(d>230**2) continue
          for(const mesh of batches[d<46**2?0:1]!) {
            const state=states[index]!
            const moving=mesh.userData.crown ? state.leaves : state.fall
            if(!moving && !(mesh.userData.crown ? state.crown : state.body)) continue
            mesh.setMatrixAt(mesh.count++,pose.multiplyMatrices(moving ?? matrix,mesh.userData.local))
          }
        }
        for(const list of batches) for(const mesh of list) {
          mesh.visible=mesh.count>0
          if(mesh.visible) mesh.instanceMatrix.needsUpdate=true
        }
      }
    },
  }
}
