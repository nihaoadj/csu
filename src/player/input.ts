import type { Session } from '../core/session'
import { canvas } from '../ui/menu'
import { weapons, type Weapon } from '../weapons/pulse'

export class Controls {
  private keys = new Set<string>()
  private events: ('jump' | 'sky' | 'dropSky' | 'ability' | 'strike' | 'unhook' | 'view' | 'reset' | 'fire' | 'release' | 'cancel' | Weapon | { x: number; y: number })[] = []
  private drag?: { x: number; y: number }
  private listeners = new AbortController()

  constructor(session: Session) {
    const { signal } = this.listeners
    canvas.addEventListener('contextmenu', e => {
      if (session.dragAim) e.preventDefault()
    }, { signal })
    canvas.addEventListener('pointerdown', e => {
      if (session.dragAim) canvas.setPointerCapture(e.pointerId)
    }, { signal })
    canvas.addEventListener('pointercancel', () => {
      if (session.playing) this.events.push('cancel')
      this.drag = undefined
    }, { signal })
    window.addEventListener('mousemove', e => {
      if (!session.playing) return
      if (!session.dragAim) {
        this.events.push({ x: e.movementX, y: e.movementY })
      } else if (this.drag && (e.buttons & 2)) {
        this.events.push({ x: e.clientX - this.drag.x, y: e.clientY - this.drag.y })
        this.drag.x = e.clientX
        this.drag.y = e.clientY
      }
    }, { signal })
    window.addEventListener('keydown', e => {
      if (!session.playing) return
      if(e.code==='Space') e.preventDefault()
      if(e.repeat) return
      if(e.code==='Space') this.events.push('jump')
      if(e.code==='KeyQ') this.events.push('sky')
      if(e.code==='KeyF') this.events.push('ability')
      if(e.code==='KeyE') this.events.push('strike')
      this.keys.add(e.code)
      if (e.code === 'KeyV') this.events.push('view')
      if (e.code === 'KeyR') this.events.push('reset')
      const tool = e.code.startsWith('Digit') ? weapons[Number(e.code.slice(5))-1] : undefined
      if (tool) this.events.push(tool)
    }, { signal })
    window.addEventListener('mousedown', e => {
      if (!session.playing || (session.dragAim && e.target !== canvas)) return
      if (session.dragAim && e.button === 2) this.drag = { x:e.clientX, y:e.clientY }
      if (e.button !== 0) return
      this.events.push('fire')
    }, { signal })
    window.addEventListener('mouseup', e => {
      if (session.playing && e.button === 0) this.events.push('release')
      if (e.button === 2) this.drag = undefined
    }, { signal })
    window.addEventListener('keyup', e => {
      if(!this.keys.delete(e.code)) return
      if(e.code==='KeyQ') this.events.push('dropSky')
      if(e.code==='KeyF') this.events.push('unhook')
    }, { signal })
  }

  drain() { return this.events.splice(0) }
  get holdingWeb() { return this.keys.has('KeyF') }
  get lift() { return Number(this.keys.has('Space'))-Number(this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')) }
  get striking() { return this.keys.has('KeyE') }
  get right() { return Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA')) }
  get forward() { return Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS')) }
  clear() {
    this.drag = undefined
    this.keys.clear()
    this.events.length = 0
  }
  dispose() { this.listeners.abort() }
}
