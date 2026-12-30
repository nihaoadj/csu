import * as T from 'three'
import type {Character,Specialist} from './characters'
import {leg,sleeve,trunk} from './heroes/body'
import {crimson,mesh,node,sides} from './heroes/geometry'
import {ironHead} from './heroes/iron'
import {gloveRed,spiderHead} from './heroes/spider'
import {skin,titanHead} from './heroes/titan'

export function costume(model:T.Group,id:Character,styles=0) {
  if(id!=='spider' && id!=='thanos') return
  const alternate=!!(styles & (id==='spider'?1:2))
  model.traverse(child=>{
    if(child.name==='standard') child.visible=!alternate
    if(child.name==='alternate') child.visible=alternate
  })
}

function thruster(parent:T.Object3D,y:number,z:number,scale:number) {
  const plume=node(parent,'Exhaust',0,y,z)
  plume.scale.setScalar(scale)
  for(const [radius,length,color,opacity] of [[4.8,35,0x29aaff,.79],[2.82,25,0xe2ffff,1]] as const) {
    const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})
    const jet=mesh(plume,mat,new T.ConeGeometry(radius,length,12).translate(0,length/2,0))
    jet.rotation.z=Math.PI
  }
  plume.visible=false
  return plume
}

export function specialist(id:Specialist) {
  const iron=id==='iron',spider=id==='spider',titan=id==='thanos'
  const root=new T.Group()
  root.name=id
  const rig=node(root,'Rig')
  rig.scale.setScalar(.01)
  const body=trunk(rig,id)
  const head=node(body,'Head',0,titan?63.3:spider?67:67.91,-2)
  if(iron) ironHead(head)
  else if(spider) spiderHead(head)
  else titanHead(head)

  if(titan) head.scale.set(.888,1.01,1)
  if(iron) head.scale.set(.907,.954,.985)
  if(spider) head.scale.set(.943,1.055,1)
  const limbs=sides.map(side=>({side,...sleeve(body,id,side),...leg(rig,id,side)}))
  const left=limbs[0]!
  // Duplicate the forearm, including fingers, in the first-person camera.
  // Both views use the same joint angles and share all meshes and textures.
  const glove=new T.Group()
  glove.scale.setScalar(.01)
  const wrist=left.elbow.clone()
  wrist.position.set(0,0,0)
  glove.add(wrist)
  const firstPalm=wrist.getObjectByName('LeftHand')!
  const firstJoints=firstPalm.children.map((joint,i)=>({joint,original:left.hand.children[i]!}))
  const plumes=iron?limbs.map(({foot})=>thruster(foot,-10.3,-2,1)):[]
  const palmJet=iron?thruster(left.hand,-5.6,4,.72):undefined
  if(palmJet) palmJet.rotation.x=Math.PI/2
  const alternate=titan?root.getObjectByName('alternate'):undefined
  const paw=iron?crimson:spider?gloveRed:skin
  function pose(time:number,step:number,pitch:number,kick:number,armed:boolean,air=false,raised=false,flash=0,
    swingPitch?:number,swingRoll=0,jump=0,skyRise?:number) {
    // The hand is raised toward the target while the opposite hand keeps
    // its grip on the selected gun. The shoulders pivot about the clavicles.
    const floating=air && iron
    const suspended=air && spider
    // The web arm follows its anchor independently of the weapon. Tuck the
    // knees under load, then stretch the trailing leg and free arm on release.
    const tethered=suspended && swingPitch!==undefined
    const free=skyRise!==undefined
    const elevation=tethered?T.MathUtils.clamp(swingPitch,-.42,free?2.61:1.54):0
    const bank=tethered?T.MathUtils.clamp(swingRoll,-.52,.52):0
    const tuck=T.MathUtils.smoothstep(elevation,.12,1.51)
    const walk=air?0:step
    // Change silhouette from a streamlined dive to a tucked upswing.
    // The web hand counter-rotates at the shoulder as the pivot goes behind.
    const lean=free?(tethered?.64*skyRise:-.69+.45*skyRise):0
    body.position.z=kick*3
    body.position.y=92+Math.sin(time*2.7)*.33+Math.abs(walk)*1.55
    body.rotation.x=floating?-.26:tethered?-.1+.24*tuck:suspended?-.18:-jump*.15
    if(free) body.rotation.x=lean
    body.rotation.y=free?(tethered?-.28:.18):armed?walk*.06:-.04
    body.rotation.z=-.51*bank
    head.rotation.x=(tethered?pitch*.4+elevation*.23:pitch*.58)-body.rotation.x
    if(free) head.rotation.x=T.MathUtils.clamp(pitch*.38-body.rotation.x,-.67,.74)
    head.rotation.y=free?-body.rotation.y:armed?0:.055
    head.rotation.z=.32*bank
    const bare=!armed && alternate?.visible
    for(const {side,arm,elbow,hand,hip,knee,foot,gesture} of limbs) {
      const off=side<0
      const aim=armed && ((!off && !free) || (off && raised))
      const web=tethered && off
      const snap=titan && off && raised
      const flex=bare && off
      const swing=walk*side
      const bend=web?.29-.17*tuck:snap||flex?2.12:aim?off?.14:.46:titan?.225:iron?.187:.169
      const reach=web?elevation:pitch
      const spread=web?-.16+.47*bank:suspended&&!aim?-.97:side*(flex||snap?.5:aim?.053:titan?.468:iron?.181:.161)
      if(free && !aim) {
        arm.rotation.set(tethered?-.56:-.93+.2*skyRise,0,side*(tethered?.93:1.27+.27*skyRise))
      } else arm.rotation.set(aim?Math.PI/2+reach-body.rotation.x-bend*.7:armRest(),
        0,spread-(off?0:.47*bank))
      function armRest() {
        if(floating) return -.27
        if(suspended) return -.76
        if(flex) return .49
        return (armed?-.12:titan?.145:iron?-.09:.005)-swing*.32
      }
      elbow.rotation.set(bend,flex||snap?-.08:0,aim||flex?0:side*(iron?-.04:spider?-.025:.005))
      hand.rotation.set(snap||flex?.12:aim&&off&&iron?1.41:0,
        snap||flex?Math.PI:aim && off?spider?Math.PI:0:-side*(titan&&off?.56:iron?1.18:1.04),0)
      if(floating && off && !raised) hand.rotation.set(-1.14,0,0)
      gesture(aim&&off,flash)
      hip.rotation.set(suspended?(off?1.26:.49):floating?(off?-.2:.2):swing*.49+.035,
        -side*.085,side*(suspended?.37:armed?.1:titan?.066:iron?.224:.16))
      knee.rotation.z=armed?0:-side*(spider?.066:iron?.039:.009)
      knee.rotation.x=suspended?(off?-1.63:-1.23):floating?(off?-.23:-.52):-.07-Math.max(0,swing)*.49
      if(jump) {
        hip.rotation.x+=(off?.55:.68)*jump
        knee.rotation.x-=(off?.96:.87)*jump
        if(!aim) arm.rotation.z+=side*jump*.64
      }
      if(suspended) {
        hip.rotation.x=off?.91+.62*tuck:-.21+.67*tuck
        hip.rotation.z=side*(off?.43:.23)+.7*bank
        knee.rotation.x=off?-1.22-.68*tuck:-.53-.69*tuck
      }
      if(free) {
        hip.rotation.x=lean+(off?1.13+.65*skyRise:-.12+.53*tuck)
        hip.rotation.z=side*(off?.62:.32)+bank
        knee.rotation.x=off?-1.55-.5*skyRise:-.35-.65*tuck
      }
      foot.rotation.set(air?-.22:.035,-side*(titan?.08:iron?.235:.198),air?0:-(hip.rotation.z+knee.rotation.z)*hip.scale.x,'XZY')
    }
    for(const plume of plumes) {
      plume.visible=floating
      plume.scale.y=.86+Math.sin(time*39)*.11
    }
    if(palmJet) palmJet.visible=floating && !raised
    const lift=tethered?T.MathUtils.clamp(elevation-pitch,-.23,.43):0
    wrist.rotation.set(titan?2.28:1.62+lift,0,0)
    wrist.position.set(0,26*Math.cos(wrist.rotation.x),26*Math.sin(wrist.rotation.x))
    firstPalm.rotation.copy(left.hand.rotation)
    if(tethered) firstPalm.rotation.x+=.39*lift
    if(titan) firstPalm.rotation.set(.64,.22,-.15)
    for(const {joint,original} of firstJoints) {
      joint.rotation.copy(original.rotation)
      if(joint.name.startsWith('Knuckle')) joint.children[0]!.rotation.copy(original.children[0]!.rotation)
    }
  }
  costume(root,id)
  costume(glove,id)
  pose(0,0,0,0,false)
  return {root,glove,pose,paw,emitter:left.emitter,firstEmitter:wrist.getObjectByName('Emitter')!}
}
