import * as T from 'three'
import type {Part,Substance,Vec3} from './campus'
import {campusTransform} from './projection'

// Original coordinates from v0.3.2 skywalk.js and the four receiving galleries.
// The GLB stores metres relative to (1000,1000) in that same frame.
export const spans = [
  ['AB','西',1035.45,1378.24,1392.5], ['AB','东',1164.5,1374.12,1392.5],
  ['BC','西',1074.60,1436.98,1482.60], ['BC','东',1111,1436.06,1482.11],
  ['CD','西',1076.30,1497.2,1517.5], ['CD','东',1109.7,1497.2,1517.5],
] as const
export const deckHeight=7.35
const transform=campusTransform({localOrigin:[112.925,28.166],xOffset:-1000,zOffset:-1000,
  xPerDegree:98200,zPerDegree:-110840})
export const crossings=spans.map(([pair,side,east,start,end])=>{
  const at=(south:number)=>new T.Vector3(east-1000,deckHeight,south-1000).applyMatrix4(transform)
  const a=at(start),b=at(end)
  return {id:pair+'.'+(side==='西'?'west':'east'),name:pair[0]+'-'+pair[1]+' '+side+'天桥',a,b}
})
const layers=new Map<string,string>([
  ['02_图书馆与中南讲堂','library'],
  ...['A','B','C','D'].map(key=>['03_综合教学楼_'+key+'_座',key] as const),
  ...crossings.map(({name,id})=>['03_'+name.replace(' ','_'),id] as const),
  ['教学楼庭院','courts'],
])

// World position, world normal, colour and UV. Interpolate every channel when
// cutting a long facade, so a grid line never restarts a row of windows.
type Vertex = number[]
interface Slice {index:T.BufferAttribute; start:number; count:number}
interface Cell {
  id:string
  material:Substance
  bounds:T.Box3
  vertices:number[]
  slices:Slice[]
}

function split(poly:Vertex[],axis:number,plane:number) {
  const lo:Vertex[]=[],hi:Vertex[]=[]
  let a=poly.at(-1)!
  for(const b of poly) {
    const u=a[axis]!-plane,v=b[axis]!-plane
    if(u*v<0) {
      const p=a.map((value,i)=>value+(b[i]!-value)*u/(u-v))
      p[axis]=plane
      lo.push(p)
      hi.push(p)
    }
    if(v<=0) lo.push(b)
    if(v>=0) hi.push(b)
    a=b
  }
  return [lo,hi] as const
}

function partition(poly:Vertex[],grid:Vec3,origin:Vec3,emit:(key:string,p:Vertex[])=>void,axis=0,key='') {
  if(axis===3) return emit(key,poly)
  const step=grid[axis]!,base=origin[axis]!
  let min=Infinity,max=-Infinity
  for(const p of poly) {
    min=Math.min(min,p[axis]!)
    max=Math.max(max,p[axis]!)
  }
  let i=Math.floor((min-base)/step)
  while(base+(i+1)*step<max-1e-6) {
    const [left,right]=split(poly,axis,base+(i+1)*step)
    if(left.length>=3) partition(left,grid,origin,emit,axis+1,key+'.'+i)
    poly=right
    i++
  }
  if(poly.length>=3) partition(poly,grid,origin,emit,axis+1,key+'.'+i)
}

function cutMesh(mesh:T.Mesh,area:string,cells:Map<string,Cell>) {
  const source=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  const {position,normal,color,uv}=source.attributes
  if(!position || !normal || Array.isArray(mesh.material)) throw Error('无效校园网格 '+mesh.name)
  const material=mesh.material as T.MeshStandardMaterial
  const span=crossings.find(s=>s.id===area)
  const grid:Vec3=span?[2.8,4,2.4]:[3.6,3.8,3.6]
  // Keep the buried edge of the D wing ramp in its above-ground cell.
  const origin:Vec3=span?[span.a.x,deckHeight+.08,span.a.z]:[.37,-.15,.69]
  const vertices:Vertex[]=[]
  for(let i=0;i<position.count;i++) {
    const p=[position.getX(i),position.getY(i),position.getZ(i),
      normal.getX(i),normal.getY(i),normal.getZ(i),
      color?.getX(i)??1,color?.getY(i)??1,color?.getZ(i)??1,
      uv?.getX(i)??0,uv?.getY(i)??0]
    if(!p.every(Number.isFinite)) throw Error('非有限顶点 '+mesh.name)
    vertices.push(p)
  }
  const pieces=new Map<Cell,Vertex[]>()
  const a=new T.Vector3(),b=new T.Vector3(),point=new T.Vector3()
  let substance:Substance='stone'
  function collect(key:string,poly:Vertex[]) {
    const id=area+'.v032.'+substance+key
    for(let j=1;j<poly.length-1;j++) {
      const p=poly[0]!,q=poly[j]!,r=poly[j+1]!
      point.fromArray(p)
      a.fromArray(q).sub(point)
      b.fromArray(r).sub(point)
      if(a.cross(b).lengthSq()<1e-14) continue
      let cell=cells.get(id)
      if(!cell) {
        cell={id,material:substance,bounds:new T.Box3(),vertices:[],slices:[]}
        cells.set(id,cell)
      }
      let batch=pieces.get(cell)
      if(!batch) pieces.set(cell,batch=[])
      batch.push(p,q,r)
      for(const v of [p,q,r]) {
        cell.bounds.expandByPoint(point.fromArray(v))
        cell.vertices.push(point.x,point.y,point.z)
      }
    }
  }
  const count=source.index?.count??position.count
  const vertex=(i:number)=>vertices[source.index?.getX(i)??i]!
  for(let i=0;i<count;i+=3) {
    const p=vertex(i),q=vertex(i+1),r=vertex(i+2)
    const y=(p[1]!+q[1]!+r[1]!)/3
    if(span) substance=material.transparent?'glass':y>6.9 && y<=7.37?'stone':'metal'
    else if(area==='library' && y>2.8 && Math.abs(p[0]!)<10 && Math.abs(p[2]!-22.8)<10)
      substance=p[7]!>p[6]!?'foliage':'wood'
    else if(material.transparent || material.alphaTest>0) substance='metal'
    else if(material.map && Math.abs(p[4]!)<.5) substance='glass'
    else substance=p[6]!<.18 && p[7]!<.27?'metal':'stone'
    partition([p,q,r],grid,origin,collect)
  }

  // Keep one draw call per source mesh. Each cell owns consecutive triangles
  // within each material and can be removed without copying the rest of it.
  const geometry=new T.BufferGeometry()
  const length=Array.from(pieces.values()).reduce((n,list)=>n+list.length,0)
  const index=new T.BufferAttribute(new Uint32Array(length),1).setUsage(T.DynamicDrawUsage)
  const pos=new Float32Array(length*3),normals=new Float32Array(length*3)
  const colors=new Float32Array(length*3),coords=new Float32Array(length*2)
  let offset=0
  for(const [cell,rows] of pieces) {
    cell.slices.push({index,start:offset,count:rows.length})
    for(const v of rows) {
      for(let k=0;k<3;k++) {
        pos[offset*3+k]=v[k]!
        normals[offset*3+k]=v[k+3]!
        colors[offset*3+k]=v[k+6]!
      }
      coords[offset*2]=v[9]!
      coords[offset*2+1]=v[10]!
      index.setX(offset,offset)
      offset++
    }
  }
  geometry.setAttribute('position',new T.BufferAttribute(pos,3))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3))
  if(color) geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  if(uv) geometry.setAttribute('uv',new T.BufferAttribute(coords,2))
  geometry.setIndex(index)
  geometry.computeBoundingSphere()
  source.dispose()
  if(material.map) material.map.anisotropy=8
  const result=new T.Mesh(geometry,material)
  result.name=mesh.name
  result.castShadow=!material.transparent
  result.receiveShadow=true
  return result
}

export function landmarkParts(model:T.Group) {
  const cells=new Map<string,Cell>()
  const group=new T.Group()
  const parts:Part[]=[]
  // The imported model is also needed by assembleOverview. Do not move it.
  const frame=new T.Group()
  frame.applyMatrix4(campusTransform(model.userData))
  frame.add(model)
  frame.updateMatrixWorld(true)
  for(const [name,area] of layers) {
    const source=model.children.find(c=>c.name===name)
    if(!source?.children.length) throw Error('xiaoxiang.glb · 缺少 v0.3.2 图层 '+name)
    const target=new T.Group()
    target.name=name
    group.add(target)
    for(const mesh of source.children) {
      if(!(mesh instanceof T.Mesh)) throw Error('xiaoxiang.glb · 未知结构 '+mesh.name)
      target.add(cutMesh(mesh,area,cells))
    }
  }
  frame.remove(model)
  const ranges=new Map<string,Slice[]>()
  for(const {id,material,bounds,vertices,slices} of cells.values()) {
    const center=bounds.getCenter(new T.Vector3())
    const size=bounds.getSize(new T.Vector3()).max(new T.Vector3(.025,.025,.025))
    const points=Float32Array.from(vertices,(x,i)=>x-center.getComponent(i%3))
    const finish=material==='glass'?'glass':material==='metal'?'bridgeSteel':material==='wood'?'bark':
      material==='foliage'?'leaves':'tile'
    parts.push({id,center:center.toArray(),size:size.toArray(),material,finish,triangles:points})
    ranges.set(id,slices)
  }
  function visible(id:string,on:boolean) {
    const slots=ranges.get(id)
    if(!slots) return false
    for(const {index,start,count} of slots) {
      for(let i=start;i<start+count;i++) index.setX(i,on?i:start)
      index.addUpdateRange(start,count)
      index.needsUpdate=true
    }
    return true
  }
  return {parts,group,visible}
}
