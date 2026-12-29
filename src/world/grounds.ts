import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Physics } from '../physics/world'
import site from './site.json'
import { texture, randomSequence } from './surfaces'

type Path = number[][]
function tile(color: number) {
  return new T.MeshStandardMaterial({ color, roughness: .92 })
}

export function grounds(scene: T.Scene, physics: Physics) {
  const grass = tile(0x8fba49)
  const water = tile(0x43949c)
  const asphalt = tile(0x575b60)
  const walk = tile(0xd5bb94)
  const stripe = tile(0xfff7da)
  const curb = tile(0xaba798)
  const ivory = tile(0xe6e3d3)
  const parking = tile(0xb0aaa2)
  const random = randomSequence(31)
  const grain = texture(256,256,c => {
    c.fillStyle = '#ffffff'
    c.fillRect(0,0,256,256)
    for (let i=0; i<22000; i++) {
      c.fillStyle = random() < .5 ? '#8e854855' : '#55664240'
      c.fillRect(random()*256,random()*256,1,1+random()*3)
    }
  })
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.repeat.set(.125,.125)
  grass.map = grain
  water.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 place;\n' + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      place = position;`)
    shader.fragmentShader = 'varying vec3 place;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p = place.xz;
      float w = sin(p.y*16. + sin(p.x*1.8)) + .6*sin(p.x*3.7+p.y*35.);
      float haze = pow(1.-normalize(cameraPosition-place).y, 6.);
      outgoingLight += .28*haze*vec3(.6,.9,1.)+vec3(.1,.15,.15)*smoothstep(.9,1.6,w);
      #include <opaque_fragment>`)
  }
  const batches = new Map<T.Material,T.BufferGeometry[]>()
  const add = (mat: T.Material,g: T.BufferGeometry) => {
    if (!batches.has(mat)) batches.set(mat,[])
    batches.get(mat)!.push(g.index ? g.toNonIndexed() : g)
  }
  function strip(mat:T.Material, start:T.Vector2, end:T.Vector2, width:number, y:number, depth:number, solid=false) {
    const delta=end.clone().sub(start)
    const mid=start.clone().lerp(end,.5)
    const len=delta.length()
    if (len < .001) return
    const angle = -delta.angle()
    add(mat,new T.BoxGeometry(len+.01,depth,width).rotateY(angle).translate(mid.x,y,mid.y))
    if (solid) {
      const body = physics.box([mid.x,y,mid.y],[len,depth,width])
      body.setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle))
    }
  }
  function polygon(path:Path,mat:T.Material,y:number) {
    const shape=new T.Shape(path.map(p=>new T.Vector2(p[0],-p[1]!)))
    add(mat,new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,y,0))
  }
  for (const feature of site.features) {
    const { points,kind,way } = feature
    if(kind==='library') continue
    if(kind==='park') { polygon(points,grass,.009); continue }
    if(kind==='bicycles') { polygon(points,parking,.013); continue }
    const lake = kind==='water'
    const bridge = kind==='bridge'
    if (lake) polygon(points,water,.025)
    const path=points.map(p=>new T.Vector2(p[0],p[1]))
    for(let i=1; i<path.length; i++) {
      const a=path[i-1]!, b=path[i]!
      if(lake) {
        const m=a.clone().lerp(b,.5)
        if (m.x>85 && Math.abs(m.y+4.1+.74*(m.x-91))<9) continue
        strip(curb,a,b,.33,.17,.32,true)
        continue
      }
      if (kind==='walk') { strip(walk,a,b,1.62,.01,.022); continue }
      if (kind==='service') { strip(asphalt,a,b,4.8,.012,.024); continue }
      const d=b.clone().sub(a).normalize()
      const n=new T.Vector2(-d.y,d.x)
      const shift = (v:T.Vector2, k:number) => v.clone().addScaledVector(n,k)
      const divided = [382804977,1026958181,382807524,1026958182].includes(way)
      const width = divided ? 4.65 : 5.3
      const y = bridge ? .085 : .032
      const from=a.clone().addScaledVector(d,-.55)
      const to=b.clone().addScaledVector(d,.55)
      strip(asphalt,from,to,width,y/2,y)
      for (const k of (divided ? [1] : [-1,1])) {
        const edge = k * (width/2-.23)
        strip(stripe,shift(a,edge),shift(b,edge),.102,y+.004,.007)
        if (!bridge) continue
        const u=shift(a,edge+.22), v=shift(b,edge+.22)
        for (const h of [.21,.68,1.05]) strip(ivory,u,v,.16,h,.115,h===.68)
        for(let j=0; j<=56; j++) {
          const post = u.clone().lerp(v,j/56)
          add(ivory,new T.BoxGeometry(.15,1.12,.15).translate(post.x,.56,post.y))
        }
      }
      if (way===382804977 || way===382807524) {
        const length=a.distanceTo(b)
        for(let dist=1;dist+1.2<length;dist+=5) {
          const dash=shift(a,-1.55).addScaledVector(d,dist)
          strip(stripe,dash,dash.clone().addScaledVector(d,1.75),.117,y+.008,.008)
        }
      }
    }
  }
  for(let j=0;j<10;j++) {
    const z=38.3+j*.68
    strip(stripe,new T.Vector2(-20,z),new T.Vector2(-16.2,z),.34,.047,.01)
  }
  for (const [mat,geos] of batches) {
    const mesh = new T.Mesh(mergeGeometries(geos),mat)
    mesh.receiveShadow = true
    mesh.castShadow = mat===ivory
    scene.add(mesh)
    for (const g of geos) g.dispose()
  }
}

export function bicycles(scene:T.Scene) {
  const pieces = []
  const tube = (x:number,y:number,xx:number,yy:number) => {
    const length = Math.hypot(xx-x,yy-y)
    pieces.push(new T.CylinderGeometry(.026,.026,length,6)
      .rotateZ(Math.atan2(yy-y,xx-x)-Math.PI/2).translate((xx+x)/2,(yy+y)/2,0))
  }
  for (const x of [-.58,.58]) pieces.push(new T.TorusGeometry(.318,.029,5,20).translate(x,.34,0))
  tube(-.58,.34,-.18,.76)
  tube(-.58,.34,0,.34)
  tube(.58,.34,.35,.94)
  tube(.35,.76,-.18,.76)
  tube(.35,.76,0,.34)
  tube(0,.34,-.23,.89)
  pieces.push(new T.BoxGeometry(.26,.053,.13).translate(-.23,.92,0))
  pieces.push(new T.BoxGeometry(.07,.09,.5).translate(.35,.97,0))
  const bikes = new T.InstancedMesh(mergeGeometries(pieces),tile(0x384456),44)
  const pose = new T.Object3D()
  for(let i=0;i<44;i++){
    pose.position.set(i<28 ? -43+i%14*.8 : -1.2,0,i<28 ? 14+Math.floor(i/14)*5 : 9+(i-28)*.87)
    pose.rotation.y=(i<28 ? 1.26 : .25)+.09*Math.sin(i)
    pose.updateMatrix()
    bikes.setMatrixAt(i,pose.matrix)
    if(i%4===0) bikes.setColorAt(i,new T.Color(1.5,2,3))
  }
  bikes.castShadow = true
  scene.add(bikes)
}
