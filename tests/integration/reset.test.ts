import RAPIER from '@dimforge/rapier3d-compat'
import { it, expect, beforeAll } from 'vitest'
import { Vector3, Scene } from 'three'
import { buildWorld } from '../../src/physics/world'
import { Round } from '../../src/core/reset'
import { Debris } from '../../src/destruction/debris'
import { trace } from '../../src/player/aim'
import { Player } from '../../src/player/controller'
import { readFileSync } from 'node:fs'
import type { Manifest } from '../../src/world/campus'
import ids from '../fixtures/library-bay.json'

beforeAll(async () => { await RAPIER.init() })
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
  world.step()
  const query = (x = origin.x) => {
    const hit = trace(world, origin.clone().setX(x), new Vector3(0,0,-1))
    return byHandle.get(hit.collider!.handle)!
  }
  expect(query().id).toBe(ids.glass)
  round.parts.hit(query(),origin.clone().setZ(.27))
  for (const part of round.advance(1/60)) debris.launch(part,origin,new Vector3(0,0,1))
  expect(hidden.has(ids.glass)).toBe(true)
  expect(query().id).toBe(ids.stone)
  expect(query(-17.875).id).toBe(ids.frame)
  expect(world.bodies.len()).toBeGreaterThan(1)
  player.yaw = 0
  for(let i=0;i<24;i++) {
    player.step(1/60,0,1)
    world.step()
  }
  expect(player.position.z).toBeLessThan(0)
  debris.step(3)
  expect(world.bodies.len()).toBe(1)
  expect(query().id).toBe(ids.stone)
  round.parts.hit(query(),origin)
  round.reset()
  world.step()
  expect(round.advance(1)).toEqual([])
  expect(hidden.size).toBe(0)
  expect(query().id).toBe(ids.glass)
  world.free()
})
