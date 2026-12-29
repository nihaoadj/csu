import RAPIER from '@dimforge/rapier3d-compat'
import {beforeAll,expect,it,vi} from 'vitest'
import {readFile} from 'node:fs/promises'
import {Group,InstancedMesh,Scene,Vector3,Matrix4,TextureLoader,Texture} from 'three'
import {Round} from '../../src/core/reset'
import {buildWorld,stepWorld} from '../../src/physics/world'
import {trace} from '../../src/player/aim'
import {Vegetation} from '../../src/world/vegetation'
import {furnishPlaza,disposeScene} from '../../src/world/plaza'
import {props} from '../../src/world/props'
import {facadeProfiles} from '../../src/world/detail'
import {Fracture} from '../../src/feedback/fracture'
import type {Part} from '../../src/world/campus'

beforeAll(async()=>{await RAPIER.init()})

it('同株树冠可单独切下，主干断裂只带走剩余树冠，倒下途中能立即复原',()=>{
  const plants=new Vegetation(),scene=new Scene()
  const physics=buildWorld([])
  const eye=new Vector3(-36,1.72,39)
  try {
    furnishPlaza(scene,physics,plants)
    for(const part of plants.parts) physics.add(part)
    stepWorld(physics.world)
    const round=new Round(physics,plants.parts,(id,on)=>plants.visible(id,on))
    const ray=()=>trace(physics.world,eye,new Vector3(0,0,-1),7).collider
    const trunk=physics.byHandle.get(ray()!.handle)!
    expect(trunk.finish).toBe('trunk')
    const crowns=plants.parts.filter(p=>p.support===trunk.id)
    expect(crowns).toHaveLength(17)
    round.parts.detach(crowns[0]!)
    round.advance(1/60)
    expect(round.score.total).toBe(5)
    expect(ray()).toBeTruthy()
    round.parts.detach(trunk)
    const broken=round.advance(1/60)
    expect(broken).toHaveLength(17)
    expect(broken).not.toContain(crowns[0])
    expect(ray()).toBeUndefined()
    plants.step(.5,broken,eye,false)
    plants.reset()
    round.reset()
    plants.step(2,[],eye,false)
    expect(physics.byHandle.get(ray()!.handle)).toBe(trunk)
    expect(round.score.total).toBe(0)
    expect(physics.byId.get(crowns[0]!.id)!.collisionGroups()).not.toBe(0)
  } finally {physics.world.free();disposeScene(scene)}
})

it('真实 GLB 近远景切换不会补回已毁树木、花箱和绿篱，复原恢复近景',async()=>{
  const plants=new Vegetation()
  const scene=new Scene()
  const physics=buildWorld([])
  // Node has no DOM image decoder. Keep the actual meshes, poses and collider
  // metadata but skip the notice-board image, which has no role in collisions.
  vi.stubGlobal('self',globalThis)
  vi.spyOn(TextureLoader.prototype,'load').mockImplementation((_url,ready)=>{
    const texture=new Texture<HTMLImageElement>()
    ready?.(texture)
    return texture
  })
  vi.stubGlobal('fetch',async(url:string)=>new Response(new Uint8Array(await readFile(url.replace('./assets/','public/assets/')))))
  try {
    const models=await props(plants)
    scene.add(models.group)
    models.collide(physics)
    for(const part of plants.parts) physics.add(part)
    stepWorld(physics.world)
    const round=new Round(physics,plants.parts,(id,on)=>plants.visible(id,on))
    const eye=new Vector3(-126,1.6,233)
    const count=(x:number)=>{
      eye.x=x
      models.update(eye)
      return models.group.children.reduce((n,mesh)=>n+(mesh as InstancedMesh).count,0)
    }
    const near=count(-126),far=count(-190)
    for(const p of plants.parts) if(p.finish!=='crown') round.parts.detach(p)
    const detached=round.advance(1/60)
    expect(detached).toHaveLength(plants.parts.length)
    expect(detached.length).toBe(72)
    plants.step(.35,detached,eye,false)
    plants.step(1.5,[],eye,false)
    expect(count(-190)).toBeLessThan(far)
    expect(count(-126)).toBeLessThan(near)
    round.reset()
    expect(count(-126)).toBe(near)
  } finally {vi.restoreAllMocks();vi.unstubAllGlobals();physics.world.free();disposeScene(scene)}
})

it('窗边型材随玻璃移除，缺口残片依附相邻实体，拆除邻板会清空残片',()=>{
  const parts:Part[]=[0,1].map(i=>({id:'A.pane.'+i,center:[i,2,0],size:[1,2,.1],finish:'glass',material:'glass'}))
  const scene=new Scene(),group=new Group()
  scene.add(group)
  const physics=buildWorld(parts)
  const details=facadeProfiles(new Map([['A',group]]),parts)
  const damage=new Fracture(scene,physics)
  const round=new Round(physics,parts,details)
  const matrix=new Matrix4()
  const scale=(mesh:InstancedMesh)=>{mesh.getMatrixAt(0,matrix);return matrix.determinant()}
  try {
    stepWorld(physics.world)
    const trim=group.children[0] as InstancedMesh
    const chips=scene.children[1] as InstancedMesh
    round.parts.detach(parts[0]!)
    damage.break(round.advance(.02),new Vector3())
    expect(scale(trim)).toBe(0)
    expect(chips.count).toBeGreaterThan(0)
    expect(scale(chips)).toBeGreaterThan(0)
    round.parts.detach(parts[1]!)
    damage.break(round.advance(.02),new Vector3())
    expect(scale(chips)).toBe(0)
    damage.clear()
    round.reset()
    expect(chips.count).toBe(0)
    expect(scale(trim)).toBeGreaterThan(0)
  } finally {physics.world.free();disposeScene(scene)}
})
