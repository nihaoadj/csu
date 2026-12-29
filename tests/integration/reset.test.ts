import RAPIER from '@dimforge/rapier3d-compat'
import { it, expect, beforeAll } from 'vitest'
import { PerspectiveCamera, Vector3, Scene } from 'three'
import { buildWorld, stepWorld } from '../../src/physics/world'
import { Round } from '../../src/core/reset'
import { Debris } from '../../src/destruction/debris'
import { trace } from '../../src/player/aim'
import { Player } from '../../src/player/controller'
import { CameraRig } from '../../src/player/camera'
import { Pulse } from '../../src/weapons/pulse'
import { disposeScene, furnishPlaza } from '../../src/world/plaza'
import { readFileSync } from 'node:fs'
import type { Manifest } from '../../src/world/campus'
import ids from '../fixtures/library-bay.json'

beforeAll(async () => { await RAPIER.init() })

it('连射耗尽碎块预算后，新落点仍有飞散物，复原释放全部刚体', () => {
  const { world } = buildWorld([])
  const scene = new Scene()
  const debris = new Debris(scene,world)
  const normal = new Vector3(0,0,1)
  const data: Manifest = JSON.parse(readFileSync('public/assets/campus/xiaoxiang/campus.json','utf8'))
  try {
    const panes = data.parts.filter(part => part.id.startsWith('library.entry.pane.'))
    for (const part of panes) {
      debris.launch(part, { part, point: new Vector3(...part.center), normal, round: 0, distance: 2 })
    }
    const next = data.parts.find(part => part.id === 'library.eastwing.pane.0.0')!
    const impact = { part: next, point: new Vector3(...next.center), normal, round: 0, distance: 2 }
    debris.launch(next, impact)
    const fragments = world.bodies.getAll()
    expect(fragments.length).toBe(72)
    expect(fragments.some(body => body.translation().x > 28)).toBe(true)
    const handles = fragments.map(body => body.handle)
    const stone = data.parts.find(part => part.material==='stone')!
    debris.launch(stone,{ ...impact,part:stone,point:new Vector3(...stone.center) })
    stepWorld(world)
    expect(world.bodies.getAll().map(body => body.handle)).toEqual(handles)
    expect(world.colliders.len()).toBe(73) // 72 shards plus the ground
    expect(fragments.some(body=>(body.collider(0).halfExtents()?.z ?? 0) > .02)).toBe(true)
    const neighbor = data.parts.find(part => part.id === 'library.eastwing.pane.1.0')!
    debris.launch(neighbor, impact)
    expect(world.bodies.getAll().map(body => body.handle)).toEqual(fragments.map(body => body.handle))
    debris.clear()
    expect(world.bodies.len()).toBe(0)
  } finally {
    disposeScene(scene)
    world.free()
  }
})

it('从出生点切换视角瞄准同一扇门，破窗穿行后复原会再次被门挡住', () => {
  const data: Manifest = JSON.parse(readFileSync('public/assets/campus/xiaoxiang/campus.json','utf8'))
  const physics = buildWorld(data.parts)
  const scene = new Scene()
  const { world, byHandle } = physics
  try {
    furnishPlaza(scene, physics)
    const player = new Player(world)
    const rig = new CameraRig(new PerspectiveCamera(58,16/9))
    const round = new Round(physics, data.parts, () => {})
    const dt = 1/60
    const aim = () => rig.update(world, player.position.clone().add(new Vector3(0,.72,0)), player.direction, dt)
    const walk = () => {
      for (let i = 0; i < 500; i++) {
        player.step(dt,0,1)
        stepWorld(world)
        round.advance(dt)
      }
    }
    stepWorld(world)
    player.look(-53,74)
    const shoulder = aim()
    expect(byHandle.get(shoulder.collider!.handle)?.id).toBe(ids.glass)
    rig.toggle()
    const first = aim()
    expect(first.point.distanceTo(shoulder.point)).toBeLessThan(.001)
    const pulse = new Pulse()
    pulse.fire(round,physics,first,rig.muzzle)
    round.advance(dt)
    rig.toggle()
    // At the spawn angle the ray passes pane 5 and reaches the next bay behind it.
    expect(byHandle.get(aim().collider!.handle)?.id).toBe('library.entry.lining.6')
    walk()
    expect(player.position.z).toBeLessThan(-1)
    round.reset()
    player.reset()
    rig.reset()
    stepWorld(world)
    player.look(-53,74)
    walk()
    expect(player.position.z).toBeGreaterThan(.27)
    expect(player.position.z).toBeLessThan(1)
  } finally {
    disposeScene(scene)
    world.free()
  }
})

it('同帧下一步射线越过空窗，碎块不挡人，复原后恢复原始碰撞', () => {
  const data: Manifest = JSON.parse(readFileSync('public/assets/campus/xiaoxiang/campus.json','utf8'))
  const physics = buildWorld(data.parts)
  const { world, byHandle } = physics
  const player = new Player(world)
  const debris = new Debris(new Scene(), world)
  const hidden = new Set<string>()
  const round = new Round(physics, data.parts, (id,on) => on ? hidden.delete(id) : hidden.add(id))
  const origin = new Vector3(-16.8125,1.5,2.2)
  player.position.copy(origin).setY(.9)
  player.body.setTranslation(player.position, true)
  stepWorld(world)
  const query = (x = origin.x) => {
    const hit = trace(world, origin.clone().setX(x), new Vector3(0,0,-1))
    return byHandle.get(hit.collider!.handle)!
  }
  expect(query().id).toBe(ids.glass)
  round.parts.hit(query(),origin.clone().setZ(.27))
  for (const part of round.advance(1/60)) {
    debris.launch(part, { part, point: origin, normal: new Vector3(0,0,1), round: 0, distance: 2 })
  }
  expect(hidden.has(ids.glass)).toBe(true)
  expect(query().id).toBe(ids.stone)
  expect(query(-17.875).id).toBe(ids.frame)
  expect(world.bodies.len()).toBeGreaterThan(1)
  player.yaw = 0
  for(let i=0;i<24;i++) {
    player.step(1/60,0,1)
    stepWorld(world)
  }
  expect(player.position.z).toBeLessThan(0)
  debris.step(3)
  expect(world.bodies.len()).toBe(1)
  expect(query().id).toBe(ids.stone)
  round.parts.hit(query(),origin)
  round.reset()
  stepWorld(world)
  expect(round.advance(1)).toEqual([])
  expect(hidden.size).toBe(0)
  expect(query().id).toBe(ids.glass)
  world.free()
})
