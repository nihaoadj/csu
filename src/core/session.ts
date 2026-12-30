import { FixedClock } from './loop'
import { characterPicker } from '../ui/characters'
import type { Appearance } from '../player/characters'
import { campusMap } from '../ui/map'
import type { Stop } from '../world/stops'
import { canvas, dragHint, enter, pauseButton, preferences, reset, setVolume, settings, show, type Phase } from '../ui/menu'

export interface Game {
  readonly character: Appearance
  choose(appearance: Appearance): void
  portrait(appearance: Appearance, angle: number, canvas: HTMLCanvasElement, close?: boolean): void
  position: {x:number,z:number}
  travel(stop:Stop): void
  aerial(): string
  tick(dt: number): void
  draw(alpha: number): void
  pause(): void
  restore(): void
  resize(): void
  dispose(): void
}

export class Session {
  private clock = new FixedClock()
  private phase: Phase = 'ready'
  audio?: AudioContext

  get greeting() { return this.phase === 'ready' || this.phase === 'settings' }
  get playing() { return this.phase === 'playing' }
  // The DOM lock can take effect before pointerlockchange is dispatched.
  get dragAim() { return this.playing && !document.pointerLockElement }

  resetClock() { this.clock.reset() }

  start(game: Game) {
    try { game.resize() } catch (error) {
      game.dispose()
      throw error
    }
    const listeners = new AbortController()
    const { signal } = listeners
    let wasLocked = false
    const change = (next: Phase) => {
      this.phase = next
      show(next)
      this.clock.reset()
    }
    const pause = () => {
      if (!this.playing) return
      change('paused')
      wasLocked = false
      game.pause()
      if (document.pointerLockElement === canvas) document.exitPointerLock()
    }
    const lockChanged = () => {
      if (document.pointerLockElement === canvas) {
        if (!this.playing || preferences.drag) return document.exitPointerLock()
        wasLocked = true
        dragHint.hidden = true
      } else if (wasLocked) pause()
    }
    const begin = async () => {
      if (this.phase === 'settings') return change('ready')
      if (this.playing) return
      if (preferences.volume > 0) {
        try {
          this.audio ??= new AudioContext()
          void this.audio.resume().catch(() => setVolume('0'))
        } catch { setVolume('0') }
      }
      // Embedded browsers may reject, omit or never settle the lock request.
      // Start with drag controls and switch only on a confirmed lock.
      change('playing')
      dragHint.hidden = false
      if (preferences.drag || !canvas.requestPointerLock) return
      try {
        await canvas.requestPointerLock()
        // A quick unlock can clear the element before the queued change event runs.
        if (document.pointerLockElement === canvas) lockChanged()
      } catch {
        dragHint.hidden = !this.dragAim
      }
    }
    const atlas = campusMap(game.position, game.aerial, pause, stop => {
      game.travel(stop)
      void begin()
    })
    const picker = characterPicker(game, () => {
      const resume = this.playing
      pause()
      return resume
    }, begin)
    canvas.onclick = () => { if (this.phase === 'ready') void begin() }
    enter.onclick = begin
    pauseButton.onclick = pause
    settings.onclick = () => change('settings')
    reset.hidden = false
    reset.onclick = () => game.restore()
    document.addEventListener('pointerlockchange', lockChanged, { signal })
    window.addEventListener('blur', pause, { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause() }, { signal })
    window.addEventListener('keydown', event => {
      if (event.code === 'KeyC' && !event.repeat && !atlas.open && !event.ctrlKey && !event.metaKey) {
        return picker.toggle()
      }
      if (picker.open) return
      if (event.code === 'KeyM' && !event.repeat && this.phase !== 'settings') return atlas.toggle()
      if (atlas.open) return
      if (this.phase === 'paused' && event.code === 'KeyR' && !event.repeat) game.restore()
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
    frame = requestAnimationFrame(run)
  }
}
