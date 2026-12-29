import RAPIER from '@dimforge/rapier3d-compat'
import {Scene, Vector3} from 'three'
import {beforeAll,expect,it} from 'vitest'
import {Round} from '../../src/core/reset'
import {Debris} from '../../src/destruction/debris'
import {buildWorld,stepWorld} from '../../src/physics/world'
import {trace} from '../../src/player/aim'
import {Loadout} from '../../src/weapons/loadout'
import type {Part} from '../../src/world/campus'
import {disposeScene} from '../../src/world/plaza'

beforeAll(async()=>{await RAPIER.init()})

function range() {
  const parts: Part[]=[]
  for(const z of [-20,-27,-62]) for(let x=-18;x<=18;x++) {
    parts.push({id:x+'.'+z,center:[x,2,z],size:[.96,1,.2],finish:'glass',material:'glass'})
  }
  const physics=buildWorld(parts)
  const {world}=physics
  const scene=new Scene()
  const debris=new Debris(scene,world)
  const round=new Round(physics,parts,()=>{})
  const tools=new Loadout(physics,round,debris)
  const muzzle=new Vector3(0,2,0)
  const fire=(release=false,miss=false)=>tools.sample(
    trace(world,muzzle,new Vector3(0,0,miss?1:-1)),muzzle,release)
  const run=(steps:number)=>{
    const waves:number[]=[]
    for(let i=0;i<steps;i++) {
      const hit=tools.advance(1/60)
      if (hit?.wave) waves.push(hit.wave)
      stepWorld(world)
      tools.settle(round.advance(1/60))
      debris.step(1/60)
    }
    return waves
  }
  stepWorld(world)
  return {tools,fire,run,round,world,dispose:()=>{ world.free();disposeScene(scene) }}
}

it('轨道炮只在松开时发射，满蓄力比点射贯穿更深、开口更宽',()=>{
  const {tools,fire,run,round,dispose}=range()
  try {
    tools.select('rail')
    tools.press()
    expect(fire()).toEqual([])
    expect(fire(true)[0]?.power).toBe(0)
    tools.release()
    run(1)
    expect(round.parts.count).toBe(6)
    tools.press()
    expect(fire(true)).toEqual([])
    tools.cancel()
    run(42)
    tools.press()
    run(60)
    expect(tools.charge).toBe(1)
    expect(round.parts.count).toBe(6)
    tools.select('arc')
    expect(tools.charge).toBe(0)
    round.reset()
    tools.reset()
    tools.select('rail')
    tools.press()
    run(60)
    expect(fire(true)[0]?.power).toBe(1)
    tools.release()
    run(1)
    // A 4.9 m radius clips the two outside panes starting at ±4.52 m.
    expect(round.parts.count).toBe(11*3)
  } finally {dispose()}
})

it('电弧只向现存部件跳跃，同一区域重复覆盖不重复计分，换枪无法绕过冷却',()=>{
  const {tools,fire,run,round,world,dispose}=range()
  try {
    tools.select('arc')
    tools.press()
    const links=fire()[0]!.links!
    expect(links.length).toBeGreaterThan(3)
    expect(links.length).toBeLessThanOrEqual(11)
    for (const [a,b] of links) expect(a.distanceTo(b)).toBeLessThanOrEqual(7.001)
    run(1)
    expect(round.parts.count).toBeGreaterThan(15)
    expect(round.score.combo).toBe(round.parts.count)
    expect(world.bodies.len()).toBeLessThanOrEqual(72)
    tools.select('pulse')
    tools.select('arc')
    tools.press()
    expect(fire()).toEqual([])
    run(25)
    expect(tools.ready).toBe(1)
  } finally {dispose()}
})

it('核心锁定原落点，换枪不打断三次冲击，复原立即取消余波',()=>{
  const {tools,fire,run,round,dispose}=range()
  try {
    tools.select('nova')
    tools.press()
    fire()
    tools.select('rail')
    expect(run(24)).toEqual([])
    expect(round.parts.count).toBe(1)
    expect(run(3)).toEqual([5])
    const first=round.parts.count
    expect(first).toBeGreaterThan(1)
    expect(run(30)).toEqual([10,16])
    expect(round.parts.count).toBeGreaterThan(first)
    expect(round.score.longest).toEqual(round.parts.count)
    round.reset()
    tools.reset()
    tools.select('nova')
    tools.press()
    fire()
    run(15)
    round.reset()
    tools.reset()
    expect(run(55)).toEqual([])
    expect(round.score.total).toBe(0)
  } finally {dispose()}
})

it.each(['rail','arc','nova'] as const)('%s 落空不触发破坏和得分',weapon=>{
  const {tools,fire,run,round,dispose}=range()
  try {
    tools.select(weapon)
    tools.press()
    expect(fire(weapon==='rail',true)[0]?.part).toBeUndefined()
    tools.release()
    expect(run(66)).toEqual([])
    expect(round.score.total).toBe(0)
  } finally {dispose()}
})
