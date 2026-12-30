import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {levels} from './b-plan.js';

// Looking south from the core, +u is right. Heights relative to 1F.
// First three ascents in the recording: window, blind wall, window with door.
// The lower landing and the split of the first storey are estimates.
export const escape={core:11.5,side:11.91,front:8.42,turn:11.08,
 left:11.28,right:14.49,near:7.58,far:11.88,back:12.79,mid:12.885};
export function stairProfile(rise){
 const {left,right,front,turn}=escape;
 const heights=[-1.525,0,rise/3,2*rise/3,rise,1.5*rise,2*rise,2.5*rise,3*rise,3.5*rise,4*rise];
 return heights.slice(1).map((top,i)=>({
  y:heights[i],top,u:i%2?right:left,z0:i%2?front:turn,z1:i%2?turn:front,steps:i<4?9:12
 }));
}
export function inEscape(x,z){
 return x<=-9.61&&x>=-16.6&&z>=6.39&&z<12.96;
}
export function escapeHeight(x,z,y,first,rise){
 const u=-x,{core,side,front,turn,mid}=escape;
 const f=Math.max(0,Math.min(4,Math.round((y-first)/rise)));
 const base=first+rise*f;
 if(z<7.18)return !f&&Math.abs(u-core)<.35&&Math.abs(y-first)<.19?first:null;
 if(u>15.62)return f>0&&Math.abs(z-side)<.43&&Math.abs(y-base)<.19?base:null;
 if(u<10.16||z>12.17)return null;
 if(u>14.89&&f&&z>turn-.34&&Math.abs(z-side)>.43&&Math.abs(y-base)<.2)return null;
 if(!f&&Math.abs(y-first)<.2&&u<11.2&&z<8.23)return null;
 const crossing=z<front-.34||z>turn+.34;
 if(!crossing&&Math.abs(u-mid)<.51)return null;
 // On each landing both lanes meet. In the opening only the matching
 // run is walkable, including when descending below the core entrance.
 for(const run of stairProfile(rise)){
  if(!crossing&&(run.u-mid)*(u-mid)<0)continue;
  const t=T.MathUtils.clamp((z-run.z0)/(run.z1-run.z0),0,1);
  const h=first+run.y+(run.top-run.y)*t;
  if(Math.abs(y-h)<.19)return h;
 }
 return null;
}
export function addEscape(model,rise){
 const {front,turn,core,side,mid,back}=escape;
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
 // Fine exposed aggregate. Use metric UVs across the tread, riser and landing.
 function stoneMaterial(){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),data=g.createImageData(256,256);
  let seed=73;
  for(let j=0;j<data.data.length;j+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const v=205+(seed>>>27)+(seed%19===0?-56:12);
   data.data.set([v,v,v,255],j);
  }
  g.putImageData(data,0,0);
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
  return mat({map,roughness:.51});
 }
 const stone=stoneMaterial(),glass=mat({transparent:true,opacity:.31,side:T.DoubleSide,depthWrite:false,roughness:.17});
 const warm='#e5dcc7',grey='#a3a6a6',trim='#333738',width=3.01;
 function slab(u,y,z,w,h,d,c){
  const g=new T.BoxGeometry(w,h,d).translate(-u,y+h/2,z);
  const {position:p,normal:n,uv}=g.attributes;
  for(let j=0;j<p.count;j++)uv.setXY(j,n.getX(j)?p.getZ(j):p.getX(j),n.getY(j)?p.getZ(j):p.getY(j));
  add(g,c,stone);
 }
 function floor(a,b,y){
  const z=(a+b)/2;
  box(mid,y-.21,z,6.23,.18,b-a,plaster);
  slab(mid,y-.03,z,6.23,.03,b-a,warm);
  for(let t=10.48;t<16;t+=.96)box(t,y,z,.004,.001,b-a,'#a7a293');
  box(mid,y,z,6.23,.001,.004,'#a7a293');
  for(const u of [9.785,15.985])if(u<10||a<front||y<rise)box(u,y,z,.03,.13,b-a,base);
 }
 function pane(u,z,Z,y,Y){
  const g=new T.PlaneGeometry(),p=g.attributes.position;
  p.setXYZ(0,-u,y+.8,z);p.setXYZ(1,-u,Y+.8,Z);
  p.setXYZ(2,-u,y+.135,z);p.setXYZ(3,-u,Y+.135,Z);
  g.computeVertexNormals();add(g,'#81afb1',glass);
 }
 function flight({u,y,top,z0,z1,steps}){
  const k=Math.sign(z1-z0),dz=(z1-z0)/steps,h=(top-y)/steps;
  const wall=u+k*width/2,edge=mid-k*.184,hand=wall-k*.105;
  // Shear the concrete waist slab to leave a single smooth soffit.
  const soffit=new T.BoxGeometry(width,.19,Math.abs(z1-z0));
  const p=soffit.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+p.getZ(i)*(top-y)/(z1-z0));
  soffit.computeVertexNormals();
  add(soffit.translate(-u,(y+top)/2-.11,(z0+z1)/2),plaster);
  for(let j=0;j<steps;j++){
   const a=z0+j*dz,d=a+dz/2,t=y+(j+1)*h;
   box(u,t-h-.043,d,width,h+.001,Math.abs(dz),plaster);
   for(const [offset,w,c] of [[0,width-.76,warm],[-1.315,.38,grey],[1.315,.38,grey]]){
    slab(u+offset,t-h,a+dz*.036,w,h-.035,Math.abs(dz)*.072,c);
    slab(u+offset,t-.042,d,w,.042,Math.abs(dz),c);
   }
   for(const shift of [.015,.038])box(u,t-.002,a+k*shift,width,.005,.017,trim);
   box(u,t-.031,a-k*.004,width,.03,.012,'#9b9282',steel);
   box(wall-k*.024,t-.005,d,.049,.124,Math.abs(dz),trim);
   box(wall-k*.024,t-h,a+k*.012,.049,h,.024,trim);
  }
  // A wall-mounted tube and a glazed balustrade with clamped panels.
  const rail=(x,r,offset)=>rod(x,y+offset,z0,x,top+offset,z1,r);
  rail(hand,.035,.95);rail(edge,.036,.99);rail(edge,.016,.84);rail(edge,.014,.13);
  for(let i=0;i<=3;i++){
   const t=i/3,z=z0+t*(z1-z0),v=y+t*(top-y);
   box(edge,v,z,.052,1,.054,'#879190',steel);
   box(edge,v,z,.106,.035,.11,frame,steel);
   rod(hand,v+.93,z,hand,v+.83,z,.014);
   rod(hand,v+.83,z,wall+k*.025,v+.83,z,.016);
   for(const r of [.22,.73])box(edge,v+r,z,.066,.05,.116,silver,steel);
   if(i<3)pane(edge,z+k*.026,z+(z1-z0)/3-k*.026,v,v+(top-y)/3);
  }
  if(k>0){
   const badge=new T.Mesh(new T.PlaneGeometry(.56,.163),noSmoke);
   badge.position.set(-edge-.04,(y+top)/2+.52,(z0+z1)/2);
   badge.rotation.y=-Math.PI/2;badge.rotateZ(Math.atan2(top-y,z1-z0));
   badge.name='禁止吸烟';root.add(badge);
  }
 }
 function bend(z,y,dir){
  const curve=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>{
   const a=i*Math.PI/8;
   return new T.Vector3(-mid+.184*Math.cos(a),y+.99,z+dir*.184*Math.sin(a));
  }));
  add(new T.TubeGeometry(curve,16,.036,12,false),silver,steel);
 }
 function guard(a,b,y,z,n){
  for(const h of [.14,.87,1.07])rod(a,y+h,z,b,y+h,z,h>1?.036:.016);
  for(let i=0;i<=n;i++){
   const u=a+(b-a)*i/n,w=(b-a)/n;
   box(u,y,z,.047,1.08,.055,silver,steel);
   box(u,y,z,.1,.045,.11,frame);
   if(i<n)add(new T.PlaneGeometry(w-.054,.69).translate(-u-w/2,y+.5,z),'#8faeb0',glass);
  }
 }
 function windowBay(y,limit){
  const h=limit-y;
  for(const u of [10.43,11.44,12.45,13.46,14.47])box(u,y,back,.067,h,.115,frame);
  for(const t of [.055,1.18,2.26,h-.19])box(12.45,y+t,back,4.1,.068,.11,frame);
  box(12.45,limit-.16,back,4.12,.16,.22,base);
  add(new T.PlaneGeometry(4.04,h-.16).translate(-12.45,y+(h-.16)/2,back),'#719aa6',glass);
  guard(10.39,14.51,y,back-.28,3);
 }
 // Match the half-open fire door and low green sign in VID20261230110749, 51.95 s.
 function portal(f,y){
  const upper=f>0,c=upper?side:core+.64,half=upper?.82:1.28;
  const a=upper?6.8:9.4,b=upper?17.12:16;
  const part=(t,h,d,w,H,D,color,m)=>upper
   ?box(16.08+d,y+h,t,D,H,w,color,m)
   :box(t,y+h,6.76-d,w,H,D,color,m);
  for(const [l,r] of [[a,c-half],[c+half,b]]){
   part((l+r)/2,0,0,r-l,rise,.16,plaster);
   if(!upper)part((l+r)/2,0,0,r-l,.135,.192,base);
  }
  part(c,2.53,0,half*2,rise-2.53,.16,plaster);
  for(const k of [-1,1])part(c+k*half,0,0,.105,2.59,.234,frame);
  part(c,2.5,0,half*2,.1,.23,frame);
  if(upper)part(c,0,0,1.64,.006,.31,grey);
  if(!upper){
   part(c+.61,0,0,1.224,2.49,.072,'#646b6a');
   part(c+.112,.95,.065,.068,.25,.05,silver,steel);
   part(c+.186,1.085,.107,.188,.03,.054,silver,steel);
  }
  for(const k of upper?[-1,1]:[-1]){
   const t=c+k*(half-.084),d=upper?.94:1.18;
   part(t,.014,-d/2,.065,2.45,d,'#525c5d');
   part(t-k*.046,1.23,-d*.56,.03,.8,.29,frame);
   part(t-k*.10,1.06,-d*.85,.147,.044,.12,silver,steel);
  }
  const signAt=(text,t,h,d,w,bg)=>upper?label(text,16.08+d,y+h,t,w,-Math.PI/2,bg):label(text,t,y+h,6.76-d,w,Math.PI,bg);
  signAt('安全出口',c,2.83,.108,1.015);
  signAt(upper?'出口  →':'←  出口',upper?c-half-.53:c+half+.38,.41,.106,.506);
  if(upper)signAt((f+1)+'F  安全梯',c-half-.63,1.65,.103,.85,'#2c536b');
  part(c-.31,3.32,.15,.19,.137,.21,frame);
  part(c-.31,3.341,.261,.098,.085,.023,'#182729');
  part(upper?c-half-1.16:c+half+.38,.484,.095,.023,2.62,.024,silver);
  part(upper?c-half-1.16:c+half+.53,3.07,.144,.29,.137,.17,plaster);
 }
 const height=5*rise,runs=stairProfile(rise),low=runs[0].y;
 const lid=4*rise+3.46,windowHead=4*rise+2.86;
 const noSmoke=(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=144;
  const g=c.getContext('2d');g.fillStyle='#fdfbf5';g.fillRect(0,0,512,144);
  g.fillStyle='#393f43';g.font='bold 72px Microsoft YaHei';g.fillText('禁止吸烟',165,97);
  g.fillRect(39,76,68,12);g.fillRect(110,76,5,12);
  g.strokeStyle='#575b60';g.lineWidth=4;g.beginPath();g.moveTo(111,68);g.bezierCurveTo(117,51,89,54,98,37);g.stroke();
  g.strokeStyle='#c2392f';g.lineWidth=10;g.beginPath();g.arc(78,72,54,0,Math.PI*2);g.stroke();
  g.beginPath();g.moveTo(39,33);g.lineTo(117,111);g.stroke();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return new T.MeshBasicMaterial({map});
 })();
 box(mid,2.64,6.832,6.23,height-2.64,.022,plaster);
 box(9.69,low,9.81,.16,height-low,6.16,plaster);
 box(16.08,low,9.81,.16,-low,6.16,plaster);
 box(15.99,low,8.935,.036,-low+rise,4.27,plaster);
 box(12.89,low,6.76,6.22,-low,.16,plaster);
 // Keep a recessed glazed bay between the two existing tower piers.
 for(const [a,b] of [[9.61,10.43],[14.47,16.01]]){
  box((a+b)/2,low,back,(b-a),height-low,.26,plaster);
 }
 for(const f of levels)portal(f,f*rise);
 for(const run of runs)flight(run);
 const heights=[low,...runs.map(s=>s.top)];
 for(const [i,y] of heights.entries()){
  const window=i%2===0,z=window?turn:front;
  if(window){
   floor(turn,back,y);windowBay(y,heights[i+2]??windowHead);
   for(const [a,b] of [[9.77,10.39],[14.51,16]])box((a+b)/2,y,back-.15,b-a,.13,.04,base);
   if(i>=4)label('安全出口',15.976,y+2.82,side,.92,Math.PI/2);
   if(i>=4)label('←  出口',9.791,y+.39,11.95,.45,-Math.PI/2);
  }else{
   floor(6.82,front,y);
   if(y){
    box(mid,y,6.846,6.23,.13,.026,base);
    box(10.02,y,7.04,.5,(heights[i+2]??height)-y,.42,plaster);
    rod(10.57,y,6.92,10.57,heights[i+2]??height,6.92,.048,plaster);
    label('←  出口',12.9,y+.38,6.85,.48,0,'#224635');
   }
  }
  if(i&&i<heights.length-1)bend(z,y,window?1:-1);
  else guard(i?9.78:mid-.184,i?mid+.184:16,y,z,3);
  const ceiling=heights[i+2]??(lid+.21);
  const d=window?11.94:7.55;
  box(mid,ceiling-.27,d,.61,.06,.38,'#b5bab6');
  box(mid,ceiling-.293,d,.568,.025,.346,'#fffceb',lamp);
 }
 // The enclosed fifth floor terminates here. Overlap the walls, including
 // the recessed glazing, so the slab also closes the last half-landing.
 const cap=mat({roughness:.86});
 box(mid,lid,9.82,6.44,height-lid,6.22,'#f3f2ed',cap);
 box(mid,windowHead,back-.09,6.38,lid-windowHead,.46,plaster);
 for(const u of [9.9,15.87])box(u,lid-.24,9.78,.29,.24,6,plaster);
 box(mid,lid-.24,6.97,6.24,.24,.3,plaster);
 box(mid,lid-.28,10.85,6.24,.28,.32,plaster);
 label('5F  顶层',15.982,4*rise+1.69,10.29,.84,Math.PI/2,'#2c536b');
 for(const [m,list] of parts){
  const mesh=new T.Mesh(mergeGeometries(list),m);
  mesh.name=m===cap?'五层封顶':m===steel?'安全梯扶手':m===glass?'安全梯玻璃':m===stone?'安全梯石材':'安全梯构件';
  mesh.castShadow=mesh.receiveShadow=m===solid||m===cap;
  root.add(mesh);for(const g of list)g.dispose();
 }
}
