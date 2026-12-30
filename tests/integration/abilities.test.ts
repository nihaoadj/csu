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
  function run(n:number,forward=0,lift=0,right=0) {
    for(let i=0;i<n;i++) {
      const dt=1/60
      skill.advance(dt)
      player.step(dt,right,forward,skill.motion(dt,player,right,forward,lift))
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

it('空旷处可以连续高空摆荡，保持绳长，在谷底加速，越过挂点后才抛飞',()=>{
  const {world,physics,player,skill,run}=scenario('spider',[])
  try {
    run(3)
    skill.startSky(physics,player)
    let radius=0,low=Infinity,high=0,entry=0,deepest=0,exit=0
    let arcs=0,firstZ=0
    const pivot=new Vector3()
    for(let i=0;i<660 && arcs<3;i++) {
      run(1)
      const point=skill.webPoint
      const {position}=player
      if(skill.skyPhase==='swing' && point) {
        expect(skill.anchor).toBeUndefined()
        if(!radius) {
          pivot.copy(point)
          radius=position.distanceTo(point)
          high=low=position.y
          entry=skill.speed
          firstZ=position.z
          expect(firstZ).toBeGreaterThan(point.z)
        }
        expect(point.equals(pivot)).toBe(true)
        expect(position.distanceTo(point)).toBeCloseTo(radius,3)
        if(position.y<low) {low=position.y;deepest=skill.speed}
        exit=skill.speed
      } else if(radius) {
        expect(high-low).toBeGreaterThan(8)
        expect(position.y-low).toBeGreaterThan(8)
        expect(low).toBeGreaterThan(4)
        expect(deepest).toBeGreaterThan(Math.max(entry,exit)+5)
        expect(position.z).toBeLessThan(pivot.z-16)
        expect(firstZ-position.z).toBeGreaterThan(40)
        expect(position.y).toBeGreaterThan(player.previous.y)
        arcs++
        radius=0
      }
    }
    expect(arcs).toBe(3)
    expect(skill.links).toBe(3)
  } finally {world.free()}
})

it('上摆松开 Q 后沿切线抛出并受重力下落，落地取消接力',()=>{
  const {world,physics,player,skill,run}=scenario('spider',[])
  try {
    skill.startSky(physics,player)
    for(let i=0;i<300;i++) {
      run(1)
      if(skill.skyPhase==='swing' && player.position.y-player.previous.y>.22) break
    }
    const p=player.position
    const point=skill.webPoint!.clone()
    const before=p.clone().sub(player.previous)
    const height=p.y
    skill.release('sky')
    run(1)
    const after=p.clone().sub(player.previous)
    expect(after.distanceTo(before)).toBeLessThan(.025)
    expect(Math.abs(after.clone().normalize().dot(player.previous.clone().sub(point).normalize()))).toBeLessThan(.03)
    expect(skill.webPoint).toBeUndefined()
    run(17)
    expect(p.y).toBeGreaterThan(height+2)
    run(220)
    expect(player.grounded).toBe(true)
    expect(skill.moving).toBe(false)
  } finally {world.free()}
})

it('转向和变速不打断接力，蹬跳后可重新接丝，复原取消高空状态',()=>{
  const {world,physics,player,skill,run}=scenario('spider',[])
  try {
    skill.startSky(physics,player)
    run(190,1,0,1)
    const x=player.position.x
    expect(x).toBeGreaterThan(30)
    run(240,-1,0,-1)
    expect(player.position.x).toBeLessThan(x-14)
    for(let i=0;i<660;i++) {
      run(1,i%240<120?1:-1,0,i%185<90?-1:1)
      expect(skill.moving).toBe(true)
      expect(skill.speed).toBeLessThan(50)
      expect(player.position.y).toBeLessThan(48)
    }
    expect(skill.links).toBeGreaterThan(4)
    for(let i=0;i<200 && skill.skyPhase!=='swing';i++) run(1)
    const links=skill.links
    expect(skill.kickOff()).toBe(true)
    expect(skill.kickOff()).toBe(false)
    run(6)
    expect(skill.verticalSpeed).toBeGreaterThan(0)
    skill.startSky(physics,player)
    run(160)
    expect(skill.links).toBeGreaterThan(links)
    skill.clear(true)
    expect(skill.moving).toBe(false)
    expect(skill.webPoint).toBeUndefined()
    expect(skill.links).toBe(0)
  } finally {world.free()}
})

it('空中挂点不替代切割目标，F 与 Q 互切时旧按键松开不误断新丝',()=>{
  const {world,physics,player,skill,round,run,target,strike}=scenario('spider',[plate('first',0),plate('second',12)])
  try {
    skill.startSky(physics,player)
    expect(skill.webPoint).toBeDefined()
    expect(strike(12)?.part?.id).toBe('second')
    run(1)
    expect(round.parts.count).toBe(1)
    expect(skill.attached).toBe(true)
    skill.activate(target(),player.position,physics)
    skill.release('sky')
    expect(skill.anchor?.collider).toBe(physics.byId.get('first'))
    expect(skill.skyPhase).toBe('idle')
    run(8)
    skill.startSky(physics,player)
    skill.release('surface')
    run(170)
    expect(skill.anchor).toBeUndefined()
    expect(skill.skyPhase).toBe('swing')
    skill.activate(undefined,player.position,physics)
    expect(skill.skyPhase).toBe('swing')
  } finally {world.free()}
})

it('低顶阻止冲出房间，空中遇到实墙不穿越或拉回',()=>{
  const {world,physics,player,skill,run}=scenario('spider',[])
  try {
    const ceiling=physics.box([0,3,0],[30,.2,20])
    stepWorld(world)
    skill.startSky(physics,player)
    run(7)
    expect(player.position.y).toBeLessThan(2.1)
    expect(skill.webPoint).toBeUndefined()
    run(50)
    expect(player.grounded).toBe(true)
    ceiling.setEnabled(false)
    player.place(new Vector3(0,.91,0),0,0)
    stepWorld(world)
    skill.startSky(physics,player)
    run(155)
    expect(skill.skyPhase).toBe('swing')
    const z=player.position.z-3
    physics.box([0,14,z],[15,28,.5])
    stepWorld(world)
    run(24)
    expect(player.position.z).toBeGreaterThan(z+.5)
    expect(skill.skyPhase).toBe('released')
    run(120)
    expect(player.grounded).toBe(true)
    expect(skill.moving).toBe(false)
  } finally {world.free()}
})

it('从低处腾空接 Q 不会在顶点反复挂上极短的小摆',()=>{
  const {world,physics,player,skill,run}=scenario('spider',[])
  try {
    player.place(new Vector3(0,12,0),0,0)
    stepWorld(world)
    skill.startSky(physics,player)
    run(120)
    expect(skill.links).toBeGreaterThan(0)
    expect(skill.links).toBeLessThanOrEqual(2)
    expect(player.position.y).toBeGreaterThan(1.5)
    expect(player.position.z).toBeLessThan(-32)
  } finally {world.free()}
})
