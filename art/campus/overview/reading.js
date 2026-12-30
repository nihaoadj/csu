import {T,block,bar,quad,tri,layer,slab,surface,map,mesh} from './core.js'

// North shore. 05-02, 05-03 and 05-32 locate the five groups, while
// 07-04/05/06 identify the inscription, seating and open timber frames.
// Distances and headings are estimated from the aerial views.
const deg=Math.PI/180,stone='#ded9c8',joint='#ada999',cap='#87918e'
const timber=['#915333','#b57342','#995934','#ae6636','#84472b']
const paths=[
 [[376,632],[380,637],[384,641],[390,634],[395,630],[401,628],[409,625.4],[415,625],[421,624],[427,621.5],[435,623.1],[442,625.6],[451,630],[457,632.8],[464,638.3],[470,644.8],[477,651],[484,658.4],[490,665.2],[497,671.5],[501,677],[509,684],[514,689.6]],
 [[427,621.5],[425,618],[423.5,615]],
 [[443.5,626.34],[446,624]],
 [[471,645.69],[474.5,642]],
 [[487.5,662.4],[491.5,658.4]],[[494.2,669],[498.2,665]],
 [[384,641],[381,646.4],[382.7,649.5],[386,652.1]]
]
const groups=[[401,622.5,13.3],[423.5,614,7.6],[447,624,6],[474,642,7],[495,661,10.9]]
export function readingClear(x,z){
 if(x<370||x>519||z<606||z>694)return false
 if(groups.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))return true
 for(const p of paths)for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],u=p[i][0]-a,v=p[i][1]-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if((x-a-u*t)**2+(z-b-v*t)**2<8.6)return true
 }
 return false
}
function frame(x,z,r){
 const c=Math.cos(r),s=Math.sin(r)
 const at=(a,h,d)=>[x+a*c-d*s,h,z+a*s+d*c]
 const box=(a,h,d,w,H,l,color)=>block(...at(a,h,d),w,H,l,color,r)
 const xy=(a,d)=>[x+a*c-d*s,z+a*s+d*c]
 return {at,xy,box,r}
}
// One continuous paved ribbon with mitred corners, stone edging and cross joints.
function path(p,k){
 const top=.095+k*.003,w=k===0?.95:.83
 const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
 const sections=p.map(([x,z],i)=>{
  const a=dir(p[Math.max(0,i-1)],p[Math.max(1,i)])
  const b=dir(p[Math.min(i,p.length-2)],p[Math.min(i+1,p.length-1)])
  const c=Math.cos(a)+Math.cos(b),s=Math.sin(a)+Math.sin(b),l=1+Math.cos(a-b)
  return (t,h=top)=>[x-t*s/l,h,z+t*c/l]
 })
 for(let j=1;j<p.length;j++){
  const a=sections[j-1],b=sections[j]
  quad(a(-w),a(w),b(w),b(-w),'#e0dacf')
  for(const t of [-w,w]){
   const outside=t*1.1
   quad(a(t),a(outside),b(outside),b(t),'#bcb5a6')
   quad(a(outside,0),b(outside,0),b(outside),a(outside),'#a69d89')
  }
  const n=Math.round(Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1])/1.36)
  for(let l=0;l<n;l++){
   const v=t=>a(t).map((u,i)=>u+(b(t)[i]-u)*l/n)
   bar(v(-w),v(w),.019,joint,.009)
  }
 }
}
// Canvas strokes stay legible in both the viewer and exported model.
function engraving(f,a,y,d,width,height,lines,red=false){
 const c=surface(384,768)
 c.fillStyle=red?'#aa2c26':'#413931'
 c.textAlign='center';c.textBaseline='middle'
 for(const [str,x,start,step,size] of lines){
  c.font='bold '+size+'px KaiTi, STKaiti, SimSun, serif'
  Array.from(str).forEach((ch,j)=>c.fillText(ch,x,start+j*step))
 }
 const m=new T.MeshBasicMaterial({map:map(c,false),transparent:true,depthWrite:false})
 const p=mesh(new T.PlaneGeometry(width,height),m,...f.at(a,y,d));p.rotation.y=-f.r
}
function marker(){
 // The irregular left shoulder and nearly upright right edge are visible in 07-04.
 const f=frame(395.18,629.45,-.39)
 const line=[[-.68,.02],[-.7,.87],[-.54,1.18],[-.48,1.46],[-.26,1.67],[-.17,1.9],[.11,2.08],[.37,2.12],[.54,2.04],[.62,1.82],[.69,1.26],[.65,.89],[.72,.02]]
 const center=f.at(.02,1,.22)
 for(let i=0;i<line.length;i++){
  const [a,h]=line[i],[b,k]=line[(i+1)%line.length]
  const edge=(x,y)=>f.at(x,y,.219)
  const lip=(x,y)=>f.at(1.1*x,1.04*y,.1)
  const rear=(x,y)=>f.at(.91*x,.96*y,-.34)
  tri(center,edge(a,h),edge(b,k),'#a19a8d')
  quad(edge(a,h),lip(a,h),lip(b,k),edge(b,k),i%2?'#c3bfb1':'#b9b2a6')
  quad(lip(a,h),rear(a,h),rear(b,k),lip(b,k),i%3?'#a9a497':'#979085')
  tri(f.at(0,1,-.34),rear(b,k),rear(a,h),'#8f8b7d')
 }
 engraving(f,.17,1.015,.226,.83,1.69,[['問渠',109,120,197,151],['晨讀長廊',311,357,109,83]],true)
}
// Narrow slatted seats and paired writing surfaces share the same timber palette.
function desks(f,w,d){
 const {box}=f
 for(const s of [-1,1]){
  const a=s*w*.27
  for(const [depth,h,L] of [[d-.39,.85,.56],[d-1.12,.51,.435]]){
   const length=w*.421
   for(let j=0;j<4;j++)box(a,h,depth+(j-1.5)*L/4,length,.076,L/4-.007,timber[(j+1)%5])
   for(const t of [-1,1]){
    const x=a+t*(length/2-.105)
    box(x,.203,depth,.097,h-.202,L-.107,'#995832')
    box(x,h-.077,depth,.15,.076,L-.042,'#834328')
   }
   box(a,h-.085,depth,length-.15,.085,.089,'#894929')
  }
 }
}
// A bay is a trapezoid. Positive local depth looks towards the path.
// Roof slats turn down the back wall to leave open sightlines between readers.
function bay(f,front,back,length,id,verse,side=0){
 const {at,box,xy}=f, d=length/2, h=3.17+(id%2)*.028
 const shape=[xy(-front/2,d),xy(front/2,d),xy(back/2,-d),xy(-back/2,-d)]
 slab(shape,.188,'#918b81',.017)
 const top=[xy(-front/2,d+.04),xy(front/2,d+.04),xy(back/2,-d-.05),xy(-back/2,-d-.05)]
 // Metal edge and weather sheet above the wooden soffit.
 slab(top,.054,cap,h+.105)
 for(const s of [-1,1]){
  const a=s*(front*.5-.235),b=s*(back*.5-.235)
  bar(at(a,.201,d),at(b,.201,-d),.13,'#c0b9a8',.02)
  bar(at(a,h,d),at(b,h,-d),.173,'#854928',.21)
  bar(at(front*s*.5,h+.128,d),at(back*s*.5,h+.128,-d),.046,'#d5d1c5',.088)
  box(b,.2,-d+.153,.218,h-.18,.29,'#804428')
  box(a,.21,d-.32,.475,h+.003,.64,stone)
  box(a,.21,d-.32,.495,.09,.652,joint)
  box(a,h+.2,d-.32,.497,.036,.654,'#a8a89f')
 }
 box(0,h+.077,d,front,.084,.07,'#d8d6cd')
 box(0,h-.077,-d,back,.166,.12,'#7b432c')
 const n=Math.round(back/.267)
 for(let j=0;j<n;j++){
  const u=(j+.5)/n-.5,a=u*front,b=u*back,wood=timber[(j+id)%5]
  bar(at(a,h+.039,d-.032),at(b,h+.039,-d),.084,wood,.13)
  box(b,.21,-d+.015,.082,h-.159,.113,wood)
  if(j%4===2)bar(at(a,h+.164,d-.04),at(b,h+.164,-d),.023,'#bac0ba',.018)
 }
 if(side)for(let i=0;i<13;i++){
  const t=(i+.5)/13
  box(side*((1-t)*back+t*front)*.5,.205,(2*t-1)*d,.085,h-.1,.093,timber[i%5])
 }
 if(verse){
  for(const s of [-1,1]){
   const text=verse[s===1?0:1]
   engraving(f,s*(front*.5-.235),1.92,d+.008,.37,1.85,[[text,192,89,87,81]])
  }
 }
 desks(f,back-.4,-d+1.66)
}
function arc(){
 const cx=401,cz=622.5
 const point=(a,r)=>[cx+r*Math.cos(a*deg),cz+r*Math.sin(a*deg)]
 const circle=r=>Array.from({length:64},(_,i)=>point(i*360/64,r))
 slab(circle(4.32),.14,'#76746b',.011)
 slab(circle(4.14),.023,'#d7ad92',.151)
 // The light brick apron and two concentric joints surround the round forecourt.
 for(let k=0;k<48;k++){
  const a=k*7.5,b=a+7.5
  for(const r of [1.56,2.94,4.045]){
   const pt=(ang,rad)=>{const [x,z]=point(ang,rad);return [x,.177,z]}
   quad(pt(a,r),pt(b,r),pt(b,r+.026),pt(a,r+.026),'#ead7bb')
  }
 }
 const f=frame(cx,cz,-15*deg)
 f.box(0,.018,2.6,15.8,.12,5.72,'#d9d3c3')
 for(let i=-6;i<=6;i++)f.box(i*1.18,.137,2.6,.017,.005,5.71,'#bdb8aa')
 const poems=[null,['青青子衿','悠悠我心'],['士不可以不弘毅','任重而道远'],['路漫漫其修远兮','吾将上下而求索'],null]
 const R=8.26,r=3.75
 for(let i=0;i<5;i++){
  const a=183+36*i,[x,z]=point(a,(R+r)*.5*Math.cos(18*deg))
  bay(frame(x,z,(a+90)*deg),2*r*Math.sin(18*deg),2*R*Math.sin(18*deg),(R-r)*Math.cos(18*deg),i,poems[i],i===0?-1:i===4?1:0)
 }
 marker()
}
function straight(x,z,theta,count,width,depth){
 const f=frame(x,z,theta*deg)
 for(let i=0;i<count;i++){
  const [a,b]=f.xy((i-(count-1)/2)*width,0)
  bay(frame(a,b,f.r),width,width,depth,i,null)
 }
}
export function readingGarden(){
 layer('问渠晨读长廊 · 北岸园路')
 paths.forEach(path)
 // Low folded stone benches on the lake side of the path (05-03).
 for(const [x,z,a] of [[426.3,624,.19],[448.4,631.2,.43],[483.4,662.2,.86]]){
  const f=frame(x,z,a)
  const vertex=[[-2.46,-.28],[-.91,.18],[.12,-.25],[1.55,.21],[2.36,.05]]
  for(let i=1;i<vertex.length;i++){
   const [u,v]=vertex[i-1],[U,V]=vertex[i]
   bar(f.at(u,.396,v),f.at(U,.396,V),.53,'#a6aeb4',.158)
   f.box(u,.012,v,.34,.308,.33,'#858e93')
  }
 }
 layer('问渠晨读长廊 · 半圆主廊')
 arc()
 layer('问渠晨读长廊 · 北岸分廊')
 // Paired splayed modules, single shelter, two-bay shelter, bridge end.
 const split=frame(423.5,614,26*deg)
 for(const s of [-1,1]){
  const [x,z]=split.xy(s*1.45,0)
  bay(frame(x,z,split.r+s*10*deg),2.07,3.67,4.45,s+1,null)
 }
 straight(447,624,36,1,3.1,4.66)
 straight(474,642,43,2,2.84,4.48)
 straight(495,661,43,5,2.76,4.45)
}
