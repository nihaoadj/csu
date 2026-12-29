import { expect, it } from 'vitest'
import { Vector3 } from 'three'
import { Cutter } from '../../src/weapons/cutter'
import { FixedClock } from '../../src/core/loop'

it.each([30, 60, 144])('在 %i Hz 逐步扫过狭窄构件，取消后不连接旧轨迹', hz => {
  const clock = new FixedClock()
  const cutter = new Cutter()
  const muzzle = new Vector3(0,2,0)
  const covered = new Set<number>()
  const visit = (origin: Vector3, direction: Vector3) => {
    const x = origin.x - 90 * direction.x / direction.z
    covered.add(Math.floor(x * 10 + 1e-6))
  }
  const step = (x: number) => cutter.sweep(muzzle,new Vector3(x,2,-90),visit)
  step(0)
  for (let frame = 0; frame <= hz; frame++) {
    clock.advance(frame * 1000 / hz, () => step(24 * frame / hz))
  }
  step(24)
  expect([...covered]).toEqual(Array.from({ length:241 },(_,i) => i))
  cutter.clear()
  step(-4)
  expect([...covered].slice(241)).toEqual([-40])
})
