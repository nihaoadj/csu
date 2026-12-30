import {TAU,bar,block,layer,quad,tri} from './core.js'

// Positions are illustrative, relative to the painted bays on the stadium side.
// White, blue-grey and dark paint, no registration numbers or specific makes.
export const parking=[
 [348.5,1174,1,'#f1eee4',false],[357.5,1189,-1,'#535e65',true],
 [366.5,1174,1,'#b8c0c3',false],[369.5,1174,-1,'#394f68',true],
 [372.5,1189,-1,'#f3f1e9',false],[384.5,1189,1,'#354146',false],
 [387.5,1174,1,'#fbfaf6',true],[393.5,1174,1,'#6c818f',false],
 [405.5,1189,-1,'#d6dbdc',false]
]
function parked(x,z,dir,paint,tall){
 const rubber='#232a30',trim='#a5b3b9',glass='#344b5b',height=tall?1.71:1.48
 const pt=(u,y,v)=>[x+dir*u,y,z+dir*v]
 const box=(u,y,v,w,h,l,c)=>block(...pt(u,y,v),w,h,l,c)
 const rod=(a,b,w,c)=>bar(pt(...a),pt(...b),w,c)
 const end=tall?-1.98:-1.62,back=tall?-1.64:-.99
 const deck=tall?1.03:.92
 // Chamfered sills, shoulders and bumper corners.
 const ring=(y,w,l)=>[[-w+.16,-l],[w-.16,-l],[w,-l+.22],[w,l-.22],[w-.16,l],[-w+.16,l],[-w,l-.22],[-w,-l+.22]].map(([a,b])=>pt(a,y,b))
 const levels=[ring(.188,.81,2.13),ring(.33,.886,2.225),ring(.682,.916,2.25),ring(deck,.838,2.055)]
 for(let j=1;j<levels.length;j++)for(let k=0;k<8;k++){
  const n=(k+1)%8
  quad(levels[j-1][k],levels[j-1][n],levels[j][n],levels[j][k],j===1?rubber:paint)
 }
 for(const r of [levels[0],levels[3]])for(let i=1;i<7;i++)tri(r[0],r[i],r[i+1],paint)
 const cabin=(w,h,b,f)=>[pt(-w,h,b),pt(w,h,b),pt(w,h,f),pt(-w,h,f)]
 const lower=cabin(.824,deck,end,1.146),upper=cabin(.68,height-.062,back,.344),roof=cabin(.60,height,back+.052,.273)
 for(let k=0;k<4;k++){
  const n=(k+1)%4
  quad(lower[k],lower[n],upper[n],upper[k],k===2?'#577181':glass)
  quad(upper[k],upper[n],roof[n],roof[k],paint)
  bar(lower[k],upper[k],k<2?.116:.073,paint)
  bar(lower[k],lower[n],.027,trim)
 }
 quad(...roof,paint)
 for(const s of [-1,1]){
  rod([s*.826,deck,-.178],[s*.68,height-.054,-.178],.082,rubber)
  if(tall)rod([s*.535,height+.025,-1.532],[s*.535,height+.025,.26],.042,trim)
  for(const v of [-1.17,-.052])box(s*.886,deck-.149,v,.047,.042,.209,trim)
  box(s*.948,deck+.026,.839,.246,.092,.171,paint)
  box(s*.986,deck+.035,.743,.157,.069,.027,rubber)
  box(s*.518,.59,2.226,.386,.111,.078,'#f8f5df')
  box(s*.506,.583,-2.226,.405,.142,.078,'#bd4138')
  // Tyres, machined rims and dark inset hubs. The lowest point is y=0.
  for(const v of [-1.418,1.404]){
   const radius=tall?.359:.326
   const P=(i,u,r)=>pt(s*u,radius+r*Math.cos(TAU*i/16),v+r*Math.sin(TAU*i/16))
   for(let i=0;i<16;i++){
    quad(P(i,.74,radius),P(i+1,.74,radius),P(i+1,.946,radius),P(i,.946,radius),rubber)
    quad(P(i,.946,radius),P(i+1,.946,radius),P(i+1,.95,.201),P(i,.95,.201),rubber)
    tri(P(i,.95,.201),P(i+1,.95,.201),P(i,.963,0),i%2?trim:'#59626a')
    tri(P(i,.74,radius),P(i+1,.74,radius),P(i,.74,0),rubber)
   }
  }
 }
 box(0,.414,2.245,.636,.19,.029,rubber)
 box(0,.498,-2.254,.408,.117,.02,'#546e87')
}
export function stadiumCars(){
 layer('体育场南侧 · 停车场')
 for(let x=245;x<=407;x+=18)for(const z of [1174,1189]){
  for(let i=-2;i<=2;i++)block(x+3*i,.008,z,.108,.009,5.57,'#f3f0dd')
  block(x,.008,z+(z===1174?-2.77:2.77),12,.009,.097,'#f3f0dd')
 }
 for(let x=236;x<=416;x+=18){
  for(const s of [-1,1]){
   block(x+s*2.44,.005,1181,.132,.127,23.98,'#ccc7b9')
   block(x,.005,1181+s*11.93,4.77,.127,.134,'#ccc7b9')
  }
 }
 for(const car of parking)parked(...car)
}
