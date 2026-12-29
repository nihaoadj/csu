import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { Session, type Game } from './core/session'
import { Round } from './core/reset'
import { canvas, message, retry, show, preferences, reset } from './ui/menu'
import { buildWorld } from './physics/world'
import { loadCampus } from './world/campus'
import { disposeScene, plaza } from './world/plaza'
import { Player } from './player/controller'
import { CameraRig } from './player/camera'
import { Controls } from './player/input'
import { armor } from './player/armor'
import { sight } from './ui/reticle'
import { status } from './ui/status'
import { Pulse, type Impact } from './weapons/pulse'
import { ImpactAudio } from './feedback/audio'
import { ImpactFX } from './feedback/impact'
import { Debris } from './destruction/debris'

async function loadAudio() {
  const response = await fetch('./assets/audio/impacts.json')
  if (!response.ok) throw new Error('音效参数加载失败')
  return new ImpactAudio(await response.json())
}

async function createGame(session: Session): Promise<Game> {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('需要 WebGL 2，请在支持硬件加速的浏览器中打开。')
  const [campus, audio] = await Promise.all([loadCampus(), loadAudio(), RAPIER.init()])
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
  const eye = new T.Vector3()
  const round = new Round(physics, campus.parts, campus.visible)
  const pulse = new Pulse()
  const fx = new ImpactFX(scene)
  const debris = new Debris(scene,world)
  const hud = status(campus.parts.length)
  let impact: Impact | undefined
  world.step()
  await Promise.all([renderer.compileAsync(scene,camera), renderer.compileAsync(suit.first,suit.eyeCamera)])
  const controls = new Controls(session)
  let cameraTime = 0

  function pose(alpha: number, dt: number) {
    eye.lerpVectors(player.previous,player.position,alpha)
    suit.root.position.copy(eye)
    suit.root.position.y -= .9
    eye.y += .72
    const hit = rig.update(world,eye,player.direction,dt)
    suit.root.visible = rig.showBody
    suit.pose(player.yaw, player.pitch, player.moving ? player.stride : 0, camera.aspect,
      preferences.reduced ? 0 : pulse.kick)
    return hit
  }

  function draw(alpha: number) {
    const hit = pose(alpha,cameraTime)
    cameraTime = 0
    sight(camera,rig.third,hit)
    if (!preferences.reduced && pulse.kick > 0) {
      camera.rotateX(pulse.kick*.014)
      camera.rotateZ(pulse.kick*.006*Math.sin(110*pulse.elapsed))
    }
    renderer.render(scene,camera)
    if (!rig.showBody) {
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(suit.first,suit.eyeCamera)
      renderer.autoClear = true
    }
  }

  function pause() {
    cameraTime = 0
    controls.clear()
    audio.stop()
  }

  function restore() {
    const restored = round.reset()
    session.resetClock()
    pause()
    impact = undefined
    pulse.elapsed = 1
    fx.clear()
    debris.clear()
    player.reset()
    rig.reset()
    world.step()
    if (!preferences.reduced && session.playing) {
      fx.repair(restored)
      audio.play(session.audio, preferences.volume, 'reset')
    }
    hud.flash('reset')
    hud.update(0,0,1)
    reset.textContent = '已复原'
    if (!session.playing) draw(1)
  }

  function fire() {
    if (pulse.ready < 1) return
    const target = pose(1,0)
    impact = pulse.fire(round,physics,target,rig.muzzle)
    fx.emit(suit.emissionPoint(camera), impact, preferences.reduced)
    audio.play(session.audio, preferences.volume, impact)
    if (impact.part) hud.flash(impact.part.material)
    else hud.miss()
  }

  function tick(dt: number) {
    const input = controls.drain()
    if (input.includes('reset')) return restore()
    cameraTime += dt
    pulse.elapsed += dt
    fx.update(dt)
    for (const command of input) {
      if (typeof command === 'object') player.look(command.x,command.y)
      else if (command === 'view') rig.toggle()
      else if (command === 'fire') fire()
    }
    if (controls.held) fire()
    player.step(dt,controls.right,controls.forward)
    world.timestep = dt
    world.step()
    for (const part of round.advance(dt)) {
      if (impact?.round === round.serial) debris.launch(part,impact.point,impact.normal)
    }
    debris.step(dt)
    hud.update(dt,round.parts.count,pulse.ready)
  }

  return {
    tick, pause, restore, draw,
    resize() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      draw(1)
    },
    dispose() {
      pause()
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
