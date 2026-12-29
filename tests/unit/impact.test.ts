import { expect, it, vi } from 'vitest'
import { InstancedMesh, LineSegments, PointLight, Points, Scene, Sprite, Texture, Vector3 } from 'three'
import { ImpactFX } from '../../src/feedback/impact'
import { disposeScene } from '../../src/world/plaza'

vi.mock('../../src/world/surfaces', () => ({ texture: () => new Texture() }))

it('连射与射空不截断前一发的粉尘和火花，复原会立即清场', () => {
  const scene = new Scene()
  const fx = new ImpactFX(scene)
  const start = new Vector3(0,1,5)
  const hit = { point: new Vector3(0,1,0), normal: new Vector3(0,0,1), distance: 5, round: 0 }
  const visible = () => {
    let sparks = 0, dust = 0
    scene.traverseVisible(object => {
      if (object instanceof InstancedMesh) sparks += object.count
      if (object instanceof Points) dust += object.geometry.getAttribute('position').count
      if (object instanceof Sprite && object.material.opacity > 0) dust++
    })
    return { sparks, dust }
  }
  const panel = (x: number) => fx.emit(start, {
    ...hit, point: new Vector3(x,1,0),
    part: { id: 'panel'+x, center: [x,1,0], size: [2,2,.1], material: 'stone', finish: 'tile' },
  }, false)
  try {
    panel(0)
    fx.update(.25)
    const tail = visible()
    expect(tail.sparks).toBeGreaterThan(0)
    expect(tail.dust).toBeGreaterThan(0)
    fx.emit(start, hit, true)
    expect(visible()).toEqual(tail)
    fx.update(.35)
    expect(visible().sparks).toBe(0)
    expect(visible().dust).toBeGreaterThan(0)
    fx.update(.26)
    expect(visible()).toEqual({ sparks:0, dust:0 })
    for (let x=0;x<5;x++) {
      fx.update(.25)
      panel(x)
    }
    const centers: number[] = []
    scene.traverseVisible(object => {
      if (object instanceof Points) centers.push(object.getWorldPosition(new Vector3()).x)
    })
    expect(centers.sort()).toEqual([1,2,3,4])
    expect(visible().sparks).toBeGreaterThan(tail.sparks)
    fx.clear()
    expect(visible()).toEqual({ sparks:0, dust:0 })
  } finally {
    disposeScene(scene)
  }
})

it('开火后在暂停菜单减少动态效果，恢复首帧即关闭闪光并保留裂纹', () => {
  const scene = new Scene()
  const fx = new ImpactFX(scene)
  const flashes = () => {
    const visible: string[] = []
    scene.traverseVisible(object => {
      if (object instanceof PointLight && object.intensity > 0) visible.push('light')
      if (object instanceof Sprite && object.material.opacity > 0) visible.push('flare')
    })
    return visible
  }
  try {
    fx.emit(new Vector3(0,1,2), {
      part: { id: 'pane', center: [0,1,0], size: [2,2,.1], material: 'glass', finish: 'glass' },
      point: new Vector3(0,1,.05), normal: new Vector3(0,0,1), distance: 2, round: 0,
    }, false)
    fx.update(.05)
    expect(flashes()).toContain('flare')
    expect(flashes()).toContain('light')
    fx.reduceMotion()
    expect(flashes()).toEqual([])
    const cracks: LineSegments[] = []
    scene.traverseVisible(object => { if (object instanceof LineSegments) cracks.push(object) })
    expect(cracks).toHaveLength(1)
    fx.update(1/60)
    expect(flashes()).toEqual([])
  } finally {
    disposeScene(scene)
  }
})
