import type { Score, ScoreCue } from '../core/score'
import { preferences } from './menu'

const record = 'xiaoxiang.best.v1'
const format = new Intl.NumberFormat('en-US').format
const titles = ['','初露锋芒','连环爆破','火力全开','势不可挡','摧枯拉朽',
  '毁灭风暴','地动山摇','惊天动地','极限连锁','超越极限']

function readBest() {
  try {
    const value=Number(localStorage.getItem(record))
    return Number.isSafeInteger(value) && value>0 ? value : 0
  } catch { return 0 }
}

function pulse(node:HTMLElement,scale:number,duration:number) {
  if(preferences.reduced) return
  for(const animation of node.getAnimations()) animation.cancel()
  node.animate([{scale:String(scale)},{scale:'.96',offset:.7},{scale:'1'}],
    {duration,easing:'cubic-bezier(.15,.7,.36,1)'})
}

export function scoreboard(score:Score) {
  const field = (id:string) => document.getElementById(id)!
  const combo=field('combo'), meter=field('meter'), total=field('score')
  const gain=field('gain'), award=field('award'), flag=field('record-flag')
  const number=gain.querySelector('strong')!, speed=gain.querySelector('span')!
  const title=field('award-title').querySelector('span')!, detail=field('award-detail')
  const hud=field('hud')
  const sparks=field('award-sparks')
  let best=readBest(), saved=best, previousBest=best
  let last=0, lastRush=0, lastBonus=0, streak=0, chain=0
  let gainTime=0, groupTime=0, points=0, rush=0, bonus=0, bannerTime=0, soundDelay=0
  field('best').textContent=format(best)

  function save() {
    if(best<=saved) return
    try {
      best=Math.max(best,readBest())
      localStorage.setItem(record,String(best))
      saved=best
    } catch { /* The session record stays available if storage is disabled. */ }
    field('best').textContent=format(best)
  }

  function summary() {
    field('result').textContent=total.textContent=format(score.total)
    field('longest').textContent=String(score.longest)
    field('base-score').textContent=format(score.materialPoints)
    field('boost-score').textContent=format(score.extraPoints)
    field('tier-score').textContent=format(score.milestoneBonus)
    field('rush-score').textContent=format(score.speedBonus)
    field('best-chain').textContent=format(score.bestChain)
  }

  function reset() {
    save()
    previousBest=best
    last=lastRush=lastBonus=streak=chain=0
    gainTime=groupTime=points=rush=bonus=bannerTime=soundDelay=0
    combo.hidden=gain.hidden=award.hidden=flag.hidden=true
    for(const node of [award,total,gain,combo,flag,sparks]) for(const animation of node.getAnimations()) animation.cancel()
    summary()
  }

  function announce(text:string, caption:string, finished=false) {
    title.textContent=text
    detail.textContent=caption
    bannerTime=finished?1.55:1.17
    award.hidden=false
    award.classList.toggle('bank',finished)
    award.style.opacity='1'
    pulse(award,finished?1.13:1.26,310)
    if(!finished && !preferences.reduced && score.multiplier>=3) {
      for(const animation of sparks.getAnimations()) animation.cancel()
      sparks.animate([
        {opacity:0,scale:'.65'},{opacity:1,scale:'.97',offset:.28},{opacity:0,scale:'1.34'},
      ],{duration:460,easing:'ease-out'})
    }
  }

  // Aggregate simultaneous fragments and the short delay between the
  // primary impact and its neighbours. Never defer the actual points.
  function earned():ScoreCue {
    const isRecord=previousBest>0 && last<=previousBest && score.total>previousBest
    const tier=score.milestoneBonus-lastBonus
    const fast=score.speedBonus-lastRush
    if(gainTime<.6 || groupTime<=0) {
      points=rush=bonus=0
      groupTime=.55
    }
    points+=score.total-last
    rush+=fast
    bonus+=tier
    gainTime=.82
    last=score.total
    lastRush=score.speedBonus
    lastBonus=score.milestoneBonus
    chain=score.chainPoints
    streak=score.combo
    summary()
    if(last>best) {
      best=last
      field('best').textContent=format(best)
    }
    const mult=score.multiplier
    const heat=mult>=8?'max':mult>=5?'hot':mult>=3?'warm':'start'
    if(hud.dataset.heat!==heat) hud.dataset.heat=heat
    combo.hidden=false
    field('multiplier').textContent='×'+mult
    field('streak').textContent=format(streak)+' 连击'
    field('delta').textContent='+'+format(chain)
    field('next-goal').textContent='再拆 '+(score.nextGoal-streak)+' 件  ·  奖励 +'+format(score.nextBonus)
    gain.hidden=false
    gain.style.opacity='1'
    number.textContent='+'+format(points)
    speed.textContent=rush?'含速拆 +'+format(rush):''
    const size=points>=2500?2:points>=250?1:0
    gain.dataset.size=String(size)
    if(soundDelay<=0 || tier || isRecord) {
      pulse(gain,1.17+size*.11,200)
      pulse(total,1.1+size*.05,190)
    }
    if(isRecord) {
      flag.hidden=false
      pulse(flag,1.4,400)
    }
    if(tier) {
      announce(isRecord?'刷新纪录':titles[mult]!,format(streak)+' 连击  ·  奖励 +'+format(bonus))
      pulse(combo,1.12,250)
    } else if(isRecord) announce('刷新纪录','本局得分 '+format(last))
    return isRecord?'record':tier?'tier':fast?'rush':'hit'
  }

  function update(dt:number):ScoreCue|undefined {
    soundDelay-=dt
    groupTime-=dt
    if(!gain.hidden) {
      gainTime-=dt
      if(gainTime<=0) gain.hidden=true
      else if(gainTime<.2 && !preferences.reduced) gain.style.opacity=String(gainTime*5)
    }
    if(!award.hidden) {
      bannerTime-=dt
      if(bannerTime<=0) award.hidden=true
      else if(bannerTime<.2 && !preferences.reduced) award.style.opacity=String(bannerTime*5)
    }
    if(!score.combo) {
      if(combo.hidden) return
      combo.hidden=true
      save()
      if(streak>=5) {
        announce(format(streak)+' 连击','本次合计 '+format(chain)+' 分',true)
        return 'bank'
      }
      return
    }
    const cue=last!==score.total?earned():undefined
    meter.style.transform='scaleX('+score.meter+')'
    if(combo.classList.contains('urgent')!==(score.meter<.28)) combo.classList.toggle('urgent')
    if(!cue || (soundDelay>0 && cue==='hit')) return
    soundDelay=.105
    return cue
  }
  return {save,reset,update}
}
