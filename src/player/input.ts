import type { Session } from '../core/session'

export class Controls {
  private keys = new Set<string>()
  private events: ('view' | 'reset' | 'fire' | { x: number; y: number })[] = []
  held = false
  private listeners = new AbortController()

  constructor(session: Session) {
    const { signal } = this.listeners
    window.addEventListener('mousemove', e => {
      if (session.playing) this.events.push({ x: e.movementX, y: e.movementY })
    }, { signal })
    window.addEventListener('keydown', e => {
      if (!session.playing || e.repeat) return
      this.keys.add(e.code)
      if (e.code === 'KeyV') this.events.push('view')
      if (e.code === 'KeyR') this.events.push('reset')
    }, { signal })
    window.addEventListener('mousedown', e => {
      if (!session.playing || e.button !== 0) return
      this.held = true
      this.events.push('fire')
    }, { signal })
    window.addEventListener('mouseup', e => { if (e.button === 0) this.held = false }, { signal })
    window.addEventListener('keyup', e => this.keys.delete(e.code), { signal })
  }

  drain() { return this.events.splice(0) }
  get right() { return Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA')) }
  get forward() { return Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS')) }
  clear() {
    this.held = false
    this.keys.clear()
    this.events.length = 0
  }
  dispose() { this.listeners.abort() }
}
