import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { Session, type Game } from './core/session'
import { Round } from './core/reset'
import { canvas, message, retry, show, preferences, reset, disableSound } from './ui/menu'
import { buildWorld, stepWorld } from './physics/world'
import { loadCampus } from './world/campus'
import { aerial } from './world/aerial'
import { disposeScene, plaza } from './world/plaza'
import { Player } from './player/controller'
import { CameraRig } from './player/camera'
import { Controls } from './player/input'
import { armor } from './player/armor'
import { sight } from './ui/reticle'
import { status } from './ui/status'
import { scoreboard } from './ui/score'
import { locationLabel } from './ui/map'
import { Loadout } from './weapons/loadout'
import { WeaponFX } from './feedback/weapon-fx'
import { loadAudio } from './feedback/audio'
import { ImpactFX } from './feedback/impact'
import { Debris } from './destruction/debris'

async function createGame(session: Session) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('需要 WebGL 2，请在支持硬件加速的浏览器中打开。')
  const [campus, audio] = await Promise.all([loadCampus(), loadAudio(), RAPIER.init()])
  const physics = buildWorld(campus.parts)
  campus.collide(physics)
  const { world } = physics
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(58, 1, 0.045, 620)
  scene.add(campus.group)
  const follow = plaza(scene, physics)
  const player = new Player(world)
  const rig = new CameraRig(camera)
  const suit = armor()
  scene.add(suit.root)
  const eye = new T.Vector3()
  const round = new Round(physics, campus.parts, campus.visible)
  const fx = new ImpactFX(scene)
  const effects = new WeaponFX(scene)
  const debris = new Debris(scene,world)
  const loadout = new Loadout(physics,round,debris)
  const { pulse } = loadout
  const hud = status(campus.parts.length)
  const scores = scoreboard(round.score)
  stepWorld(world)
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
      preferences.reduced || loadout.weapon !== 'pulse' ? 0 : pulse.kick)
    return hit
  }

  function draw(alpha: number) {
    if (preferences.reduced) fx.reduceMotion()
    const hit = pose(alpha,cameraTime)
    cameraTime = 0
    if (loadout.contact) {
      effects.show(suit.emissionPoint(camera),loadout.contact,loadout.gravity.focus,debris.heldCount,preferences.reduced)
    }
    if (!preferences.reduced && loadout.weapon === 'pulse' && pulse.kick > 0) {
      camera.rotateX(pulse.kick*.014)
      camera.rotateZ(pulse.kick*.006*Math.sin(110*pulse.elapsed))
      camera.updateMatrixWorld()
    }
    sight(camera,rig.third,hit)
    follow(eye)
    campus.update(eye)
    locationLabel(eye)
    renderer.render(scene,camera)
    if (!rig.showBody) {
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(suit.first,suit.eyeCamera)
      renderer.autoClear = true
    }
  }

  function pause() {
    scores.save()
    cameraTime = 0
    controls.clear()
    loadout.cancel()
    effects.stop()
    hud.weapon(loadout.weapon,false,0)
    audio?.stop()
  }

  function restore() {
    const restored = round.reset()
    session.resetClock()
    pause()
    loadout.reset()
    fx.clear()
    effects.clear()
    debris.clear()
    player.reset()
    rig.reset()
    stepWorld(world)
    if (!preferences.reduced && session.playing) {
      fx.repair(restored)
      audio?.play(session.audio, preferences.volume, 'reset')
    }
    hud.flash('reset')
    hud.update(0,0,1)
    scores.update(0)
    reset.textContent = '已复原'
    if (!session.playing) draw(1)
  }

  function sample() {
    if (!loadout.active || loadout.ready < 1) return
    const hits = loadout.sample(pose(1,0),rig.muzzle)
    for (const hit of hits) {
      if (hit.weapon === 'cutter') effects.mark(hit)
      fx.emit(suit.emissionPoint(camera),hit,preferences.reduced)
      audio?.play(session.audio,preferences.volume,hit)
    }
    const last = hits.at(-1)
    if (last?.part) hud.flash(last.part.material)
    else if (last) hud.miss()
  }

  function tick(dt: number) {
    const input = controls.drain()
    if (input.includes('reset')) return restore()
    cameraTime += dt
    loadout.advance(dt)
    fx.update(dt)
    effects.update(dt)
    let sampled = false
    for (const command of input) {
      if (typeof command === 'object') {
        player.look(command.x,command.y)
        if (loadout.weapon === 'pulse') continue
      } else if (command === 'view') {
        rig.toggle()
      } else if (command === 'fire') {
        loadout.press()
        if (loadout.weapon !== 'pulse') hud.miss()
      } else {
        if (command === 'release') loadout.release()
        else if (command === 'cancel') loadout.cancel()
        else if (command !== 'reset' && command !== loadout.weapon) {
          loadout.select(command)
          suit.select(command)
          hud.miss()
        } else continue
        audio?.endLoop()
        effects.stop()
        continue
      }
      sample()
      sampled = true
    }
    if (!sampled) sample()
    player.step(dt,controls.right,controls.forward)
    world.timestep = dt
    stepWorld(world)
    const previousMultiplier = round.score.multiplier
    const detached = round.advance(dt)
    if(!preferences.reduced) fx.cascade(detached,eye)
    const thrown = loadout.settle(detached)
    if (round.score.multiplier>previousMultiplier || detached.length>=12) {
      audio?.play(session.audio,preferences.volume,'collapse')
    }
    if (thrown) audio?.play(session.audio,preferences.volume,'throw')
    audio?.sustain(session.audio,preferences.volume,loadout.contact,debris.heldCount)
    debris.step(dt)
    hud.weapon(loadout.weapon,loadout.active,debris.heldCount)
    hud.update(dt,round.parts.count,loadout.ready)
    scores.update(dt)
  }

  const game: Game = {
    tick, pause, restore, draw,
    aerial:aerial(scene,renderer,campus.update),
    position:player.position,
    travel({x,z,tx,ty,tz}) {
      pause()
      player.place(new T.Vector3(x,.91,z), Math.atan2(x-tx,z-tz),
        Math.atan2(ty-1.63,Math.hypot(tx-x,tz-z)))
      fx.clear()
      effects.clear()
      hud.miss()
      stepWorld(world)
      draw(1)
    },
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
  return { game, soundAvailable: !!audio }
}

async function boot() {
  retry.disabled = true
  show('loading')
  try {
    const session = new Session()
    const { game, soundAvailable } = await createGame(session)
    session.start(game)
    if (!soundAvailable) disableSound()
  } catch (e) {
    show('error')
    message(e instanceof Error ? e.message : '加载失败，请重试')
    retry.disabled = false
  }
}
retry.onclick = boot
void boot()
