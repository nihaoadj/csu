import type { Session } from '../core/session'

export class Controls {
  private keys = new Set<string>()
  private events: string[] = []
  private listeners = new AbortController()

  constructor(session: Session, look: (x: number, y: number) => void) {
    const { signal } = this.listeners
    window.addEventListener('mousemove', e => {
      if (session.playing) look(e.movementX, e.movementY)
    }, { signal })
    window.addEventListener('keydown', e => {
      if (!session.playing || e.repeat) return
      this.keys.add(e.code)
      if (e.code === 'KeyV') this.events.push(e.code)
    }, { signal })
    window.addEventListener('keyup', e => this.keys.delete(e.code), { signal })
  }

  drain() { return this.events.splice(0) }
  get right() { return Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA')) }
  get forward() { return Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS')) }
  clear() {
    this.keys.clear()
    this.events.length = 0
  }
  dispose() { this.listeners.abort() }
}
