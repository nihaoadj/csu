import {beforeAll, expect, it, vi} from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import {Box3, Group, Mesh, type Object3D, Raycaster, Scene, Texture, Triangle, Vector3} from 'three'
import {Round} from '../../src/core/reset'
import {buildWorld, PLAYER, SOLID, stepWorld} from '../../src/physics/world'
import {Pulse} from '../../src/weapons/pulse'
import {trace} from '../../src/player/aim'
import {Vegetation} from '../../src/world/vegetation'
import {plaza, disposeScene} from '../../src/world/plaza'
import {stops} from '../../src/world/stops'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {landmarkParts,crossings} from '../../src/world/landmarks'
import {campusTransform} from '../../src/world/projection'
import {Player} from '../../src/player/controller'
import {districtParts} from '../../src/world/district'
import {libraryInterior,classrooms} from '../../src/world/interior'

vi.mock('../../src/world/surfaces',async importOriginal=>({
  ...await importOriginal<typeof import('../../src/world/surfaces')>(),texture:()=>new Texture(),
}))

let original:Group
let campus:ReturnType<typeof landmarkParts>
beforeAll(async () => {
  await RAPIER.init()
  const glb=readFileSync('public/assets/campus/xiaoxiang/overview/xiaoxiang.glb')
  const loader=new GLTFLoader().register(()=>({name:'GeometryOnly',loadTexture:async()=>new Texture()}))
  const {scene}=await loader.parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
  campus=landmarkParts(scene)
  original=scene
  original.applyMatrix4(campusTransform(scene.userData))
  original.updateMatrixWorld(true)
},15000)

it('切分后 12 个图层保留原模型的材质、空间范围和表面积',()=>{
  function surface(layer:Object3D) {
    let sum=0
    for(const mesh of layer.children) {
      if(!(mesh instanceof Mesh)) throw new Error(layer.name)
      const g=mesh.geometry,position=g.getAttribute('position')
      const face=new Triangle()
      const point=(i:number,v:Vector3)=>v.fromBufferAttribute(position,g.index?.getX(i)??i).applyMatrix4(mesh.matrixWorld)
      for(let i=0;i<(g.index?.count??position.count);i+=3) {
        point(i,face.a)
        point(i+1,face.b)
        point(i+2,face.c)
        sum+=face.getArea()
      }
    }
    return sum
  }
  expect(campus.group.children).toHaveLength(12)
  campus.group.updateMatrixWorld(true)
  for(const layer of campus.group.children) {
    const source=original.getObjectByName(layer.name)!
    expect(layer.children).toHaveLength(source.children.length)
    for(const [i,mesh] of layer.children.entries()) {
      expect((mesh as Mesh).material).toBe((source.children[i] as Mesh).material)
    }
    const before=new Box3().setFromObject(source,true)
    const after=new Box3().setFromObject(layer,true)
    expect(before.min.distanceTo(after.min),layer.name).toBeLessThan(.001)
    expect(before.max.distanceTo(after.max),layer.name).toBeLessThan(.001)
    expect(Math.abs(surface(layer)/surface(source)-1),layer.name).toBeLessThan(.00001)
  }
})

it.each(['library','A','B','C','D'])('%s 单栋由地面射线逐层打穿后可整栋复原',key=>{
  const parts = [...campus.parts,...libraryInterior(),...classrooms()]
    .filter(part=>part.id.startsWith(key+'.'))
  expect(parts.length).toBeGreaterThan(0)
  const physics = buildWorld(parts)
  const hidden = new Set<string>()
  const round = new Round(physics,parts,(id,on)=>on ? hidden.delete(id) : hidden.add(id))
  const pulse = new Pulse()
  try {
    physics.world.step()
    const edge = Math.min(...parts.map(p=>p.center[0]))-12
    for(const part of parts) {
      const aim = new Vector3(...part.center)
      // A clipped cell may start with a millimetre-wide edge. Pick the largest
      // face projected toward the test shooter instead of grazing that edge.
      const muzzle = new Vector3(edge,1.6,aim.z-12)
      const v=part.triangles
      if(v) {
        const face=new Triangle(),normal=new Vector3(),mid=new Vector3()
        const toTarget=aim.clone().sub(muzzle)
        let best=0
        for(let i=0;i<v.length;i+=9) {
          face.a.fromArray(v,i)
          face.b.fromArray(v,i+3)
          face.c.fromArray(v,i+6)
          const area=face.getArea()*Math.abs(face.getNormal(normal).dot(toTarget))
          if(area>best) {
            best=area
            face.getMidpoint(mid)
          }
        }
        aim.add(mid)
      }
      const dir = aim.sub(muzzle).normalize()
      while (!hidden.has(part.id)) {
        const hit = pulse.fire(round,physics,trace(physics.world,muzzle,dir),muzzle)
        if (!hit.part || hidden.has(hit.part.id)) throw new Error('无法清除 '+part.id)
        round.advance(1)
      }
    }
    expect(hidden.size).toBe(parts.length)
    const groups = () => new Set([...physics.byId.values()].map(c=>c.collisionGroups()))
    expect(groups()).toEqual(new Set([0]))
    round.reset()
    expect(hidden.size).toBe(0)
    expect(groups()).toEqual(new Set([SOLID]))
  } finally { physics.world.free() }
})

it('新版地图落点留出整个人物空间，五栋主体与连廊均可命中、脱落和复原',()=>{
  const scene = new Scene()
  const parts = [...campus.parts,...libraryInterior(),...classrooms(),...districtParts()]
  const physics = buildWorld(parts)
  const {world} = physics
  try {
    const plants=new Vegetation()
    plaza(scene,physics,plants)
    for (const part of plants.parts) physics.add(part)
    parts.push(...plants.parts)
    world.step()
    const round = new Round(physics,parts,()=>{})
    const capsule = new RAPIER.Capsule(.56,.32)
    const expected:Record<string,string> = {
      图书馆大厅:'library',校史馆:'osm983566665',商学院:'osm1257104115','A 座教室':'A',
      图书馆:'library', '教学楼 A 座':'A','教学楼 B 座':'B','教学楼 C 座':'C','双廊桥':'BC','教学楼 D 座':'D',
      体育场主场:'stadium',体育馆:'osm983556518',毓秀楼:'osm601681750',综合实验楼:'osm381902397',
      外语网络楼:'osm382786879',机电工程学院:'osm381902403',建筑与艺术学院:'osm382863583',理学楼群:'osm382863581',
    }
    expect(physics.byId.size).toBe(parts.length)
    for (const {name,x,z,tx,ty,tz,floor} of stops) {
      const obstruction = world.intersectionWithShape({x,y:floor+.935,z},{x:0,y:0,z:0,w:1},capsule,undefined,PLAYER)
      expect.soft(obstruction?.handle,name+' 站位').toBeUndefined()
      const eye = new Vector3(x,floor+1.655,z)
      const dir = new Vector3(tx,ty,tz).sub(eye).normalize()
      const ray = () => trace(world,eye,dir)
      const hit = ray()
      const part = hit.collider && physics.byHandle.get(hit.collider.handle)
      if(floor) expect(part?.id,name).toBeDefined()
      if (!expected[name]) continue
      expect.soft(part?.id.split('.')[0],name+' 准星').toEqual(expected[name])
      if(name==='图书馆大厅') expect(part?.id).toContain('library.inside.service.')
      if(name==='A 座教室') expect(part?.id).toContain('A.classroom.')
      if (!part) continue
      round.parts.hit(part,hit.point)
      round.advance(1)
      expect(ray().collider?.handle).not.toBe(hit.collider?.handle)
      round.reset()
      expect(ray().collider?.handle).toBe(hit.collider?.handle)
    }
  } finally {
    disposeScene(scene)
    world.free()
  }
})

it('v0.3.2 六座连廊双向步行，打穿桥面后显示与碰撞同时消失，复原可再次通行',()=>{
  const physics=buildWorld(campus.parts)
  const {world}=physics
  try {
    const round=new Round(physics,campus.parts,campus.visible)
    const player=new Player(world)
    const pulse=new Pulse()
    stepWorld(world)
    expect(crossings).toHaveLength(6)
    for(const {id,a,b,name} of crossings) {
      const layer=campus.group.getObjectByName('03_'+name.replace(' ','_'))!
      for(const side of [1,-1]) {
        const [start,end]=side===1?[a,b]:[b,a]
        player.place(new Vector3(start.x+.35*side,8.285,a.z),-side*Math.PI/2,0)
        stepWorld(world)
        for(let i=0;i<(b.x-a.x+1)*60/7.6;i++) {
          player.step(1/60,0,1)
          stepWorld(world)
        }
        expect((player.position.x-end.x)*side,name).toBeGreaterThan(.55)
        expect(player.position.y,name).toBeCloseTo(8.25,1)
      }
      const eye=new Vector3(a.x+4.1,9,a.z+.21)
      const down=()=>trace(world,eye,new Vector3(0,-1,0))
      const ray=new Raycaster(eye,new Vector3(0,-1,0))
      const visual=()=>ray.intersectObject(layer)[0]?.point.y??0
      const height=visual()
      expect(height,name).toBeCloseTo(7.35,1)
      expect(down().point.y,name).toBeCloseTo(height,3)
      const impact=pulse.fire(round,physics,down(),eye)
      expect(impact.part?.id.startsWith(id+'.'),name).toBe(true)
      round.advance(.5)
      expect(visual(),name).toBeLessThan(6.8)
      expect(down().point.y,name).toBeLessThan(6.8)
      round.reset()
      expect(visual(),name).toBeCloseTo(height,3)
      expect(down().point.y,name).toBeCloseTo(height,3)
    }
  } finally { world.free() }
},20000)
