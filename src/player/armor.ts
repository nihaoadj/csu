import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Vec3 } from '../world/campus'
import type { Weapon } from '../weapons/pulse'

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
  root.add(torso)
  const head = helmet(torso)
  plate(torso,seal,[0,1.153,0],[.456,.635,.324],.096)
  plate(torso,slate,[0,1.345,0],[.59,.224,.342],.064)
  plate(torso,orange,[0,1.073,0],[.497,.114,.36],.032)
  plate(torso,seal,[0,.941,.012],[.525,.135,.367],.026)
  plate(torso,shell,[0,1.25,.15],[.497,.39,.15],.053)
  plate(torso,seal,[0,1.246,.242],[.349,.446,.139],.036)
  plate(torso,slate,[0,1.253,.315],[.261,.375,.05],.045)
  const legs: T.Group[] = []
  for (const side of [-1,1]) {
    const leg = new T.Group()
    leg.position.set(side*.139,.925,0)
    root.add(leg)
    legs.push(leg)
    plate(leg,slate,[0,-.24,0],[.219,.48,.249],.06)
    plate(leg,seal,[0,-.635,0],[.191,.424,.212],.05)
    plate(leg,shell,[0,-.61,.097],[.183,.219,.07])
    plate(leg,seal,[0,-.84,-.047],[.209,.167,.354],.037)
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
  const arms = new T.Group()
  arms.position.set(.275,1.34,-.1)
  torso.add(arms)
  const gun = new T.Group()
  const tools = {pulse:cannon(),cutter:cutter(),gravity:gravityEmitter()}
  gun.add(...Object.values(tools))
  tools.gravity.visible = tools.cutter.visible = false
  arms.add(gun)
  plate(arms,shell,[.08,-.17,-.053],[.17,.16,.376],.042).rotation.x = -.18
  plate(arms,slate,[-.29,-.178,-.293],[.188,.18,.61],.069).rotation.y = -.84
  plate(arms,seal,[-.045,-.128,-.53],[.186,.145,.18],.041)
  const first = new T.Scene()
  const eyeCamera = new T.PerspectiveCamera(58,1,.012,4)
  first.add(eyeCamera, new T.HemisphereLight(0xe4f6ff, 0xffeddb,1.86))
  const light = new T.DirectionalLight(0xffecdc,2.8)
  light.position.set(-2,3,1)
  first.add(light)
  const held = gun.clone()
  eyeCamera.add(held)
  plate(held,seal,[-.033,-.14,-.54],[.187,.152,.175],.035)
  plate(held,shell,[-.121,-.235,-.373],[.159,.141,.382],.035).rotation.y = -.57
  held.rotation.y = .22
  held.scale.setScalar(.87)
  return {
    root, first, eyeCamera,
    select(weapon: Weapon) {
      for (const [i,model] of gun.children.entries()) {
        held.children[i]!.visible = model.visible = model === tools[weapon]
      }
    },
    emissionPoint(camera: T.PerspectiveCamera) {
      const tip = new T.Vector3(0,.01,-.835)
      return root.visible ? gun.localToWorld(tip) : camera.localToWorld(held.localToWorld(tip))
    },
    pose(yaw: number, pitch: number, stride: number, aspect: number, kick: number) {
      root.rotation.y = yaw
      head.rotation.x = pitch * .62
      arms.rotation.x = pitch + kick*.1
      const step = Math.sin(stride)
      legs[0]!.rotation.x = step*.48
      legs[1]!.rotation.x = -step*.48
      torso.position.y = Math.abs(step)*.023
      torso.rotation.z = step*.023
      torso.position.z = kick*.06
      gun.position.z = kick*.076
      if (eyeCamera.aspect !== aspect) {
        eyeCamera.aspect = aspect
        eyeCamera.updateProjectionMatrix()
      }
      held.position.set(Math.min(.313,.2*aspect)+step*.004, -.282+Math.abs(step)*.009, -.572+kick*.056)
      held.rotation.x = .018+kick*.09
    },
  }
}
