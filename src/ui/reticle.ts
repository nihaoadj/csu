import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { Aim } from '../player/aim'

const reticle = document.querySelector<HTMLElement>('#reticle')!
const view = document.querySelector<HTMLElement>('#view')!
const projected = new Vector3()
let lastX = 0, lastY = 0

export function sight(camera: PerspectiveCamera, third: boolean, hit: Aim) {
  const text = third ? '第三人称' : '第一人称'
  if (view.textContent !== text) view.textContent = text
  reticle.classList.toggle('blocked', hit.blocked)
  projected.copy(hit.point).project(camera)
  const halfWidth = innerWidth / 2, halfHeight = innerHeight / 2
  const dx = Math.round(MathUtils.clamp(projected.x * halfWidth, 22-halfWidth, halfWidth-22))
  const dy = Math.round(MathUtils.clamp(-projected.y * halfHeight, 22-halfHeight, halfHeight-42))
  if (lastX === dx && lastY === dy) return
  lastX = dx
  lastY = dy
  reticle.style.transform = `translate(${dx}px, ${dy}px)`
}
