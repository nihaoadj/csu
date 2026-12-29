export const canvas = document.querySelector('canvas')!
export const enter = document.querySelector<HTMLButtonElement>('#enter')!
export const retry = document.querySelector<HTMLButtonElement>('#retry')!
export const settings = document.querySelector<HTMLButtonElement>('#settings')!
export const reset = document.querySelector<HTMLButtonElement>('#reset')!
export const pauseButton = document.querySelector<HTMLButtonElement>('#pause')!
export const dragHint = document.querySelector<HTMLElement>('#drag-hint')!
const drag = document.querySelector<HTMLInputElement>('#drag')!
const reduce = document.querySelector<HTMLInputElement>('#reduce')!
const volume = document.querySelector<HTMLInputElement>('#volume')!
const sound = document.querySelector<HTMLButtonElement>('#sound')!
const alert = document.querySelector<HTMLElement>('#alert')!
reduce.checked = matchMedia('(prefers-reduced-motion: reduce)').matches

export const preferences = {
  get drag() { return drag.checked },
  get reduced() { return reduce.checked },
  get volume() { return Number(volume.value) / 100 },
}

let lastVolume = volume.value
volume.oninput = () => {
  const muted = preferences.volume === 0
  if (!muted) lastVolume = volume.value
  sound.setAttribute('aria-pressed', String(muted))
  sound.title = muted ? '开启声音' : '静音'
  sound.setAttribute('aria-label', sound.title)
}
export function setVolume(value: string) {
  volume.value = value
  volume.dispatchEvent(new Event('input'))
}
export function disableSound() {
  setVolume('0')
  sound.disabled = volume.disabled = true
  sound.title = '音效未加载，当前为静音模式'
  sound.setAttribute('aria-label', sound.title)
}
sound.onclick = () => setVolume(preferences.volume ? '0' : lastVolume)

export function message(text = '') {
  alert.hidden = !text
  alert.textContent = text
}

export type Phase = 'loading' | 'ready' | 'playing' | 'paused' | 'settings' | 'error'
export function show(phase: Phase) {
  document.body.dataset.phase = phase
  message()
  document.querySelector('#title')!.textContent = phase === 'paused' ? '已暂停' : '游戏设置'
  reset.textContent = '复原场景'
  enter.querySelector('span')!.textContent = phase === 'paused' ? '继续游戏'
    : phase === 'settings' ? '返回' : '开始破坏'
}
