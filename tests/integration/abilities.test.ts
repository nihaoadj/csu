import {beforeAll,expect,it} from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import {Vector3} from 'three'
import {Round} from '../../src/core/reset'
import {buildWorld,stepWorld} from '../../src/physics/world'
import {Abilities} from '../../src/player/abilities'
import {Player} from '../../src/player/controller'
import {trace} from '../../src/player/aim'
import {findWeb} from '../../src/player/web'
import type {Character} from '../../src/player/characters'
import type {Part} from '../../src/world/campus'

beforeAll(async()=>{await RAPIER.init()})

const plate=(id:string,x:number,y=12):Part=>({
  id,center:[x,y,-24],size:[1,1,.3],finish:'tile',material:'stone',
})
function scenario(id:Character,parts:Part[]) {
  const physics=buildWorld(parts)
  const {world}=physics
  const round=new Round(physics,parts,()=>{})
  const player=new Player(world)
  player.place(new Vector3(0,.91,0),0,0)
  const skill=new Abilities(id)
  stepWorld(world)
  const eye=player.position.clone()
  const target=(x=0)=>trace(world,eye,new Vector3(x,12-eye.y,-24).normalize())
  const strike=(x=0)=>skill.strike(target(x),eye,physics,round,p=>round.parts.detach(p))
  function run(n:number,forward=0,lift=0) {
    for(let i=0;i<n;i++) {
      const dt=1/60
      skill.advance(dt)
      player.step(dt,0,forward,skill.motion(dt,player,0,forward,lift))
      stepWorld(world)
      round.advance(dt)
    }
  }
  return {world,physics,round,player,skill,target,strike,run}
}

it('战甲平飞受墙面和顶板限制，降落后回到地面',()=>{
  const {world,physics,player,skill,target,run}=scenario('iron',[
    {...plate('roof',0),center:[0,8,0],size:[50,.3,50]},
    {...plate('wall',0),center:[0,5,-10],size:[50,10,.3]},
  ])
  try {
    skill.activate(target(),player.position,physics)
    run(90,1,1)
    expect(player.position.y).toBeGreaterThan(6.6)
    expect(player.position.y).toBeLessThan(7)
    expect(player.position.z).toBeGreaterThan(-9.6)
    expect(player.position.z).toBeLessThan(-9)
    skill.activate(target(),player.position,physics)
    run(90)
    expect(player.grounded).toBe(true)
  } finally {world.free()}
})

it('挂丝带动胶囊升空，锚点破坏后松脱，落地终止惯性',()=>{
  const part=plate('anchor',0)
  const {world,physics,round,player,skill,target,run}=scenario('spider',[part])
  try {
    skill.activate(target(9),player.position,physics)
    expect(skill.attached).toBe(false)
    skill.activate(target(),player.position,physics)
    run(25)
    expect(player.position.y).toBeGreaterThan(3)
    expect(player.position.z).toBeLessThan(-3)
    round.parts.detach(part)
    run(2)
    expect(skill.attached).toBe(false)
    expect(skill.moving).toBe(true)
    run(180)
    expect(skill.moving).toBe(false)
  } finally {world.free()}
})

it('蛛丝扩宽切面，反弹，掌心炮独立冷却，复原清空冷却与锚点',()=>{
  const {world,physics,round,player,skill,target,strike,run}=scenario('spider',[plate('anchor',0),plate('edge',9)])
  try {
    skill.activate(target(),player.position,physics)
    run(14)
    strike()
    expect(skill.attached).toBe(false)
    const z=player.position.z
    run(3)
    expect(round.parts.count).toBe(2)
    expect(player.position.z).toBeGreaterThan(z)
    skill.clear()
    skill.id='iron'
    expect(skill.ready).toBe(1)
    expect(strike()?.part).toBeUndefined()
    expect(strike()).toBeUndefined()
    round.reset()
    skill.clear(true)
    expect(strike()?.part?.id).toBe('anchor')
    expect(skill.cooldown).toBeGreaterThan(0)
  } finally {world.free()}
})

it('满蓄力响指固定在原标记，三段破坏逐步扩展到 24 米',()=>{
  const {world,physics,round,player,skill,target,strike,run}=scenario('thanos',[
    plate('core',0),plate('near',13),plate('rim',22),plate('far',26),
  ])
  try {
    skill.activate(target(),player.position,physics)
    run(121)
    const hit=strike(19)
    expect(hit?.implosion).toBe(true)
    expect(hit?.wave).toBe(24)
    expect(hit?.part?.id).toBe('core')
    run(1)
    expect(round.parts.count).toBe(1)
    run(10)
    expect(round.parts.count).toBe(2)
    run(16)
    expect(round.parts.count).toBe(3)
    expect(round.score.combo).toBe(3)
    expect(target(26).collider).toBeDefined()
    expect(skill.anchor).toBeUndefined()
  } finally {world.free()}
})

it('空格触发地面跳跃，空中禁止重复起跳，落地前输入可缓冲',()=>{
  const {world,player,run}=scenario('ink',[])
  try {
    run(4)
    player.jump()
    run(24)
    expect(player.position.y).toBeGreaterThan(2.3)
    player.jump()
    run(2)
    expect(player.position.y).toBeCloseTo(2.525,2)
    run(17)
    expect(player.position.y).toBeLessThan(1.9)
    run(5)
    player.jump()
    run(12)
    expect(player.position.y).toBeGreaterThan(1.4)
    run(60)
    expect(player.grounded).toBe(true)
    expect(player.position.y).toBeCloseTo(.9,1)
  } finally {world.free()}
})

it('起跳碰到低顶立即下落，复原清除空中速度和缓冲',()=>{
  const {world,player,run}=scenario('scout',[{...plate('ceiling',0),center:[0,2.4,0],size:[6,.2,6]}])
  try {
    run(5)
    player.jump()
    run(5)
    expect(player.position.y).toBeGreaterThan(1.25)
    expect(player.position.y).toBeLessThan(1.44)
    run(18)
    expect(player.grounded).toBe(true)
    player.jump()
    player.place(new Vector3(0,.91,0),0,0)
    run(8)
    expect(player.grounded).toBe(true)
  } finally {world.free()}
})

it('持丝能越过锚点下方再摆回来，不会一直吸到挂点，松手保留切向速度',()=>{
  const {world,player,skill,target,physics,run}=scenario('spider',[plate('anchor',0)])
  try {
    skill.activate(target(),player.position,physics)
    let far=0,back=100,minimum=100
    for(let i=0;i<300;i++){
      run(1)
      const z=player.position.z
      far=Math.min(far,z)
      if(far< -28) back=Math.min(back,-z)
      minimum=Math.min(minimum,player.position.distanceTo(target().point))
    }
    expect(skill.attached).toBe(true)
    expect(far).toBeLessThan(-28)
    expect(back).toBeLessThan(22)
    expect(minimum).toBeGreaterThan(3)
    const step=player.position.clone().sub(player.previous)
    skill.release()
    run(1)
    expect(player.position.z-player.previous.z).toBeCloseTo(step.z,3)
  } finally {world.free()}
})

it('挂丝蹬跳向上抛飞，可以在空中再次挂丝，不能凭空连续蹬跳',()=>{
  const {world,player,skill,target,physics,run}=scenario('spider',[plate('anchor',0)])
  try {
    skill.activate(target(),player.position,physics)
    run(34)
    const y=player.position.y
    expect(skill.kickOff()).toBe(true)
    expect(skill.kickOff()).toBe(false)
    run(10)
    expect(player.position.y).toBeGreaterThan(y+1)
    expect(skill.attached).toBe(false)
    skill.activate(target(),player.position,physics)
    expect(skill.attached).toBe(true)
  } finally {world.free()}
})

it('未蓄力可破坏 9 米内目标，复原中断后续冲击',()=>{
  const {world,round,strike,run}=scenario('thanos',[plate('core',0),plate('rim',8),plate('far',11)])
  try {
    expect(strike()?.wave).toBe(9)
    run(30)
    expect(round.parts.count).toBe(2)
    run(200)
    round.reset()
    strike()
    run(5)
    round.reset()
    run(40)
    expect(round.parts.count).toBe(0)
    expect(round.score.total).toBe(0)
  } finally {world.free()}
})

it('附近挂点只取可见实体，遮挡和复原后不会牵到墙后',()=>{
  const {world,physics,player,target,skill}=scenario('spider',[plate('web',0)])
  try {
    const eye=player.position.clone()
    const direction=target().point.sub(eye).normalize()
    expect(findWeb(physics,eye,direction,target())?.collider).toBeDefined()
    physics.box([0,12,-10],[100,35,1])
    stepWorld(world)
    expect(findWeb(physics,eye,direction,target())).toBeUndefined()
    skill.activate(undefined,player.position,physics)
    skill.connect(physics,player,0,1)
    expect(skill.attached).toBe(false)
    skill.clear(true)
    expect(skill.links).toBe(0)
  } finally {world.free()}
})

it('保留按键越过第一根丝后自动寻找前方新锚，松开后不能自动再挂',()=>{
  const {world,physics,player,target,skill,run}=scenario('spider',[
    plate('first',0),{...plate('next',0),center:[0,21,-49],size:[20,18,1]},
  ])
  try {
    skill.activate(target(),player.position,physics)
    for(let i=0;i<150 && skill.links===1;i++) {
      skill.connect(physics,player,0,1)
      run(1,1)
    }
    expect(skill.links).toBe(2)
    expect(skill.anchor?.collider).toBe(physics.byId.get('next'))
    expect(skill.speed).toBeGreaterThan(5)
    skill.release()
    run(15)
    skill.connect(physics,player,0,1)
    expect(skill.attached).toBe(false)
  } finally {world.free()}
})
