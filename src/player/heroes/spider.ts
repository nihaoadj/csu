import * as T from 'three'
import {projected} from './materials'
import {texture} from '../../world/surfaces'
import {loft,mirror,metal,shadow,sides,type Shell} from './geometry'

const red='#ae0b1a',blue='#141c33'
export const gloveRed=metal(0x990d19,.07,.55)
const lens=metal(0xf5faff,.08,.32)
lens.emissive.setHex(0x57677d)
type Canvas=CanvasRenderingContext2D

function path(c:Canvas,d:string,fill:string,stroke='#101827',width=1) {
  const p=new Path2D(d)
  if(stroke) {
    c.strokeStyle=stroke
    c.lineWidth=width
    c.stroke(p)
  }
  c.fillStyle=fill
  c.fill(p)
}

function badge(c:Canvas,back:boolean,white:boolean) {
  const color=back?white?'#e92230':'#bcaca3':white?'white':'#28303b'
  const outline=back?'#12151d':white?'#3b2636':'#aa7f70'
  c.save()
  c.translate(0,back?52:65)
  c.scale(back?1.13:white?1.46:.87,back?1.3:white?1.43:.82)
  for(const side of sides) {
    c.save()
    c.scale(side,1)
    for(const d of [
      'M1 1 L12 -8 L17 -9 L14 -19 L20 -7 L13 -6 Z',
      'M1 3 L18 -3 L27 -14 L22 0 L17 1 Z',
      'M1 5 L17 5 L28 12 L22 36 L24 14 L16 8 Z',
      'M1 6 L12 14 L10 25 L6 65 L6 26 L8 16 Z',
    ]) path(c,d,color,outline,.96)
    c.restore()
  }
  path(c,'M-1 -1 L-3 -6 L0 -4 L3 -6 L1 -1 Q7 1 3 7 L5 12 L0 28 L-5 12 L-3 7 Q-7 1 -1 -1',color,outline)
  c.restore()
}

// The back straddles the cylindrical UV seam. Paint each half from the
// same origin so the legs stay continuous as the torso twists.
function backPanel(c:Canvas,x:number) {
  c.save()
  c.translate(x,0)
  const panel=new Path2D('M-85 29 Q-62 20 -29 22 Q-25 6 0 6 Q25 6 29 22 Q62 20 85 29 L87 138 Q32 154 0 150 Q-32 154 -87 138 Z')
  const weave=c.createRadialGradient(-7,31,9,0,58,97)
  weave.addColorStop(0,'#222d42')
  weave.addColorStop(.64,'#141b30')
  weave.addColorStop(1,'#0e1426')
  c.fillStyle=weave
  c.fill(panel)
  c.strokeStyle='#070d1e'
  c.lineWidth=1.35
  c.stroke(panel)
  c.translate(0,46)
  c.lineJoin='round'
  for(const side of sides) {
    c.save()
    c.scale(side,1)
    for(const d of [
      'M1 -1 Q6 -5 19 -8 Q24 -13 18 -20 Q27 -14 21 -7 L11 -5 Z',
      'M2 1 Q14 -3 25 -4 Q31 -8 27 -17 Q35 -8 28 -3 L18 -2 Z',
      'M2 3 Q19 2 29 11 L21 31 L13 62 L18 31 L26 12 Q21 7 2 4 Z',
      'M2 4 Q16 10 15 16 L6 53 L12 16 Q11 11 2 5 Z',
    ]) path(c,d,'#c6bab0','#080f1d',1.9)
    c.restore()
  }
  path(c,'M-1 -1 L-3 -5 L0 -4 L3 -5 L1 -1 Q6 1 3 6 Q6 13 0 26 Q-6 13 -3 6 Q-6 1 -1 -1','#080e18','#b4a494',.82)
  path(c,'M0 7 Q4 10 0 23 Q-4 10 0 7','#786d69','')
  c.restore()
}

function webs(c:Canvas,zone:string) {
  c.strokeStyle='#280e1c'
  c.lineJoin='round'
  c.beginPath()
  if(zone==='mask') {
    c.save()
    c.translate(0,103)
    for(let i=0;i<20;i++) {
      const a=i*Math.PI/10
      c.moveTo(0,0)
      c.lineTo(Math.sin(a)*245,Math.cos(a)*240)
      for(let r=11;r<220;r+=22) {
        const b=a+Math.PI/10
        c.moveTo(Math.sin(a)*r,Math.cos(a)*r)
        c.quadraticCurveTo(Math.sin((a+b)*.5)*r*.82,Math.cos((a+b)*.5)*r*.82,Math.sin(b)*r,Math.cos(b)*r)
      }
    }
    c.restore()
  } else {
    const span=zone==='body'?15:30
    const count=zone==='body'?14:zone==='neck'||zone==='palm'?6:zone==='boot'?14:10
    for(let x=-180;x<181;x+=span) {
      c.moveTo(x,0)
      c.lineTo(x,180)
      for(let j=0;j<count;j++) {
        const row=j*180/count
        const y=(a:number)=>row+(zone==='body'?Math.cos(a*Math.PI/90)*11:0)
        c.moveTo(x,y(x))
        c.quadraticCurveTo(x+span/2,y(x+span/2)+span*.27,x+span,y(x+span))
      }
    }
  }
  c.lineWidth=zone==='mask'?2.92:1.7
  c.stroke()
  c.translate(0,.7)
  c.strokeStyle='#dbd7cab6'
  c.lineWidth=.83
  c.stroke()
}

type Fabric='body'|'mask'|'neck'|'upper'|'lower'|'boot'|'thigh'|'palm'
export function spiderFabric(zone:Fabric,white=false,side=1) {
  const n=zone==='body'||zone==='mask'?5:3
  const classic=zone==='body'&&!white?projected('spider-body')?.map:undefined
  const map=texture(360*n,180*n,c=>{
    c.scale(n*side,n)
    c.translate(side*180,0)
    c.fillStyle=red
    c.fillRect(-180,0,360,180)
    c.save()
    webs(c,zone)
    c.restore()
    if(zone==='body') {
      path(c,'M-180 16 Q-150 15 -143 39 L-69 39 L-30 82 L-18 145 L0 172 L18 145 L30 82 L69 39 L143 39 Q150 15 180 16 L180 154 L90 141 L18 159 L0 179 L-18 159 L-90 141 L-180 154Z',blue,'#090f22',2.4)
      badge(c,false,white)
      for(const x of [-180,180]) {
        c.save()
        c.translate(x,0)
        badge(c,true,white)
        c.restore()
      }
    }
    if(classic) {
      // The thin web strands on the supplied front elevation fall below
      // texel resolution. Reconstruct the radial grid in cylindrical UVs.
      c.fillStyle='#151c2d'
      c.fillRect(-180,0,360,180)
      c.save()
      c.fillStyle=red
      c.fillRect(-180,0,360,29)
      c.beginPath()
      c.rect(-180,0,360,29)
      c.clip()
      webs(c,'body')
      c.restore()
      for(const x of [-180,180]) backPanel(c,x)
      c.save()
      c.beginPath()
      c.moveTo(-180,153)
      c.lineTo(-79,140)
      c.lineTo(0,158)
      c.lineTo(79,140)
      c.lineTo(180,153)
      c.lineTo(180,181)
      c.lineTo(-180,181)
      c.clip()
      c.fillStyle='#990919'
      c.fillRect(-180,140,360,44)
      webs(c,'body')
      c.restore()
      c.save()
      const chest=new Path2D('M-111 18 Q-96 29 -79 29 Q-47 53 -22 77 L-20 122 L-22 154 L0 174 L22 154 L20 122 L22 77 Q47 53 79 29 Q96 29 111 18 L111 -2 L-111 -2Z')
      c.clip(chest)
      const chestTone=c.createLinearGradient(0,0,0,180)
      for(const [k,v] of [[0,'#750714'],[.23,'#cc1121'],[.38,'#a20814'],[.49,'#6e0813'],[.64,'#9d0b16'],[1,'#710814']] as const) chestTone.addColorStop(k,v)
      c.fillStyle=chestTone
      c.fillRect(-112,0,224,180)
      c.globalAlpha=.1
      c.drawImage(classic.image as HTMLImageElement,-180,0,360,180)
      c.globalAlpha=1
      const thread=()=>{
        c.strokeStyle='#250815'
        c.lineWidth=1.52
        c.stroke()
        c.strokeStyle='#b99788'
        c.lineWidth=.54
        c.stroke()
      }
      c.beginPath()
      for(let i=-17;i<=17;i++) {
        const x=i*10
        c.moveTo(x,0)
        c.bezierCurveTo(x*.61,40,x*.78,64,x*.95,83)
        c.lineTo(x*1.08,180)
      }
      for(let i=0;i<19;i++) {
        const y=8+i*10.21
        c.moveTo(-116,y-29)
        c.bezierCurveTo(-32,y-27,-22,y-2,0,y)
        c.bezierCurveTo(22,y-2,32,y-27,116,y-29)
      }
      thread()
      c.restore()
      c.save()
      c.translate(0,9)
      c.scale(.78,.875)
      badge(c,false,false)
      c.restore()
    }
    if(zone==='upper') path(c,'M-180 14 L-92 30 L-6 39 L36 60 L71 179 L-180 181 Z M92 44 L130 38 L180 14 L180 180 L108 180Z',blue)
    if(zone==='lower') {
      path(c,'M-180 0 L-180 62 Q-10 15 58 43 L78 0Z M113 0 L118 49 L180 62 L180 0Z',blue)
      if(white) path(c,'M15 178 L46 44 L81 18 L56 78 L45 170 L180 158 L180 180Z','#fafaff')
    }
    if(zone==='palm') {
      const grain=projected('spider-palm')?.map
      if(grain) {
        c.globalAlpha=.27
        c.drawImage(grain.image as HTMLImageElement,-180,0,360,180)
        c.globalAlpha=1
      }
      path(c,'M-180 12 L-97 25 L-90 105 L-120 122 L-158 74 L-180 93 Z M180 12 L98 24 L105 113 L136 122 L180 93 Z','#3909178e')
    }
    if(zone==='thigh') {
      c.fillStyle=blue
      c.fillRect(-180,0,360,180)
      if(white) path(c,'M51 0 L100 0 L83 136Z',red)
    }
    if(zone==='boot') {
      path(c,white?'M-180 0 L180 0 L180 152 L45 167 L-180 163Z':'M-180 0 L180 0 L180 56 Q90 77 0 55 Q-90 77 -180 56Z',blue)
    }
    // Small woven highlights follow the UV strips around the limbs.
    for(let y=1;y<180;y+=1.8) {
      c.fillStyle='#ffffff28'
      for(let x=-180+(y%3.6);x<180;x+=2.3) c.fillRect(x,y,.94,.57)
      c.fillStyle='#0302124d'
      for(let x=-180+(y%3.6);x<180;x+=2.3) c.fillRect(x,y+.57,1,.8)
    }
  })
  return new T.MeshPhysicalMaterial({name:'web-'+zone,map,roughness:.52,metalness:.12,sheen:.48,sheenRoughness:.46,sheenColor:0x526686})
}

export function spiderHead(head:T.Group) {
  const mask=loft(head,spiderFabric('mask'),[
    [0,.6,1,-6],[.5,2.92,4,-5],[2,4.77,6.8,-3.14],[4,5.98,8.1,-2],[8,7.18,9.5,-1],
    [11,8.13,9.99,-.18],[14,8.58,10.32,.12],[17.5,8.12,9.95,.4],
    [20.1,6.88,8.86,.7],[22.1,4.8,6.15,.6],[23.25,2.7,3.21,.6],[23.6,.01,.01,.6],
  ],{segments:56,deform(v,a,y){ v.z-=Math.exp(-(a*a*22+(y-9)**2*.29))*.84 }})
  for(const side of sides) lensPanel(mask,side)
}

function lensPanel(mask:Shell,s:number) {
  const edge=mirror([[5,11],[13,12.52],[27,14.56],[44,16.03],[58,16.5],[59,13.4],
    [54,10.36],[47,8.74],[36,8.05],[26,8.11],[14,9.33]],s)
  mask.plate(shadow,edge,.4)
  mask.line(shadow,[...edge,edge[0]!],.22,.37)
  mask.plate(lens,mirror([[10,11],[18,12.43],[32,14.03],[52,15.38],[51,11.77],
    [43,9.57],[35,8.88],[25,8.94],[16,10]],s),.58)
}
