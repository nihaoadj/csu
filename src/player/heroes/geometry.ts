import * as T from 'three'
import {projected} from './materials'

// Centimetres inside the articulated rig. One ring describes a horizontal
// section of the body, from bottom to top. The middle of the UV strip faces -Z.
export type Section=[height:number,halfWidth:number,depth:number,z?:number,x?:number]
export type Point=[angle:number,height:number]
type Surface=(theta:number,y:number,offset?:number)=>T.Vector3
type Options={
  project?:string
  reverse?:boolean
  range?:[number,number]
  segments?:number
  flatness?:number
  shade?:(x:number,y:number,z:number)=>number
  deform?:(v:T.Vector3,angle:number,height:number)=>void
}
export const radians=Math.PI/180
export const sides=[-1,1] as const
export function metal(color:number,metalness=.32,roughness=.32) {
  if(metalness>.27) {
    const lacquer=(color>>>16) > ((color>>>8)&255)*4
    return new T.MeshPhysicalMaterial({
      color,metalness:metalness+(lacquer?.2:.32),roughness:roughness+(lacquer?0:.028),
      clearcoat:lacquer?.84:.13,clearcoatRoughness:lacquer?.18:.31,
    })
  }
  return new T.MeshStandardMaterial({color,metalness,roughness})
}
export const glow=(color:number)=>new T.MeshBasicMaterial({color})
export const joint=metal(0x151921,.22,.53)
export const shadow=metal(0x070b11,.15,.7)
export const steel=metal(0x647280,.42,.3)
export const gold=metal(0xd79b47,.47,.28)
export const edge=metal(0xffdc86,.38,.28)
export const crimson=metal(0x9c1522,.41,.26)
export const wine=metal(0x540d1b,.41,.33)
export const arc=glow(0xbfffff)

export function node(parent:T.Object3D,name:string,x=0,y=0,z=0) {
  const obj=new T.Group()
  obj.position.set(x,y,z)
  obj.name=name
  parent.add(obj)
  return obj
}

export function mesh(parent:T.Object3D,m:T.Material,g:T.BufferGeometry) {
  const obj=new T.Mesh(g,m)
  obj.castShadow=!(m instanceof T.MeshBasicMaterial)
  obj.receiveShadow=obj.castShadow
  parent.add(obj)
  return obj
}

const sphere=new T.SphereGeometry(1,24,16)
export function oval(g:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number) {
  const obj=mesh(g,m,sphere)
  obj.scale.set(w,h,d)
  obj.position.set(x,y,z)
  return obj
}

export function rim(g:T.Object3D,m:T.Material,r:number,t:number,x:number,y:number,z:number) {
  const obj=mesh(g,m,new T.TorusGeometry(r,t,6,32))
  obj.position.set(x,y,z)
  return obj
}

export function cable(g:T.Object3D,m:T.Material,radius:number,pts:T.Vector3[]) {
  return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(8,pts.length*2),radius,5,false))
}

function surface(rows:Section[],opts:Options):Surface {
  const power=opts.flatness??1
  return (angle,y,lift=0)=>{
    let i=1
    while(i<rows.length-1 && rows[i]![0]<y) i++
    const lo=rows[i-1]!,hi=rows[i]!
    const t=T.MathUtils.clamp((y-lo[0])/(hi[0]-lo[0]),0,1)
    const get=(k:number)=>T.MathUtils.lerp(lo[k]??0,hi[k]??0,t)
    const a=radians*angle,s=Math.sin(a),c=Math.cos(a)
    const v=new T.Vector3(get(4)+Math.sign(s)*Math.pow(Math.abs(s),power)*(get(1)+lift),
      y,get(3)-Math.sign(c)*Math.pow(Math.abs(c),power)*(get(2)+lift))
    opts.deform?.(v,a,y)
    return v
  }
}

// Use the same interpolation for the envelope, raised plates, seams and lights.
export function loft(parent:T.Object3D,m:T.Material,rows:Section[],opts:Options={}) {
  const at=surface(rows,opts)
  const overlay=projected(opts.project)
  const texU=(u:number)=>opts.reverse?1-u:u
  const n=opts.segments??32
  const pos:number[]=[],uv:number[]=[],idx:number[]=[]
  const [y0,y1]=opts.range??[rows[0]![0],rows.at(-1)![0]]
  const height=y1-y0
  rows.forEach(([y],j)=>{
    for(let i=0;i<=n;i++) {
      const u=i/n
      pos.push(...at(360*u-180,y).toArray())
      uv.push(texU(u),(y-y0)/height)
      if(i===n||j===rows.length-1) continue
      const k=(n+1)*j+i,b=k+n+1
      idx.push(k,b,b+1,k,b+1,k+1)
    }
  })
  // At articulated joints the end rings can be visible from below. Separate
  // cap vertices keep the side normals smooth right up to the bevel.
  for(const row of [0,rows.length-1]) {
    const start=(n+1)*row
    const k=pos.length/3
    const center=new T.Vector3()
    for(let i=0;i<n;i++) {
      const p=new T.Vector3().fromArray(pos,3*(start+i))
      center.add(p)
      pos.push(p.x,p.y,p.z)
      uv.push(.5+.045*Math.sin(i*2*Math.PI/n),row?.94:.06)
      const a=k+i,b=k+(i+1)%n
      if(row) idx.push(k+n,b,a)
      else idx.push(k+n,a,b)
    }
    pos.push(...center.divideScalar(n).toArray())
    uv.push(.5,row?.985:.015)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const normals=geo.getAttribute('normal')
  for(let j=0;j<rows.length;j++) {
    const a=j*(n+1)
    const v=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,a+n)).normalize()
    normals.setXYZ(a,v.x,v.y,v.z)
    normals.setXYZ(a+n,v.x,v.y,v.z)
  }
  if(opts.shade && m instanceof T.MeshStandardMaterial) {
    const colors:number[]=[]
    for(let i=0;i<pos.length;i+=3) {
      const f=opts.shade(pos[i]!,pos[i+1]!,pos[i+2]!)
      colors.push(f,f,f)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    m=m.clone()
    m.vertexColors=true
  }
  mesh(parent,overlay??m,geo)

  function line(mat:T.Material,path:Point[],radius=.15,lift=.34) {
    const pts=[at(...path[0]!,lift)]
    for(let i=1;i<path.length;i++) {
      const [a,y]=path[i-1]!,[b,z]=path[i]!
      const steps=Math.max(1,Math.ceil(Math.abs(a-b)/7),Math.ceil(Math.abs(y-z)/2))
      for(let j=1;j<=steps;j++) pts.push(at(a+(b-a)*j/steps,y+(z-y)*j/steps,lift))
    }
    return cable(parent,mat,overlay?radius*.44:radius,pts)
  }

  // Subdivide in (angle, height) before projecting. Straight triangles between
  // a shoulder and sternum would otherwise cut through the curved chest.
  function plate(mat:T.Material,path:Point[],lift=.48,solid=false) {
    const vertices:number[]=[],indices:number[]=[],coords:number[]=[]
    const contour=path.map(([x,y])=>new T.Vector2(x,y))
    const triangles=T.ShapeUtils.triangulateShape(contour,[])
    const table=new Map<string,number>()
    function vertex(a:number,y:number) {
      const key=Math.round(a*1000)+','+Math.round(y*1000)
      const old=table.get(key)
      if(old!==undefined) return old
      const k=vertices.length/3
      vertices.push(...at(a,y,lift).toArray())
      coords.push(texU(a/360+.5),(y-y0)/height)
      table.set(key,k)
      return k
    }
    const split=Math.min(14,Math.max(3,Math.ceil((Math.max(...path.map(p=>p[0]))-Math.min(...path.map(p=>p[0])))/6)))
    for(const triangle of triangles) {
      const [a,b,c]=triangle.map(i=>contour[i]!) as [T.Vector2,T.Vector2,T.Vector2]
      function point(i:number,j:number) {
        const k=split-i-j
        return vertex((i*a.x+j*b.x+k*c.x)/split,(i*a.y+j*b.y+k*c.y)/split)
      }
      for(let i=0;i<split;i++) for(let j=0;j<split-i;j++) {
        const u=point(i+1,j),v=point(i,j+1)
        indices.push(point(i,j),v,u)
        if(i+j+1<split) indices.push(u,v,point(i+1,j+1))
      }
    }
    // Weld the exposed edges back to the suit. Each bevel has its own
    // normals, preventing a dark fringe on the outer face when it rotates.
    const clockwise=T.ShapeUtils.isClockWise(contour)
    for(let i=0;i<contour.length;i++) {
      const a=contour[i]!,b=contour[(i+1)%contour.length]!
      let k=vertices.length/3
      for(let j=0;j<=split;j++,k+=2) {
        const u=j/split
        const angle=T.MathUtils.lerp(a.x,b.x,u),y=T.MathUtils.lerp(a.y,b.y,u)
        vertices.push(...at(angle,y,lift).toArray(),...at(angle,y,-.025).toArray())
        for(let t=0;t<2;t++) coords.push(texU(angle/360+.5),(y-y0)/height)
        if(j===split) break
        if(clockwise) indices.push(k,k+1,k+2,k+1,k+3,k+2)
        else indices.push(k,k+2,k+1,k+1,k+2,k+3)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return mesh(parent,solid||mat instanceof T.MeshBasicMaterial?mat:overlay??mat,geo)
  }
  return {at,plate,line,overlay}
}

export type Shell=ReturnType<typeof loft>
export const mirror=(path:Point[],side:number,offset=0):Point[]=>path.map(([a,y])=>[offset+a*side,y])
