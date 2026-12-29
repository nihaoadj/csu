import {data,inside,rect} from './core.js';

// A local +Z axis points out of the building. Paired doors, walk starts and
// cameras all use the same coordinate frame, including the diagonal facades.
const pi=Math.PI,N=pi,E=-pi/2,W=pi/2,S=0;
const face=(x,z,r=S)=>({x,z,r});
export function local({x,z,r},u,d){
 return [x+Math.cos(r)*u-Math.sin(r)*d,z+Math.sin(r)*u+Math.cos(r)*d]
}
function side(id,i,f=.5){
 const p=data.buildings.find(b=>b[0]===id)[4];
 const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
 const at=face(a+(c-a)*f,b+(d-b)*f,Math.atan2(d-b,c-a));
 if(inside(...local(at,0,.08),p))at.r+=pi;
 return at
}
function offset(origin,u,d,turn=0){return face(...local(origin,u,d),origin.r+turn)}
const museum=face(1667,1315.2,-.385),jin=face(130.16,294.31,-.131);
const gateD=(s,x,z,r,i,n)=>offset(face(x,z,-s*i*pi/(2*n)),0,r-11.58);
export const portals=[];
function add(name,zone,site,kind,pairs,level,range,opts={}){
 const port={name,zone,...site,kind,pairs,level,range,...opts};
 portals.push(port);
 return port
}
// Existing glazed banks keep their original masonry, entrance heights and door hardware.
add('A 座',4,face(1092.4,1331.9,N),'existing',4,.48,14);
add('B 座',4,face(1092.8,1428.9),'existing',6,3.05,18);
add('C 座',4,face(1093,1485.4,N),'existing',6,3.05,18);
add('D 座西翼',4,gateD(-1,1045,1552,51,5,17),'bank',2,1.51,10);
add('D 座东翼',4,gateD(1,1132,1525,78,13,26),'bank',2,1.51,10);
add('图书馆',3,face(1346,1425,W),'existing',4,1.4,16);
add('中南讲堂',3,face(1357,1497,W),'existing',4,.24,22);
add('校史馆',2,offset(museum,0,11.5),'atrium',3,1.21,14);
add('商学院',2,side(1257104114,0,.455),'arcade',4,.72,17);
add('江湾楼南门',2,face(1813,1408),'stone',3,.45,14,{title:'江湾楼'});
add('外语网络楼',8,face(818,1425),'arcade',4,.18,16);
add('综合实验楼',8,side(381902397,17,.509),'arcade',5,.8,19,{fascia:6.25});
add('餐饮楼',8,face(935,1487.5,N),'arcade',4,.64,17,{fascia:5.62});
add('信息楼临湖门',9,face(1306.5,1758.7,N),'existing',5,.89,14);
add('信息楼东门',9,face(1340.94,1775,E),'inset',4,.44,13,{title:''});
add('建筑与艺术学院',5,side(382863583,20),'arts',3,.45,15);
add('化学化工学院',5,side(382873097,0),'stone',2,.45,10.6);
add('物理学院',5,side(382863581,26),'glass',3,.45,15);
add('数学与统计学院',5,side(1026484199,8),'stone',3,.3,14);
add('机电工程学院',5,side(381902403,55),'glass',4,.45,17);
add('工程训练中心 A 栋',5,side(1051625136,24),'shop',2,.15,18);
add('工程训练中心 B 栋',5,side(1051625135,3),'shop',2,.15,17);
add('体育馆',6,face(580,954.5),'arena',6,.18,22,{title:''});
add('游泳馆 · 羽毛球馆',6,offset(face(491,859,-.36),-15.32,37),'arena',3,.18,14,{angle:-18,title:''});
add('主体育场西看台',6,face(271.12,1029.5,W),'arena',3,.18,15,{title:'主体育场'});
add('轻合金研究院',10,side(382863604,4),'shop',2,.15,18);
add('西侧厂房',10,side(382873103,10),'shop',1,.15,17,{title:''});
add('毓秀楼',7,side(601681750,5,.576),'brick',3,.8,18);
add('金贵楼南门',7,offset(jin,-10.12,8,E),'inset',2,.94,10,{title:''});
add('金贵楼北门',7,offset(jin,-10.12,-8,E),'inset',2,.94,10,{title:''});
add('地信楼',7,offset(face(127.7,215.69,-.108),-5,6.17),'inset',2,.55,11,{title:''});
add('地信楼东翼',7,side(1029393708,1),'brick',2,.3,12,{title:''});
add('地信楼内院附楼',7,side(1029393709,1),'brick',1,.3,10,{title:''});
add('保卫科',10,side(382873118,4),'small',1,.15,10);
add('西南附房',10,side(382988127,0),'utility',1,.14,8);
for(let j=0;j<6;j++)add('南侧附房 '+(j+1),5,side(1552365348+j,[2,3,3,1,1,2][j]),'utility',1,.14,j===5?6:8);

export function portalView(p){
 const {name,zone,x,z,r,range,level}=p;
 const distance=Math.min(range*.69,9.7),[u,v]=local(p,distance*Math.tan((p.angle||0)*pi/180),distance);
 const yaw=Math.atan2(x-u,v-z);
 const look=Math.atan2(level+1.68-2.15-landingHeight(u,v),distance);
 const cap=['化学化工学院','地信楼内院附楼'].includes(name)?10.6:36;
 return [name,zone,x,level+(range>12?2.46:1.97),z,Math.max(8.5,range),range>12?4:2,-r*180/pi+(p.angle||0),[u,v,yaw,look],Math.max(8.5,Math.min(range*1.5,range+7,cap))]
}
// Smooth over the risers so the eye does not jump at every tread. These
// short exterior surfaces never raise a walker onto the skywalks.
export function landingHeight(x,z){
 for(const p of portals){
  const {kind,level:y,pairs}=p;
  const a=x-p.x,b=z-p.z;
  if(Math.abs(a)+Math.abs(b)>32)continue;
  const c=Math.cos(p.r),s=Math.sin(p.r),d=b*c-a*s,u=Math.abs(a*c+b*s);
  if(d<0||d>22)continue;
  const ramp=(from,to)=>y*Math.min(1,Math.max(0,(to-d)/(to-from)));
  if(kind==='bank'&&u<4.2)return ramp(12.58,16.18);
  if(kind==='atrium'&&u<28)return ramp(17,20);
  if(kind==='existing'){
   if(y>3&&u<8.29)return ramp(2.75,9.05);
   if(y===1.4&&u<6)return d<6.1?.84+.56*Math.min(1,(6.1-d)/2.1):.84*Math.min(1,Math.max(0,(16.35-d)/3.3));
   if(u<pairs+1.8)return ramp(.2,y>.8?3.2:2.2)
  }
  if(kind==='inset'&&u<(p.name.startsWith('金贵楼')?10:pairs+2)){
   if(y>.9)return ramp(11.6,15.1);
   return ramp(.32,y>.5?1.9:1.5)
  }
  if(p.landing&&u<p.landing.half)return ramp(p.landing.start,p.landing.end)
 }
 return 0
}
export function onApproach(x,z,pad=0){
 return portals.some(p=>{
  if(Math.abs(p.x-x)+Math.abs(p.z-z)>46)return false;
  const a=x-p.x,b=z-p.z,c=Math.cos(p.r),s=Math.sin(p.r),d=b*c-a*s;
  return d>0&&d<p.range+2&&Math.abs(a*c+b*s)<Math.min(6,p.pairs+1.1)+pad
 })
}
// Approach paving goes under the road paint so it cannot erase lanes.
export function forecourts(paving){
 for(const p of portals){
  if(['existing','inset','atrium','bank','arena'].includes(p.kind))continue;
  const small=p.kind==='small'||p.kind==='utility',shop=p.kind==='shop';
  const w=small?3.86:Math.max(8,2*p.pairs+5.4);
  const length=small?7:p.name==='地信楼内院附楼'?10:shop?22:16;
  paving(rect(...local(p,shop?3.8:0,3.2),w+(shop?9:0),6.44,p.r),'#cfcabc');
  paving(rect(...local(p,0,length*.5),small?2.45:5.1,length,p.r),'#d7d0be');
  if(shop)paving(rect(...local(p,w*.5+3.25,length*.5),6.85,length,p.r),'#bebeb4')
 }
}
export function reserveEntries(avoid){
 for(const p of portals){
  const d=p.range+1;
  avoid(rect(...local(p,0,d/2),Math.min(12,2*p.pairs+2),d,p.r))
 }
}
