import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {isSpecialist,type Appearance} from './characters'
import {finishCharacters} from './heroes/finish'
import {specialist,costume} from './specialists'
import { mascot, setExpression } from './mascots'
import type { Vec3 } from '../world/campus'
import { colors, type Weapon } from '../weapons/pulse'

const enamel = (color: number, metalness = .19) => new T.MeshStandardMaterial({ color, metalness, roughness: .46 })
const shell = enamel(0xf1f1e9)
const orange = enamel(0xff6718)
const seal = enamel(0x101926)
const slate = enamel(0x334459, .58)
const silver = enamel(0x8fabb7, .65)
const blue = new T.MeshBasicMaterial({ color: 0x00deff })
const hot = new T.MeshBasicMaterial({ color: 0xe3ffff })
const dark = enamel(0x070e1c)

function attach(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, pos: Vec3) {
  const mesh = new T.Mesh(g, m)
  mesh.position.set(...pos)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
function plate(parent: T.Object3D, m: T.Material, pos: Vec3, size: Vec3, bevel = .012) {
  return attach(parent, new RoundedBoxGeometry(...size, 1, bevel),m,pos)
}
function drum(parent: T.Object3D, m: T.Material, pos: Vec3, r: number, depth: number) {
  const mesh = attach(parent, new T.CylinderGeometry(r,r,depth,24),m,pos)
  mesh.rotation.x = Math.PI/2
  return mesh
}

function cannon() {
  const gun = new T.Group()
  plate(gun,seal,[0,0,-.385],[.167,.178,.48],.026)
  drum(gun,silver,[0,.01,-.63],.077,.4)
  for (const [z, material] of [[-.81,seal],[-.77,blue],[-.73,seal],[-.69,blue],[-.64,slate],[-.52,seal]] as const) {
    drum(gun,material,[0,.01,z],.099,.04)
  }
  plate(gun,shell,[0,.018,-.37],[.22,.22,.465],.042)
  plate(gun,orange,[0,.022,-.29],[.224,.224,.056],.04)
  plate(gun,slate,[0,.139,-.37],[.11,.048,.51])
  for (let i=0; i<8; i++) plate(gun,dark,[0,.168,-.31-i*.031],[.13,.018,.018])
  plate(gun,seal,[0,.206,-.238],[.108,.086,.106],.023)
  plate(gun,blue,[0,.211,-.183],[.073,.034,.012])
  plate(gun,slate,[0,.186,-.592],[.05,.067,.043])
  plate(gun,blue,[0,.205,-.569],[.026,.024,.007])
  for (const side of [-1, 1]) {
    plate(gun,seal,[side*.108,.03,-.44],[.02,.116,.238])
    plate(gun,blue,[side*.119,.032,-.445],[.008,.037,.194])
    for (let i=0; i<4; i++) {
      plate(gun,slate,[side*.126,.026,-.38-i*.042],[.014,.12,.014]).rotation.x = .28
    }
    plate(gun,orange,[side*.084,-.024,-.704],[.044,.047,.29])
  }
  drum(gun,seal,[0,.016,-.134],.092,.067)
  drum(gun,slate,[0,.016,-.096],.078,.016)
  drum(gun,dark,[0,.016,-.08],.066,.024)
  drum(gun,blue,[0,.016,-.066],.052,.012)
  drum(gun,dark,[0,.016,-.058],.041,.01)
  drum(gun,hot,[0,.016,-.051],.019,.01)
  plate(gun,seal,[0,-.133,-.104],[.1,.19,.116],.03).rotation.x = -.35
  return gun
}

function cutter() {
  const gun = new T.Group()
  const plasma = new T.MeshBasicMaterial({ color:0xff9a35 })
  plate(gun,seal,[0,-.12,-.12],[.1,.19,.12],.025).rotation.x = -.35
  plate(gun,slate,[0,0,-.32],[.19,.19,.5],.034)
  plate(gun,orange,[0,.065,-.3],[.205,.1,.39],.03)
  plate(gun,seal,[0,.12,-.32],[.125,.052,.31])
  plate(gun,plasma,[0,.149,-.32],[.027,.009,.273])
  for (const side of [-1,1]) {
    plate(gun,shell,[side*.093,.012,-.36],[.061,.15,.382],.023)
    plate(gun,slate,[side*.127,.017,-.35],[.015,.095,.238])
    for (let i=0;i<4;i++) {
      plate(gun,plasma,[side*.137,.017,-.26-i*.055],[.009,.068,.018]).rotation.x = -.38
    }
    plate(gun,seal,[0,side*.083,-.64],[.13,.083,.342])
    plate(gun,shell,[0,side*.107,-.646],[.149,.067,.365])
    plate(gun,plasma,[0,side*.042,-.692],[.135,.014,.26])
    plate(gun,orange,[0,side*.11,-.747],[.15,.074,.046])
  }
  for (let i=0;i<3;i++) plate(gun,plasma,[0,.05-i*.04,-.065],[.11-i*.022,.016,.015])
  return gun
}

function gravityEmitter() {
  const gun = new T.Group()
  const field = new T.MeshBasicMaterial({ color:0xc984ff })
  plate(gun,seal,[0,-.133,-.107],[.11,.19,.12],.03).rotation.x = -.35
  drum(gun,slate,[0,0,-.34],.121,.46)
  drum(gun,shell,[0,0,-.302],.148,.26)
  for (const z of [-.165,-.44,-.55]) drum(gun,seal,[0,0,z],.16,.028)
  for (const z of [-.143,-.486,-.514]) drum(gun,field,[0,0,z],.145,.016)
  drum(gun,dark,[0,0,-.1],.093,.037)
  attach(gun,new T.TorusGeometry(.063,.009,8,32),field,[0,0,-.077])
  drum(gun,field,[0,0,-.072],.026,.013)
  attach(gun,new T.IcosahedronGeometry(.092,1),field,[0,0,-.707])
  for (let i=0;i<3;i++) {
    const claw = new T.Group()
    claw.rotation.z = i*Math.PI*2/3
    gun.add(claw)
    plate(claw,slate,[0,.147,-.29],[.085,.047,.19])
    plate(claw,field,[0,.172,-.29],[.043,.008,.14])
    plate(claw,seal,[0,.163,-.626],[.081,.073,.245]).rotation.x = .23
    plate(claw,shell,[0,.18,-.677],[.101,.07,.212])
    plate(claw,slate,[0,.157,-.798],[.085,.063,.096]).rotation.x = -.63
    plate(claw,field,[0,.142,-.69],[.074,.014,.147])
  }
  return gun
}

function accelerator() {
  const gun=new T.Group()
  const ruby=new T.MeshBasicMaterial({color:colors.rail})
  plate(gun,seal,[0,-.117,-.15],[.105,.2,.13],.025).rotation.x=-.35
  plate(gun,slate,[0,0,-.29],[.225,.198,.46],.042)
  plate(gun,dark,[0,.09,-.36],[.119,.05,.38])
  for (const side of [-1,1]) {
    const jaw=new T.Group()
    jaw.name='rail'+side
    gun.add(jaw)
    plate(jaw,seal,[side*.079,.039,-.597],[.105,.147,.52],.022)
    plate(jaw,shell,[side*.104,.094,-.56],[.096,.078,.531],.02)
    plate(jaw,ruby,[side*.029,.064,-.609],[.013,.084,.485])
    plate(jaw,ruby,[side*.096,.134,-.57],[.037,.006,.406])
    for(let i=0;i<4;i++) {
      plate(jaw,slate,[side*.147,.047,-.492-.067*i],[.036,.148,.023]).rotation.x=-.27
    }
    plate(gun,shell,[side*.099,.037,-.214],[.089,.206,.25],.026)
    plate(gun,dark,[side*.098,.052,-.081],[.076,.136,.022])
    for(let i=0;i<4;i++) plate(gun,ruby,[side*.098,.006+i*.03,-.065],[.054,.014,.01])
  }
  drum(gun,seal,[0,.024,-.081],.08,.105)
  drum(gun,ruby,[0,.024,-.024],.059,.012)
  drum(gun,dark,[0,.024,-.015],.042,.012)
  drum(gun,hot,[0,.024,-.008],.019,.008)
  return gun
}

function tesla() {
  const gun=new T.Group()
  const mint=new T.MeshBasicMaterial({color:colors.arc})
  plate(gun,seal,[0,-.126,-.13],[.117,.21,.138],.032).rotation.x=-.26
  drum(gun,dark,[0,0,-.388],.094,.56)
  for (let i=0;i<7;i++) {
    drum(gun,i%2?mint:slate,[0,.022,-.36-i*.04],i%2?.11:.123,.028)
  }
  for (const side of [-1,1]) {
    const rod=new T.Group()
    gun.add(rod)
    rod.position.set(.114*side,.1,-.31)
    rod.rotation.x=.15
    rod.rotation.y=-side*.111
    drum(rod,silver,[0,0,-.246],.037,.472)
    for(let i=0;i<6;i++) drum(rod,i%2?seal:mint,[0,0,-.17-i*.042],.052,.032)
    attach(rod,new T.SphereGeometry(.055,16,12),mint,[0,0,-.486])
    plate(gun,shell,[.106*side,.021,-.251],[.076,.204,.286],.027)
    plate(gun,seal,[.106*side,.022,-.1],[.065,.118,.032])
    plate(gun,mint,[.106*side,.022,-.083],[.024,.086,.006])
  }
  drum(gun,slate,[0,.018,-.117],.106,.092)
  drum(gun,dark,[0,.018,-.063],.093,.034)
  for(const r of [.052,.074]) attach(gun,new T.TorusGeometry(r,.006,6,32),mint,[0,.018,-.044])
  attach(gun,new T.OctahedronGeometry(.038),hot,[0,.018,-.042])
  return gun
}

function starEngine() {
  const gun=new T.Group()
  const gold=new T.MeshBasicMaterial({color:colors.nova})
  plate(gun,seal,[0,-.158,-.123],[.12,.21,.157],.034).rotation.x=-.31
  drum(gun,slate,[0,0,-.321],.161,.498)
  for(const z of [-.15,-.31,-.48]) {
    drum(gun,seal,[0,0,z],.178,.04)
    drum(gun,gold,[0,0,z+.027],.17,.014)
  }
  for(let i=0;i<6;i++) {
    const petal=new T.Group()
    gun.add(petal)
    petal.rotation.z=(i+.5)*Math.PI/3
    plate(petal,shell,[0,.153,-.332],[.135,.077,.308],.023)
    plate(petal,seal,[0,.164,-.65],[.092,.063,.25]).rotation.x=-.2
    plate(petal,gold,[0,.197,-.643],[.044,.013,.186]).rotation.x=-.2
    plate(petal,orange,[0,.142,-.173],[.107,.062,.05])
    drum(petal,gold,[0,.139,-.084],.017,.056)
  }
  attach(gun,new T.IcosahedronGeometry(.128,1),gold,[0,0,-.681])
  drum(gun,dark,[0,0,-.075],.129,.071)
  for(const r of [.068,.105]) attach(gun,new T.TorusGeometry(r,.009,8,36),gold,[0,0,-.035])
  attach(gun,new T.IcosahedronGeometry(.056,0),orange,[0,0,-.039])
  return gun
}

function helmet(parent: T.Group) {
  const head = new T.Group()
  head.position.y = 1.635
  parent.add(head)
  plate(head,seal,[0,0,0],[.36,.334,.355],.115)
  plate(head,shell,[0,.05,.01],[.382,.307,.386],.105)
  plate(head,orange,[0,.077,.009],[.076,.26,.398],.04)
  plate(head,slate,[0,-.008,.175],[.319,.108,.069],.021)
  plate(head,seal,[0,-.002,.209],[.215,.069,.032])
  plate(head,blue,[0,.002,.228],[.156,.017,.008])
  plate(head,slate,[0,0,-.177],[.35,.155,.075],.035)
  plate(head,seal,[0,0,-.213],[.304,.116,.028],.014)
  plate(head,blue,[0,0,-.23],[.246,.045,.012],.006)
  for (const side of [-1,1]) {
    plate(head,slate,[side*.19,-.016,.018],[.083,.215,.174],.03)
    plate(head,shell,[side*.209,-.037,.025],[.066,.159,.125],.022)
    plate(head,orange,[side*.176,-.079,.122],[.04,.08,.09])
    for(let i=0;i<3;i++) plate(head,seal,[side*.105,.12-i*.023,.183+i*.006],[.072,.011,.01])
  }
  return head
}

export function armor() {
  const root = new T.Group()
  const torso = new T.Group()
  const scout = new T.Group()
  const pilots={iron:specialist('iron'),spider:specialist('spider'),thanos:specialist('thanos')}
  const avatars = { ...pilots,ink:mascot('ink'),ember:mascot('ember'),luna:mascot('luna') }
  const models={ink:avatars.ink.root,ember:avatars.ember.root,luna:avatars.luna.root,scout,
    iron:pilots.iron.root,spider:pilots.spider.root,thanos:pilots.thanos.root}
  const disposeFinish=finishCharacters(Object.values(pilots).map(p=>p.root))
  root.add(...Object.values(models))
  scout.add(torso)
  const head = helmet(torso)
  plate(torso,seal,[0,1.153,0],[.456,.635,.324],.096)
  plate(torso,slate,[0,1.345,0],[.59,.224,.342],.064)
  plate(torso,orange,[0,1.073,0],[.497,.114,.36],.032)
  plate(torso,seal,[0,.941,.012],[.525,.135,.367],.026)
  plate(torso,shell,[0,1.25,.15],[.497,.39,.15],.053)
  plate(torso,seal,[0,1.246,.242],[.349,.446,.139],.036)
  plate(torso,slate,[0,1.253,.315],[.261,.375,.05],.045)
  plate(torso,slate,[0,1.274,-.17],[.406,.228,.068],.03)
  plate(torso,blue,[0,1.285,-.209],[.191,.03,.016],.007)
  const legs: T.Group[] = []
  for (const side of [-1,1]) {
    const leg = new T.Group()
    leg.position.set(side*.139,.925,0)
    scout.add(leg)
    legs.push(leg)
    plate(leg,slate,[0,-.24,0],[.219,.48,.249],.06)
    plate(leg,seal,[0,-.635,0],[.191,.424,.212],.05)
    plate(leg,shell,[0,-.61,.097],[.183,.219,.07])
    plate(leg,seal,[0,-.84,-.047],[.209,.167,.354],.037)
    const forearm=plate(torso,shell,[side*.372,1.063,.003],[.167,.216,.211],.043)
    const hand=plate(torso,seal,[side*.372,.928,-.028],[.153,.135,.184],.037)
    forearm.name=hand.name='relaxed'
    const packX = side*.19
    plate(torso,orange,[packX,1.22,.248],[.081,.31,.092],.025)
    plate(torso,slate,[packX,1.063,.25],[.105,.091,.112])
    for (let k=0; k<3; k++) plate(torso,seal,[packX,1.175+k*.029,.295],[.047,.012,.012])
    plate(torso,slate,[side*.296,1.247,.01],[.223,.362,.248],.08).rotation.z = side*.2
    const shoulder = plate(torso,shell,[side*.332,1.348,.024],[.242,.235,.321],.066)
    shoulder.rotation.z = side*.27
    plate(torso,orange,[side*.365,1.338,.033],[.069,.232,.314],.036).rotation.z = side*.27
    plate(torso,seal,[side*.27,.978,.135],[.129,.15,.182],.022)
  }
  for (const [r,z,color] of [[.148,.342,seal],[.13,.355,silver],[.118,.365,dark],
    [.099,.374,blue],[.079,.381,slate],[.06,.389,seal],[.044,.397,blue],[.029,.403,hot]] as const) {
    drum(torso,color,[0,1.265,z],r,.016)
  }
  for (let i=0;i<8;i++) {
    const theta=i*Math.PI/4
    drum(torso,slate,[.125*Math.sin(theta),1.265+.125*Math.cos(theta),.368],.009,.012)
  }
  const relaxed=torso.children.filter(part=>part.name==='relaxed')
  const arms = new T.Group()
  arms.position.set(.275,1.34,-.1)
  root.add(arms)
  const gun = new T.Group()
  const tools = {pulse:cannon(),cutter:cutter(),gravity:gravityEmitter(),
    rail:accelerator(),arc:tesla(),nova:starEngine()}
  gun.add(...Object.values(tools))
  for (const tool of gun.children) tool.visible=tool===tools.pulse
  arms.add(gun)
  const sleeves=new T.Group()
  arms.add(sleeves)
  plate(sleeves,shell,[.08,-.17,-.053],[.17,.16,.376],.042).rotation.x = -.18
  plate(sleeves,slate,[-.29,-.178,-.293],[.188,.18,.61],.069).rotation.y = -.84
  plate(sleeves,seal,[-.045,-.128,-.53],[.186,.145,.18],.041)
  const first = new T.Scene()
  const eyeCamera = new T.PerspectiveCamera(58,1,.012,4)
  first.add(eyeCamera, new T.HemisphereLight(0xe4f6ff, 0xffeddb,1.86))
  const light = new T.DirectionalLight(0xffecdc,2.8)
  light.position.set(-2,3,1)
  first.add(light)
  const held = gun.clone()
  const jaws=[gun,held].flatMap(model=>[-1,1].map(side=>({
    jaw:model.getObjectByName('rail'+side)!,side,
  })))
  eyeCamera.add(held)
  const grip=new T.Group()
  held.add(grip)
  plate(grip,seal,[-.033,-.14,-.54],[.187,.152,.175],.035)
  plate(grip,shell,[-.121,-.235,-.373],[.159,.141,.382],.035).rotation.y = -.57
  held.rotation.y = .22
  held.scale.setScalar(.87)
  const mitten=attach(held,new T.SphereGeometry(1,24,18),avatars.ink.paw,[-.083,-.144,-.458])
  mitten.scale.set(.12,.124,.216)
  mitten.rotation.y=-.35
  const support=attach(arms,new T.SphereGeometry(1,24,18),avatars.ink.paw,[0,-.132,-.293])
  support.scale.set(.115,.127,.172)
  const gloves=new T.Group()
  eyeCamera.add(gloves)
  for(const pilot of Object.values(pilots)) {
    gloves.add(pilot.glove)
  }
  let appearance:Appearance={id:'ink',expression:'happy'}
  function choose(next:Appearance) {
    appearance=next
    const {id,expression}=next
    setExpression(models.ink,expression)
    if(isSpecialist(id)) {
      costume(models[id],id,next.styles)
      costume(pilots[id].glove,id,next.styles)
    }
    for(const model of Object.values(models)) model.visible=model===models[id]
    sleeves.visible=grip.visible=id==='scout'
    support.visible=id!=='scout' && !isSpecialist(id)
    mitten.visible=id!=='scout'
    if(id!=='scout') {
      support.material=mitten.material=avatars[id].paw
      for(const [index,pilot] of Object.values(pilots).entries()) gloves.children[index]!.visible=pilot===avatars[id]
      models[id].scale.setScalar(isSpecialist(id)?1:id==='luna'?1.11:1.2)
    }
  }
  choose(appearance)
  let heavy=false
  return {
    root, first, eyeCamera, models, choose,disposeFinish,
    get character() { return appearance },
    select(weapon: Weapon) {
      heavy=weapon==='rail' || weapon==='arc' || weapon==='nova'
      held.scale.setScalar(heavy ? .76 : .87)
      for (const [i,model] of gun.children.entries()) {
        held.children[i]!.visible = model.visible = model === tools[weapon]
      }
    },
    skillPoint(camera:T.PerspectiveCamera) {
      const {id}=appearance
      if(!isSpecialist(id)) return root.position.clone()
      return root.visible ? pilots[id].emitter.getWorldPosition(new T.Vector3())
        : camera.localToWorld(pilots[id].firstEmitter.getWorldPosition(new T.Vector3()))
    },
    emissionPoint(camera: T.PerspectiveCamera) {
      const tip = new T.Vector3(0,.01,-.835)
      return root.visible ? gun.localToWorld(tip) : camera.localToWorld(held.localToWorld(tip))
    },
    pose(yaw: number, pitch: number, stride: number, aspect: number, kick: number, charge=0, time=0, greeting=false,air=false,raised=false,flash=0,
      swingPitch?:number,swingRoll=0,jump=0,skyRise?:number) {
      const character=appearance.id
      for (const {jaw,side} of jaws) jaw.position.x=side*charge*.045
      root.rotation.y = yaw
      head.rotation.x = pitch * .62
      arms.rotation.x = pitch + kick*.1
      const step = T.MathUtils.lerp(Math.sin(stride),.93,jump)
      legs[0]!.rotation.x = step*.48
      legs[1]!.rotation.x = -step*.48
      torso.position.y = Math.abs(step)*.023
      torso.rotation.z = step*.023
      torso.position.z = kick*.06
      arms.visible = !greeting && skyRise===undefined
      held.visible = skyRise===undefined
      scout.rotation.y=greeting ? Math.PI+.35 : 0
      for(const part of relaxed) part.visible=greeting
      arms.position.set(.275,1.34+torso.position.y,-.1+torso.position.z)
      gloves.visible=raised && isSpecialist(character)
      gloves.position.set(-Math.min(.225,.18*aspect),character==='thanos'?-.173:-.156,character==='thanos'?-.64:-.53)
      gloves.rotation.y=-.26
      if(isSpecialist(character)) {
        const pilot=pilots[character]
        pilot.pose(time,step,pitch,kick,!greeting,air,raised,flash,swingPitch,swingRoll,jump,skyRise)
        pilot.root.rotation.y=greeting ? Math.PI+.35 : 0
        arms.position.set(character==='thanos'?.32:.25,1.435+Math.sin(pitch)*.51,-.51*Math.cos(pitch)+kick*.045)
      } else if(character!=='scout') {
        const avatar=avatars[character]
        avatar.pose(time,step,pitch,kick,!greeting)
        avatar.root.rotation.y=greeting ? Math.PI+.35 : 0
        arms.position.set(.56,1.236+Math.abs(step)*.052,-.37+kick*.045)
      }
      gun.position.z = kick*.076
      if (eyeCamera.aspect !== aspect) {
        eyeCamera.aspect = aspect
        eyeCamera.updateProjectionMatrix()
      }
      held.position.set(Math.min(heavy ? .348 : .313,.2*aspect)+step*.004,
        (heavy?-.304:-.282)+Math.abs(step)*.009, (heavy?-.68:-.572)+kick*.056)
      held.rotation.x = .018+kick*.09
    },
  }
}
