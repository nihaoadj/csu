import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {levels} from './b-plan.js';

// West of the entrance, distances u increase towards the classroom wing.
// Only the ground floor opens north. The other doors face west.
export const escape={core:11.5,side:11.1,front:8.43,turn:11.55,
 up:10.94,down:13,link:14.78,landing:7.65,half:12.16,steps:12};
export function inEscape(x,z){
 return x<=-9.61&&x>=-16.6&&z>=6.39&&z<12.96;
}
export function escapeHeight(x,z,y,first,rise){
 const u=-x,{core,side,front,turn}=escape;
 const f=Math.max(0,Math.min(4,Math.round((y-first)/rise)));
 const base=first+rise*f;
 if(z<7.19)return !f&&Math.abs(u-core)<.35?base:null;
 if(u>15.62)return f>0&&Math.abs(z-side)<.56?base:null;
 if(u<10.16||z>12.44)return null;
 // Ground floor only: walk around the end of the guard and into the
 // clear space below the return flight, short of the low soffit.
 if(Math.abs(y-first)<.19&&u>12.4&&z>front+.35&&z<10.67)return first;
 if(u>14.32)return z<12.24&&!(f&&u>14.87&&Math.abs(Math.abs(z-side)-.876)<.3)?base:null;
 if(z<front){
  if(!f&&u<11.13&&z<8.13)return null;
  if(z>front-.34&&(u>13.57||Math.abs(u-11.99)<.41||(!f&&u>12)||(f===4&&u<12)))return null;
  return base;
 }
 if(u>13.57)return null;
 const t=Math.min((z-front)/(turn-front),1);
 let closest=null,delta=.195;
 const consider=h=>{if(Math.abs(h-y)<delta){delta=Math.abs(h-y);closest=h}};
 for(let j=0;j<4;j++){
  if(u<11.58||z>turn+.31)consider(first+rise*(j+t/2));
  if(u>12.4||z>turn+.31)consider(first+rise*(j+1-t/2));
 }
 return closest;
}

export function addEscape(model,rise){
 const {front,turn,steps,core,side,up,down}=escape;
 const root=new T.Group();root.name='西南安全楼梯';model.add(root);
 const parts=new Map();
 const mat=opt=>new T.MeshStandardMaterial({vertexColors:true,roughness:.73,...opt});
 const solid=mat(),steel=mat({metalness:.34,roughness:.33});
 const lamp=mat({emissive:'#fffce8',emissiveIntensity:.93});
 const plaster='#edede9',base='#3f4241',silver='#b1baba',frame='#414c50';
 function add(g,color,m=solid){
  const a=new Float32Array(g.attributes.position.count*3),rgb=new T.Color(color);
  for(let j=0;j<a.length;j+=3)rgb.toArray(a,j);
  g.setAttribute('color',new T.BufferAttribute(a,3));
  if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
 }
 function box(u,y,z,w,h,d,col,m){
  add(new T.BoxGeometry(w,h,d).translate(-u,y+h/2,z),col,m);
 }
 function rod(u,y,z,U,Y,Z,r,c=silver){
  const p=new T.Vector3(-u,y,z),q=new T.Vector3(-U,Y,Z),v=q.clone().sub(p);
  const g=new T.CylinderGeometry(r,r,v.length(),10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  add(g.translate(...p.lerp(q,.5).toArray()),c,steel);
 }
 const labels=new Map();
 function label(text,u,y,z,w,rotation,bg='#246751'){
  if(!labels.has(text)){
   const c=document.createElement('canvas');c.width=512;c.height=144;
   const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,144);g.fillStyle='white';
   g.textAlign='center';g.font='bold 89px Microsoft YaHei';g.fillText(text,256,103,475);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   labels.set(text,new T.MeshBasicMaterial({map}));
  }
  const p=new T.Mesh(new T.PlaneGeometry(w,w*144/512),labels.get(text));
  p.position.set(-u,y,z);p.rotation.y=rotation;p.name=text;root.add(p);
 }
 function floor(l,r,a,b,y){
  const u=(l+r)/2,z=(a+b)/2;
  box(u,y-.21,z,r-l,.21,b-a,'#d0cbbc');
  for(let t=l+.93;t<r;t+=.93)box(t,y+.001,z,.006,.001,b-a,'#92938f');
  for(let t=a+.88;t<b;t+=.88)box(u,y+.001,t,r-l,.001,.006,'#92938f');
 }
 function flight(u,z0,z1,y){
  const dz=(z1-z0)/steps,h=rise/(steps*2);
  for(let j=0;j<steps;j++){
   const a=z0+j*dz,d=a+dz/2,t=y+(j+1)*h;
   box(u,t-h-.14,d,1.93,h+.14,Math.abs(dz),j%2?'#b5b4ad':'#b9b8b0');
   box(u,t-.034,a+dz*.08,1.93,.035,.042,base);
   for(const k of [-1,1])box(u+k*.88,t,d,.14,.003,Math.abs(dz),'#606665');
  }
  for(const edge of [u-.89,u+.89]){
   for(const j of [0,2,4,6,8,10,11]){
    const z=z0+(j+.5)*dz,t=y+(j+1)*h;
    rod(edge,t,z,edge,t+.95,z,.021);
    box(edge,t,z,.094,.043,.094,frame);
   }
   for(const k of [.22,.63,.94])rod(edge,y+h+k,z0+dz*.5,edge,y+rise/2+k,z1-dz*.5,k>.9?.039:.015);
  }
 }
 // Match the half-open fire door and low green sign in VID20261230110749, 51.95 s.
 function portal(f,y){
  const upper=f>0,c=upper?side:core+.64,half=upper?.96:1.28;
  const a=upper?6.8:9.4,b=upper?17.12:16;
  const part=(t,h,d,w,H,D,color,m)=>upper
   ?box(16.08+d,y+h,t,D,H,w,color,m)
   :box(t,y+h,6.76-d,w,H,D,color,m);
  for(const [l,r] of [[a,c-half],[c+half,b]]){
   part((l+r)/2,0,0,r-l,rise,.16,plaster);
   part((l+r)/2,0,0,r-l,.135,.192,base);
  }
  part(c,2.53,0,half*2,rise-2.53,.16,plaster);
  for(const k of [-1,1])part(c+k*half,0,0,.105,2.59,.234,frame);
  part(c,2.5,0,half*2,.1,.23,frame);
  if(!upper){
   part(c+.61,0,0,1.224,2.49,.072,'#646b6a');
   part(c+.112,.95,.065,.068,.25,.05,silver,steel);
   part(c+.186,1.085,.107,.188,.03,.054,silver,steel);
  }
  for(const k of upper?[-1,1]:[-1]){
   const t=c+k*(half-.084),d=upper?.94:1.18;
   part(t,.014,-d/2,.065,2.45,d,'#727c7b');
   part(t-k*.046,1.23,-d*.56,.03,.8,.29,frame);
   part(t-k*.10,1.06,-d*.85,.147,.044,.12,silver,steel);
  }
  const signAt=(text,t,h,d,w,bg)=>upper?label(text,16.08+d,y+h,t,w,-Math.PI/2,bg):label(text,t,y+h,6.76-d,w,Math.PI,bg);
  signAt('安全出口',c,2.83,.108,1.015);
  signAt('←  出口',c+half+(upper?.53:.38),.41,.106,.506);
  if(upper)signAt((f+1)+'F  安全梯',c+half+.63,1.65,.103,.85,'#2c536b');
  part(c-.31,3.32,.15,.19,.137,.21,frame);
  part(c-.31,3.341,.261,.098,.085,.023,'#182729');
  part(c+half+(upper?.53:.38),.484,.095,.023,2.62,.024,silver);
  part(c+half+.53,3.07,.144,.29,.137,.17,plaster);
 }
 // Facing in from the core, the first flight is on the left. A guard
 // separates the upper side aisles from the open stairwell.
 const height=5*rise,back=12.61,edge=down+.965;
 box(9.69,0,9.77,.16,height,6.06,plaster);
 box(12.805,0,back+.08,6.39,height,.16,plaster);
 floor(9.77,edge,front,back,0);
 box((9.77+edge)/2,0,back-.012,edge-9.77,.13,.024,base);
 for(const f of levels){
  const y=f*rise;
  portal(f,y);
  floor(9.61,edge,6.8,front,y);
  floor(edge,16,6.8,back,y);
  box(14.98,y,back-.012,2.04,.13,.024,base);
  if(f<4){
   flight(up,front,turn,y);
   flight(down,turn,front,y+rise/2);
   floor(9.77,edge,turn,back,y+rise/2);
   box(11.87,y+rise/2,back-.012,4.2,.13,.024,base);
   box(11.87,y+rise/2+2.82,back-.044,.68,.14,.088,frame);
   box(11.87,y+rise/2+2.835,back-.094,.64,.11,.015,'#fffceb',lamp);
  }
  if(f){
   for(const h of [.13,.62,1.06])rod(14.04,y+h,front,14.04,y+h,back,.029);
   for(const z of [front,9.45,10.49,11.53,12.56])rod(14.04,y,z,14.04,y+1.06,z,.026);
   box(14.07,y+.85,side,.05,.322,1.12,'#205c58');
   label(f===4?'←  下楼':'←  楼梯',14.098,y+1.011,side,1.12,-Math.PI/2,'#205c58');
  }
  if(!f||f===4){
   const u=f?up:down;
   for(const h of [.13,.62,1.06])rod(u-.92,y+h,front,u+.92,y+h,front,.029);
   for(const k of [-.89,0,.89])rod(u+k,y,front,u+k,y+1.06,front,.026);
  }
  if(f===4)floor(9.61,16,6.8,12.8,height);
  for(const [u,z] of [[11.86,7.57],[15,10.38]]){
   box(u,y+rise-.285,z,.41,.065,.85,frame);
   box(u,y+rise-.312,z,.366,.028,.79,'#fffceb',lamp);
  }
  label((f+1)+'F  西南梯',9.785,y+1.66,7.64,1.04,-Math.PI/2,'#254f6a');
  if(f){
   label('←  出口',15.901,y+1.62,7.78,.88,Math.PI/2);
  }else{
   label('←  上楼',down,1.015,front-.04,.93,Math.PI,'#205c58');
   label('一楼出口',12.16,2.81,6.858,1.02,0);
  }
  if(f)label('安全出口',15.976,y+2.82,side,1,Math.PI/2);
 }
 for(const [m,list] of parts){
  const mesh=new T.Mesh(mergeGeometries(list),m);
  mesh.name=m===steel?'安全梯扶手':'安全梯构件';
  mesh.castShadow=mesh.receiveShadow=m===solid;
  root.add(mesh);for(const g of list)g.dispose();
 }
}
