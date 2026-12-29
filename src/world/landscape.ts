import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { SOLID, type Physics } from '../physics/world'
import type { Vegetation } from './vegetation'
import { stops } from './stops'
import site from './site.json'
import { randomSequence } from './surfaces'

// The two banks on OSM 1026539906 run in opposite directions.
function slope(scene:T.Scene, physics:Physics) {
  const edge = site.features.find(f=>f.way===1026539906)!.points
  const bank = (path:number[][]) => new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
  const upper = bank(edge.slice(0,7))
  const lower = bank(edge.slice(7,-1).reverse())
  const positions:number[] = [], indices:number[] = []
  for(let i=0;i<=32;i++) {
    const t=i/32
    const a=upper.getPointAt(t), b=lower.getPointAt(t)
    const rise = 4.8*Math.min(1,t*6,(1-t)*6)
    for(let j=0;j<=6;j++) {
      const point = a.clone().lerp(b,j/6)
      positions.push(point.x,.06+rise*(1-j/6),point.z)
      if(i && j) {
        const n = i*7+j
        indices.push(n-8,n-1,n,n-8,n,n-7)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x89b84d,side:T.DoubleSide}))
  mesh.receiveShadow = true
  scene.add(mesh)
  physics.world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(positions),
    new Uint32Array(indices)).setCollisionGroups(SOLID))
}

export function landscape(scene:T.Scene,physics:Physics,plants:Vegetation) {
  slope(scene,physics)
  const rng = randomSequence(457)
  const wood = new T.CylinderGeometry(.15,.24,1,6)
  const leaves = new T.IcosahedronGeometry(1,0)
  const steel = new T.MeshStandardMaterial({roughness:.74,flatShading:true})
  const sectors = new Map<number,Map<T.BufferGeometry, {matrix:T.Matrix4; color:number; owner:string}[]>>()
  const approaches = stops.map(({x,z,tx,tz})=>new T.Line3(new T.Vector3(x,0,z),new T.Vector3(tx,0,tz)))
  const point = new T.Vector3(), nearest = new T.Vector3()
  const pose = new T.Object3D()
  let owner:string
  function place(geo:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,color:number,yaw=0,tilt=0) {
    const sector = Math.floor(x/210)*100+Math.floor(z/210)
    if (!sectors.has(sector)) sectors.set(sector,new Map())
    const batches = sectors.get(sector)!
    if (!batches.has(geo)) batches.set(geo,[])
    pose.position.set(x,y,z)
    pose.rotation.set(tilt,yaw,0,'YXZ')
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    batches.get(geo)!.push({matrix:pose.matrix.clone(), color, owner})
  }
  function tree(x:number,z:number,h:number) {
    if (x< -30 && x> -220 && z< -607) return // keep the east gate pillars clear
    point.set(x,0,z)
    if (approaches.some(path=>path.closestPointToPoint(point,true,nearest).distanceToSquared(point)<16)) return
    const trunk=plants.add('plant.grove.'+x+'.'+z,'trunk',[x,h*.3,z],[.38,h*.6,.38])
    owner=trunk
    place(wood,x,h*.3,z,1,h*.6,1,0x6d5140)
    const wide = rng()>.28
    const radius=h*(wide?.29:.16)
    const green = rng()>.5
    const width=radius*2.03
    owner=plants.add(trunk+'.leaves','crown',[x,h*.69,z],[width,h*.74,width],trunk)
    place(leaves,x,h*.67,z,radius,h*.37,radius,green?0x51843d:0x39745a,rng()*6)
    for (let i=0;i<4;i++) {
      const a=i*2.4, r=radius*(.56+rng()*.3)
      place(leaves,x+Math.cos(a)*radius*.5,h*(.69+i*.05),z+Math.sin(a)*radius*.5,
        r,r*1.3,r,green?0x90b748:0x589c62,a)
    }
  }
  for (const [x,z] of site.trees) tree(x!,z!,5+rng()*6.5)
  // Courtyard trees are set back from the two elevated walks and the entrances.
  for (const z of [166,179,191,216,226,282,294,307,321,333]) {
    for (const x of [2,32]) tree(x,z,6.5+rng()*4)
  }
  for (const z of [181,197,213,226,236,272,286,301,316]) tree(-120,z,8+rng()*2)
  for (const batches of sectors.values()) for(const [geo,entries] of batches) {
    const batch = new T.InstancedMesh(geo,steel,entries.length)
    const tint = new T.Color()
    entries.forEach(({matrix,color,owner},i)=>{
      batch.setMatrixAt(i,matrix)
      batch.setColorAt(i,tint.setHex(color))
      plants.bind(owner,batch,i,matrix)
    })
    batch.computeBoundingSphere()
    batch.receiveShadow = batch.castShadow = true
    scene.add(batch)
  }
}
