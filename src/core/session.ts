import { FixedClock } from './loop'
import { canvas, enter, message, preferences, settings, show, type Phase } from '../ui/menu'

export interface Game {
  tick(dt: number): void
  draw(alpha: number): void
  pause(): void
  resize(): void
  dispose(): void
}

export class Session {
  private clock = new FixedClock()
  private phase: Phase = 'ready'
  audio?: AudioContext

  get playing() { return this.phase === 'playing' }

  start(game: Game) {
    const listeners = new AbortController()
    const { signal } = listeners
    const change = (next: Phase) => {
      this.phase = next
      show(next)
      this.clock.reset()
    }
    const pause = () => {
      if (!this.playing) return
      change('paused')
      game.pause()
      if (document.pointerLockElement) document.exitPointerLock()
    }
    const refused = () => message('无法锁定鼠标。请允许鼠标锁定，稍后再次点击。')
    const begin = async () => {
      if (this.phase === 'settings') return change('ready')
      if (this.playing) return
      if (preferences.volume > 0) {
        try {
          this.audio ??= new AudioContext()
          void this.audio.resume().catch(() => this.audioUnavailable())
        } catch { this.audioUnavailable() }
      }
      try { await canvas.requestPointerLock() } catch { refused() }
    }
    canvas.onclick = () => { if (this.phase === 'ready') void begin() }
    enter.onclick = begin
    settings.onclick = () => change('settings')
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === canvas) change('playing')
      else pause()
    }, { signal })
    document.addEventListener('pointerlockerror', refused, { signal })
    window.addEventListener('blur', pause, { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause() }, { signal })
    window.addEventListener('keydown', event => {
      if (event.code === 'Escape') {
        if (this.phase === 'settings') change('ready')
        else pause()
      }
    }, { signal })
    window.addEventListener('resize', () => game.resize(), { signal })
    let frame = 0
    const run = (now: number) => {
      if (this.playing) game.draw(this.clock.advance(now, game.tick))
      frame = requestAnimationFrame(run)
    }
    window.addEventListener('pagehide', event => {
      if (event.persisted) return pause()
      listeners.abort()
      cancelAnimationFrame(frame)
      game.dispose()
      void this.audio?.close()
    }, { signal })
    change('ready')
    game.resize()
    frame = requestAnimationFrame(run)
  }

  private audioUnavailable() {
    const volume = document.querySelector<HTMLInputElement>('#volume')!
    volume.value = '0'
    volume.dispatchEvent(new Event('input'))
  }
}
