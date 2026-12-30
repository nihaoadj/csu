import type {Player} from '../player/controller'
import type {Abilities} from '../player/abilities'
import {characters,isSpecialist} from '../player/characters'

export function skillPanel() {
  const travel=document.querySelector<HTMLElement>('#traversal')!
  const cue=document.querySelector<HTMLElement>('#swing-cue')!
  const bead=cue.querySelector('circle')!
  const hint=cue.querySelector('span')!
  const skyKey=document.querySelector<HTMLElement>('#sky-key')!
  const skyGuide=skyKey.querySelector('small')!
  const panel=document.querySelector<HTMLElement>('#skills')!
  const title=panel.querySelector('strong')!
  const action=panel.querySelector('span')!
  const timer=panel.querySelector('b')!
  const bar=panel.querySelector('i')!
  const guide=panel.querySelector('small')!
  function write(el:HTMLElement,text:string) {
    if(el.textContent!==text) el.textContent=text
  }
  let last='',fraction=-1
  return (skill:Abilities,player:Player)=>{
    const y=player.position.y
    const {id,anchor,flying,cooldown,charge}=skill
    if(last!==id) {
      last=id
      panel.hidden=!isSpecialist(id)
      skyKey.hidden=id!=='spider'
      panel.style.setProperty('--tone',characters[id].color)
      write(title,characters[id].name)
      write(action,id==='iron'?'掌心炮':id==='spider'?'蛛丝切割':'响指')
    }
    const swinging=id==='spider' && skill.moving
    const sky=skill.skyPhase
    const attached=sky==='swing'
    const holding=attached || sky==='launch' || sky==='flight'
    const height=Math.max(0,Math.round(y-.9))
    const state=sky==='launch'?'弹射起跃':sky==='flight'?'腾空':attached?'高空摆荡 ×'+skill.links:
      anchor?'摆荡 ×'+skill.links:'抛飞'
    const movement=swinging?state+'  ·  '+Math.round(skill.speed)+' m/s'+(sky!=='idle'?'  ·  '+height+' m':'')
      :player.jumping?player.verticalSpeed>0?'起跳':'下落':''
    if(cue.hidden===attached) cue.hidden=!attached
    if(attached) {
      const angle=Math.asin(Math.min(1,Math.max(-1,skill.verticalSpeed/skill.speed)))
      const t=Math.min(1,Math.max(-1,angle/.84))
      bead.setAttribute('transform','translate('+(90+78*t).toFixed(1)+' '+(41-32*t*t).toFixed(1)+')')
      write(hint,t<-.24?'俯冲加速':t<.24?'松开 Q 向前飞':'松开 Q 向上飞')
    }
    if(id==='spider') write(skyGuide,holding?'高空摆荡 · A / D 转向 · 松开抛飞':'按住高空摆荡 · 自动接丝')
    if(travel.hidden===!!movement) travel.hidden=!movement
    write(travel,movement)
    if(!isSpecialist(id)) return
    write(guide,skill.missed?id==='spider'?'瞄准高处抓引':'请瞄准可破坏部件':
      id==='iron'?flying?'降落 · 空格升 / Shift 降 · '+height+' m':'起飞 · 空格升 / Shift 降':
      id==='spider'?anchor?'松开抛飞 · 空格蹬跳 · E 断丝反弹':holding?'瞄准抓引 · W 加速 / S 减速':swinging?'抓引接丝':'瞄准抓引 · WASD 换挂点':
      anchor?(charge>=1?'满蓄力':'蓄能 '+Math.floor(charge*100)+'%')+' · 半径 '+skill.snapRadius.toFixed(1)+' m':'标记蓄能 · 9 → 24 m')
    write(timer,cooldown>0?cooldown.toFixed(1)+'s':'就绪')
    const amount=Math.round(skill.ready*100)
    if(fraction!==amount) {
      fraction=amount
      bar.style.transform='scaleX('+amount/100+')'
    }
  }
}
