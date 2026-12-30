import { beforeAll, expect, it } from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import { PerspectiveCamera, Vector3 } from 'three'
import { buildWorld } from '../../src/physics/world'
import { CameraRig } from '../../src/player/camera'
import { traceAim } from '../../src/player/aim'
import { Player } from '../../src/player/controller'

beforeAll(async () => { await RAPIER.init() })
const direction = new Vector3(0, 0, -1)
const eye = new Vector3(0, 1.6, 0)

it('在无障碍地面斜走五秒，角色沿准星方向匀速前进', () => {
  const { world } = buildWorld([])
  const player = new Player(world)
  try {
    player.look(-53,74)
    const expected = player.position.clone().addScaledVector(
      player.direction.clone().setY(0).normalize(), 7.6 * 5)
    world.step()
    for (let i = 0; i < 300; i++) {
      player.step(1/60, 0, 1)
      world.step()
    }
    expect(player.position.distanceTo(expected)).toBeLessThan(.03)
  } finally {
    world.free()
  }
})

it('切换视角保持意向落点，靠墙时收回镜头', () => {
  const physics = buildWorld([])
  const { world, box } = physics
  box([0, 1.5, -8], [4, 3, .5])
  world.step()
  const rig = new CameraRig(new PerspectiveCamera())
  const third = rig.update(world, eye, direction, 1)
  expect(rig.camera.position.z).toBeGreaterThan(1)
  rig.toggle()
  const first = rig.update(world, eye, direction, 1)
  expect(rig.camera.position.distanceTo(eye)).toBeLessThan(.001)
  expect(first.point.distanceTo(third.point)).toBeLessThan(.001)
  rig.toggle()
  box([0, 1, .64], [4, 4, .2])
  world.step()
  rig.update(world, eye, direction, 1)
  expect(rig.camera.position.z).toBeLessThan(.5)
  world.free()
})

it('发射端被近墙遮挡时不能绕墙命中远处', () => {
  const { world, box } = buildWorld([])
  const wall = box([0, 1, -1], [.6, 3, .1])
  box([0, 1, -10], [10, 4, .1])
  world.step()
  const hit = traceAim(world, new Vector3(1, 1.6, 0), direction, eye)
  expect(hit.blocked).toBe(true)
  expect(hit.collider?.handle).toBe(wall.handle)
  expect(hit.point.z).toBeCloseTo(-.95)
  world.free()
})

it('打穿近窗后肩后镜头不自动转向，准星仍能瞄准同一条射线上的后墙', () => {
  const { world, box } = buildWorld([])
  try {
    const pane = box([0, 1.5, -2], [4, 3, .1])
    const wall = box([0, 1.5, -18], [4, 3, .1])
    world.step()
    const camera = new PerspectiveCamera(58, 16/9, .045, 450)
    const rig = new CameraRig(camera)
    const near = rig.update(world, eye, direction, 1/60)
    const orientation = camera.quaternion.clone()
    expect(near.collider?.handle).toBe(pane.handle)
    pane.setEnabled(false)
    world.step()
    const far = rig.update(world, eye, direction, 1/60)
    expect(far.collider?.handle).toBe(wall.handle)
    expect(far.point.x).toBeCloseTo(0, 4)
    expect(far.point.y).toBeCloseTo(eye.y, 4)
    expect(camera.quaternion.angleTo(orientation)).toBeLessThan(.00001)
    rig.toggle()
    const first = rig.update(world, eye, direction, 1/60)
    expect(first.point.distanceTo(far.point)).toBeLessThan(.001)
  } finally {
    world.free()
  }
})

it('持续前进时胶囊被完整墙面挡住', () => {
  const { world, box } = buildWorld([])
  const player = new Player(world)
  const start = player.position.clone()
  box([start.x, 1.5, start.z - 1.8], [10, 3, .2])
  world.step()
  for (let i = 0; i < 90; i++) {
    player.step(1/60, 0, 1)
    world.step()
  }
  expect(player.position.z).toBeLessThan(start.z - 1)
  expect(player.position.z).toBeGreaterThan(start.z - 1.6)
  world.free()
})

it('第三人称俯冲镜头能拍到下方且与第一人称命中同一点',()=>{
  const {world,box}=buildWorld([])
  try {
    const target=box([0,24,-32],[6,6,.5])
    world.step()
    const camera=new PerspectiveCamera(58,16/9,.045,450)
    const rig=new CameraRig(camera)
    const from=new Vector3(0,24,0)
    const third=rig.update(world,from,direction,1,'hero',-20)
    expect(camera.position.y).toBeGreaterThan(26)
    expect(camera.getWorldDirection(new Vector3()).y).toBeLessThan(-.3)
    expect(third.collider?.handle).toBe(target.handle)
    rig.toggle()
    const first=rig.update(world,from,direction,1/60,'hero',-20)
    expect(first.point.distanceTo(third.point)).toBeLessThan(.001)
    expect(camera.getWorldDirection(new Vector3()).distanceTo(direction)).toBeLessThan(.001)
  } finally {world.free()}
})
