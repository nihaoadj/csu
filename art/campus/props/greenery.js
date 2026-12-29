import { iron, ink, both, wood } from './kit.js'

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

export function flowers({rod,box,rock,rand,solid,far}) {
  box(ink,[0,.181,0],[1.354,.339,.608],.032)
  for(let i=0;i<4;i++) for(const s of both) {
    box(wood[i],[0,.103+i*.084,.312*s],[1.371,.072,.037],.005)
    box(wood[i],[.684*s,.103+i*.084,0],[.039,.072,.627],.004)
  }
  for(const s of both) for(const t of both)
    box(iron,[.635*s,.201,.278*t],[.067,.402,.111])
  box(0x443831,[0,.359,0],[1.324,.049,.592])
  const colors=[0xff9b1b,0xf05749,0xffeaa2,0xe45169,0xffca2d]
  for(let i=0;i<(far?9:35);i++){
    const x=(rand()-.5)*1.207, z=(rand()-.5)*.506, y=.531+rand()*.203
    rock(leaf[i%6],[x,.458,z],[.167,.165,.143],0,i)
    if(!far) {
      rod(0x367443,[x,.387,z],[x,y,z],.009,.006,4)
      for(let k=0;k<4;k++) rock(colors[i%5],[x+Math.sin(k*1.571)*.036,y,z+Math.cos(k*1.571)*.036],[.041,.039,.041],0,k)
      rock(0xffde55,[x,y+.022,z],[.025,.025,.025])
    } else rock(colors[i%5],[x,y,z],[.085,.077,.085])
  }
  solid([0,.202,0],[1.376,.404,.63])
}
