import type {Player} from '../player/controller'
import type {Abilities} from '../player/abilities'
import {characters,isSpecialist} from '../player/characters'

export function skillPanel() {
  const travel=document.querySelector<HTMLElement>('#traversal')!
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
      panel.style.setProperty('--tone',characters[id].color)
      write(title,characters[id].name)
      write(action,id==='iron'?'掌心炮':id==='spider'?'蛛丝切割':'响指')
    }
    const swinging=id==='spider' && skill.moving
    const movement=swinging?(anchor?'摆荡 ×'+skill.links:'抛飞')+'  ·  '+Math.round(skill.speed)+' m/s'
      :player.jumping?player.verticalSpeed>0?'起跳':'下落':''
    if(travel.hidden===!!movement) travel.hidden=!movement
    write(travel,movement)
    if(!isSpecialist(id)) return
    const height=Math.max(0,Math.round(y-.9))
    write(guide,skill.missed?id==='spider'?'附近没有挂点 · 朝向高处':'请瞄准可破坏部件':
      id==='iron'?flying?'降落 · 空格升 / Shift 降 · '+height+' m':'起飞 · 空格升 / Shift 降':
      id==='spider'?anchor?'松开抛飞 · 空格蹬跳 · E 断丝反弹':swinging?'再次按住接丝':'按住摆荡 · WASD 连续接丝':
      anchor?(charge>=1?'满蓄力':'蓄能 '+Math.floor(charge*100)+'%')+' · 半径 '+skill.snapRadius.toFixed(1)+' m':'标记蓄能 · 9 → 24 m')
    write(timer,cooldown>0?cooldown.toFixed(1)+'s':'就绪')
    const amount=Math.round(skill.ready*100)
    if(fraction!==amount) {
      fraction=amount
      bar.style.transform='scaleX('+amount/100+')'
    }
  }
}
