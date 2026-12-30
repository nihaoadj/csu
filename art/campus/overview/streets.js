import {T,data,scene,dusk,bar,quad,block,inside,rect,eachSegment,layer,surface,map} from './core.js';

import {replacedRoad} from './west-sites.js';
import {onApproach} from './portals.js';
// Paired OSM centre lines can represent a single paved road. Only place a
// curb on the outside of the union. Leave driveways and path crossings open.
const poles=[],edges=new Map(),slots=(x,z)=>Math.floor(x/24)+Math.floor(z/24)*128;
const pearly='#c5c6bc',steel='#677c82',paint='#eeeada';
const bulb=new T.MeshStandardMaterial({color:'#fff5d9',roughness:.44,side:T.DoubleSide});
function distance(x,z,line){
 const {a,b,c,s,len}=line;
 const t=Math.max(0,Math.min(len,(x-a)*c+(z-b)*s));
 return Math.hypot(x-a-t*c,z-b-t*s)
}
function indexRoads(width){
 for(const [id,type,bridge,p] of data.roads)eachSegment(p,(a,b,x,z,len,r)=>{
  const line={id,a,b,len,c:Math.cos(r),s:Math.sin(r),half:width(id,type)/2};
  for(let h=Math.min(a,x)-14;h<=Math.max(a,x)+38;h+=24)
   for(let k=Math.min(b,z)-14;k<=Math.max(b,z)+38;k+=24){
    const cell=slots(h,k);
    if(!edges.has(cell))edges.set(cell,[]);
    edges.get(cell).push(line)
   }
 })
}
function clear(x,z,id,pad){
 return !(edges.get(slots(x,z))||[]).some(e=>e.id!==id&&distance(x,z,e)<e.half+pad)
}
const onLand=(x,z)=>inside(x,z,data.bound)&&!data.lakes.some(([,p])=>inside(x,z,p));
// Left and right of the gateway, at pedestrian approaches. Locations estimated.
const stripes=[
 [1092.5,1305.4,.026,10],[939,1301.35,.03,9.8],[1368,1312.8,-.083,9.9],
 [1298.3,1714.55,-.308,12.1],[1353.9,1752,1.6,6.9],
 [1209.4,1764,1.6,6.9],[1004,1810,.035,6.9],[1518,1829.4,.036,6.9],
 [586,981.1,.024,8.8],[324,903.6,0,4.8]
];
export function crossing(x,z){
 return stripes.some(([a,b,r,d])=>Math.abs((x-a)*Math.cos(r)+(z-b)*Math.sin(r))<4.2&&Math.abs((z-b)*Math.cos(r)-(x-a)*Math.sin(r))<d/2+1)
}
function stripe(x,z,w,d,r,y=.055){
 const corners=rect(x,z,w,d,r);
 if(corners.every(([x,z])=>inside(x,z,data.bound)))quad(...corners.map(([x,z])=>[x,y,z]),paint)
}
function standard(x,z,r,side){
 // The curved neck, narrow metal pole and oval housing follow photo 04-03.
 const dx=side*Math.sin(r),dz=-side*Math.cos(r),at=(t,y)=>[x+t*dx,y,z+t*dz];
 block(x,.01,z,.29,.46,.29,steel,r);
 bar(at(0,.44),at(0,6.14),.128,'#a9b3b2');
 bar(at(0,6.1),at(.14,6.58),.125,pearly);
 bar(at(.14,6.58),at(.49,6.83),.119,pearly);
 bar(at(.49,6.83),at(1.58,7.02),.107,pearly);
 const [u,,v]=at(1.85,7);
 block(u,6.97,v,.39,.15,.83,steel,r);block(u,6.87,v,.33,.111,.74,'white',r,bulb);
 poles.push([u,v])
}
export function streets(width,avoid){
 indexRoads(width);
 layer('道路 · 路缘与边线');
 let length=0;
 for(const [id,type,bridge,points] of data.roads){
  const w=width(id,type);
  if(bridge||w<6||type==='footway')continue;
  let travel=0;
  eachSegment(points,(x,z,X,Z,len,r)=>{
   const c=Math.cos(r),s=Math.sin(r);
   for(const sign of [-1,1]){
    const pt=(u,d)=>[x+c*u-sign*s*d,z+s*u+sign*c*d];
    const curb=w*.5+.122;
    const ok=t=>{
     const [a,b]=pt(t,curb);
     if(replacedRoad(id,a,b))return false;
     if((id===382863584||id===382863577)&&a>978&&a<1228)return false;
     if(a>1296&&a<1318&&b>1440&&b<1452)return false;
     return clear(a,b,id,.62)&&!crossing(a,b)&&onLand(a,b)
    }
    // Compress uninterrupted runs into a single piece of geometry.
    const n=Math.ceil(len/1.6),step=len/n;
    let start=null;
    for(let i=0;i<=n;i++){
     let valid=i<n&&ok((i+.5)*step);
     if(valid&&start===null)start=i*step;
     if(!valid&&start!==null){
      const span=i*step-start,u=start+span*.5;
      const [a,b]=pt(u,curb),[m,k]=pt(u,curb-.47);
      if(span>1.45&&rect(a,b,span,.27,r).every(([x,z])=>onLand(x,z))){
       block(a,.007,b,span,.151,.257,pearly,r);length+=span;
       stripe(m,k,span,.133,r,.039)
      }
      start=null
     }
    }
    for(let t=(sign>0?9:24)+Math.ceil((travel-(sign>0?9:24))/34)*34-travel;t<len;t+=34){
     if(!ok(t))continue;
     const [u,v]=pt(t,w/2+1.06);
     if(onApproach(u,v,.5)||!clear(u,v,id,1.4)||!rect(u,v,4.8,4.8).every(([a,b])=>onLand(a,b)))continue;
     if(data.buildings.some(([,,,,poly])=>inside(u,v,poly)))continue;
     if(u>1294&&u<1325&&v>1378&&v<1484||u>1932&&v>1273&&v<1345)continue;
     if(poles.some(([a,b])=>Math.hypot(u-a,v-b)<14))continue;
     standard(u,v,r,sign);avoid(rect(u,v,2.8,2.8))
    }
   }
   travel+=len
  })
 }
 layer('道路 · 人行横道');
 for(const [x,z,r,d] of stripes){
  const n=Math.floor(d/.85);
  for(let i=0;i<n;i++){
   const t=(i-(n-1)/2)*.85;
   stripe(x-t*Math.sin(r),z+t*Math.cos(r),3.55,.44,r)
  }
  for(let s of [-1,1])stripe(x+s*(3.25*Math.cos(r)+d*.24*Math.sin(r)),z+s*(3.25*Math.sin(r)-d*.24*Math.cos(r)),.24,d*.47,r)
 }
 console.info('Street details',poles.length,Math.round(length),stripes.length)
}
// Additive pools use a shared quad instead of hundreds of point lights.
// These night-only effects are not present in the daylight GLB.
export function eveningLights(){
 const c=surface(128),g=c.createRadialGradient(64,64,1,64,64,64);
 g.addColorStop(0,'#ffdf99b5');g.addColorStop(.48,'#ffc8775a');g.addColorStop(1,'#ffc87700');
 c.fillStyle=g;c.fillRect(0,0,128,128);
 const mat=new T.MeshBasicMaterial({map:map(c,false),transparent:true,depthWrite:false,opacity:.63,blending:T.AdditiveBlending});
 const spill=new T.InstancedMesh(new T.PlaneGeometry(12,12),mat,poles.length),o=new T.Object3D();
 o.rotation.x=-Math.PI/2;
 poles.forEach(([x,z],i)=>{o.position.set(x,.073,z);o.updateMatrix();spill.setMatrixAt(i,o.matrix)});
 scene.add(spill);
 return ()=>{spill.visible=!!dusk.value;bulb.emissive.set(dusk.value?'#ffdaa1':'#15110c');bulb.emissiveIntensity=dusk.value?2.5:.45}
}
