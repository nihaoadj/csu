import * as T from 'three'
import type {Specialist} from '../characters'
import {arc,crimson,gold,joint,loft,metal,mirror,node,oval,shadow,sides,steel,wine,type Section} from './geometry'
import {ironArm,ironLeg,ironTorso} from './iron'
import {skin,titanChest,titanGauntlet} from './titan'
import {gloveRed,spiderFabric} from './spider'
import {handModel} from './hands'

const navy=metal(0x152d4b,.08,.58)
const leather=metal(0x332c2b,.16,.62)
const brass=metal(0xaa824c,.4,.39)
const inlay=metal(0x493936,.37,.48)
const graphite=metal(0x23232d,.23,.47)
const frost=metal(0xe5f6ff,.1,.36)

export function trunk(root:T.Group,id:Specialist) {
  const armor=id==='iron',titan=id==='thanos'
  const coat=armor?wine:titan?leather:navy
  const body=node(root,'Spine',0,92)
  const width=titan?1.26:armor?.985:.9
  const ribs=node(body,'Thorax')
  ribs.scale.set(width,1,titan?1.24:1)
  const pelvis:Section[]=[[-12,.1,.1,2],[-11,7.8,8.7,1],[-8,14,11.8,1.15],[-2,16.7,12.1,1],[5,15.3,11],[12,14.28,10]]
  loft(ribs,coat,pelvis,{project:id+'-hips',range:[-12,6],deform(v,a,y){
    if(titan||armor) return
    const seam=Math.exp(-(((y+3)/7.91)**2))*(1-T.MathUtils.smoothstep(y,-2,4))
    if(y>0) {v.z*=.79;v.x*=.88}
    v.x*=1+.14*seam
    if(Math.cos(a)<0) v.z+=seam*(.62+2.38*Math.sin(2*a)**2)
    v.z-=Math.max(0,Math.cos(a))*seam*.93
  }})
  if(titan) {
    const guard=node(ribs,'standard')
    const tabard=loft(guard,graphite,[[-24,1.5,10.8,.16],[-23,4,12.49],[-19,7.46,13.1],
      [-10,11.7,13.7],[-3,15.26,13.48],[3,15.54,12.93]],{flatness:.54,project:'thanos-tabard'})
    for(const s of sides) {
      tabard.plate(brass,mirror([[0,-23],[30,-23],[58,-17],[50,-19],[12,-21],[0,-21]],s),.5,true)
      tabard.line(inlay,mirror([[25,2],[27,-4],[34,-15],[28,-19]],s),.34,.31)
    }
  }
  const chest:Section[]=[
    [1,15.71,11.01],[6,16.02,11.3],[12,14.91,10.76],[16,14.84,11.01],
    [21,15.89,11.73],[27,17.53,12.23],[34,19.2,12.74],[39,20.93,13.65,-.44],
    [44,21.38,14.22,-.77],[49,21.87,13.81,-.68],[54,22.22,12.49],[57,21.5,10.7],
    [60,18.45,9.86],[63,12.1,8.83],[65,7.44,7.24],[66,1.9,1.3],
  ]
  // Body coordinates stay fixed across suits. Chest seams and the emblems
  // follow the expansion of the pectorals and the taper at the waist.
  const options={segments:48,deform(v:T.Vector3,a:number,y:number) {
    const waist=Math.exp(-(((y-26)/10.65)**2))
    if(armor) {
      v.x*=1-.116*waist+.081*Math.exp(-(((y-9)/6)**2))
      v.y+=4.78*Math.sin(Math.PI*y/84)**2
    } else if(titan) {
      v.x*=1-.075*waist
      v.y+=2.98*Math.sin(Math.PI*y/85)**2
    } else {
      v.x*=1-.104*waist
      v.z*=.94+.29*(1-T.MathUtils.smoothstep(y,1,14))
      v.x*=1+.097*(1-T.MathUtils.smoothstep(y,1,14))
    }
    if(Math.cos(a)<0) return
    const chest=Math.exp(-(((Math.abs(v.x)-9)/8)**2+((y-44)/7)**2))
    v.z-=chest*(armor?.52:1.15)
    if(!armor && y<37 && y>13) v.z-=.38*Math.sin((y-10)*.42)**2*Math.exp(-((v.x/9)**2))
  }}
  if(armor) ironTorso(loft(ribs,wine,chest,{...options,project:'iron-body'}))
  else for(const alt of [false,true]) {
    const layer=node(ribs,alt?'alternate':'standard')
    const shell=loft(layer,titan?graphite:spiderFabric('body',alt),chest,{...options,project:!alt&&titan?'thanos-body':undefined})
    if(titan) titanChest(shell,!alt)
  }
  const neck=loft(body,titan?skin:armor?wine:spiderFabric('neck'),
    [[55,9.41,8.18],[61,7.38,7.65],[66,5.76,7.02],[72,5.94,7.1],[76,6.55,6.17]],{project:armor?'iron-neck':undefined})
  if(armor) {
    for(const side of sides) neck.line(steel,mirror([[132,73],[132,70],[158,67],[158,60]],side),.54,.46)
    for(let i=0;i<4;i++) neck.line(joint,[[-60,66+i*1.55],[0,65+i*1.55],[60,66+i*1.55]],.33,.44)
  }
  if(titan) {
    const collar=node(body,'standard')
    const spine=loft(collar,graphite,[[57,11.9,12.62],[61,13.88,13.33],[66,12.17,11.98],[70,10.43,10.12]])
    for(const s of sides) {
      spine.plate(inlay,mirror([[110,59],[123,66],[160,70],[180,68],[180,65],[153,66],[124,60]],s))
      spine.line(steel,mirror([[102,62],[122,65],[159,66],[180,65]],s),.32,.68)
    }
    const shell=loft(collar,joint,[[54,12.81,12.2],[59,13.9,12.49],[66,12.46,11.24],[71,10.49,9.8]])
    for(const s of sides) {
      shell.plate(brass,mirror([[18,56],[55,70],[102,71],[128,60],[89,58]],s))
      shell.line(gold,mirror([[14,57],[44,67],[82,71]],s),.53,.69)
    }
    const belt=loft(ribs,inlay,[[-1,16.32,13.81],[5,17,13.5],[11,16.18,12.65]],{project:'thanos-belt'})
    for(const s of sides) {
      belt.plate(gold,mirror([[0,0],[16,0],[35,4],[90,5],[104,8],[30,8],[18,5],[0,5]],s))
      belt.plate(brass,mirror([[123,6],[180,4],[180,0],[166,0],[135,4]],s))
      belt.line(gold,mirror([[0,.2],[34,4],[89,5],[159,2]],s),.53,.5)
    }
  }
  return body
}

export function sleeve(body:T.Group,id:Specialist,s:number) {
  const titan=id==='thanos',iron=id==='iron'
  const arm=node(body,s===-1?'LeftArm':'RightArm',s*(titan?25.3:iron?23.06:18.3),titan?52.6:iron?56.24:54.6,0)
  const bicep=node(arm,'Upper')
  const elbow=node(arm,'Elbow',0,-30)
  const forearm=node(elbow,'Forearm')
  const diameter=titan?1.19:iron?1.015:.79
  bicep.scale.set(diameter,1,diameter)
  forearm.scale.set(titan?1.17:iron?1.075:.737,1,diameter)
  const upper=loft(bicep,titan?skin:iron?joint:spiderFabric('upper',false,s),[
    [-33,1,1],[-31.51,4.05,4.62],[-28,4.81,5.6,.62],[-24,5.12,6.22,.42],
    [-20,6.13,7.46,-.32],[-16,6.59,7.87,-.26],[-11,6.73,7.42],
    [-7,7.59,8.35],[-3.4,8.14,8.98],[.9,7.98,8.79],[4,6.83,7.68],[6.8,4.73,5.42],[7.92,2.64,3.35],[8.26,.12,.13],
  ],{project:titan?'thanos-arm':iron?'iron-upper':undefined,reverse:titan?s<0:s>0,
    deform(v,a,y) {
      const bulge=Math.exp(-(((y+19)/7)**2))
      v.x+=s*(.7*bulge-.94*Math.exp(-(((y+8)/4)**2)))
      v.z-=Math.cos(a)*.47*bulge
    }})
  const rows:Section[]=[[-27.24,3.4,3.1],[-25,3.92,3.69],[-19,4.29,4.16],[-14,5.14,5.12],
    [-8,5.95,6.33],[-5,5.74,6.23],[-1,4.94,5.62],[2,4.1,4.8],[3.71,.16,.15]]
  if(iron) {
    const lower=loft(forearm,crimson,rows,{project:'iron-lower',reverse:s>0})
    ironArm(upper,lower,s)
    const cap=loft(bicep,crimson,[[-9,7.48,8.88],[-6,8.43,9.5],[-3,8.89,9.88],[.9,8.79,9.51],[4,7.77,8.4],[6,6.32,7.46],[7.65,4.67,5.66],[8.53,2.45,3.31],[8.72,.01,.01]],{project:'iron-upper',reverse:s>0,range:[-33,8.72]})
    cap.line(steel,mirror([[-20,-7],[-6,4],[50,7.5],[163,6],[175,-8]],s),.6,.41)
    cap.line(wine,mirror([[12,-8],[48,-5],[101,-5],[152,-8]],s),.32,.34)
    cap.plate(joint,mirror([[19,-9],[36,-5.8],[91,-6.1],[134,-9]],s),.68)
  } else if(titan) {
    const guard=node(body,'standard',s*24.75,55.58)
    guard.scale.set(.995,1,1.18)
    const shell=loft(guard,brass,[[-6.4,7.45,10.4],[-5.4,8.72,11.06],[-.8,9.28,11.23],
      [1.5,9.72,11.4],[3.6,9.95,10.86],[6.85,10.41,10.76],[9.91,10.91,10.7],
      [11.96,11.56,11.06],[12.29,11.45,10.97],[12.65,.08,.1]],{flatness:.72,project:'thanos-shoulder',reverse:s<0,
      deform(v,_a,y){
        const high=T.MathUtils.smoothstep(y,-7,11)
        v.x-=s*(1-high)*1.45
        v.y+=(v.x*s-4)*(.328-.238*high)-2.94*high
        v.z*=.94-.18*high
      }})
    shell.plate(graphite,mirror([[-69,4],[-44,13],[-17,13],[11,12.4],[24,8],[19,8.1],[-6,10.7],[-21,8.4]],s),.6,true)
    shell.line(gold,mirror([[-36,11.9],[53,12.3],[140,12.2],[201,11.3]],s),.88,.56)
    shell.line(gold,mirror([[-31,-4],[9,-4],[42,-3],[80,-2],[132,-2],[180,-3]],s),.53,.39)
    shell.line(inlay,mirror([[-31,-3],[9,-3],[33,-2],[43,1.3],[80,1.3],[132,2],[180,-1]],s),.58,.42)
    loft(node(bicep,'standard'),leather,[[-18.1,6.86,8.1],[-15,6.98,8.24]])
    if(!upper.overlay) for(let i=0;i<4;i++) {
      upper.line(skin,mirror([[32+i*16,-24],[40+i*12,-18],[57+i*10,-6]],s),.28,.07)
    }
    if(s<0) {
      loft(forearm,skin,rows,{project:'thanos-arm',range:[-7,32]})
      const gauntlet=loft(forearm,brass,[[-27,4.02,4.1],[-25,5.2,5.2],[-21,5,5.18],
        [-10,6.64,6.92],[-5,7.13,7.42],[-3.39,7.41,7.49],[-2.38,5.72,5.81]],{flatness:.75,project:'thanos-bracer'})
      titanGauntlet(gauntlet)
    } else {
      const muscle=loft(forearm,skin,rows,{deform(v,a,y){
        const bulge=Math.exp(-(((y+13)/7)**2))
        v.x+=.42*Math.sin(a)*bulge
        v.z-=.51*Math.cos(a)*bulge
      }})
      for(let i=0;i<5;i++) muscle.line(skin,[[22*i-24,-25],[23*i-29,-18],[26*i-24,-12],[21*i,-6]],.18,-.023)
      const right=node(forearm,'standard')
      const shell=loft(right,graphite,[[-27,4.71,4.38],[-19,4.96,5.14],[-13,5.82,6.3],[-7,6.85,7.27],[-3,6.91,7.53],[-2,5.48,6.35]],{project:'thanos-vambrace'})
      shell.plate(brass,[[18,-20],[62,-7],[137,-7],[100,-16],[67,-22]],.54,true)
      shell.line(gold,[[54,-23],[72,-19],[132,-9]],.32,.73)
    }
  } else {
    for(const alt of [false,true]) {
      const layer=node(forearm,alt?'alternate':'standard')
      const lower=loft(layer,spiderFabric('lower',alt,s),rows,{reverse:s>0})
      if(alt) lower.line(frost,mirror([[24,-25],[36,-23],[49,-14]],s),.71,.2)
    }
  }
  return {arm,elbow,forearm,...handModel(elbow,id,s)}
}

export function leg(root:T.Group,id:Specialist,s:number) {
  const titan=id==='thanos',iron=id==='iron'
  const hip=node(root,s<0?'LeftLeg':'RightLeg',s*(titan?12.84:iron?9.58:8.3),iron?89.9:91)
  const knee=node(hip,'Knee',0,-42)
  const foot=node(knee,'Boot',0,-39)
  const w=titan?1.155:iron?1.04:.887
  hip.scale.set(w,1,w)
  // Shorter femur and longer shin preserve the ankle and sole height.
  const upperLength=titan?40.3:iron?36.92:38.94
  knee.position.y=-upperLength
  foot.position.y=upperLength-81
  const upper=node(hip,'Thigh')
  const lower=node(knee,'Shin')
  upper.scale.y=upperLength/42
  lower.scale.y=(81-upperLength)/39
  if(!titan&&!iron) foot.scale.set(.84,1,.91)
  if(iron) {
    lower.scale.x=.94
    foot.scale.z=1.064
  }
  const thigh:Section[]=[[-44,.2,.2],[-42,6.41,7.64,-.45],[-39,7.12,7.99,-.65],[-35,7.82,8.15,-.58],
    [-27,9.12,9.85,-.56],[-20,9.79,11.15,.02],[-13,10,11.81,.75],[-6,10.09,12.09,1.45],
    [1,9.21,11.7,1.51],[5.26,7.17,8.71,1.6],[7,.1,.1]]
  const shin:Section[]=[[-42,4.81,5.1,1.4],[-36,4.33,5.12,1.42],[-30,4.78,5.72,1.75],
    [-24,5.45,6.49,2.13],[-15,6.98,8.03,2.11],[-10.1,7.35,8.36,1.63],
    [-6,6.94,7.77,.55],[-1,6.51,7.49,-.13],[2,6.11,7.14],[4.37,.04,.05]]
  if(!titan) {
    // Offset the muscle bellies from the joint axis. Viewed head-on, the
    // outer thigh, inner knee and calf do not form straight parallel tubes.
    for(const row of thigh) {
      const y=row[0]
      const spread=Math.exp(-(((y+21)/12)**2))
      row[1]*=1-(iron?.215:.154)*T.MathUtils.smoothstep(-y,8,32)
      row[4]=s*(spread*.67-.79*Math.exp(-(((y+8)/6)**2)))
    }
    for(const row of shin) {
      const y=row[0]
      row[4]=-s*.64*Math.exp(-(((y+13)/9)**2))
      row[1]*=iron?1.09:.928
      if(!iron) row[1]-=Math.exp(-(((y+32)/8)**2))*.59
    }
  }
  if(titan) {
    for(const row of shin) row[1]*=1.12
  }
  if(iron) {
    ironLeg(loft(upper,crimson,thigh,{project:'iron-thigh',reverse:s>0}),loft(lower,crimson,shin,{project:'iron-shin',reverse:s>0}),s)
  } else if(titan) {
    const trousers=loft(node(upper,'alternate'),leather,thigh)
    trousers.line(graphite,mirror([[67,2],[62,-16],[55,-31],[67,-40]],s),.19,.045)
    trousers.line(inlay,mirror([[71,2],[66,-16],[59,-31],[71,-40]],s),.093,.07)
    trousers.plate(inlay,mirror([[-44,-41],[-11,-32],[27,-38],[46,-35],[55,-42]],s),.32)
    loft(node(upper,'standard'),graphite,thigh,{project:'thanos-thigh',reverse:s>0})
    const skirt=node(upper,'standard')
    const panel=loft(skirt,graphite,[[-37,7.82,8.45,-.5],[-33,8.66,9.6,-.61],[-27,9.56,11.67],[-16,10.26,12.71,.4],[-7,10.41,13.02,1.6],[-1,10.45,12.65,1.3],[3,9.29,12.32,1.38]],{project:'thanos-skirt',reverse:s>0})
    panel.plate(brass,mirror([[1,-16],[24,-14],[62,-3],[79,-8],[68,-23],[25,-23]],s))
    panel.line(gold,mirror([[0,-28],[27,-24],[57,-9]],s),.54,.73)
    const greave=loft(lower,graphite,shin,{project:'thanos-shin',reverse:s<0})
    greave.plate(brass,mirror([[-42,0],[-21,2],[10,-2],[60,1],[53,-11],[14,-28],[-40,-13]],s))
    greave.line(gold,mirror([[-47,1],[0,-4],[48,1]],s),.68,.7)
    greave.line(gold,mirror([[12,-24],[42,-15],[94,-12],[131,-13]],s),.33,.8)
    greave.line(brass,[[-179,-34],[1,-34],[179,-34]],1,.35)
  } else {
    for(const alt of [false,true]) {
      loft(node(upper,alt?'alternate':'standard'),spiderFabric('thigh',alt,s),thigh,{project:alt?undefined:'spider-thigh',reverse:s>0})
      loft(node(lower,alt?'alternate':'standard'),spiderFabric('boot',alt,s),shin,{reverse:s>0})
    }
  }
  const boot=loft(foot,titan?leather:iron?crimson:gloveRed,[
    [-10,5.52,12.12,-5.56],[-9,6.29,12.9,-5.73],[-7,6.41,12.85,-5.91],
    [-5.44,6.37,11.94,-5.13],[-3,5.81,8.68,-1.85],[.66,5.06,6.54,.24],[4,4.86,5.6,1],[5,4.1,4.81,1.5],
  ],{flatness:.78,project:id+'-boot',reverse:titan?s<0:s>0})
  if(iron||titan) {
    const color=iron?wine:brass
    for(const side of sides) {
      boot.plate(color,mirror([[5,4],[61,4],[82,2],[50,-2],[43,-6],[17,-5]],side),.45)
      boot.line(color,mirror([[0,-7],[43,-7],[71,-6.7],[156,-6.5],[180,-6]],side),.52,.49)
      boot.line(iron?joint:graphite,mirror([[11,.2],[29,-2],[40,-4.6],[68,-5.2]],side),.35,.62)
    }
  }
  boot.line(titan?brass:shadow,[[-179,-8.91],[0,-8.91],[179,-8.91]],.53,.29)
  if(titan||iron) boot.line(titan?brass:wine,[[-92,-1],[0,-3],[92,-1]],.47,.33)
  else {
    for(let i=0;i<3;i++) boot.line(joint,[[-98,-5+i*3],[0,-6.6+i*3],[98,-5+i*3]],.2,.13)
    for(let i=-3;i<=3;i++) boot.line(joint,[[i*23,-9],[i*23,-6],[i*19,2]],.17,.19)
    const patch=node(foot,'alternate')
    oval(patch,navy,0,-6.2,-9.2,5.5,2.36,9.94)
  }
  oval(foot,shadow,0,-9.82,-5.6,5.9,.49,12.6)
  if(iron) oval(foot,arc,0,-10.26,-2,3.12,.29,3.1)
  return {hip,knee,foot}
}
