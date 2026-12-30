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
import { Abilities } from './player/abilities'
import { trace } from './player/aim'
import { findWeb } from './player/web'
import { SnapFX } from './feedback/snap-fx'
import { AbilityFX } from './feedback/ability-fx'
import { skillPanel } from './ui/abilities'
import { Controls } from './player/input'
import { loadHeroMaps } from './player/heroes/materials'
import { portraitStudio } from './player/studio'
import { currentCharacter, isSpecialist, rememberCharacter } from './player/characters'
import { armor } from './player/armor'
import { sight } from './ui/reticle'
import { status } from './ui/status'
import { scoreboard } from './ui/score'
import { locationLabel } from './ui/map'
import { Loadout } from './weapons/loadout'
import type { Impact } from './weapons/pulse'
import { Fracture } from './feedback/fracture'
import { LeafFall } from './feedback/leaves'
import { SpecialFX } from './feedback/special-fx'
import { WeaponFX } from './feedback/weapon-fx'
import { loadAudio } from './feedback/audio'
import { ImpactFX } from './feedback/impact'
import { Debris } from './destruction/debris'

async function createGame(session: Session) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!context) throw new Error('需要 WebGL 2，请在支持硬件加速的浏览器中打开。')
  const [campus, audio] = await Promise.all([loadCampus(), loadAudio(), RAPIER.init(), loadHeroMaps()])
  const physics = buildWorld(campus.parts)
  campus.collide(physics)
  const { world } = physics
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(58, 1, 0.045, 620)
  scene.add(campus.group)
  const { plants }=campus
  const follow = plaza(scene, physics, plants)
  for(const part of plants.parts) physics.add(part)
  const parts=[...campus.parts,...plants.parts]
  const player = new Player(world)
  const rig = new CameraRig(camera)
  const suit = armor()
  suit.choose(currentCharacter())
  const skill = new Abilities(suit.character.id)
  const powers = new AbilityFX(scene)
  const snap = new SnapFX(scene)
  const showSkills = skillPanel()
  scene.add(suit.root)
  const studio=portraitStudio(renderer,suit.models)
  const eye = new T.Vector3()
  const round = new Round(physics, parts, campus.visible)
  const fx = new ImpactFX(scene)
  const effects = new WeaponFX(scene)
  const debris = new Debris(scene,world)
  const loadout = new Loadout(physics,round,debris)
  const special = new SpecialFX(scene)
  const fractures = new Fracture(scene,physics)
  const leaves = new LeafFall(scene)
  const hud = status(parts.length)
  const scores = scoreboard(round.score)
  stepWorld(world)
  await Promise.all([renderer.compileAsync(scene,camera), renderer.compileAsync(suit.first,suit.eyeCamera)])
  const controls = new Controls(session)
  let cameraTime = 0, elapsed=0

  function pose(alpha: number, dt: number) {
    eye.lerpVectors(player.previous,player.position,alpha)
    suit.root.position.copy(eye)
    suit.root.position.y -= .9
    eye.y += .72
    const sky=skill.skyPhase!=='idle'
    const stowed=sky && !loadout.active && loadout.kick<.035
    const hit = rig.update(world,eye,player.direction,dt,
      session.greeting?'welcome':isSpecialist(suit.character.id)?'hero':suit.character.id==='scout'?'armor':'mascot',
      stowed && !preferences.reduced ? skill.verticalSpeed : undefined)
    suit.root.visible = rig.showBody
    const wide=rig.showBody && !preferences.reduced && skill.id==='spider' && skill.moving
    const fov=wide?T.MathUtils.damp(camera.fov,58+Math.min(14,skill.speed*(sky?.38:.29)),5,dt):58
    if(Math.abs(camera.fov-fov)>.01 || (!wide && camera.fov!==58)) {
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
    const pivot=skill.webPoint
    const dx=pivot?pivot.x-eye.x:0,dz=pivot?pivot.z-eye.z:0
    const depth=sky?-dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw):Math.hypot(dx,dz)
    const elevation=pivot?Math.atan2(pivot.y-eye.y,depth):undefined
    const bank=(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))*.029
    const jump=player.jumping?1-T.MathUtils.smoothstep(Math.abs(player.verticalSpeed),1,8):0
    suit.pose(player.yaw, player.pitch, player.moving ? player.stride : 0, camera.aspect,
      preferences.reduced ? 0 : loadout.kick,loadout.charge,preferences.reduced?0:elapsed,session.greeting,
      skill.moving,!!pivot||!!skill.anchor||skill.flash>0,skill.flash/.29,elevation,bank,jump,
      stowed?T.MathUtils.clamp(skill.verticalSpeed/20,-1,1):undefined)
    return hit
  }

  function draw(alpha: number) {
    if (preferences.reduced) {
      fx.reduceMotion()
      special.clear()
    }
    const hit = pose(alpha,cameraTime)
    cameraTime = 0
    showSkills(skill,player)
    snap.draw(skill,preferences.reduced)
    if (loadout.contact) {
      effects.show(suit.emissionPoint(camera),loadout.contact,loadout.gravity.focus,debris.heldCount,preferences.reduced)
    }
    if (!preferences.reduced) {
      const kick=loadout.kick
      if (kick>.001) {
        camera.rotateX(kick*.014)
        camera.rotateZ(kick*.006*Math.sin(110*loadout.pulse.elapsed))
        camera.updateMatrixWorld()
      }
      special.recoil(camera)
    }
    powers.draw(skill,skill.attached?suit.skillPoint(camera):eye,preferences.reduced?0:elapsed)
    if (skill.flash>0 && skill.id==='iron' && fx.palmActive) fx.placeBolt(suit.skillPoint(camera))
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
    player.cancelJump()
    skill.clear()
    powers.draw(skill,eye,0)
    snap.draw(skill,preferences.reduced)
    loadout.cancel()
    effects.stop()
    hud.weapon(loadout.weapon,false,0,0,loadout.ready)
    audio?.stop()
  }

  function restore() {
    plants.reset()
    leaves.clear()
    fractures.clear()
    const restored = round.reset()
    session.resetClock()
    pause()
    loadout.reset()
    skill.clear(true)
    snap.clear()
    special.clear()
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
    scores.reset()
    reset.textContent = '已复原'
    if (!session.playing) draw(1)
  }

  function respond(hit:Impact,hand=false) {
    const start=hand?suit.skillPoint(camera):suit.emissionPoint(camera)
    if (hit.weapon==='cutter') effects.mark(hit)
    if (!preferences.reduced) special.emit(start,hit)
    fx.emit(start,hit,preferences.reduced,hand)
    audio?.play(session.audio,preferences.volume,hit)
  }

  function sample(releasing=false) {
    if (!loadout.active || loadout.ready < 1) return
    if (loadout.weapon==='rail' && !releasing) return
    const hits = loadout.sample(pose(1,0),rig.muzzle,releasing)
    for (const hit of hits) respond(hit)
    const last = hits.at(-1)
    if (last?.part) hud.flash(last.part.material)
    else if (last) hud.miss()
  }

  function useSkill(strike:boolean) {
    if(!isSpecialist(skill.id) || (strike && skill.cooldown>0)) return
    const target=pose(1,0)
    // Keep the left palm behind nearby cover, even when the third-person
    // camera can see over it. The shot itself starts at the raised hand.
    const origin=eye.clone().addScaledVector(new T.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw)),-.24)
    origin.y-=.17
    const offset=origin.clone().sub(eye)
    const cover=trace(world,eye,offset.clone().normalize(),offset.length())
    const ray=target.point.clone().sub(origin)
    const aim=cover.collider?cover:trace(world,origin,ray.clone().normalize(),ray.length()+.04)
    if(!strike) {
      const point=skill.id!=='spider'?aim:cover.collider?undefined:findWeb(physics,origin,player.direction,aim)
      return skill.activate(point,player.position,physics)
    }
    const hit=skill.strike(aim,origin,physics,round,loadout.detach)
    if(!hit) return hud.miss()
    pose(1,0)
    respond(hit,true)
    if(hit.implosion) {
      snap.emit(hit,preferences.reduced)
      hud.snap(1)
    } else if(hit.part) hud.flash(hit.part.material)
    else hud.miss()
  }

  function tick(dt: number) {
    const input = controls.drain()
    if (input.includes('reset')) return restore()
    cameraTime += dt
    elapsed += dt
    const stage=skill.advance(dt)
    const wasJumping=player.jumping
    const wasAirborne=skill.moving
    const links=skill.links
    const descending=skill.skyPhase==='swing' && skill.verticalSpeed<0
    snap.update(dt)
    fx.update(dt)
    effects.update(dt)
    special.update(dt)
    if(stage) {
      hud.snap(stage)
      if(!preferences.reduced) special.aftershock(stage)
    }
    const wave = loadout.advance(dt)
    if (wave && wave.point.distanceTo(player.position)<200) {
      respond(wave)
      if (wave.part && wave.wave && loadout.weapon==='nova') hud.wave(wave.wave)
    }
    let sampled = false
    for (const command of input) {
      if (typeof command === 'object') {
        player.look(command.x,command.y)
        if (loadout.weapon === 'pulse') continue
      } else if(command==='jump') {
        if(skill.kickOff()) audio?.play(session.audio,preferences.volume,'leap')
        else if(!skill.flying) player.jump()
        continue
      } else if(command==='sky' || command==='dropSky') {
        if(command==='dropSky') skill.release('sky')
        else if(skill.id==='spider') {
          skill.startSky(physics,player)
          if(skill.skyPhase==='launch') audio?.play(session.audio,preferences.volume,'web')
        }
        continue
      } else if(command==='ability' || command==='strike' || command==='unhook') {
        if(command==='unhook') skill.release('surface')
        else useSkill(command==='strike')
        continue
      } else if (command === 'view') {
        rig.toggle()
      } else if (command === 'fire') {
        loadout.press()
        if (loadout.weapon !== 'pulse') hud.miss()
      } else {
        if (command === 'release') {
          if (loadout.weapon==='rail') sample(true)
          loadout.release()
        } else if (command === 'cancel') loadout.cancel()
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
    if(skill.id==='iron' && controls.striking) useSkill(true)
    if(skill.id==='spider' && controls.holdingWeb) skill.connect(physics,player,controls.right,controls.forward)
    const velocity=skill.motion(dt,player,controls.right,controls.forward,controls.lift)
    player.step(dt,controls.right,controls.forward,velocity)
    if(skill.links>links) audio?.play(session.audio,preferences.volume,'web')
    if(descending && skill.skyPhase==='swing' && skill.verticalSpeed>=0) {
      audio?.play(session.audio,preferences.volume,'swoop')
    }
    if(!wasJumping && player.jumping) audio?.play(session.audio,preferences.volume,'leap')
    if((wasJumping || wasAirborne) && !skill.moving && player.grounded) audio?.play(session.audio,preferences.volume,'land')
    world.timestep = dt
    stepWorld(world)
    const detached = round.advance(dt)
    plants.step(dt,detached,eye,preferences.reduced)
    leaves.update(dt,detached,preferences.reduced)
    fractures.break(detached,eye)
    if(!preferences.reduced) fx.cascade(detached,eye)
    const thrown = loadout.settle(detached)
    if (detached.length>=12) {
      audio?.play(session.audio,preferences.volume,'collapse')
    }
    if (thrown) audio?.play(session.audio,preferences.volume,'throw')
    audio?.sustain(session.audio,preferences.volume,loadout.contact,debris.heldCount,loadout.charge)
    debris.step(dt)
    hud.weapon(loadout.weapon,loadout.active,debris.heldCount,loadout.charge,loadout.ready)
    hud.update(dt,round.parts.count,loadout.charge || loadout.ready)
    const reward=scores.update(dt)
    if(reward) audio?.play(session.audio,preferences.volume,{reward,multiplier:round.score.multiplier})
  }

  const game: Game = {
    tick, pause, restore, draw,
    portrait:studio.draw,
    get character() { return suit.character },
    choose(appearance) {
      skill.clear()
      skill.id=appearance.id
      suit.choose(appearance)
      rememberCharacter(appearance)
      draw(1)
    },
    aerial:aerial(scene,renderer,campus.update),
    position:player.position,
    travel({x,z,tx,ty,tz,floor}) {
      pause()
      snap.clear()
      skill.cancelSnap()
      player.place(new T.Vector3(x,floor+.935,z), Math.atan2(x-tx,z-tz),
        Math.atan2(ty-floor-1.655,Math.hypot(tx-x,tz-z)))
      special.clear()
      leaves.clear()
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
      suit.disposeFinish()
      studio.dispose()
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
