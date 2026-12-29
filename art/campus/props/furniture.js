import { ink, iron, steel, wood, plum, both, teal } from './kit.js'

export function bench({box,rod,curve,far,solid}) {
  for (const s of both) {
    const x=s*.69
    for(const t of both) {
      box(ink,[x,.023,t*.234],[.132,.046,.146],.012)
      rod(iron,[x,.042,t*.234],[x,.411,t*.154],.039,.045)
    }
    box(ink,[x,.394,0],[.082,.07,.556],.016)
    rod(ink,[x,.36,-.178],[x,.864,-.328],.031)
    curve(iron,[[x,.393,.193],[x,.605,.212],[x,.651,.155],[x,.652,-.21],[x,.52,-.217]],.024)
    if(!far) box(wood[0],[x,.718,-.013],[.084,.046,.364],.016)
  }
  box(plum,[0,.37,-.11],[1.42,.05,.06])
  for(let i=0;i<5;i++) box(wood[i%4],[0,.458,.222-i*.11],[1.84,.058,.098],.009,undefined,'matte')
  for(let i=0;i<3;i++) {
    const y=.596+i*.128, z=-.188-i*.035
    box(wood[(i+2)%4],[0,y,z],[1.84,.111,.056],.009,[-.25,0,0],'matte')
    if(!far) for(const s of both) rod(steel,[s*.69,y,z],[s*.69,y,z+.033],.009)
  }
  solid([0,.235,0],[1.83,.47,.535])
  solid([0,.689,-.224],[1.83,.443,.117])
}

export function bins({box,rod,print,far,solid}) {
  box(ink,[0,.055,0],[1.15,.11,.55],.022)
  for(const s of both) {
    const x=.283*s, c=s<0?0x1873a1:teal
    box(iron,[x,.476,0],[.546,.818,.482],.018)
    box(c,[x,.426,.244],[.497,.657,.024],.009)
    box(ink,[x,.806,.247],[.389,.129,.019],.01)
    if(!far) {
      box(steel,[x,.875,.265],[.413,.021,.069])
      for(let i=0;i<4;i++) box(ink,[x,.17+i*.034,.258],[.28,.009,.006])
      print([x,.492,.258],.453,.344,(ctx,w,h)=>{
        ctx.fillStyle=s<0?'#1873a1':'#157a71'
        ctx.fillRect(0,0,w,h)
        ctx.fillStyle='white'
        ctx.textAlign='center'
        ctx.font='bold 260px "Segoe UI Symbol",sans-serif'
        ctx.fillText(s<0?'♻':'♧',384,170)
        ctx.font='bold 88px "Microsoft YaHei",sans-serif'
        ctx.fillText(s<0?'可回收物':'其他垃圾',384,404)
        ctx.font='38px Arial'
        ctx.fillText(s<0?'RECYCLABLE':'OTHER WASTE',384,498)
      })
    }
    rod(ink,[s*.535,.78,-.167],[s*.535,1.12,-.167],.032)
  }
  box(ink,[0,1.108,0],[1.22,.072,.619],.024,[.058,0,0])
  box(iron,[0,1.142,0],[1.187,.026,.593],.009,[.058,0,0])
  solid([0,.54,0],[1.14,1.08,.536])
}

export function lamp({box,rod,loop,far,solid}) {
  rod(ink,[0,0,0],[0,.13,0],.214,.192,8)
  rod(iron,[0,.13,0],[0,.74,0],.142,.099,8)
  rod(ink,[0,.71,0],[0,5.05,0],.084,.055)
  for(const y of [.16,.665,.74,3.89,4.91]) rod(0xb09052,[0,y,0],[0,y+.042,0],y<1?.125:.079)
  for(const s of both) {
    const x=s*.547
    rod(iron,[0,4.26,0],[x,4.26,0],.043)
    rod(iron,[0,3.94,0],[x,4.256,0],.026)
    box(ink,[x,4.34,0],[.253,.122,.253],.02)
    rod(0xffeda2,[x,4.403,0],[x,4.87,0],.139,.213,4,'glow')
    for(const t of both) for(const u of both) {
      if(!far) rod(ink,[x+t*.103,4.39,u*.103],[x+t*.156,4.88,u*.156],.014)
    }
    box(ink,[x,4.904,0],[.435,.059,.435],.012)
    rod(iron,[x,4.93,0],[x,5.066,0],.303,.028,4)
    rod(0xd5aa62,[x,5.057,0],[x,5.116,0],.035,.017)
  }
  if(!far) loop(0xe2bb72,[0,4.52,0],.106,.013)
  solid([0,2.55,0],[.23,5.1,.23])
}

function boardArt(ctx,w,h) {
  ctx.fillStyle='#f7f3de'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#115854'
  ctx.fillRect(0,0,w,76)
  ctx.fillStyle='white'
  ctx.font='bold 38px "Microsoft YaHei",sans-serif'
  ctx.fillText('潇湘校区  /  导览图',25,40)
  ctx.font='16px Arial'
  ctx.fillText('CAMPUS GUIDE',610,41)
  ctx.fillStyle='#c4dea2'
  ctx.fillRect(20,92,492,h-112)
  ctx.fillStyle='#72bcce'
  ctx.beginPath()
  ctx.ellipse(454,246,39,128,.4,0,Math.PI*2)
  ctx.fill()
  ctx.lineWidth=16
  ctx.strokeStyle='#faf6e2'
  for(const x of [57,224,296]) {
    ctx.beginPath()
    ctx.moveTo(x,92); ctx.lineTo(x,h-19); ctx.stroke()
  }
  for(const y of [131,230,343]) {
    ctx.beginPath()
    ctx.moveTo(20,y); ctx.lineTo(511,y); ctx.stroke()
  }
  ctx.fillStyle='#577674'
  for(let i=0;i<4;i++) ctx.fillRect(81,148+53*i,112,34)
  ctx.fillRect(325,157,73,100);ctx.fillRect(307,191,108,37)
  ctx.fillStyle='#ef693e'
  ctx.beginPath();ctx.arc(296,292,14,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#214842'
  ctx.font='bold 24px "Microsoft YaHei",sans-serif'
  for(const [i,text] of ['01   图书馆','02   教学楼','03   滨水步道','●    当前位置'].entries())
    ctx.fillText(text,549,135+67*i)
}

export function notice({box,print,solid}) {
  for(const s of both) {
    box(ink,[s*1.11,1.056,0],[.112,2.11,.143],.01)
    box(0x9d9c88,[s*1.11,.101,0],[.236,.202,.265],.012)
    solid([s*1.11,.395,0],[.148,.79,.161])
    box(iron,[0,2.123,s*.154],[2.657,.064,.349],.008,[s*.29,0,0])
  }
  box(ink,[0,1.331,0],[2.18,1.265,.134],.02)
  box(wood[0],[0,.685,0],[2.394,.071,.235],.009)
  print([0,1.33,.069],2.029,1.154,boardArt)
  solid([0,1.39,0],[2.35,1.39,.197])
}

export function sign({box,print,solid}) {
  box(ink,[0,.092,0],[.35,.184,.35],.018)
  box(iron,[0,1.49,0],[.137,2.94,.137],.012)
  box(0xeab54c,[0,2.957,0],[.157,.068,.157])
  for(const [i,name] of ['图书馆','教学楼 A–D','滨水步道'].entries()) {
    const x=i===1?-.156:.156, y=2.663-i*.349
    box(ink,[x,y,.104],[1.233,.304,.077],.016)
    print([x,y,.145],1.202,.28,(ctx,w,h)=>{
      ctx.fillStyle='#0b574f'
      ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#fffbdc'
      ctx.font='bold 66px "Microsoft YaHei",sans-serif'
      ctx.fillText(name,i===1?171:42,65)
      ctx.font='32px Arial'
      ctx.fillText(['LIBRARY','TEACHING BUILDINGS','WATERFRONT'][i],i===1?172:44,131)
      ctx.font='bold 103px Arial'
      ctx.fillStyle='#ffcb62'
      ctx.fillText(i===1?'←':'→',i===1?26:621,88)
    })
  }
  solid([0,1.49,0],[.18,2.98,.18])
}
