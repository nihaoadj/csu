import { expect, it } from 'vitest'
import { teachingParts } from '../../src/world/teaching'

const parts = teachingParts()

it('四座教学楼和双连廊共用唯一、可复原的部件编号', () => {
  const ids = parts.map(p => p.id)
  expect(new Set(ids).size).toBe(ids.length)
  expect(teachingParts().map(p => p.id)).toEqual(ids)
  expect(parts.every(p => p.center.every(Number.isFinite) && p.size.every(v => v > 0 && Number.isFinite(v))
    && Number.isFinite(p.yaw ?? 0) && Number.isFinite(p.roll ?? 0))).toBe(true)
})

it.each([
  ['A', -112, 254], ['B', -11, 254], ['C', 40, 254], ['D', 174, 252],
] as const)('%s 座入口朝向广场或中庭，楼体包含独立窗格和框架', (block, x, z) => {
  const building = parts.filter(p => p.id.startsWith(block + '.'))
  const sign = building.find(p => p.finish === 'sign' + block)!
  expect(Math.abs(sign.center[0] - x)).toBeLessThan(3)
  expect(Math.abs(sign.center[2] - z)).toBeLessThan(2)
  expect(Math.abs(Math.sin(sign.yaw!))).toBeCloseTo(1)
  expect(new Set(building.map(p => p.material))).toEqual(new Set(['stone', 'metal', 'glass']))
  // Trace the centre of the portico at eye height, stopping just before the doors.
  const direction = Math.sin(sign.yaw!)
  const door = building.find(p => p.id === block + '.porch.door.3')!
  expect(direction * (sign.center[0] - door.center[0])).toBeGreaterThan(4)
  for (const offset of [1, 2, 3, 4]) {
    const blocked = building.filter(p => {
      const dx = door.center[0] + offset*direction - p.center[0]
      const dz = sign.center[2] - p.center[2]
      const c = Math.cos(p.yaw!), s = Math.sin(p.yaw!)
      return Math.abs(p.center[1] - 1.6) <= p.size[1]/2
        && Math.abs(c*dx - s*dz) <= p.size[0]/2
        && Math.abs(s*dx + c*dz) <= p.size[2]/2
    })
    expect(blocked.map(p => p.id)).toEqual([])
  }
})

it('两排架空廊桥横跨中庭，保留地面净空和两桥间的天井', () => {
  const bridge = parts.filter(p => p.id.startsWith('BC.'))
  expect(bridge.every(p => p.center[1] - p.size[1] / 2 > 3)).toBe(true)
  for (const z of [235.4, 271.8]) {
    const span = bridge.filter(p => Math.abs(p.center[2] - z) < 2.5)
    expect(Math.min(...span.map(p => p.center[0] - p.size[0] / 2))).toBeLessThan(-3)
    expect(Math.max(...span.map(p => p.center[0] + p.size[0] / 2))).toBeGreaterThan(39)
    expect(span.some(p => p.roll)).toBe(true)
  }
  expect(bridge.some(p => Math.abs(p.center[2] - 254) < 15)).toBe(false)
})

it('D 座草坡两侧均有沿扇形外弧分段的立面', () => {
  for (const east of [true, false]) {
    const arc = parts.filter(p => p.id.startsWith('D.') && p.center[0] > 110 &&
      (east ? p.center[2] < 211 : p.center[2] > 300) && p.finish === 'glass')
    expect(new Set(arc.map(p => p.yaw)).size).toBeGreaterThan(6)
  }
})
