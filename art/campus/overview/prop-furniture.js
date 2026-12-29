import { ink, iron, steel, wood, plum, both, teal } from './prop-kit.js'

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
    if(!far) box(wood[0],[x,.688,-.013],[.084,.046,.364],.016)
  }
  box(plum,[0,.37,-.11],[1.42,.05,.06])
  for(let i=0;i<5;i++) box(wood[i%4],[0,.458,.222-i*.11],[1.84,.058,.098],.009,undefined,'matte')
  for(let i=0;i<3;i++) {
    const y=.596+i*.128, z=-.188-i*.035
    box(wood[(i+2)%4],[0,y,z],[1.84,.111,.056],.009,[-.25,0,0],'matte')
    if(!far) for(const s of both) rod(steel,[s*.69,y,z],[s*.69,y,z+.033],.009)
  }
  if(!far)for(const s of both){
    for(let i=0;i<5;i++)rod(steel,[s*.69,.483,.222-.11*i],[s*.69,.49,.222-.11*i],.009,.007,8)
    for(const d of both)for(const t of both){
      const a=[s*.69+d*.046,.046,t*.234]
      rod(steel,a,[a[0],.055,a[2]],.012,.011,6)
    }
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
        if(s<0)ctx.fillText('♻',384,170)
        else{
          ctx.save();ctx.translate(384,170);ctx.rotate(.14)
          ctx.beginPath();ctx.moveTo(-82,-51);ctx.lineTo(-61,96);ctx.lineTo(61,96);ctx.lineTo(82,-51);ctx.fill()
          ctx.fillRect(-99,-83,198,20);ctx.fillRect(-36,-103,72,20)
          ctx.fillStyle='#157a71';for(const x of [-36,0,36])ctx.fillRect(x-6,-29,12,102)
          ctx.restore()
        }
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

export function notice({box,print,solid},boardArt) {
  for(const s of both) {
    box(ink,[s*1.11,1.056,0],[.112,2.11,.143],.01)
    box(0x9d9c88,[s*1.11,.101,0],[.236,.202,.265],.012)
    solid([s*1.11,.395,0],[.148,.79,.161])
    box(iron,[0,2.123,s*.154],[2.657,.064,.349],.008,[s*.29,0,0])
  }
  box(ink,[0,1.331,0],[2.18,1.265,.134],.02)
  box(wood[0],[0,.685,0],[2.394,.071,.235],.009)
  for(const s of both){
    box(0xb49157,[s*1.036,1.33,.073],[.019,1.2,.02])
    box(0xb49157,[0,1.33+.59*s,.073],[2.09,.018,.02])
  }
  box(iron,[0,1.979,.112],[2.09,.046,.13])
  box(0xfff1cc,[0,1.954,.147],[1.969,.011,.053],0,undefined,'glow')
  print([0,1.33,.069],2.029,1.154,boardArt)
  solid([0,1.39,0],[2.35,1.39,.197])
}

export function sign({box,print,solid},labels) {
  box(ink,[0,.092,0],[.35,.184,.35],.018)
  box(iron,[0,1.49,0],[.137,2.94,.137],.012)
  box(0xeab54c,[0,2.957,0],[.157,.068,.157])
  for(const [i,name] of labels.entries()) {
    const left=name[2],x=left?-.156:.156, y=2.663-i*.349
    box(ink,[x,y,.104],[1.233,.304,.077],.016)
    print([x,y,.145],1.202,.28,(ctx,w,h)=>{
      ctx.fillStyle='#0b574f'
      ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#fffbdc'
      ctx.font='bold 66px "Microsoft YaHei",sans-serif'
      ctx.fillText(name[0],left?171:42,65,548)
      ctx.font='32px Arial'
      ctx.fillText(name[1],left?172:44,131,541)
      ctx.font='bold 103px Arial'
      ctx.fillStyle='#ffcb62'
      ctx.fillText(left?'←':'→',left?26:621,88)
    })
  }
  solid([0,1.49,0],[.18,2.98,.18])
}
