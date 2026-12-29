import type { Substance } from '../world/campus'
import { preferences } from './menu'

const hud = document.querySelector<HTMLElement>('#hud')!
const reticle = document.querySelector<HTMLElement>('#reticle')!
const count = document.querySelector<HTMLElement>('#count')!
const bar = document.querySelector<HTMLElement>('#ready')!
const notice = document.querySelector<HTMLElement>('#notice')!
const material = {
  glass: ['玻璃碎裂','#72f6ff'],
  stone: ['墙板崩落','#ffe09d'],
  metal: ['金属断裂','#ff902f'],
  reset: ['场景已复原','#9dfebc'],
} as const

export function status(total: number) {
  document.querySelector('#total')!.textContent = '/ ' + total.toLocaleString('en-US')
  let time = 0
  return {
    miss() {
      time = 0
      notice.textContent = ''
    },
    flash(type: Substance | 'reset') {
      const [text,color] = material[type]
      hud.style.setProperty('--material',color)
      notice.textContent = text
      time = .8
      reticle.classList.toggle('hit',type !== 'reset')
    },
    update(dt: number, removed: number, energy: number) {
      if (count.textContent !== String(removed)) count.textContent = String(removed)
      bar.style.transform = `scaleX(${energy})`
      time = Math.max(0,time-dt)
      if (time < .62) reticle.classList.remove('hit')
      notice.style.opacity = String(Math.min(1,time*4))
      notice.style.translate = preferences.reduced ? '-50%' : `-50% ${(time-.8)*16}px`
    },
  }
}
