import {chromium} from '@playwright/test'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'

// Rows follow corresponding landmarks around the mesh from top to bottom.
// Each view supplies the scan line, centre and half width in the source image.
type Section=[number,number,number,number]
type Camera=Section[]
type Model={front:Camera,back?:Camera,side?:Camera}
const iron:Record<string,Model>={
  hips:{front:[[0,361,818,41],[.35,389,818,63],[.68,425,818,47],[1,455,818,12]],
    back:[[0,358,191,47],[.3,388,191,65],[.7,428,191,57],[1,462,191,11]]},
  boot:{front:[[0,788,930,18],[.31,816,935,24],[.6,842,944,30],[.82,862,948,37],[1,874,951,26]],
    side:[[0,795,491,32],[.45,826,496,42],[.8,858,513,60],[1,873,521,49]],
    back:[[0,786,80,19],[.27,811,78,24],[.76,845,70,31],[1,866,71,27]]},
  palm:{front:[[0,427,969,14],[.46,455,966,17],[.78,477,967,19],[1,489,970,11]],
    back:[[0,435,54,12],[.25,445,54,17],[.8,479,51,23],[1,497,51,16]]},
  mask:{
    front:[[0,34,816,6],[.1,43,816,24],[.26,58,816,30],[.49,85,816,32],[.67,104,816,26],[.83,121,816,19],[1,134,816,10]],
    side:[[0,38,494,5],[.17,49,496,28],[.32,64,496,39],[.49,88,497,42],[.75,118,510,25],[1,143,525,6]],
    back:[[0,34,191,6],[.2,43,191,25],[.4,55,191,32],[.6,77,191,35],[.82,95,191,33],[1,116,190,22]],
  },
  body:{
    front:[[0,131,817,28],[.09,144,817,47],[.17,155,817,74],[.29,206,818,87],[.346,223,819,86],[.44,254,819,81],[.56,295,819,68],[.67,325,819,61],[.83,360,819,60],[.94,388,818,62],[1,401,819,63]],
    back:[[0,130,191,25],[.09,139,191,38],[.18,153,191,66],[.28,185,191,83],[.45,242,191,78],[.6,297,191,73],[.78,337,191,63],[.9,368,191,65],[1,395,191,71]],
  },
  thigh:{
    front:[[0,382,869,15],[.18,414,869,22],[.38,460,872,40],[.58,516,883,37],[.8,561,889,35],[1,598,892,27]],
    back:[[0,384,149,19],[.16,426,149,31],[.43,478,137,39],[.65,530,125,41],[.82,567,120,37],[1,610,115,29]],
    side:[[0,383,485,16],[.19,430,491,44],[.44,488,493,56],[.68,536,493,39],[1,599,506,28]],
  },
  shin:{
    front:[[0,576,897,18],[.16,619,898,24],[.28,648,910,30],[.5,703,920,32],[.78,758,930,22],[1,817,936,21]],
    back:[[0,580,113,18],[.16,615,111,28],[.31,652,101,28],[.64,733,85,26],[1,808,78,20]],
    side:[[0,580,503,20],[.22,629,508,30],[.51,691,493,44],[.69,734,490,31],[1,814,497,19]],
  },
  upper:{
    front:[[0,160,924,9],[.28,193,933,27],[.48,228,938,25],[.61,254,936,25],[.94,302,938,19],[1,317,944,14]],
    back:[[0,164,96,9],[.32,192,78,30],[.44,223,73,30],[.64,254,71,24],[.9,294,67,20],[1,313,61,16]],
    side:[[0,155,483,12],[.23,173,480,38],[.4,222,486,43],[.55,239,487,31],[.77,272,486,34],[1,313,475,24]],
  },
  lower:{
    front:[[0,296,942,11],[.25,329,950,20],[.45,365,958,28],[.67,387,963,24],[1,425,970,18]],
    back:[[0,290,60,13],[.25,324,52,22],[.45,357,48,27],[.7,394,43,23],[1,432,39,17]],
    side:[[0,293,478,15],[.2,317,483,29],[.5,360,495,32],[1,429,523,18]],
  },
  neck:{front:[[0,105,817,26],[.46,135,817,25],[1,175,817,27]],back:[[0,93,190,21],[.5,115,190,24],[1,162,190,39]]},
}
const thanos:Record<string,Model>={
  face:{front:[[0,111,720,7],[.26,144,720,30],[.39,156,720,27],[.44,162,720,27],[.55,175,720,27],[.68,188,720,22],[.77,197,720,21],[.95,220,720,18],[1,225,720,13]],
    back:[[0,111,1250,6],[.3,147,1251,24],[.62,178,1249,25],[1,211,1218,27]]},
  tabard:{front:[[0,470,719,67],[.42,518,719,58],[.71,570,719,39],[1,603,719,14]],
    back:[[0,462,1227,39],[.5,506,1199,37],[1,566,1198,19]]},
  boot:{front:[[0,821,648,21],[.22,843,645,27],[.48,868,645,28],[.79,903,643,35],[1,919,642,36]],
    side:[[0,828,265,26],[.35,859,259,30],[.56,880,249,48],[.85,903,240,57],[1,923,250,53]]},
  shoulder:{front:[[0,219,595,31],[.28,236,600,36],[.56,258,601,31],[.88,284,607,18],[1,300,611,13]],
    side:[[0,215,305,10],[.29,243,268,25],[.56,263,265,37],[.86,287,262,38],[1,300,259,33]]},
  vambrace:{front:[[0,378,551,14],[.2,399,538,27],[.5,429,519,27],[.78,466,495,20],[1,491,486,14]]},
  thigh:{front:[[0,469,771,28],[.45,564,776,41],[.83,638,790,36],[1,686,798,23]],
    back:[[0,469,1217,32],[.45,560,1200,39],[.83,624,1184,33],[1,669,1178,25]]},
  body:{
    front:[[0,196,718,39],[.09,230,718,86],[.21,258,718,114],[.34,293,718,115],[.46,330,718,100],[.59,369,718,86],[.72,398,718,79],[.89,430,718,80],[1,451,718,80]],
    back:[[0,184,1207,26],[.17,222,1194,79],[.29,258,1194,88],[.41,291,1197,90],[.63,358,1214,83],[.77,389,1221,63],[1,431,1221,51]],
  },
  helm:{
    front:[[0,107,720,4],[.2,110,720,17],[.46,116,720,31],[.78,135,720,34],[1,153,720,31]],
    side:[[0,107,252,9],[.33,111,250,22],[.65,135,243,34],[1,147,238,36]],
    back:[[0,107,1243,3],[.42,116,1246,22],[1,150,1264,33]],
  },
  bracer:{front:[[0,350,231,21],[.24,366,231,29],[.58,401,229,25],[.89,443,226,24],[1,461,225,23]]},
  belt:{front:[[0,432,717,69],[.44,461,717,79],[1,499,717,76]],back:[[0,421,1231,56],[.52,446,1231,56],[1,476,1231,51]]},
  shin:{
    front:[[0,651,652,31],[.22,696,652,33],[.34,718,651,40],[.53,757,648,38],[.8,805,648,23],[1,850,648,25]],
    side:[[0,655,226,20],[.19,693,238,35],[.46,731,258,46],[.76,783,269,32],[1,839,270,35]],
  },
  skirt:{front:[[0,468,775,36],[.32,521,777,40],[.68,579,781,46],[1,645,784,42]],
    back:[[0,458,1207,36],[.43,526,1201,40],[.72,586,1202,44],[1,646,1209,36]]},
  arm:{front:[[0,258,591,7],[.21,281,590,18],[.35,306,589,24],[.54,329,577,26],[.77,358,566,28],[.93,388,560,21],[1,398,563,11]]},
}
const spider:Record<string,Model>={
  hips:{front:[[0,275,146,23],[.45,291,146,37],[.77,308,146,24],[1,317,146,7]],
    back:[[0,260,888,24],[.42,286,888,39],[.82,304,888,28],[1,313,888,8]]},
  palm:{front:[[0,265,222,5],[.45,281,222,6],[1,300,224,5]],back:[[0,268,810,5],[.52,283,811,8],[1,303,812,5]]},
  boot:{front:[[0,500,197,9],[.48,523,201,11],[.8,541,204,14],[1,547,205,11]],
    side:[[0,509,503,9],[.34,530,500,12],[.76,544,518,26],[1,553,520,21]],
    back:[[0,506,836,6],[.55,524,835,7],[.88,539,833,8],[1,544,831,6]]},
  body:{front:[[0,108,146,15],[.17,130,146,41],[.3,151,146,48],[.44,178,146,43],[.68,221,146,35],[.9,262,146,36],[1,278,146,34]],
    back:[[0,109,889,14],[.17,126,889,36],[.28,149,889,46],[.48,178,889,43],[.75,222,889,34],[1,260,889,35]],
    side:[[0,114,515,8],[.21,145,540,5],[.36,163,543,4],[.61,199,538,10],[1,256,537,10]]},
  thigh:{front:[[0,276,169,12],[.28,301,171,18],[.5,333,178,18],[.76,374,183,15],[1,401,187,12]],
    back:[[0,262,864,10],[.29,278,864,15],[.52,323,858,16],[.76,364,850,14],[1,392,844,9]]},
}

// Convert supplied elevations to cylindrical UVs. The side view fades in
// towards the tangent where the front camera becomes nearly edge-on.
async function bake(key:string,source:string,entries:Record<string,Model>) {
  const page=await browser.newPage()
  const atlas=await page.evaluate(async({entries,source,key})=>{
    const image=new Image()
    image.src=source
    await image.decode()
    const [w,h]=({iron:[1024,895],spider:[1024,594],thanos:[1600,1060]} as const)[key as 'iron'|'spider'|'thanos']
    if(image.width!==w||image.height!==h) throw Error('Unexpected dimensions for '+key)
    const src=document.createElement('canvas')
    src.width=image.width
    src.height=image.height
    const c=src.getContext('2d')!
    c.drawImage(image,0,0)
    // Restore fine seams before interpolation. The source elevations have
    // only 35–190 pixels across most features, even at native resolution.
    const raw=c.getImageData(0,0,image.width,image.height).data
    const pixels=new Uint8ClampedArray(raw)
    const line=image.width*4
    for(let k=line+4;k<raw.length-line-4;k++) {
      const avg=(raw[k-4]!+raw[k+4]!+raw[k-line]!+raw[k+line]!)*.25
      pixels[k]=raw[k]!+(raw[k]!-avg)*(key==='spider'?.82:.68)
    }
    const result:Record<string,string>={}
    function scan(rows:Camera,y:number) {
      let i=1
      while(i<rows.length-1 && rows[i]![0]<y) i++
      const a=rows[i-1]!,b=rows[i]!
      const s=(y-a[0])/(b[0]-a[0])
      const mix=(j:number)=>a[j]!*(1-s)+b[j]!*s
      return [mix(1),mix(2),mix(3)] as const
    }
    function sample(row:readonly number[],axis:number,channel:number) {
      const x=row[1]!+row[2]!*axis*.969,y=row[0]!
      const k=(Math.floor(x)+Math.floor(y)*image.width)*4+channel
      const u=x%1,v=y%1
      const read=(i:number)=>pixels[i]!*(1-u)+pixels[i+4]!*u
      return read(k)*(1-v)+read(k+image.width*4)*v
    }
    const canvas=document.createElement('canvas')
    for(const [name,{front,back,side}] of Object.entries(entries)) {
      const torso=name==='body'||name==='face'
      const w=canvas.width=torso?1024:512
      const h=canvas.height=torso?512:256
      const ctx=canvas.getContext('2d')!
      const map=ctx.createImageData(w,h)
      for(let j=0;j<h;j++) {
        const v=j/(h-1)
        const f=scan(front,v),b=back?scan(back,v):f
        const lateral=side?scan(side,v):undefined
        for(let i=0;i<w;i++) {
          const a=(i/(w-1)-.5)*Math.PI*2
          const z=Math.cos(a),x=Math.sin(a)
          const s=Math.max(0,Math.min(1,.5+z*2.5))
          const t=lateral?Math.max(0,Math.min(1,1.46-Math.abs(z)*2.7)):0
          const k=(j*w+i)*4
          for(let ch=0;ch<3;ch++) {
            const base=sample(f,-x,ch)*s+sample(b,back?x:-x,ch)*(1-s)
            const color=lateral?base*(1-t)+sample(lateral,z,ch)*t:base
            map.data[k+ch]=Math.min(249,color*(key==='spider'?1.04:key==='iron'?1.1:1.09)+4)
          }
          if(key==='spider') {
            const r=map.data[k]!,b=map.data[k+2]!
            // Exclude neutral backdrop pixels near the silhouette.
            const redFabric=name==='boot'||name==='palm'
            const blueFabric=name==='thigh'||name==='hips'
            if(redFabric || blueFabric) {
              const value=Math.max(.47,Math.min(1.28,(!redFabric?b/57:r/144)))
              const base=redFabric?[151,12,23]:[25,31,48]
              for(let j=0;j<3;j++) map.data[k+j]=base[j]!*value
            }
          }
          if(key==='iron' && map.data[k]!>map.data[k+1]!*1.7) {
            map.data[k+1]!*=.68
            map.data[k+2]!*=.79
          }
          map.data[k+3]=255
        }
      }
      ctx.putImageData(map,0,0)
      result[name]=canvas.toDataURL('image/webp',.97).split(',')[1]!
    }
    return result
  },{source,entries,key})
  for(const [name,encoded] of Object.entries(atlas)) {
    writeFileSync(join(folder,key+'-'+name+'.webp'),Buffer.from(encoded,'base64'))
  }
  await page.close()
}

const folder='art/characters/projected'
const paths=process.argv.slice(2)
if(paths.length!==3) throw Error('请按钢铁侠、蜘蛛侠、灭霸顺序提供三张多视图 PNG 路径')
const urls=paths.map(path=>'data:image/png;base64,'+readFileSync(path).toString('base64'))
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:process.platform==='win32'?'chrome':undefined})
try {
  for(const [i,entry] of Object.entries({iron,spider,thanos}).entries()) {
    await bake(entry[0],urls[i]!,entry[1])
  }
} finally {
  await browser.close()
}
