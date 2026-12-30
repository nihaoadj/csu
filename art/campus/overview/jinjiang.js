import {bar,block,layer,quad,tri,slab,sign,TAU,white} from './core.js'

// The 2017 Yudai Road views show a nearly level passage between splayed
// wing walls, with cylindrical piers and a planted embankment overhead.
// The threshold positions are from the two OSM tunnel traces. Heights estimated.
const N=1206.19,S=1256.875,span=S-N,rise=5.12,half=9.7
const stone='#cbc7b8',wall='#b8b8ad',top='#edece2',rail='#46565b',asphalt='#757c7f',gold='#e7be66'
const axis=z=>435.61-(z-N)*13.875/span
const at=(d,y,z)=>[axis(z)+d,y,z]
const clamp=t=>Math.max(0,Math.min(1,t))
const profile=s=>{const k=clamp((s+157)/126);return .058+rise*k*k*(3-2*k)}
// End the eastern edge inside the notch in the mapped campus boundary.
const section=(s,y,t)=>at(s,y,N+t+s*.043)
export const onBank=(x,z)=>{const s=x-axis(z);return s>-160&&s<14&&z>N+s*.043-2&&z<S+s*.043+2}
export function crossingLevel(x,z,prev){
 const s=x-axis(z),t=z-N-s*.043
 if(s< -157||s>10.33||t<0||t>span)return null
 if(Math.abs(s)<half&&prev<4.33)return .06
 return profile(s)*Math.min(1,t/11,(span-t)/11)
}
export const yudaiZone=(x,z)=>z>1158&&z<1305&&Math.abs(x-axis(z))<12.28
function upper(){
 const point=(s,t,w=0)=>section(s,profile(s)+w,t)
 const pave=(a,b,l,r,h,c)=>quad(point(a,l,h),point(a,r,h),point(b,r,h),point(b,l,h),c)
 const stations=[...Array.from({length:46},(_,i)=>-157+3*i),-19,-17,-16,-15,-14,-13,-12,-11,-10,-half,0,half,10.3]
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i]
  pave(a,b,11,span-11,0,'#809952')
  for(const t of [13.1,26.05]){
   pave(a,b,t,t+11.94,.018,asphalt)
   for(const d of [.28,11.66])pave(a,b,t+d-.068,t+d+.068,.038,white)
   if(i%3===1&&a< -19)for(const d of [4.01,7.93])pave(a,b,t+d-.075,t+d+.075,.041,'#e0decc')
   for(const s of [1,-1]){
    const d=t+(s>0?12.08:-.14)
    bar(point(a,d,.096),point(b,d,.096),.236,stone,.175)
   }
  }
  for(const t of [0,span]){
   const u=t?span-11:11,toe=s=>section(s,.012,t)
   const k=t?span-10.98:10.98
   if(Math.abs((a+b)/2)<half){
    pave(a,b,Math.min(t,k),Math.max(t,k),.001,'#739551')
   }else{
    // Inner face follows the rising portal wings. Beyond the wings,
    // the planted slope tapers continuously down to the campus paths.
    const lip=s=>section(s,.012+(profile(s)-.012)*(1-Math.min(1,(Math.abs(s)-half)/7.3)),t)
    quad(lip(a),lip(b),point(b,u),point(a,u),i%4?'#85a857':'#8aab5c')
    if(b>=-18||a>=half)quad(toe(a),toe(b),lip(b),lip(a),stone)
    if(b>=-18&&b<=-half||a>=half)bar(lip(a),lip(b),.267,top,.14)
   }
  }
 }
 // Close the east section at the survey boundary. The opposite side of
 // Jinjiang Road beyond it lies outside this campus model.
 const f=10.3
 for(const [l,r] of [[0,11],[11,span-11],[span-11,span]]){
  const edge=t=>section(f,profile(f)*((t===0||t===span)?.836:1),t)
  quad(section(f,0,l),edge(l),edge(r),section(f,0,r),'#a59f8b')
 }
 for(let j=0;j<11;j++)for(const t of [13.45,26.46])pave(-12.45,-8.25,t+j*1.05,t+.52+j*1.05,.053,white)
 for(const d of [12.07,38.99]){
  for(let j=0;j<75;j++){
   const a=-103+j*1.5,b=a+1.5
   for(const y of [.29,.988])bar(point(a,d,y),point(b,d,y),.068,rail)
   bar(point(a,d,.023),point(a,d,1.04),.104,stone)
   for(let k=1;k<6;k++)bar(point(a+.25*k,d,.277),point(a+.25*k,d,.99),.029,rail)
  }
 }
 for(const a of [-133,-95,-57,-21,8]){
  const P=point(a,25.59),[x,y,z]=P
  block(x,y,z,.38,.55,.38,rail)
  bar(P,[x,y+8.1,z],.14,top)
  for(const s of [-1,1]){
   bar([x,y+7.48,z],[x,y+8.51,z+s*1.75],.086,top)
   block(x,y+8.42,z+s*1.92,.35,.15,.765,rail)
  }
 }
}
// clipped hedge ribbon above the two entrances
function hedge(x,y,z,w,depth){
 const n=Math.floor(w/.58)
 for(let j=0;j<n;j++){
  const u=x-w/2+(j+.5)*w/n,h=.53+.095*Math.cos(j*2.32)
  block(u,y,z,w/n+.016,h,depth,j%3?'#557f3b':'#617e35')
  block(u,y+h,z,w/n+.023,.116,depth*.8,j%3?'#648e42':'#709744')
 }
}
export function jinjiang(){
 layer('玉带路 · 靳江路下穿通道')
 const patch=(a,b,l,r,y,c)=>quad(at(l,y,a),at(l,y,b),at(r,y,b),at(r,y,a),c)
 const cross=(d,y,t)=>section(d,y,t)
 for(const [a,b,c] of [[1159,N,asphalt],[N,S,'#64696a'],[S,1304,asphalt]]){
  patch(a,b,-half,half,.058,c)
  for(const s of [-1,1]){
   patch(a,b,7.37*s,half*s,.205,stone)
   quad(at(7.37*s,.058,a),at(7.37*s,.058,b),at(7.37*s,.205,b),at(7.37*s,.205,a),'#888c82')
   patch(a,b,7.12*s,7.23*s,.079,top)
   if(a===N)patch(a,b,.677*s,.788*s,.079,white)
   for(let z=a+1;z+3<b;z+=8)if(a===N||Math.min(Math.abs(z-N),Math.abs(z-S))>16)patch(z,z+3,3.83*s,3.96*s,.078,top)
  }
  if(a!==N)patch(a,b,-.095,.095,.078,gold)
 }
 for(const s of [-1,1]){
  const d=s*half
  quad(cross(d,0,0),cross(d,0,span),cross(d,4.51,span),cross(d,4.51,0),wall)
  for(let j=0;j<8;j++){
   const t=3+j*6.25
   bar(cross(s*9.54,3.68,t),cross(s*9.54,3.68,t+1.12),.133,white)
  }
 }
 quad(cross(-half,4.51,0),cross(half,4.51,0),cross(half,4.51,span),cross(-half,4.51,span),'#938f82')
 for(const s of [-1,1])quad(at(.52*s,0,N),at(.52*s,0,S),at(.52*s,.28,S),at(.52*s,.28,N),stone)
 patch(N,S,-.52,.52,.28,'#a6a397')
 for(let j=0;j<9;j++){
  const z=N+.51+(span-1.02)*j/8
  const ring=Array.from({length:20},(_,k)=>[axis(z)+.42*Math.cos(TAU*k/20),z+.42*Math.sin(TAU*k/20)])
  slab(ring,4.24,'#ccc9ba',.278)
 }
 for(const s of [-1,1]){
  const t=s<0?0:span,z=N+t,x=axis(z),r=Math.atan(.043/(1-.043*13.875/span))
  const A=(u,y)=>cross(u,y,t)
  quad(A(-half,4.48),A(half,4.48),A(half,5.22),A(-half,5.22),top)
  bar(A(-half,5.19),A(half,5.19),.38,white,.176)
  // Flared masonry headwalls face the two directions of traffic.
  for(const side of [-1,1]){
   const w=side*half,k=side*(side===s?1.63:1.45),foot=at(w+k,.06,z+s*6.28)
   tri(A(w,.04),A(w,5.17),foot,stone)
   bar(A(w,5.169),foot,.366,white,.195)
   bar(A(w,0),A(w,5.18),.25,top)
  }
  hedge(x,5.20,z-s*1.31,18.85,1.65)
  const u=s*4.28,[a,,b]=A(u,4.82)
  block(a,4.519,b+s*.149,5.028,.65,.207,'#205586',r)
  sign('禁止客车货车通行',a,4.856,b+s*.281,4.8,.438,s===1?-r:Math.PI-r,white)
  for(let j=0;j<32;j++){
   const p=-7.32+j*.458
   patch(z+s*1.26,z+s*1.67,p,p+.458,.101,j%2?'#e9bd4c':'#3a3a35')
  }
  for(let j=0;j<17;j++)patch(z+s*10,z+s*13,-7.01+j*.85,-6.56+j*.85,.084,white)
 }
 layer('靳江路 · 桥面与路堤')
 upper()
}
