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

const glass=(n:number)=>Array.from({length:n},()=>piece('glass'))

it('单次跨多档逐件入账，首个目标与封顶后的奖励都能追溯',()=>{
  const score=new Score()
  score.advance(glass(4),0)
  expect(score.total).toBe(40)
  score.advance(glass(1),0)
  expect(score.total).toBe(150)
  score.advance(glass(5),0)
  expect(score.total).toBe(410)
  expect(score.multiplier).toBe(2)
  score.advance(glass(740),0)
  expect([score.multiplier,score.nextGoal,score.longest]).toEqual([10,1000,750])
  expect(score.speedBonus).toBe(50*300)
  expect(score.milestoneBonus).toBe(100+200+400+600+1000+1500+2500+4000+6000+10000+5000)
  expect(score.total).toBe(score.materialPoints+score.extraPoints+score.milestoneBonus+score.speedBonus)
  expect(score.chainPoints).toBe(score.total)
  const other=new Score()
  for(const p of glass(750)) other.advance([p],0)
  expect(other.total).toBe(score.total)
})

it('速拆只使用最近 0.75 秒内尚未领奖的部件，每 15 件奖励一次',()=>{
  const score=new Score()
  score.advance(glass(3),0)
  score.advance(glass(14),.76)
  expect(score.speedBonus).toBe(0)
  score.advance(glass(1),.75)
  expect(score.speedBonus).toBe(300)
  score.advance(glass(14),0)
  expect(score.speedBonus).toBe(300)
  score.advance([],0)
  score.advance(glass(1),0)
  expect(score.speedBonus).toBe(600)
})

it('固定步到第 150 步准时收尾，清空连击保留实得分与最高单串，开新局全部清零',()=>{
  const score=new Score()
  score.advance(glass(18),0)
  const earned=score.total
  for(let i=0;i<149;i++) score.advance([],1/60)
  expect(score.combo).toBe(18)
  score.advance([],1/60)
  expect([score.total,score.bestChain,score.chainPoints,score.combo]).toEqual([earned,earned,0,0])
  score.advance(glass(12),0)
  expect(score.speedBonus).toBe(300)
  expect(score.total).toBe(earned+score.chainPoints)
  score.reset()
  expect([score.materialPoints,score.extraPoints,score.speedBonus,score.milestoneBonus,score.bestChain,score.chainPoints]).toEqual([0,0,0,0,0,0])
  score.advance(glass(3),0)
  expect(score.total).toBe(30)
})
