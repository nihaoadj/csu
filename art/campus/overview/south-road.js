// OSM 1025796091 and 1025796093 follow the two lanes of one bridge.
// Centre and tangent controls follow both traces. Elevations are estimates.
import {bar,block,layer,quad,slab} from './core.js'

const guides=[
 [568.04,1621.695,.42],[596,1631.82,.31],[629,1641.02,.205],
 [665,1645.12,0],[694,1643.07,-.145],[738,1634.12,-.234],[770.365,1627.42,-.181]
]
const start=guides[0][0],end=guides[guides.length-1][0],peak=665
const mix=(a,b,t)=>a+(b-a)*t
const smooth=u=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t)}
function centre(x){
 let i=1
 while(i<guides.length-1&&x>guides[i][0])i++
 const [a,b,c]=guides[i-1],[A,B,C]=guides[i],w=A-a,t=(x-a)/w
 return mix(b,B,smooth(t))+w*t*(1-t)*(c*(1-t)-C*t)
}
const grade=x=>.063+2.257*smooth(x<=peak?(x-start)/(peak-start):(end-x)/(end-peak))
const half=x=>9.58-1.42*(1-smooth((x-start)/22))-.98*(1-smooth((end-x)/19))
const carriage=x=>6.12+.43*(1-smooth((x-start)/23))
const count=104
// Each section shares its edge with the next, including the curved fascia.
const profile=Array.from({length:count+1},(_,i)=>{
 const x=i<=50?mix(start,peak,i/50):mix(peak,end,(i-50)/(count-50)),z=centre(x)
 const yaw=Math.atan((centre(x+.01)-centre(x-.01))/.02),c=Math.cos(yaw),s=Math.sin(yaw)
 const h=grade(x),w=half(x),d=carriage(x)
 return {x,z,c,s,h,w,d,yaw,pt:(u,y=0)=>[x-u*s,h+y,z+u*c]}
})
export function southHeight(x,z){
 if(x<start-4||x>end+4||z<1611||z>1656)return 0
 const dot=a=>(x-a.x)*a.c+(z-a.z)*a.s
 let i=Math.max(0,Math.min(count-1,Math.floor((x-start)/1.95)))
 while(i>0&&dot(profile[i])<0)i--
 while(i<count-1&&dot(profile[i+1])>0)i++
 const p=profile[i],q=profile[i+1],a=dot(p),b=dot(q)
 if(a<0||b>0)return 0
 const t=a/(a-b)
 const dist=r=>(z-r.z)*r.c-(x-r.x)*r.s
 const u=Math.abs(mix(dist(p),dist(q),t))
 if(u>mix(p.w,q.w,t))return 0
 return mix(p.h,q.h,t)+(u>mix(p.d,q.d,t)?.143:0)
}

const white='#eeeadd',iron='#627076',stone='#c3bdb1',rim='#d7d2c5',brown='#985f49'
function upper(){
 layer('玉带路 · 南侧弧形桥')
 for(let i=0;i<count;i++){
  const a=profile[i],b=profile[i+1]
  const strip=(l,r,L,R,h,col)=>quad(a.pt(l,h),a.pt(r,h),b.pt(R,h),b.pt(L,h),col)
  const side=(u,v,h,H,col)=>quad(a.pt(u,h),b.pt(v,h),b.pt(v,H),a.pt(u,H),col)
  const rail=(u,v,h,w,c,d=w)=>bar(a.pt(u,h),b.pt(v,h),w,c,d)
  strip(-a.d,a.d,-b.d,b.d,0,'#848788')
  strip(-a.w,a.w,-b.w,b.w,-1.28,'#c0bcb5')
  // Raised earth approaches terminate at the outside faces of the abutments.
  const onBank=b.x<=651.5||a.x>=679.7
  for(const s of [-1,1]){
   const p=a.w*s,q=b.w*s,k=s*a.d,l=s*b.d
   strip(k,p,l,q,.143,'#d4c8b9')
   side(k,l,0,.143,stone)
   strip(k,k+s*.195,l,l+s*.195,.155,white)
   side(p,q,-1.28,.143,onBank?stone:brown)
   if(onBank){
    const A=a.pt(p,-1.28),B=b.pt(q,-1.28)
    quad(A,B,[B[0],-.015,B[2]],[A[0],-.015,A[2]],'#ada99e')
   }
   side(p+s*.01,q+s*.01,-.059,.136,rim)
   strip(k-s*.293,k-s*.19,l-s*.293,l-s*.19,.014,'#dfdfd5')
   // Granite curb, pale handrail and recessed metal infill.
   const u=p-s*.26,v=q-s*.26
   rail(u,v,.223,.41,stone,.16)
   rail(u,v,1.29,.168,white,.119)
   for(const y of [.413,1.096])rail(u,v,y,.052,iron,.058)
   const pillar=t=>{
    const A=a.pt(u),B=b.pt(v),x=mix(A[0],B[0],t),y=mix(a.h,b.h,t),z=mix(A[2],B[2],t)
    block(x,y+.218,z,.164,1.087,.165,white,a.yaw)
    block(x,y+.291,z,.223,.094,.218,'#aea99a',a.yaw)
   }
   pillar(0)
   if(i===count-1)pillar(1)
   const n=8
   for(let j=1;j<n;j++){
    const t=j/n,A=a.pt(u),B=b.pt(v)
    const X=mix(A[0],B[0],t),Y=mix(A[1],B[1],t),Z=mix(A[2],B[2],t)
    block(X,Y+.41,Z,.031,.693,.032,iron,a.yaw)
   }
   if(i%2===0)bar(a.pt(k,.151),a.pt(u,.151),.018,'#a49989',.009)
   if(i%4===1)strip(.075*s,.015*s,.075*s,.015*s,.012,'#efe4bf')
   if(!onBank){
    bar(a.pt(p+s*.012,-1.17),a.pt(p+s*.012,-.093),.027,'#784c3d')
    rail(p+s*.014,q+s*.014,-1.233,.045,'#804b3b',.082)
   }
  }
 }
 for(const i of [0,50,count]){
  const a=profile[i]
  if(i!==50)quad(a.pt(-a.w),a.pt(a.w),a.pt(a.w,-.075),a.pt(-a.w,-.075),stone)
  else bar(a.pt(-a.d,.011),a.pt(a.d,.011),.04,'#676d6e',.018)
 }
}

// Houhu Road is lower than the campus. The two green land bridges remain
// intact between daylight openings. The last opening stops inside the site.
const axis=z=>665.41-(z-1645)*.0296
const depth=z=>-6.04+1.56*smooth((z-1599)/56)
const edge=13.48
const open=[[1478.8,1506.6],[1541.7,1571.9],[1606.8,1654.62]]
const point=(z,u,y)=>[axis(z)+u,y,z]
export const southCuts=open.map(([a,b])=>[[axis(a)-edge,a],[axis(a)+edge,a],[axis(b)+edge,b],[axis(b)-edge,b]])
export function houhuHeight(x,z,lastY){
 if(z<1478.8||z>1654.62||Math.abs(x-axis(z))>edge-.26)return null
 if(lastY>0&&(!open.some(([a,b])=>z>=a&&z<=b)||z>1635.25))return null
 return depth(z)
}
function lower(){
 layer('后湖路 · 下沉车道与绿化盖板')
 const spans=[[1478.8,1506.6,false],[1506.6,1541.7,true],[1541.7,1571.9,false],[1571.9,1606.8,true],[1606.8,1635.25,false],[1635.25,1654.62,false]]
 for(const [a,b,green] of spans){
  const n=Math.ceil((b-a)/2)
  for(let i=0;i<n;i++){
   const z=mix(a,b,i/n),Z=mix(a,b,(i+1)/n),h=depth(z),H=depth(Z)
   const flat=(l,r,y,col)=>quad(point(z,l,h+y),point(Z,l,H+y),point(Z,r,H+y),point(z,r,h+y),col)
   const wall=(u,y,Y,t,col)=>quad(point(z,u,y),point(Z,u,Y),point(Z,u,t),point(z,u,t),col)
   flat(-edge,edge,0,'#70787c')
   for(const s of [-1,1]){
    const d=s*edge
    wall(d,h,H,0,'#d7d4cb')
    flat(s*10.5,d,.12,'#b8b5aa')
    bar(point(z,s*10.54,h+.08),point(Z,s*10.54,H+.08),.16,stone,.145)
    flat(10.12*s,10.24*s,.014,'#e6c56a')
    flat(7.47*s,7.58*s,.014,white)
    if(i%3!==2)flat(3.94*s,4.066*s,.014,'#eee9d9')
    if(!green&&a!==1635.25){
     flat(.083*s,.202*s,.015,'#efcf75')
     const o=d+s*.105
     bar(point(z,o,.107),point(Z,o,.107),.381,stone,.23)
     for(const y of [.39,1.14])bar(point(z,o,y),point(Z,o,y),.067,iron)
     for(let k=0;k<8;k++){
      const t=mix(z,Z,k/8)
      bar(point(t,o,.216),point(t,o,1.16),k?.032:.083,iron)
     }
    }else{
     flat(.68*s,.826*s,.016,'#e2c570')
     if(s>0)flat(-.53,.53,.117,stone)
    }
   }
  }
  if(green){
   quad(point(a,-edge,-.836),point(a,edge,-.836),point(b,edge,-.836),point(b,-edge,-.836),'#bcb9b0')
   for(const z of [a,b]){
    quad(point(z,-edge,-.836),point(z,edge,-.836),point(z,edge,.1),point(z,-edge,.1),brown)
    for(const y of [.1,.42,1.18])bar(point(z,-edge,y),point(z,edge,y),y===.1?.226:.064,y===.1?rim:iron)
    for(let j=-16;j<=16;j++)bar(point(z,j*.81,.14),point(z,j*.81,1.18),.055,iron)
   }
  }
  // Round columns centred on the median. Five are visible under the south crossing.
  if(green||a===1635.25){
   const n=green?8:5
   for(let i=0;i<n;i++){
    const z=mix(a+.98,b-1.21,i/(n-1)),x=axis(z),h=depth(z),top=green?-.83:grade(x)-1.276
    const ring=r=>Array.from({length:14},(_,j)=>[x+r*Math.cos(j*Math.PI/7),z+r*Math.sin(j*Math.PI/7)])
    slab(ring(.47),top-h,white,h)
    slab(ring(.55),.113,stone,top-.115)
    slab(ring(.485),.18,stone,h+.023)
   }
  }
 }
 // The side abutments support the deck without blocking either traffic lane.
 for(const s of [-1,1]){
  const x=axis(1645)+s*(edge+.58)
  block(x,-.12,1645,1.24,1.01,18.98,stone,.03)
  block(x,.8,1645,1.45,.19,18.98,'#a99f8d',.03)
 }
}
export function southBridge(){
 upper()
 lower()
}
