import type { Game } from '../core/session'
import { characters, expressions, roster, type Character, type Expression } from '../player/characters'

export function characterPicker(game:Game,pause:()=>boolean,begin:()=>void) {
  const dialog=document.querySelector<HTMLDialogElement>('#hangar')!
  const table=dialog.querySelector<HTMLElement>('#turntable')!
  const list=dialog.querySelector<HTMLElement>('#roster')!
  const equip=dialog.querySelector<HTMLButtonElement>('#equip')!
  const change=document.querySelector<HTMLButtonElement>('#change-character')!
  const preview=document.createElement('canvas')
  const faces=dialog.querySelector<HTMLElement>('#expressions')!
  const portrait=document.querySelector<HTMLImageElement>('#characters img')!
  let {id:draft,expression}=game.character
  let resume=false,angle=0,frame=0
  let drag:{x:number,angle:number,id:number} | undefined
  const icons=new Map<string,string>()
  function icon(id:Character) {
    const key=id==='ink'?expression:id
    const cached=icons.get(key)
    if(cached) return cached
    game.portrait({id,expression},-.18,preview)
    const thumbnail=document.createElement('canvas')
    thumbnail.width=thumbnail.height=160
    thumbnail.getContext('2d')!.drawImage(preview,0,0,160,160)
    const url=thumbnail.toDataURL()
    icons.set(key,url)
    return url
  }
  function label() {
    const {id}=game.character
    change.textContent='更换角色 · '+characters[id].name+'  (C)'
    portrait.src=icon(id)
    portrait.hidden=false
  }
  const draw=()=>game.portrait({id:draft,expression},angle,preview)
  function rotate(next:number) {
    angle=next
    if(!frame) frame=requestAnimationFrame(()=>{ frame=0; draw() })
  }
  const cards=roster.map(id=>{
    const button=document.createElement('button')
    const img=document.createElement('img')
    img.alt=''
    img.draggable=false
    button.append(img,characters[id].name)
    button.onclick=()=>select(id)
    list.append(button)
    return {id,button,img}
  })
  const moods=(Object.keys(expressions) as Expression[]).map(key=>{
    const button=document.createElement('button')
    button.textContent=expressions[key]
    button.onclick=()=>{
      expression=key
      select('ink')
    }
    faces.append(button)
    return {button,key}
  })
  function select(id:Character) {
    draft=id
    const hero=characters[id]
    dialog.style.setProperty('--hero',hero.color)
    dialog.querySelector('#hero-name')!.textContent=hero.name
    dialog.querySelector('#hero-tag')!.textContent=hero.tag
    dialog.querySelector('#hero-story')!.textContent=hero.description
    faces.hidden=id!=='ink'
    dialog.querySelector<HTMLElement>('#hero-story')!.hidden=id==='ink'
    for(const mood of moods) mood.button.setAttribute('aria-pressed',String(expression===mood.key))
    equip.textContent=resume?'确认并继续':'确认选择'
    for(const card of cards) {
      const src=icon(card.id)
      if(card.img.src!==src) card.img.src=src
      card.button.setAttribute('aria-pressed',String(card.id===draft))
      card.button.classList.toggle('equipped',card.id===game.character.id)
    }
    angle=0
    draw()
  }
  function toggle() {
    if(dialog.open) return dialog.close()
    resume=pause()
    expression=game.character.expression
    select(game.character.id)
    table.append(preview)
    dialog.showModal()
    list.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus({preventScroll:true})
  }
  preview.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return
    preview.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,angle}
  }
  preview.onpointermove=e=>{
    if(drag?.id===e.pointerId) rotate(drag.angle+(e.clientX-drag.x)*5/preview.clientWidth)
  }
  preview.onlostpointercapture=()=>{ drag=undefined }
  dialog.onkeydown=e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return
    e.preventDefault()
    const index=(roster.indexOf(draft)+(e.key==='ArrowLeft'?-1:1)+roster.length)%roster.length
    select(roster[index]!)
    cards[index]!.button.focus({preventScroll:true})
  }
  dialog.onclose=()=>{
    if(dialog.open) return
    cancelAnimationFrame(frame)
    frame=0
    drag=undefined
    preview.remove()
  }
  dialog.querySelector<HTMLButtonElement>('#turn-left')!.onclick=()=>rotate(angle-Math.PI/4)
  dialog.querySelector<HTMLButtonElement>('#turn-right')!.onclick=()=>rotate(angle+Math.PI/4)
  dialog.querySelector<HTMLButtonElement>('#close-hangar')!.onclick=()=>dialog.close()
  document.querySelector<HTMLButtonElement>('#characters')!.onclick=change.onclick=toggle
  equip.onclick=()=>{
    dialog.close()
    game.choose({id:draft,expression})
    label()
    if(resume) begin()
  }
  label()
  return {toggle,get open(){return dialog.open}}
}
