import type { Substance } from '../world/campus'
import { weapons, type Weapon } from '../weapons/pulse'
import { preferences } from './menu'

const hud = document.querySelector<HTMLElement>('#hud')!
const reticle = document.querySelector<HTMLElement>('#reticle')!
const count = document.querySelector<HTMLElement>('#count')!
const bar = document.querySelector<HTMLElement>('#ready')!
const notice = document.querySelector<HTMLElement>('#notice')!
const note = document.querySelector<HTMLElement>('#impact-note')!
const chain = document.querySelector<HTMLElement>('#chain')!
const card = document.querySelector<HTMLElement>('#weapon')!
const label = document.querySelector<HTMLElement>('#weapon-name')!
const action = document.querySelector<HTMLElement>('#action')!
const names = { pulse:'脉冲炮', cutter:'等离子切割器', gravity:'引力场发射器',
  rail:'裂隙轨道炮', arc:'雷暴链弧器', nova:'恒星坍缩器' }
const capacitor=document.querySelector<HTMLElement>('#capacitor')!
const rack=document.querySelector<HTMLElement>('#rack')!
const slots=weapons.map((tool,index)=>{
  const slot=document.createElement('span')
  slot.dataset.tool=tool
  slot.append(String(index+1),card.querySelector('svg.'+tool)!.cloneNode(true))
  rack.append(slot)
  return slot
})
slots[0]!.classList.add('selected')
const material = {
  glass: ['玻璃碎裂','#72f6ff'],
  stone: ['墙板崩落','#ffe09d'],
  metal: ['金属断裂','#ff902f'],
  wood: ['树干折断','#ffb872'],
  foliage: ['枝叶飞散','#b0f668'],
  reset: ['场景已复原','#9dfebc'],
} as const

export function status(total: number) {
  document.querySelector('#total')!.textContent = '/ ' + total.toLocaleString('en-US')
  let time = 0
  let displayed = 0
  let beforeShot = 0
  return {
    weapon(tool: Weapon, active: boolean, held: number, charge:number, ready:number) {
      if (tool !== card.dataset.tool) {
        card.dataset.tool = tool
        for(const slot of slots) slot.classList.toggle('selected',slot.dataset.tool===tool)
        label.textContent = names[tool]
        action.hidden = tool === 'pulse'
      }
      if (capacitor.hidden !== (charge===0)) capacitor.hidden=charge===0
      if (charge) capacitor.style.setProperty('--remaining',String(1-charge))
      const hint = tool==='rail' ? ready<1 ? '磁轨冷却中' : charge===1 ? '满能贯穿 · 松开发射'
        : active ? '蓄能 '+Math.floor(charge*100)+'% · 松开发射' : '按住左键蓄力 · 松开贯穿'
        : tool==='arc' ? '按住左键 · 分叉连锁放电'
        : tool==='nova' ? ready<1 ? '核心再生 '+((1-ready)*2.1).toFixed(1)+' s' : '左键植入核心 · 三重冲击'
        : tool === 'cutter' ? '按住左键扫过立面'
        : tool === 'pulse' ? ''
        : !active ? '按住左键聚拢 · 松开抛散'
        : held ? '已聚拢 ' + held + ' 块 · 松开抛散' : '范围内无可吸附物'
      if (hint !== action.textContent) action.textContent = hint
    },
    snap(stage:number) {
      if(stage===1) beforeShot=displayed
      notice.textContent=stage===1?'响指 · 聚变':stage===2?'空间坍缩':'无限冲击'
      hud.style.setProperty('--material',stage===3?'#ffcf65':'#eac5ff')
      time=.8
      reticle.classList.add('hit')
    },
    wave(radius:number) {
      notice.textContent = radius===16 ? '终极冲击' : '核心爆发'
      time=.8
      reticle.classList.add('hit')
    },
    miss() {
      time = 0
      reticle.classList.remove('hit')
      notice.textContent = ''
      chain.textContent = ''
    },
    flash(type: Substance | 'reset') {
      const [text,color] = material[type]
      hud.style.setProperty('--material',color)
      notice.textContent = text
      beforeShot = type === 'reset' ? 0 : displayed
      chain.textContent = ''
      time = .8
      reticle.classList.toggle('hit',type !== 'reset')
    },
    update(dt: number, removed: number, energy: number) {
      if (removed !== displayed) {
        displayed = removed
        count.textContent = String(removed)
        if (removed > beforeShot) chain.textContent = '+' + (removed - beforeShot)
      }
      if (energy < 1 || bar.style.transform !== 'scaleX(1)') bar.style.transform = `scaleX(${energy})`
      if (!time && note.style.opacity === '0') return
      time = Math.max(0,time-dt)
      if (time < .62) reticle.classList.remove('hit')
      const opacity = String(Math.min(1,time*4))
      if (note.style.opacity !== opacity) note.style.opacity = opacity
      if (!preferences.reduced) note.style.translate = `-50% ${(time-.8)*16}px`
      else if (note.style.translate !== '-50%') note.style.translate = '-50%'
    },
  }
}
