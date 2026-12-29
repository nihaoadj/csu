import {beforeAll, expect, it, vi} from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import {Scene, Texture, Vector3} from 'three'
import {Round} from '../../src/core/reset'
import {buildWorld, PLAYER, SOLID} from '../../src/physics/world'
import {Pulse} from '../../src/weapons/pulse'
import {trace} from '../../src/player/aim'
import {Vegetation} from '../../src/world/vegetation'
import {plaza, disposeScene} from '../../src/world/plaza'
import {stops} from '../../src/world/stops'
import {teachingParts} from '../../src/world/teaching'
import {districtParts} from '../../src/world/district'
import {libraryInterior,classrooms} from '../../src/world/interior'
import type {Manifest} from '../../src/world/campus'
import library from '../../public/assets/campus/xiaoxiang/campus.json'

vi.mock('../../src/world/surfaces',async importOriginal=>({
  ...await importOriginal<typeof import('../../src/world/surfaces')>(),texture:()=>new Texture(),
}))

beforeAll(async () => { await RAPIER.init() })

it.each(['library','A','B','C','D'])('%s 单栋由地面射线逐层打穿后可整栋复原',key=>{
  const blocks=teachingParts()
  const parts = (key === 'library' ? [...(library as Manifest).parts,...libraryInterior()] : [...blocks,...classrooms(blocks)])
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
      const muzzle = new Vector3(edge,1.6,aim.z)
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

it('地图落点留出整个人物空间，五栋主体与双廊桥均可命中、脱落和复原',()=>{
  const scene = new Scene()
  const blocks=teachingParts()
  const parts = [...(library as Manifest).parts,...libraryInterior(),...blocks,...classrooms(blocks),...districtParts()]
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
    for (const {name,x,z,tx,ty,tz} of stops) {
      const obstruction = world.intersectionWithShape({x,y:.91,z},{x:0,y:0,z:0,w:1},capsule,undefined,PLAYER)
      expect.soft(obstruction?.handle,name+' 站位').toBeUndefined()
      const eye = new Vector3(x,1.63,z)
      const dir = new Vector3(tx,ty,tz).sub(eye).normalize()
      const ray = () => trace(world,eye,dir)
      const hit = ray()
      const part = hit.collider && physics.byHandle.get(hit.collider.handle)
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
