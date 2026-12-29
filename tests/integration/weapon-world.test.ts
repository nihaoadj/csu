import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, expect, it } from 'vitest'
import { Scene, Vector3 } from 'three'
import { Round } from '../../src/core/reset'
import { FixedClock } from '../../src/core/loop'
import { Debris } from '../../src/destruction/debris'
import { buildWorld, stepWorld } from '../../src/physics/world'
import { trace } from '../../src/player/aim'
import { Loadout } from '../../src/weapons/loadout'
import type { Part } from '../../src/world/campus'
import { disposeScene } from '../../src/world/plaza'

beforeAll(async () => { await RAPIER.init() })

const dt = 1/60
function setup() {
  const parts: Part[] = Array.from({length: 63},(_,i) => ({
    id:String(i), center:[i%21-10,2+Math.floor(i/21),-20],size:[.99,.99,.1],
    material:'glass',finish:'glass',
  }))
  const physics = buildWorld(parts)
  const { world } = physics
  const scene = new Scene()
  const debris = new Debris(scene,world)
  const removed = new Set<string>()
  const round = new Round(physics,parts,(id,on) => on ? removed.delete(id) : removed.add(id))
  const tools = new Loadout(physics,round,debris)
  const muzzle = new Vector3(0,3,0)
  const aim = (x=0) => tools.sample(trace(world,muzzle,new Vector3(x,0,-20).normalize()),muzzle)
  const tick = () => {
    stepWorld(world)
    tools.settle(round.advance(dt))
    debris.step(dt)
    tools.advance(dt)
  }
  const dispose = () => { disposeScene(scene); world.free() }
  stepWorld(world)
  return {tools,world,aim,tick,debris,removed,dispose}
}

it.each([30,60,144])('%i Hz 切割只剥离扫过的行，松手后不会继续命中', hz => {
  const {tools,aim,tick,removed,dispose} = setup()
  try {
    tools.select('cutter')
    tools.press()
    aim(-6)
    const clock = new FixedClock()
    for (let frame=0; frame<=hz/6; frame++) {
      clock.advance(frame*1000/hz,() => {
        aim(-6+72*frame/hz)
        tick()
      })
    }
    aim(6)
    tools.release()
    tick()
    aim(10)
    tick()
    expect([...removed]).toEqual(Array.from({length:13},(_,i) => String(i+25)))
  } finally { dispose() }
})

it('按下即松开也会抛散新碎块，下一次聚拢后取消不会误抛', () => {
  const {tools,aim,tick,debris,world,dispose} = setup()
  try {
    tools.select('gravity')
    tools.press()
    aim()
    tools.release()
    tick()
    expect(world.bodies.getAll().some(body => body.linvel().z < -10)).toBe(true)
    tools.press()
    aim()
    tick()
    expect(debris.heldCount).toBeGreaterThan(0)
    tools.cancel()
    expect(debris.heldCount).toBe(0)
    expect(world.bodies.getAll().some(body => body.linvel().z === 0)).toBe(true)
  } finally { dispose() }
})

it('引力剥离面板，长按保留碎块，松手重启寿命，换武器取消聚拢', () => {
  const {tools,world,debris,aim,tick,removed,dispose} = setup()
  try {
    tools.select('gravity')
    tools.press()
    aim()
    tick()
    expect(removed.size).toBeGreaterThan(13)
    const held = debris.heldCount
    expect(held).toBeGreaterThan(0)
    for(let i=0;i<150;i++) { aim(); tick() }
    expect(debris.heldCount).toBe(held)
    expect(world.bodies.len()).toBeLessThanOrEqual(72)
    tools.release()
    tick()
    expect(debris.heldCount).toBe(0)
    expect(world.bodies.getAll().some(body => body.linvel().z < -10)).toBe(true)
    tools.press()
    aim()
    tick()
    expect(debris.heldCount).toBeGreaterThan(0)
    tools.select('pulse')
    tools.release()
    aim(9)
    tick()
    expect(debris.heldCount).toBe(0)
    expect(world.bodies.getAll().every(body => body.linvel().z > -10)).toBe(true)
    for(let i=0;i<125;i++) tick()
    expect(world.bodies.len()).toBe(0)
  } finally { dispose() }
})

it('空抓不破坏，取消后需要重新按下', () => {
  const {tools,aim,tick,debris,removed,dispose} = setup()
  try {
    tools.select('gravity')
    tools.press()
    aim(40)
    tick()
    expect(debris.heldCount).toBe(0)
    tools.cancel()
    aim()
    tools.release()
    tick()
    expect(removed.size).toBe(0)
  } finally { dispose() }
})
