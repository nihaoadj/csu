import {expect,it} from 'vitest'
import {Score} from '../../src/core/score'
import type {Part,Substance} from '../../src/world/campus'

const piece=(material:Substance):Part=>({id:material,material,finish:'test',center:[0,0,0],size:[1,1,1]})

it('按材料和连击结算，同一批与分步结算相同，暂停不倒计时',()=>{
  const score=new Score()
  const pieces=[piece('glass'),piece('metal'),piece('stone')]
  score.advance(pieces,1/60)
  expect(score.total).toBe(60)
  score.advance([],0)
  expect(score.meter).toBe(1)
  const series=Array.from({length:47},()=>piece('glass'))
  score.advance(series,1)
  expect(score.multiplier).toBe(5)
  const other=new Score()
  for(const part of [...pieces,...series]) other.advance([part],.01)
  expect(other.total).toBe(score.total)
  score.advance([],2.51)
  expect([score.combo,score.longest,score.multiplier]).toEqual([0,50,1])
  score.advance([piece('stone')],.01)
  expect(score.total-other.total).toBe(30)
  score.reset()
  expect([score.total,score.longest,score.combo,score.meter]).toEqual([0,0,0,0])
})
