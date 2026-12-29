import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { Session, type Game } from './core/session'
import { canvas, message, retry, show } from './ui/menu'
import { buildWorld } from './physics/world'
import { loadCampus } from './world/campus'
import { disposeScene, plaza } from './world/plaza'
import { Player } from './player/controller'
import { CameraRig } from './player/camera'
import { Controls } from './player/input'
import { armor } from './player/armor'
import { sight } from './ui/reticle'

async function createGame(session: Session): Promise<Game> {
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
  const player = new Player(world)
  const rig = new CameraRig(camera)
  const suit = armor()
  scene.add(suit.root)
  const controls = new Controls(session, (x, y) => player.look(x,y))
  const eye = new T.Vector3()
  world.step()
  function draw(alpha: number) {
    eye.lerpVectors(player.previous,player.position,alpha)
    suit.root.position.copy(eye)
    suit.root.position.y -= .9
    eye.y += .72
    const hit = rig.update(world,eye,player.direction,1/60)
    suit.root.visible = rig.showBody
    suit.pose(player.yaw, player.pitch, player.moving ? player.stride : 0, camera.aspect, 0)
    sight(camera,rig.third,hit)
    renderer.render(scene, camera)
    if (!rig.showBody) {
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(suit.first,suit.eyeCamera)
      renderer.autoClear = true
    }
  }
  return {
    tick: dt => {
      for (const e of controls.drain()) if (e === 'KeyV') rig.toggle()
      player.step(dt,controls.right,controls.forward)
      world.timestep = dt
      world.step()
    },
    pause() { controls.clear() },
    draw,
    resize() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      draw(1)
    },
    dispose() {
      controls.dispose()
      disposeScene(scene)
      disposeScene(suit.first)
      world.free()
      renderer.dispose()
    },
  }
}

async function boot() {
  retry.disabled = true
  show('loading')
  try {
    const session = new Session()
    const game = await createGame(session)
    session.start(game)
  } catch (e) {
    show('error')
    message(e instanceof Error ? e.message : '加载失败，请重试')
    retry.disabled = false
  }
}
retry.onclick = boot
void boot()
