import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const ink = 0x253945, iron = 0x446167, steel = 0x9dadb1, chalk = 0xf0eee1, teal = 0x157a71
export const plum = 0x72442b, wood = [0xc07a42,0xd39051,0xb36d39,0xe09a55]
const Y = new T.Vector3(0,1,0)
const toVector = p => new T.Vector3(...p)
export const both = [-1,1]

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
    g.deleteAttribute('uv')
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
    put(color,geo,c,rotation,surface)
  }
  function rod(color, a, b, r, top=r, sides=12, surface) {
    const dir = toVector(b).sub(toVector(a))
    const geo = new T.CylinderGeometry(top,r,dir.length(),far ? Math.min(6,sides) : sides)
    const mid = toVector(a).lerp(toVector(b),.5)
    put(color,geo,mid.toArray(),new T.Quaternion().setFromUnitVectors(Y,dir.normalize()),surface)
  }
  function loop(color,c,r,t,rotation) {
    put(color,new T.TorusGeometry(r,t,far?4:8,far?12:32),c,rotation)
  }
  function curve(color,points,r) {
    const path = new T.CatmullRomCurve3(points.map(toVector))
    put(color,new T.TubeGeometry(path,points.length*(far?1:3),r,far?4:7,false),[0,0,0])
  }
  function rock(color,c,size,detail=0,angle=0) {
    put(color,new T.IcosahedronGeometry(1,far?0:detail).scale(...size),c,[angle*.4,angle,angle*.17],'matte')
  }
  function print(c,w,h,paint,angle=0) {
    const canvas = document.createElement('canvas')
    canvas.width = far?256:1024
    canvas.height = 2 ** Math.round(Math.log2(canvas.width*h/w))
    const ctx = canvas.getContext('2d')
    ctx.scale(canvas.width/768,canvas.height/(768*h/w))
    ctx.textBaseline='middle'
    paint(ctx,768,768*h/w)
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 4
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshStandardMaterial({ map:texture, roughness:.9 }))
    mesh.name = id + '-panel-' + root.children.length
    mesh.material.name = mesh.name
    mesh.position.set(...c)
    mesh.rotation.y = angle
    root.add(mesh)
  }
  function solid(center, size) { colliders.push({type:'box',center,size}) }
  function build() {
    for (const [surface,parts] of batches) {
      const material = new T.MeshStandardMaterial({
        vertexColors:true, roughness:surface==='paint'?.63:.92, metalness:surface==='paint'?.13:0,
        ...(surface==='glow'?{emissive:0xffcf79,emissiveIntensity:.65}:{}),
      })
      material.name = id + '-' + surface
      const mesh = new T.Mesh(mergeVertices(mergeGeometries(parts)),material)
      mesh.name = material.name
      root.add(mesh)
    }
    return root
  }
  return {far,box,rod,curve,loop,rock,print,rand,solid,build,colliders}
}
