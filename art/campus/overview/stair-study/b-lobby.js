import {wings,start} from './b-plan.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// VID20261230110749, 05–20 s: display bridge, openings to the level below,
// glass lift cores and information board. Local Y=0 is the entrance landing.
function finishMap(kind){
 const c=document.createElement('canvas');
 const brick=kind==='brick',ground=kind==='floor';
 c.width=c.height=brick?512:1024;
 const ctx=c.getContext('2d'),n=c.width;
 let seed=573;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const w=brick?128:256, h=brick?40:256;
 ctx.fillStyle=brick?'#8a8883':'#9d9c95';ctx.fillRect(0,0,n,n);
 const row=brick?n/12:h;
 for(let j=0;j<n/row;j++)for(let i=-1;i<n/w;i++){
   const x=i*w+(brick&&j%2?64:0),y=Math.round(j*row),dh=Math.round((j+1)*row)-y;
   const grey=ground&&j%2===0&&i%2===0;
   const base=brick?[187,184,177]:!ground?[235,235,231]:grey?[161,160,156]:[222,215,199];
   const shade=Math.floor((noise()-.5)*(brick?12:7));
   ctx.fillStyle='rgb('+base.map(v=>v+shade).join(',')+')';
   ctx.fillRect(x+1,y+1,w-(brick?3:1),dh-(brick?3:1));
   ctx.fillStyle='#ffffff52';ctx.fillRect(x+1,y+1,w-2,1);
 }
 const pixels=ctx.getImageData(0,0,n,n);
 for(let i=0;i<pixels.data.length;i+=4){
   const d=(noise()-.5)*(ground?30:7);
   for(let k=0;k<3;k++)pixels.data[i+k]+=d;
 }
 ctx.putImageData(pixels,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
 return tex;
}

export function addLobby(model){
 const parts=new Map();
 const mat=(options={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.78,...options});
 const solid=mat(), metal=mat({metalness:.22,roughness:.32});
 const glazed=mat({transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,roughness:.2});
 const glow=mat({emissive:'#f8f5e5',emissiveIntensity:.94});
 const tile=mat({map:finishMap('floor'),roughness:.49});
 const soffit=mat({map:finishMap('ceiling')});
 const brick=mat({map:finishMap('brick')});
 // The small landing markers use the floor and a stair symbol only.
 const labels=[1,2,3,4,5].map(floor=>{
  const c=document.createElement('canvas');c.width=256;c.height=108;
  const g=c.getContext('2d');
  g.fillStyle='#254766';g.fillRect(0,0,256,108);
  g.fillStyle='#faf7ed';g.font='bold 68px Arial';g.fillText(floor+'F',24,77);
  g.strokeStyle='#e9eeee';g.lineWidth=8;g.beginPath();g.moveTo(135,82);
  for(let i=0;i<4;i++){g.lineTo(157+i*21,82-i*15);g.lineTo(157+i*21,67-i*15)}
  g.stroke();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return mat({map});
 });
 const ink=new T.MeshBasicMaterial({color:'#f58930'});
 const route=new T.Group();route.name='一楼参观路线';route.visible=false;model.add(route);
 const dark='#41484d',grey='#7d8588',silver='#bac6c7',white='#f6f6f2';
 const v=(...p)=>new T.Vector3(...p);
 function piece(geom,color,material){
  const {position,normal,uv}=geom.attributes;
  const a=new Float32Array(position.count*3),rgb=new T.Color(color);
  for(let i=0;i<position.count;i++){
   rgb.toArray(a,i*3);
   if(material===brick)uv.setXY(i,Math.abs(normal.getX(i))>.8?position.getZ(i):position.getX(i),position.getY(i)/.96);
   if(material===tile||material===soffit){
    const pitch=material===tile?4.8:2.4;
    uv.setXY(i,(position.getX(i)+.6)/pitch,(position.getZ(i)+.68)/pitch);
   }
  }
  geom.setAttribute('color',new T.BufferAttribute(a,3));
  if(!parts.has(material))parts.set(material,[]);
  parts.get(material).push(geom);
 }
 function box(x,y,z,w,h,d,c=white,m=solid){
  piece(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),c,m);
 }
 function pipe(a,b,r=.031,c=silver,m=metal){
  const dir=b.clone().sub(a),q=a.clone().lerp(b,.5);
  const g=new T.CylinderGeometry(r,r,dir.length(),12);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()));
  piece(g.translate(q.x,q.y,q.z),c,m);
 }
 function pane(x,y,z,w,h,along=false,tint='#9ac0c6'){
  piece(new T.PlaneGeometry(w,h).rotateY(along?Math.PI/2:0).translate(x,y+h/2,z),tint,glazed);
 }
 function deck(l,r,a,b,y){
  const u=(l+r)/2,d=(a+b)/2;
  box(u,y-.196,d,r-l,.17,b-a,'#d9d7cd');
  box(u,y-.026,d,r-l,.026,b-a,'#ffffff',tile);
  box(u,y-.20,d,r-l,.004,b-a,'#ffffff',soffit);
 }
 function rail(x,z,X,Z,y){
  const count=Math.ceil(Math.hypot(X-x,Z-z)/1.35),dx=(X-x)/count,dz=(Z-z)/count;
  const len=Math.hypot(dx,dz);
  for(let i=0;i<=count;i++){
   const u=x+i*dx,d=z+i*dz;
   box(u,y,d,.053,1.061,.053,grey,metal);
   box(u,y,d,.097,.114,.097,dark);
   for(const h of [.23,.82])box(u,y+h,d,.095,.044,.095,silver,metal);
   if(i<count)pane(u+dx/2,y+.137,d+dz/2,len-.064,.74,!!dz);
  }
  for(const [h,r] of [[.115,.019],[.886,.019],[1.06,.036]])pipe(v(x,y+h,z),v(X,y+h,Z),r);
  box((x+X)/2,y,(z+Z)/2,Math.abs(X-x)+.09,.09,Math.abs(Z-z)+.09,dark);
 }
 // Keep the centre bridge on 1F. The upper gallery rings open above it.
 box(0,-3.05,-1,18.8,.08,15.6,'#777974');
 deck(-3.25,3.25,-4,3.6,0);
 for(const y of [0,4.3,8.6,12.9,17.2]){
  deck(-9.4,9.4,-9.7,-4,y);
  deck(-9.4,9.4,3.6,6.8,y);
  if(y>0){
   rail(-6.21,3.7,6.21,3.7,y);rail(-6.21,-4.1,6.21,-4.1,y);
   for(const z of [-4.08,3.68])box(0,y-.52,z,12.53,.49,.17,'#f0f0eb',brick);
  }
  for(const s of [-1,1]){
   deck(s<0?-9.4:6.25,s<0?-6.25:9.4,-4,3.6,y);
   rail(s*6.34,-4,s*6.34,3.6,y);
   box(s*6.34,y-.44,-.2,.18,.415,7.6,'#e5e6e4',brick);
   if(y===0){
    rail(s*3.16,-4,s*3.16,3.6,y);
    for(const z of [-4.09,3.69])rail(s*3.25,z,s*6.25,z,0);
   }else{
    rail(9.2*s,-4,9.2*s,3.6,y);
   }
   for(const z of [-8.12,-5.56,5.1]){
    for(const x of [1.56,4.88,8.04]){
      const u=x*s;
      box(u,y+4.075,z,.59,.021,.58,'#a3a9a9');
      for(const t of [-.174,0,.174])box(u+t,y+4.063,z,.129,.014,.51,'#fffef3',glow);
    }
   }
   for(const z of [-2.6,.3,2.74]){
    box(7.75*s,y+4.06,z,2.92,.04,.18,'#f6f4ec');
    piece(new T.CylinderGeometry(.154,.154,.05,24).translate(7.75*s,y+4.032,z),'#eeeeeb',glow);
   }
  }
 }
 // Continuous grey brick piers and metal reveal at floor level.
 for(const s of [-1,1]){
  for(const [x,z] of [[3.42,-4.19],[3.42,3.83],[6.19,-4.16],[6.19,3.77],[9.15,3.79]]){
   box(s*x,-3,z,.42,24.4,.43,'#f4f4f4',brick);
   for(const y of [0,4.3,8.6,12.9,17.2])box(s*x,y,z,.45,.123,.46,dark);
  }
  for(const z of [-4.8,4.63]){
   box(s*4.7,.001,z,9.398,.003,.115,'#878681');
  }
  // A pair of transparent lift shafts to either side of the rear window.
  const xc=s*3.12;
  for(const xx of [2.16,4.08])for(const z of [-9.71,-11.65])
   box(s*xx,-3,z,.116,24.38,.11,dark,metal);
  pane(xc,-2.9,-9.719,1.91,24.28,false,'#3b6c7c');
  pane(xc,-2.9,-11.63,1.91,24.28,false,'#345466');
  for(const xx of [2.18,4.056])pane(s*xx,-2.9,-10.67,1.9,24.28,true,'#618494');
  for(const dx of [-.67,-.37,.37,.67])box(xc+dx,-3,-10.48,.038,24.38,.04,grey,metal);
  for(const y of [0,4.3,8.6,12.9,17.2]){
   for(const h of [-.04,.97,2.78,4.04])box(xc,y+h,-9.70,1.96,.088,.125,dark,metal);
   for(const t of [-1,1]){
    box(s*2.125,y+1.15+t*1.13,-10.67,.16,.123,1.62,silver,metal);
    box(s*2.117,y,-10.67+t*.79,.176,2.32,.13,silver,metal);
    box(s*2.16,y,-10.67+t*.356,.068,2.25,.7,'#859397',metal);
   }
   box(s*4.18,y,-9.68,.48,4.10,.38,white,brick);
   box(s*4.18,y+1.83,-9.477,.355,.152,.037,'#254766');
   piece(new T.PlaneGeometry(.352,.15).translate(s*4.18,y+1.906,-9.457),'#ffffff',labels[Math.round(y/4.3)]);
   box(s*4.18,y+1.06,-9.46,.083,.36,.05,grey,metal);
   for(const h of [1.16,1.31])box(s*4.18,y+h,-9.427,.05,.031,.024,'#fff6cc',glow);
  }
  for(const y of [4.3,8.6,12.9,17.2])deck(s>0?9.4:-9.85,s>0?9.85:-9.4,-9.7,-9.53,y);
 }
 for(const y of [0,4.3,8.6,12.9,17.2]){
  deck(-2.16,2.16,-11.67,-9.7,y);rail(-2.08,-11.51,2.08,-11.51,y);
 }
 pane(0,-3,-11.69,4.25,24.38);
 for(let i=-2;i<=2;i++)box(i*1.04,-3,-11.7,.055,24.39,.10,dark);
 for(let i=-2;i<=13;i++)box(0,i*1.53,-11.7,4.18,.054,.12,dark);
 // Diffuse roof panes with the faint circular texture visible around 13 s.
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(256,256,45,256,256,276);
 for(const [at,colour] of [[0,'#edf4f7'],[.36,'#e2edf4'],[.56,'#c3d4dc'],[.67,'#e9f1f4'],[.78,'#c5d7de'],[.81,'#f6fcff'],[1,'#fcffff']])gradient.addColorStop(at,colour);
 ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.repeat.set(10,6);
 piece(new T.PlaneGeometry(12.37,7.50).rotateX(Math.PI/2).translate(0,21.23,-.2),'#ffffff',
  mat({map,emissiveMap:map,emissive:'#ffffff',emissiveIntensity:.71}));
 for(let i=-5;i<=5;i++)box(i*1.237,21.12,-.2,.07,.105,7.62,grey);
 for(let i=-3;i<=3;i++)box(0,21.12,i*1.25-.2,12.5,.105,.064,grey);
 for(const z of [-7.4,5.2])box(0,21.28,z,18.8,.055,z<0?6.8:3.2,'#fffefa',soffit);
 // Four open arms around the two planted courts. At 20–27 and 40–47 s
 // the exposed edge of the cross passage turns into a classroom gallery.
 for(const y0 of [0,4.3,8.6,12.9,17.2])for(const s of [-1,1]){
  const south=wings.find(w=>w.side===s&&w.wall>0).wall;
  const end=south+3.21;
  const part=(u,y,z,w,h,d,c,m)=>box(s*u,y+y0,z,w,h,d,c,m);
  function span(l,r,a,b){
   deck(s<0?-r:l,s<0?-l:r,a,b,y0);
   part((l+r)/2,3.84,(a+b)/2,r-l,.26,b-a,white,soffit);
  }
  function wall(u,z,w,d,h=3.86){
   part(u,0,z,w,h,d,'#eaeae5');
   part(u,0,z,w+.025,.13,d+.025,dark);
  }
  if(y0){
   span(9.4,13.35,-9.7,-4);
   wall(11.375,-9.62,3.95,.16);
   rail(s*9.4,-4.1,s*13.16,-4.1,y0);
   part(11.375,3.67,-6.85,.58,.04,.58,'#fffef2',glow);
  }
  span(13.35,start,-9.7,-4);
  span(16,start,-4,end);
  span(9.4,16,3.6,6.8);
  wall(16.995,-9.62,7.29,.16);
  // The west tower has a genuine doorway on the core side only on 1F.
  if(s>0||y0)wall(12.69,6.76,6.6,.12,s<0?4.3:3.86);
  if(s>0||!y0)wall(16.08,(6.8+end)/2,.16,end-6.8,s<0?4.3:3.86);
  wall(20.55,(south+1.5)/2,.18,south-1.5);
  rail(s*13.16,-4.1,s*16.1,-4.1,y0);
  rail(s*16.12,-4.1,s*16.12,3.66,y0);
  rail(s*9.3,3.68,s*16.12,3.68,y0);
  rail(s*20.54,-6.31,s*20.54,1.5,y0);
  if(y0===4.3){
   // The second floor continues to the two existing B–C skywalks.
   part(18.2,-.24,end+.165,3.74,.24,.33,white);
   for(const t of [-1,1])rail(s*(18.2+t*1.55),end-.1,s*(18.2+t*1.55),end+.33,y0);
  }else rail(s*16.1,end,s*start,end,y0);
  for(const [u,z] of [[16.1,-4],[16.1,.2],[16.1,3.68],[16.1,6.8],[16.1,end],[20.51,-6.31],[20.51,-2.5],[20.51,1.5],[13.31,3.68]]){
   part(u,y0?0:-3,z,.38,y0?3.84:6.84,.38,'#e1dfd9',brick);
   part(u,0,z,.405,.136,.405,dark);
  }
  for(const z of [-7.32,-2.7,1.46,5.15,9.54,south+1.66]){
   part(18.3,3.45,z-1.32,4.59,.26,.28,'#deddd7');
   part(18.3,3.68,z,.58,.03,.57,grey);
   for(let i=-1;i<=1;i++)part(18.3+i*.18,3.66,z,.134,.02,.51,'#fffef3',glow);
   part(18.3,.001,z,4.46,.003,.12,'#938f89');
  }
  for(const u of [11.1,14.3]){
   part(u,3.67,5.23,.6,.04,.6,'#fffef2',glow);
   part(u,.001,5.23,.113,.003,3.1,'#8d8a82');
  }
  // Flush service panels on the return. Both ends are clear to turn.
  for(const z of [3.18,8.52]){
   part(20.43,0,z,.09,2.42,1.43,dark);
   for(const t of [-1,1]){
    part(20.37,0,z+t*.33,.045,2.34,.644,'#a2a5a3');
    part(20.334,1.09,z+t*.34,.03,1.048,.184,'#425762');
    part(20.30,1.05,z+t*.11,.086,.04,.19,silver,metal);
   }
   part(20.45,.31,z+.98,.065,.155,.361,'#09755b');
   part(20.414,.371,z+.98,.008,.032,.215,'#c4f3ce',glow);
  }
 }
 // Highlight the public path only. Do not paint a line through the displays.
 const path=[[0,7.24],[0,-6.18]];
 for(const s of [-1,1]){
  const pts=[...path,[s*5.75,-6.18],[s*5.75,-9.7]];
  for(let k=s===1?2:1;k<pts.length;k++){
   const [x,z]=pts[k-1],[X,Z]=pts[k];
   pipe(v(x,.045,z),v(X,.045,Z),.035,'#ffffff',ink);
  }
  for(const t of [-1,1])pipe(v(s*5.75,.045,-9.65),v(s*5.75+.20*t,.045,-9.33),.038,white,ink);
 }
 const escapePath=[[0,5.2],[-11.5,5.2],[-11.5,6.92]];
 for(let i=1;i<escapePath.length;i++){
  const [x,z]=escapePath[i-1],[X,Z]=escapePath[i];
  pipe(v(x,.045,z),v(X,.045,Z),.035,white,ink);
 }
 for(const t of [-1,1])pipe(v(-11.5,.045,6.92),v(-11.5+t*.21,.045,6.6),.036,white,ink);
 for(const [m,geos] of parts){
  const mesh=new T.Mesh(mergeGeometries(geos),m);
  mesh.name=m===tile?'米灰石材与深色嵌砖':m===brick?'灰砖柱廊':m===glazed?'玻璃栏板和电梯井':'大厅建筑构件';
  mesh.castShadow=mesh.receiveShadow=m!==ink&&m!==glazed&&m!==glow;
  (m===ink?route:model).add(mesh);
  geos.forEach(g=>g.dispose());
 }
 return route;
}
