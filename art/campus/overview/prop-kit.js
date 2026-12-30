import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const ink = 0x253945, iron = 0x446167, steel = 0x9dadb1, chalk = 0xf0eee1, teal = 0x157a71
export const plum = 0x72442b, wood = [0xc07a42,0xd39051,0xb36d39,0xe09a55]
const Y = new T.Vector3(0,1,0)
const toVector = p => new T.Vector3(...p)
export const both = [-1,1]

// UVs use local board dimensions so grain continues over the bevels.
// One repeatable canvas is shared by all timber, including the static export.
let timber
function woodGrain(){
  if(timber)return timber
  const c=document.createElement('canvas')
  c.width=1024;c.height=256
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(1024,256)
  let seed=24717
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let y=0;y<256;y++)for(let x=0;x<1024;x++){
    const u=x*Math.PI/512,v=y*Math.PI/128
    const knot=Math.exp(-((x-672)**2/5800+(y-104)**2/354))
    const t=v+.041*Math.sin(2*u+v)+.024*Math.sin(5*u-2*v)+knot*(y-104)*.026
    const n=239+6*Math.sin(13*t)+5*Math.cos(31*t+2*Math.sin(u))+7*Math.sin(97*t)
      -21*Math.pow(.5+.5*Math.sin(43*t+3*Math.sin(2*u)),6)-29*knot+(random()-.5)*19
    const j=4*(y*1024+x)
    pixels.data[j]=n+7;pixels.data[j+1]=n+2;pixels.data[j+2]=n-3;pixels.data[j+3]=255
  }
  ctx.putImageData(pixels,0,0)
  timber=new T.CanvasTexture(c);timber.colorSpace=T.SRGBColorSpace
  timber.wrapS=timber.wrapT=T.RepeatWrapping;timber.anisotropy=8
  return timber
}

export function kit(id, far) {
  const root = new T.Group()
  root.name = id
  const colliders = []
  const batches = new Map()
  let state = 20261229
  function rand() {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  function put(color, shape, center, rotation, surface = 'paint') {
    const g = shape.index ? shape.toNonIndexed() : shape
    if(surface==='wood'){
      const {position:p,uv,normal}=g.attributes
      const alongZ=shape.parameters.depth>shape.parameters.width
      for(let i=0;i<p.count;i++){
        const u=alongZ?p.getZ(i):p.getX(i)
        const v=Math.abs(normal.getY(i))>.55?(alongZ?p.getX(i):p.getZ(i)):p.getY(i)
        uv.setXY(i,u/1.86+.63+center[0],v/.4+center[1]*2.41+center[2]*1.12)
      }
    }else g.deleteAttribute('uv')
    if (rotation) {
      if (rotation.isQuaternion) g.applyQuaternion(rotation)
      else g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2])
    }
    g.translate(...center)
    const rgb = new T.Color(color)
    const tint = new Float32Array(g.attributes.position.count * 3)
    for (let i=0; i<tint.length; i+=3) rgb.toArray(tint,i)
    g.setAttribute('color', new T.BufferAttribute(tint,3))
    if (!batches.has(surface)) batches.set(surface,[])
    batches.get(surface).push(g)
  }
  function box(color, c, size, radius=0, rotation, surface) {
    const geo = radius && !far ? new RoundedBoxGeometry(...size,1,Math.min(radius,Math.min(...size)*.46)) : new T.BoxGeometry(...size)
    put(color,geo,c,rotation,!far&&wood.includes(color)?'wood':surface)
  }
  function rod(color, a, b, r, top=r, sides=12, surface) {
    const dir = toVector(b).sub(toVector(a))
    const geo = new T.CylinderGeometry(top,r,dir.length(),far ? Math.min(6,sides) : sides)
    const mid = toVector(a).lerp(toVector(b),.5)
    put(color,geo,mid.toArray(),new T.Quaternion().setFromUnitVectors(Y,dir.normalize()),surface)
  }
  function loop(color,c,r,t,rotation) {
    put(color,new T.TorusGeometry(r,t,far?4:12,far?12:48),c,rotation)
  }
  function curve(color,points,r) {
    const path = new T.CatmullRomCurve3(points.map(toVector))
    put(color,new T.TubeGeometry(path,points.length*(far?1:3),r,far?4:7,false),[0,0,0])
  }
  function rock(color,c,size,detail=0,angle=0) {
    put(color,new T.IcosahedronGeometry(1,far?0:detail).scale(...size),c,[angle*.4,angle,angle*.17],'matte')
  }
  // Horizontal artwork shares the same drawing coordinates as upright panels.
  function print(c,w,h,paint,angle=0,flat=false,res=2048) {
    const canvas = document.createElement('canvas')
    canvas.width = far?Math.min(256,res):res
    canvas.height = Math.min(4096,2 ** Math.round(Math.log2(canvas.width*h/w)))
    const ctx = canvas.getContext('2d')
    ctx.scale(canvas.width/768,canvas.height/(768*h/w))
    ctx.textBaseline='middle'
    paint(ctx,768,768*h/w)
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 8
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshStandardMaterial({ map:texture, roughness:.9 }))
    mesh.name = id + '-panel-' + root.children.length
    mesh.material.name = mesh.name
    mesh.position.set(...c)
    mesh.rotation.order='YXZ'
    mesh.rotation.y = angle
    if(flat)mesh.rotation.x=-Math.PI/2
    root.add(mesh)
    return mesh
  }
  function solid(center, size) { colliders.push({type:'box',center,size}) }
  function build() {
    for (const [surface,parts] of batches) {
      const material = new T.MeshStandardMaterial({
        vertexColors:true, roughness:surface==='paint'?.63:.92, metalness:surface==='paint'?.13:0,
        ...(surface==='glass'?{transparent:true,opacity:id==='vending'?.117:.32,roughness:.18,metalness:.18,depthWrite:false}:{}),
        ...(surface==='leaves'?{side:T.DoubleSide}:{}),
        ...(surface==='wood'?{map:woodGrain(),roughness:.69}:{}),
        ...(surface==='glow'?{emissive:0xffcf79,emissiveIntensity:.65}:{}),
      })
      material.name = id + '-' + surface
      const mesh = new T.Mesh(mergeVertices(mergeGeometries(parts)),material)
      mesh.name = material.name
      root.add(mesh)
    }
    return root
  }
  return {far,put,box,rod,curve,loop,rock,print,rand,solid,build,colliders}
}
