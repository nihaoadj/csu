import {T} from './core.js'
import { iron, ink, both, wood } from './prop-kit.js'

const leaf = [0x367b4e,0x80b549,0x5b9b48,0x9cc54f,0x43894f,0x74ae43]
export function tree({rock,rod,rand,solid,far}) {
  const bark = 0x76503b
  rod(bark,[0,0,0],[0,.437,0],.219,.142,9)
  rod(bark,[0,.43,0],[-.038,2.178,.018],.146,.112,9)
  rod(bark,[-.038,2.164,.018],[.207,3.68,.056],.134,.067,8)
  for(let i=0;i<8;i++){
    const a=i*2.4, x=Math.cos(a),z=Math.sin(a),y=1.48+i*.18
    rod(bark,[0,y,0],[x*.736,y+.74,z*.736],.083,.055,7)
    rod(bark,[x*.736,y+.74,z*.736],[x*1.324,y+1.22,z*1.324],.057,.017,6)
    rock(leaf[i%5],[x*1.067,y+1.37,z*1.067],[1.007,.911+rand()*.355,.988],1,a)
  }
  for(let i=0;i<6;i++){
    const a=i*2.4
    rock(leaf[1+i%3],[Math.cos(a)*.763,4.261+rand()*.436,Math.sin(a)*.763],[1.058,.929,1.033],1,a)
  }
  rock(0x96bf45,[.022,4.834,.173],[1.137,.987,1.083],1,.4)
  if(!far) for(let i=0;i<28;i++){
    const a=i*.77
    rock(leaf[i%6],[Math.cos(a)*1.651,3.001+rand()*1.208,Math.sin(a)*1.642],[.422,.501,.423],0,a)
  }
  solid([0,1.26,0],[.32,2.52,.32])
}

export function pit({box,far}) {
  for(const s of both){
    box(0xc7c6b9,[0,.074,.747*s],[1.616,.148,.139],.013)
    box(0xd9d5c9,[.747*s,.074,0],[.139,.148,1.356],.012)
  }
  box(0x594839,[0,.043,0],[1.373,.086,1.373])
  for(let i=0;i<(far?4:16);i++){
    const x=1.32*((i+.5)/(far?4:16)-.5)
    for(const s of both) {
      const skip=Math.abs(x)<.241?.246:0
      box(iron,[x,.098,s*(.661+skip)/2],[far?.295:.051,.021,.661-skip])
    }
  }
  for(const z of [-.621,-.287,.287,.621]) box(ink,[0,.097,z],[1.351,.036,.034])
}

export function hedge({box,rock,rand,far,solid}) {
  box(0x276c41,[0,.334,0],[1.937,.668,.715],.084)
  if(far) box(leaf[2],[0,.692,0],[2.031,.201,.802])
  else for(let i=0;i<66;i++){
    const x=(i%11)*.166-.83,z=(Math.floor(i/11)%3-1)*.224,y=i>=33?.586:.288
    rock(leaf[(i>=33?1:0)+2*Math.floor(rand()*3)],[x,y+rand()*.055,z],[.225,.243,.236],0,i*.52)
  }
  solid([0,.357,0],[1.954,.714,.75])
}

export function flowers({rod,box,rock,rand,solid,far,put},style) {
  box(ink,[0,.181,0],[1.354,.339,.608],.032)
  for(let i=0;i<4;i++) for(const s of both) {
    box(wood[i],[0,.103+i*.084,.312*s],[1.371,.072,.037],.005)
    box(wood[i],[.684*s,.103+i*.084,0],[.039,.072,.627],.004)
  }
  for(const s of both) for(const t of both)
    box(iron,[.635*s,.201,.278*t],[.067,.402,.111])
  box(0x443831,[0,.359,0],[1.324,.049,.592])
  const colors=[[0xf64b52,0xffece1,0xfa9679],[0xffb229,0xffe794,0xff7e34],[0xb49be8,0xe87ac8,0xf9eef8]][style]
  if(far){
    for(let i=0;i<10;i++){
      const x=(i%5-2)*.25,z=i<5?.124:-.124
      rock(leaf[i%6],[x,.458,z],[.192,.146,.171],0,i)
      rock(colors[i%3],[x,.606+rand()*.066,z],[.097,.061,.097])
    }
  }else{
    // Narrow folded leaves with a central ridge; one mesh for all foliage.
    const blades=[]
    for(let i=0;i<32;i++){
      const x=(i%8-3.5)*.153+(rand()-.5)*.105
      const z=(Math.floor(i/8)-1.5)*.134+(rand()-.5)*.088
      const y=.558+rand()*.156+.061*Math.cos(3*x)
      rod(0x397443,[x,.37,z],[x,y,z],.006,.003,4)
      for(let j=0;j<8;j++){
        const a=i*1.792+j*2.4,c=Math.cos(a),s=Math.sin(a)
        const len=.101+.111*rand(),up=.09+.107*rand(),w=.031+rand()*.028
        const pt=(u,v,h)=>[x+u*len*c-v*w*s,.39+h,z+u*len*s+v*w*c]
        const b=pt(0,0,0),t=pt(1,0,up*.74),m=pt(.54,0,up),l=pt(.53,-1,up-.04),r=pt(.55,1,up-.04)
        const g=blades[j%5]??=[]
        g.push(...b,...l,...m,...m,...l,...t,...b,...m,...r,...m,...t,...r)
      }
      const n=style===1?9:6
      for(let k=0;k<n;k++){
        const a=k*6.283/n+i
        put(colors[i%3],new T.IcosahedronGeometry(1).scale(.022,.012,.036),
         [x+Math.sin(a)*.035,y,z+Math.cos(a)*.035],[-.32,a,0],'matte')
      }
      rock(0xffc349,[x,y+.012,z],[.026,.018,.026],1)
    }
    blades.forEach((coords,i)=>{
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
      g.computeVertexNormals();put([0x3e7947,0x81ad4d,0x49854b,0x6ea242,0x559443][i],g,[0,0,0],null,'leaves')
    })
    for(const s of both)for(const t of both)for(const y of [.084,.334])
      rod(0xbcbdaf,[s*.635,y,t*.323],[s*.635,y,t*.34],.012,.009,8)
  }
  solid([0,.202,0],[1.376,.404,.63])
}
