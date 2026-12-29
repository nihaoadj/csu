import { it, expect } from 'vitest'
import { FixedClock } from '../../src/core/loop'

it('补步有界，暂停后丢弃积压和上一帧时间', () => {
  const clock = new FixedClock()
  const steps: number[] = []
  const tick = (now: number) => clock.advance(now, dt => steps.push(dt))
  tick(0)
  tick(34)
  expect(steps).toEqual([1 / 60, 1 / 60])
  tick(300)
  expect(steps).toHaveLength(6)
  clock.reset()
  tick(30_300)
  expect(steps).toHaveLength(6)
  tick(30_317)
  expect(steps).toHaveLength(7)
})
