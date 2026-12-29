import * as THREE from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { Session, type Game } from './core/session'
import { canvas, message, retry, show } from './ui/menu'

async function createGame(): Promise<Game> {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('需要 WebGL 2，请在支持硬件加速的浏览器中打开。')
  await RAPIER.init()
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  const renderer = new THREE.WebGLRenderer({ canvas, context })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 400)
  scene.background = new THREE.Color(0x83c6fb)
  const ground = new THREE.Mesh(new THREE.BoxGeometry(100, 0.2, 100), new THREE.MeshBasicMaterial({ color: 0x8f9d87 }))
  ground.position.y = -0.1
  scene.add(ground)
  camera.position.set(0, 2, 24)
  const draw = () => renderer.render(scene, camera)
  return {
    tick: dt => { world.timestep = dt; world.step() },
    pause() {},
    draw,
    resize() {
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      draw()
    },
    dispose() {
      ground.geometry.dispose()
      ground.material.dispose()
      world.free()
      renderer.dispose()
    },
  }
}

async function boot() {
  retry.disabled = true
  show('loading')
  try {
    const game = await createGame()
    new Session().start(game)
  } catch (e) {
    show('error')
    message(e instanceof Error ? e.message : '加载失败，请重试')
    retry.disabled = false
  }
}
retry.onclick = boot
void boot()
