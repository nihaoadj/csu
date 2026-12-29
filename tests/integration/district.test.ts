import { beforeAll, it, expect } from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import { Vector3 } from 'three'
import { buildWorld } from '../../src/physics/world'
import { Round } from '../../src/core/reset'
import { trace } from '../../src/player/aim'
import type { Part } from '../../src/world/campus'

beforeAll(async () => { await RAPIER.init() })

it('书架被直接命中且支承楼板同时脱落时，只结算一次并可复原',()=>{
  const floor=box('library.floor',0)
  const shelf={...box('library.shelf',2),support:floor.id}
  const physics=buildWorld([floor,shelf])
  const round=new Round(physics,[floor,shelf],()=>{})
  try {
    round.parts.detach(floor)
    round.parts.detach(shelf)
    expect(round.advance(.016)).toHaveLength(2)
    expect(round.score.total).toBe(60)
    expect(round.advance(1)).toHaveLength(0)
    round.reset()
    expect(round.score.total).toBe(0)
    round.parts.detach(floor)
    expect(round.advance(.016)).toEqual([floor,shelf])
  } finally { physics.world.free() }
})

const box = (id:string, z:number): Part => ({
  id, center:[0,2,z], size:[12,4,.3], material:'stone', finish:'tile', yaw:Math.PI/2,
})

it('倾斜立面按模型朝向阻挡射线，拆除和复原立即同步', () => {
  const wing = box('A.wing',0)
  const physics = buildWorld([wing])
  const {world} = physics
  try {
    const round = new Round(physics,[wing],()=>{})
    world.step()
    const ray = () => trace(world, new Vector3(5,2,4), new Vector3(-1,0,0))
    expect(ray().collider?.handle).toBe(physics.byId.get(wing.id)!.handle)
    round.parts.detach(wing)
    round.advance(1/60)
    expect(ray().collider).toBeUndefined()
    round.reset()
    expect(ray().collider?.handle).toBe(physics.byId.get(wing.id)!.handle)
  } finally { world.free() }
})

it.each([['B'],['C'],['B','C'],['BC']].map(keys=>({keys})))('拆除 $keys 后连廊也只结算一次并能复原', ({keys}) => {
  const parts = ['B','C','BC'].map((key,i)=>box(key+'.wall',i*20))
  const physics = buildWorld(parts)
  const hidden:string[] = []
  try {
    const round = new Round(physics,parts,(id,on)=>{ if(!on) hidden.push(id) })
    for (const part of parts) if (keys.includes(part.id.split('.')[0]!)) round.parts.detach(part)
    round.advance(1/60)
    expect(hidden.sort()).toEqual([...new Set([...keys,'BC'])].map(k=>k+'.wall').sort())
    expect(round.advance(1)).toHaveLength(0)
    expect(round.reset()).toHaveLength(hidden.length)
    expect(round.parts.count).toBe(0)
  } finally { physics.world.free() }
})
