import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { Session, type Game } from './core/session'
import { canvas, message, retry, show } from './ui/menu'
import { buildWorld } from './physics/world'
import { loadCampus } from './world/campus'
import { disposeScene, plaza } from './world/plaza'

async function createGame(): Promise<Game> {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('需要 WebGL 2，请在支持硬件加速的浏览器中打开。')
  const [campus] = await Promise.all([loadCampus(), RAPIER.init()])
  const physics = buildWorld(campus.parts)
  const { world } = physics
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(58, 1, 0.045, 450)
  scene.add(campus.group)
  plaza(scene, physics)
  world.step()
  camera.position.set(-17, 2.14, 49)
  camera.rotation.set(.182,-.256,0,'YXZ')
  const draw = () => renderer.render(scene, camera)
  return {
    tick: dt => { world.timestep = dt; world.step() },
    pause() {},
    draw,
    resize() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      draw()
    },
    dispose() {
      disposeScene(scene)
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
