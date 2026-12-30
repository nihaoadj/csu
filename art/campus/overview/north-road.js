import {T,bar,block,quad,layer,white} from './core.js'
// Travel from the gate to the ball-court junction along Yudai Road.
// The street images locate the turn. 05-34 shows the median fence and trees.
const knots=[[378,574.4],[373.2,582.6],[365.7,601.9],[360.5,618.6],[354,650.2],[352.2,670.2],[351.4,689.3],[354.4,715.7],[358.9,734.9],[364.1,751.5],[369.03,766.22]]
const centre=new T.CatmullRomCurve3(knots.map(([x,z])=>new T.Vector3(x,0,z)))
const n=110
const sections=Array.from({length:n+1},(_,i)=>{
 const t=i/n,{x,z}=centre.getPointAt(t),dir=centre.getTangentAt(t)
 const at=(u,y)=>[x+dir.z*u,y,z-dir.x*u]
 return {x,z,at,w:6.76+2.91*Math.max(0,1-t*7),r:Math.atan2(-dir.x,dir.z)}
})
export function newRoadZone(x,z){
 if(x<320||x>414||z<542||z>766.3)return false
 if(z<583)return Math.abs(x-388.65+(z-557.25)*.62)<24.5
 return sections.some(p=>(p.x-x)**2+(p.z-z)**2<10.62**2)
}
export const avenueTrees=[]
export function northRoad(){
 layer('玉带路 · 湖畔至北三门')
 avenueTrees.length=0
 for(let i=0;i<n;i++){
  const a=sections[i],b=sections[i+1],A=a.at,B=b.at
  const stripe=(l,r,L,R,y,col)=>quad(A(l,y),A(r,y),B(R,y),B(L,y),col)
  const line=(l,r,y,w,color,d=w)=>bar(A(l,y),B(r,y),w,color,d)
  stripe(-a.w,a.w,-b.w,b.w,.052,'#797f81')
  if(i>=3&&i<99){
   for(const y of [.225,.951])line(0,0,y,.053,white)
   bar(A(0,.057),A(0,1.025),.072,white)
   bar(A(0,.08),A(0,.284),.146,'#54769a')
   for(let j=1;j<=6;j++){
    const t=j/7,[x,,z]=A(0,0),[X,,Z]=B(0,0)
    block(x+(X-x)*t,.242,z+(Z-z)*t,.029,.688,.028,white,a.r)
   }
  }else stripe(-.068,.068,-.068,.068,.07,'#d8b563')
  for(const s of [-1,1]){
   const p=a.w*s,q=b.w*s
   const clear=i>2&&i<106&&!(s<0&&i>=97&&i<102)
   if(clear){
    stripe(p,p+2.54*s,q,q+2.54*s,.146,'#d1caba')
    stripe(p+2.54*s,p+2.7*s,q+2.54*s,q+2.7*s,.143,'#aeab9f')
    line(p,q,.121,.205,'#c6c7bd',.18)
    bar(A(p,.152),A(p+2.47*s,.152),.022,'#a3a397',.009)
    line(p-.24*s,q-.24*s,.072,.102,white,.014)
   }
   if(i>4&&i<106&&i%5===1&&clear){
    const [x,,z]=A(s*10.05,0)
    if(!(s>0&&z<610))avenueTrees.push([x,z,5.72+.67*Math.sin(i*1.54+s),1.91+.49*Math.cos(i*.52),true])
   }
   if(i>6&&i<106&&i%18===8){
    const u=s*8.97
    bar(A(u,.14),A(u,6.03),.116,'#9fa9ac')
    bar(A(u,6.03),A(u-.33*s,6.46),.1,'#a3b1b4')
    bar(A(u-.33*s,6.46),A(u-1.76*s,6.88),.09,'#b9c3c4')
    block(...A(u-1.78*s,6.78),.78,.109,.32,'#728689',a.r)
    block(...A(u-1.78*s,6.735),.68,.05,.287,white,a.r)
   }
  }
 }
 // Link the lake walk to the pedestrian pavement beside the road.
 for(const [a,b] of [[[376,632],[369.8,625.8]],[[369.8,625.8],[367.92,624.16]]]){
  const [x,z]=a,[u,v]=b
  block((x+u)/2,.014,(z+v)/2,Math.hypot(u-x,v-z)+.35,.091,1.98,'#d6cfb9',Math.atan2(v-z,u-x))
 }
}
