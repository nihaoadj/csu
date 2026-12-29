import * as T from 'three'
import { kit } from './kit.js'

// A presentation layout. Coordinates are local to this sample, not a map of the campus.
export function plazaBase(far) {
  const k = kit('paving',far)
  const {box,rand,rod,loop}=k
  box(0x879b91,[0,-.343,0],[14,.59,10.6],.074)
  box(0xb7b4a9,[0,-.134,0],[14.02,.182,10.61],.033)
  box(0xe0ddd3,[0,-.061,-1.42],[14,.097,7.76],.008)
  const colors=[0xd6d6c9,0xdedcd2,0xdad9d1,0xd3d5cd,0xe4e1d6]
  if (!far) {
    for(let i=0;i<20;i++) for(let j=0;j<11;j++)
      box(colors[Math.floor(rand()*5)],[i*.7-6.65,-.014,j*.7-4.95],[.692,.028,.691])
  }
  box(0xd8765f,[0,-.039,3.588],[14,.078,2.306])
  for(const z of [2.56,4.61]) box(0xffe6bd,[0,.004,z],[13.985,.008,.044])
  for(let i=0;i<15;i++) box(0xffecd0,[-6.719+i*.943,.005,3.58],[.43,.008,.047])
  for(const z of [2.36,4.776]) for(let i=0;i<14;i++)
    box(0xdad7c9,[i-6.5,-.001,z],[.991,.096,.157],.007)
  box(0x99c46a,[0,-.018,5.068],[13.99,.061,.454])
  for(let i=0;i<20;i++) box(0xe6d39a,[i*.7-6.65,.014,1.704],[.69,.028,.286])
  if(!far) for(let i=0;i<3;i++) box(0xe7b858,[0,.032,1.614+i*.09],[13.978,.011,.025])
  for(const x of [-3.8,3.8]) {
    const c=0xffecd0, y=.017, z=3.082
    for(const s of [-1,1]) loop(c,[x+s*.277,y,z],.139,.014,[Math.PI/2,0,0])
    const pts=[[-.277,0],[-.166,-.164],[.154,-.164],[0,0],[-.277,0]]
    for(let i=1;i<pts.length;i++) rod(c,[x+pts[i-1][0],y,z+pts[i-1][1]],[x+pts[i][0],y,z+pts[i][1]],.016)
    rod(c,[x+.28,y,z],[x+.096,y,z-.24],.014)
    rod(c,[x-.182,y,z-.22],[x-.121,y,z-.22],.018)
  }
  for(const [x,z,w,d] of [[-3.783,-3.219,6.01,3.67],[.496,-3.247,2.291,3.618],[6.238,-.248,1.122,2.627]]){
    box(0xf3e8d3,[x,.071,z],[w,.14,d],.022)
    box(0xa2c963,[x,.143,z],[w-.14,.086,d-.14],.026)
    if(!far) for(let n=0;n<w*d*6;n++){
      const a=x+(rand()-.5)*(w-.28), b=z+(rand()-.5)*(d-.28)
      for(const s of [-1,1]) rod(n%3?0x74a643:0xcada69,[a,.176,b],[a+s*.035,.247+rand()*.095,b+.026],.021,.002,4)
    }
  }
  return k.build()
}

export const positions = [
  ['tree',-5.74,0,.848,.06],['pit',-5.74,0],['tree',.572,-3.499,1.012,.186,1.37],
  ['tree',-5.074,-3.864,.684,.186,-1.84],
  ['hedge',-5.551,-1.938,1,.186],['hedge',-3.537,-1.938,1,.186],
  ['hedge',-1.524,-1.938,1,.186],['hedge',6.27,-.192,1,.186,Math.PI/2],
  ['bench',-3.561,-.482],['bench',-1.276,-.482],['flowers',.58,-.458],
  ['bins',-4.792,.949,1,0,.19],['lamp',-2.424,.407],['sign',5.309,.62,1,0,.174],
  ['notice',-2.357,-2.806,.96,.186,.22],
  ['shelter',4.168,-3.553],['rack',4.168,-3.492],
  ['bike',2.918,-2.95,1,0,-Math.PI/2],['bike',3.918,-2.95,1,0,-Math.PI/2],['bike',4.918,-2.95,1,0,-Math.PI/2],
  ['bike',2.43,.57,1,0,.141],['bollard',6.334,1.98],['bollard',5.008,1.98],
  ['sphere',-6.495,1.69],['sphere',-5.665,1.69],['cone',-6.077,2.825],
  ['rail',-5.685,-5.136],['rail',-3.285,-5.136],['rail',-.885,-5.136],['rail',1.515,-5.136],
]

export function assemble(models,base) {
  const group = new T.Group()
  group.name = 'xiaoxiang-walk'
  group.add(base)
  positions.forEach(([id,x,z,scale=1,y=0,rotation=0],i)=>{
    const object=models.get(id).clone()
    object.name=id+'-'+i
    object.position.set(x,y,z)
    object.rotation.y=rotation
    object.scale.setScalar(scale)
    group.add(object)
  })
  return group
}
