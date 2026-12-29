import type { Score } from '../core/score'

const record = 'xiaoxiang.best.v1'
function readBest() {
  try {
    const value=Number(localStorage.getItem(record))
    return Number.isSafeInteger(value) && value>0 ? value : 0
  } catch { return 0 } // Local files and private windows may deny storage.
}

export function scoreboard(score:Score) {
  const field = (id:string) => document.getElementById(id)!
  const combo=field('combo'), meter=field('meter'), total=field('score')
  let last=0, gain=0, silence=0, best=readBest(),saved=best
  field('best').textContent=best.toLocaleString('en-US')
  function save() {
    if(best<=saved) return
    try {
      best=Math.max(best,readBest())
      localStorage.setItem(record,String(best))
    } catch { /* Keep a session record when storage is unavailable. */ }
    saved=best
  }
  function update(dt:number) {
    silence+=dt
    if(last!==score.total) {
      if(silence>.21 || score.total===0) gain=0
      gain+=Math.max(0,score.total-last)
      last=score.total
      silence=0
      total.textContent=field('result').textContent=last.toLocaleString('en-US')
      field('longest').textContent=String(score.longest)
      if(last>best) {
        best=last
        field('best').textContent=best.toLocaleString('en-US')
      }
      field('multiplier').textContent='×'+score.multiplier
      field('streak').textContent=score.combo+' 连击'
      field('delta').textContent='+'+gain.toLocaleString('en-US')
    }
    if(!score.combo) {
      if(!combo.hidden) save()
      combo.hidden=true
      return
    }
    combo.hidden=false
    meter.style.transform='scaleX('+score.meter+')'
  }
  return {save,update}
}
