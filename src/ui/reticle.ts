import { PerspectiveCamera, Vector3 } from 'three'
import type { Aim } from '../player/aim'

const reticle = document.querySelector<HTMLElement>('#reticle')!
const view = document.querySelector<HTMLElement>('#view')!
const projected = new Vector3()

export function sight(camera: PerspectiveCamera, third: boolean, hit: Aim) {
  const text = third ? '第三人称' : '第一人称'
  if (view.textContent !== text) view.textContent = text
  if (hit.blocked) projected.copy(hit.point).project(camera)
  const dx = hit.blocked ? projected.x * innerWidth / 2 : 0
  const dy = hit.blocked ? -projected.y * innerHeight / 2 : 0
  reticle.style.transform = `translate(${dx}px,${dy}px)`
  reticle.classList.toggle('blocked', hit.blocked)
}
