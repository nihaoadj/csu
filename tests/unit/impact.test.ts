import { expect, it, vi } from 'vitest'
import { PointLight, Scene, Sprite, Texture, Vector3 } from 'three'
import { ImpactFX } from '../../src/feedback/impact'
import { disposeScene } from '../../src/world/plaza'

vi.mock('../../src/world/surfaces', () => ({ texture: () => new Texture() }))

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
    expect(scene.getObjectByProperty('type', 'LineSegments')?.visible).toBe(true)
    fx.update(1/60)
    expect(flashes()).toEqual([])
  } finally {
    disposeScene(scene)
  }
})
