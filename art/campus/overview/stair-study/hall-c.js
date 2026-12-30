import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scene} from '../core.js';
import {levels,start} from './b-plan.js';
import {addArcade} from './b-arcade.js';
import {cOrigin,cWings,bridges,stair} from './c-plan.js';

export let hallC;
export function buildHallC(first,rise){
 const root=new T.Group();root.name='C座一至五层';root.position.set(cOrigin.x,first,cOrigin.z);
 scene.add(root);
 const mat=opt=>new T.MeshStandardMaterial({vertexColors:true,roughness:.76,...opt});
 const stone=mat(),metal=mat({metalness:.36,roughness:.31}),glass=mat({transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}),
 lamp=mat({emissive:'#fff9e9',emissiveIntensity:.85}),blue='#234d72',white='#eeeee9',ink='#363d3f',steel='#a9b6b9',trim='#c2bdb2';
 const batches=new Map(),labels=new Map();
 let group=root;
 function add(g,color,m=stone){
  const rgb=new T.Color(color),arr=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i);
  g.setAttribute('color',new T.BufferAttribute(arr,3));
  if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);
 }
 function finish(name){
  for(const [m,gs] of batches){
   const mesh=new T.Mesh(mergeGeometries(gs),m);
   mesh.castShadow=m===stone||m===metal;mesh.receiveShadow=m!==glass&&m!==lamp;mesh.name=name+(m===glass?' · 玻璃':m===metal?' · 金属':m===lamp?' · 灯具':'');
   group.add(mesh);for(const g of gs)g.dispose();
  }
  batches.clear();
 }
 function box(x,y,z,w,h,d,c=white,m=stone,rot=0){
  add(new T.BoxGeometry(w,h,d).rotateY(rot).translate(x,y+h/2,z),c,m);
 }
 function rod(x,y,z,X,Y,Z,r=.026,c=steel,m=metal){
  const p=new T.Vector3(x,y,z),q=new T.Vector3(X,Y,Z),v=q.clone().sub(p);
  const g=new T.CylinderGeometry(r,r,v.length(),10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  add(g.translate(...p.lerp(q,.5).toArray()),c,m);
 }
 function label(text,x,y,z,w,rot=Math.PI,bg=blue,h=w*.29){
  const id=text+bg;
  if(!labels.has(id)){
   const c=document.createElement('canvas');c.width=512;c.height=160;
   const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,160);
   g.fillStyle='#fff';g.textAlign='center';g.font='bold 96px Microsoft YaHei';g.fillText(text,256,115,473);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   labels.set(id,new T.MeshBasicMaterial({map}));
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(id));
  mesh.position.set(x,y,z);mesh.rotation.y=rot;mesh.name=text;group.add(mesh);
 }
 // Seeded speckled terrazzo, with a denser anti-slip finish on the cross passage.
 let seed=73;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function surface(dots){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');g.fillStyle='#ded6c4';g.fillRect(0,0,512,512);
  for(let i=0;i<46000;i++){
   g.fillStyle=rand()>.46?'#8f84754a':'#fffef59d';g.fillRect(rand()*512,rand()*512,1.6,1.6);
  }
  if(dots)for(let i=0;i<740;i++){
   g.fillStyle=rand()<.64?'#645d50':'#a49b86';g.beginPath();g.arc(rand()*512,rand()*512,rand()*3.2+1,0,Math.PI*2);g.fill();
  }
  g.strokeStyle='#908c80';g.lineWidth=3;g.strokeRect(0,0,512,512);
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
  return mat({map,roughness:.51});
 }
 const tile=surface(false),grip=surface(true);
 function deck(a,b,l,r,y=0,dots=false){
  const w=b-a,d=r-l,x=(a+b)/2,z=(l+r)/2;
  box(x,y-.253,z,w,.25,d,trim);
  const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),uv=g.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(w/1.17)),uv.getY(i)*Math.max(1,Math.round(d/1.17)));
  add(g,'#ffffff',dots?grip:tile);
 }
 function rail(a,l,b,r,y=0,glazed=true){
  const len=Math.hypot(b-a,r-l),n=Math.ceil(len/1.33),rot=Math.atan2(l-r,b-a);
  box((a+b)/2,y,(l+r)/2,len,.124,.12,ink,stone,rot);
  for(const h of glazed?[.19,.92,1.09]:[.18,.37,.56,.75,.94,1.1])rod(a,y+h,l,b,y+h,r,h>1?.034:.018);
  for(let i=0;i<=n;i++){
   const x=a+(b-a)*i/n,z=l+(r-l)*i/n;
   box(x,y+.11,z,.048,.98,.047,steel,metal);
   if(glazed&&i<n)box(x+(b-a)/n/2,y+.195,z+(r-l)/n/2,len/n-.07,.73,.014,'#8aafb6',glass,rot);
  }
 }
 function wall(a,b,z,col=white){
  box((a+b)/2,0,z,b-a,4.05,.18,col);box((a+b)/2,0,z,b-a,.129,.212,ink);
 }
 function ceiling(a,b,l,r){
  const x=(a+b)/2,z=(l+r)/2;
  box(x,3.74,z,b-a,.305,r-l,'#eeeee9');
  for(let u=a;u<b;u+=.64)box(u,3.727,z,.015,.014,r-l,'#c0c1bb');
  for(let d=l;d<r;d+=.64)box(x,3.727,d,b-a,.014,.015,'#c0c1bb');
  for(let u=a+1.6;u<b;u+=3.2){
   box(u-1.58,3.42,z,.23,.31,r-l);
   for(let d=l+1.8;d<r;d+=3.45){
    rod(u,3.64,d,u,3.74,d,.203,steel);rod(u,3.603,d,u,3.65,d,.176,'#fff8db',lamp);
   }
  }
 }
 function flight(x,z0,z1,y){
  const dz=(z1-z0)/stair.steps,h=rise/(2*stair.steps);
  for(let j=0;j<stair.steps;j++){
   const z=z0+dz*(j+.5),t=y+h*(j+1);
   box(x,t-h-.15,z,1.99,h+.15,Math.abs(dz),'#c8c3b6');
   box(x,t-.036,z-dz*.43,1.99,.038,.044,ink);
   box(x,t,z-dz*.23,1.99,.002,.01,'#7d786f');
  }
  for(const e of [-.92,.92]){
   for(let j=0;j<12;j+=2){
    const z=z0+dz*(j+.5),t=y+h*(j+1);
    rod(x+e,t,z,x+e,t+.99,z,.024);
   }
   for(const k of [.26,.69,.99])rod(x+e,y+h+k,z0+dz*.5,x+e,y+rise/2+k,z1-dz*.5,k>.9?.04:.018);
  }
 }
 function stairs(s,f){
  const {center,up,down,front,turn}=stair,x=s*center;
  for(const e of [-1,1]){
   box(x+e*2.43,0,3.5,.18,rise,7.1);
   box(x+e*2.43,0,3.5,.21,.13,7.1,ink);
   box(x+e*1.39,0,0,.11,3.31,.23,'#707874',metal);
   box(x+e*1.92,0,0,.98,4.03,.17);
  }
  box(x,2.79,0,2.81,.13,.22,steel,metal);box(x,2.93,0,2.81,.52,.08,'#858e8a');
  box(x,3.45,0,2.81,.59,.2);
  deck(x-2.37,x+2.37,0,front);
  if(f<4){
   flight(s*up,front,turn,0);flight(s*down,turn,front,rise/2);
   deck(x-2.37,x+2.37,turn,7.02,rise/2);
  }
  box(x,0,7.04,4.9,rise,.18);
  box(x,2.91,6.91,2.42,1.37,.115,ink);
  for(const e of [-1,1])box(x+e*.59,2.97,6.843,1.12,1.25,.032,'#99b4ba');
  if(!f||f===4){
   const u=s*(f?up:down);rail(u-.94,front,u+.94,front);
  }
  label((f+1)+'F  楼梯',x+1.92,1.94,-.102,.89);
  label('← 出口',x+1.92,.41,-.109,.55,Math.PI,'#20705c');
  if(f===4)box(x,rise-.3,3.52,5,.3,7.04);
  // Elevator, fire boxes and a reflective emergency equipment panel, 27–30 s.
  const u=s*16.46;
  box(u,0,-.138,2.09,2.71,.15,'#626965',metal);
  for(const t of [-1,1])box(u+t*.459,0,-.225,.9,2.54,.035,'#babcb7',metal);
  box(u+s*1.16,.95,-.14,.149,.45,.095,ink);
  label(String(f+1)+' ↑',u,2.89,-.123,.44,Math.PI,ink,.24);
  const p=s*9.87;
  box(p,0,-.312,1.19,1.03,.466,'#d4d2c8',metal);
  for(const t of [-1,1]){
   box(p+t*.274,.1,-.55,.507,.825,.02,'#6f7875');
   for(const k of [-.105,.105]){
    const a=p+t*.274+k;
    rod(a,.13,-.638,a,.717,-.638,.093,'#ac4535',stone);
    box(a,.7,-.63,.071,.13,.07,ink);
   }
   box(p+t*.274,.1,-.75,.53,.825,.018,'#b6c6c8',glass);
  }
  box(p,.93,-.53,1.21,.086,.514,steel,metal);
  label('火警 119',p,.45,-.767,.69,Math.PI,'#9b4233');
  const cabinet=p+s*.868;
  box(cabinet,.045,-.328,.47,.52,.47,'#bdbab2',metal);
  box(cabinet,.56,-.328,.492,.045,.49,'#d5d4c9',metal);
  label('灭火器',cabinet,.35,-.568,.392,Math.PI,'#a65342');
  box(p,1.27,-.13,.87,1.13,.084,steel,metal);
  for(let j=0;j<7;j++)box(p,1.4+.126*j,-.178,.63,.036,.017,'#858e8d',metal);
 }
 function machine(s){
  const parent=group;
  group=new T.Group();parent.add(group);
  group.position.set(s*19.72,0,-.827);group.rotation.y=s*Math.PI/2;group.scale.x=.81;
  const x=0,c=s>0?white:'#262d31';
  box(x,.04,-.545,1.77,2.27,.87,c);
  for(const k of [-1,1]){
   const a=x+k*.424;
   box(a,.21,-.994,.797,1.85,.043,ink);
   for(let j=0;j<5;j++){
    const y=.28+j*.34;
    box(a,y,-1.068,.748,.034,.19,white);
    for(let i=-2;i<=2;i++){
     const u=a+i*.137,t=['#7ca6a6','#ce8643','#ad5146','#8aab53','#dfc168'][(i+2+j)%5];
     rod(u,y+.035,-1.088,u,y+.236,-1.088,.055,t,stone);
     rod(u,y+.236,-1.088,u,y+.269,-1.088,.028,white,stone);
     box(u,y+.102,-1.143,.083,.05,.009,'#e5e2d0');
    }
   }
   box(a, .2,-1.171,.786,1.89,.01,'#9cbec9',glass);
   box(a+.367,.21,-1.175,.026,1.85,.027,'#fffde7',lamp);
  }
  if(s<0){
   box(x, .08,-1.2,1.73,2.23,.1,'#22282c');
   box(x,1.17,-1.259,1.28,.84,.02,'#354863');
   label('自助服务',x,1.57,-1.276,1.08,Math.PI,'#354863');
   box(x,.28,-1.258,1.12,.34,.04,'#101819');
  }else label('冷 藏 饮 品',x,2.185,-1.049,1.67,Math.PI,'#c19542',.24);
  finish('设备柜');group=parent;
 }
 function directory(){
  box(-1.85,.012,-2.91,2.04,.102,.82,ink);
  box(-1.85,.095,-2.96,1.42,.96,.44,ink);
  const tilt=-.91;
  const panel=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),c);
  panel(-1.85,1.06,-2.91,2.13,1.18,.082,'#a76739');
  panel(-1.85,1.094,-2.865,2.04,1.1,.014,'#ede8dc');
  panel(-1.85,1.397,-3.246,2.04,.14,.021,ink);
  const board=document.createElement('canvas');board.width=1024;board.height=512;
  const g=board.getContext('2d');
  g.fillStyle='#eee9df';g.fillRect(0,0,1024,512);
  g.fillStyle='#343f43';g.fillRect(0,0,1024,90);g.fillStyle='white';
  g.font='bold 44px Microsoft YaHei';g.fillText('综合教学楼   C 座楼层索引',32,61);
  g.font='24px Arial';g.fillText('DIRECTORY',842,56);
  for(let i=0;i<5;i++){
   const y=92+i*84;g.fillStyle=i%2?'#d9d9d2':'#eeeae1';g.fillRect(0,y,1024,84);
   g.fillStyle='#2a5b64';g.font='bold 38px Arial';g.fillText((5-i)+'F',36,y+56);
   g.font='29px Microsoft YaHei';g.fillText('西侧教室       楼梯厅       '+(i===3?'B 座天桥':i===4?'北门入口':'南侧回廊')+'       楼梯厅       东侧教室',161,y+53);
  }
  const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const face=new T.Mesh(new T.PlaneGeometry(2.055,1.11),new T.MeshBasicMaterial({map}));
  face.position.set(-1.85,1.14,-2.826);face.rotation.x=tilt;group.add(face);
  label('C   座',-1.85,.494,-2.726,1.04,0,ink,.25);
 }
 function north(s,f){
  // Twin doorway bays flank the glazed central drum. Only 1F opens onto the steps.
  const x=s*6;
  for(const e of [-1,1]){
   box(x+e*2.05,0,-3.47,1.07,rise,.14,'#a2b6bf',glass);
   for(const t of [1.49,2.57])box(x+e*t,0,-3.47,.082,rise,.137,ink,metal);
   if(!f){
    box(x+e*1.47,0,-4.22,.032,2.81,1.47,'#79a5af',glass);
    for(const h of [.027,2.74])box(x+e*1.47,h,-4.22,.065,.063,1.49,steel,metal);
    rod(x+e*1.39,.72,-4.82,x+e*1.39,1.77,-4.82,.021);
    for(const h of [.76,1.72])rod(x+e*1.39,h,-4.82,x+e*1.47,h,-4.82,.021);
   }
  }
  if(f)rail(x-1.48,-3.46,x+1.48,-3.46,0,false);
  box(x,2.82,-3.47,5.17,.16,.18,steel,metal);
  if(!f)label('C 座',x,3.24,-3.61,1.41,Math.PI,blue,.61);
  const b=bridges[s<0?0:1],t=s*start;
  for(const d of [8.65,14.65,20.32]){
   box(s*d,0,-3.39,.56,rise,.55,'#c5c2bb');
   for(let j=1;j<36;j++)box(s*d,.11*j,-3.111,.56,.008,.015,'#989791');
   box(s*d,0,-3.39,.586,.14,.581,ink);
  }
  if(f===1){
   rail(s*8.64,-3.29,b.x-s*1.55,-3.29);
   rail(b.x+s*1.55,-3.29,t,-3.29);
   for(const e of [-1,1])rail(b.x+e*1.55,-3.29,b.x+e*1.55,b.z);
   if(b.z< -3.58)deck(b.x-1.87,b.x+1.87,b.z,-3.58);
   label('B 座  ↑',b.x,3.09,-3.32,1.31,0,'#245e60');
  }else rail(s*8.64,-3.29,t,-3.29);
 }
 function level(f){
  group=new T.Group();group.name='C座 '+(f+1)+'F';group.position.y=f*rise;root.add(group);
  deck(-start,start,-3.58,0);ceiling(-start,start,-3.58,0);
  // Stone returns frame the narrow information passage at 00:21.77.
  for(const s of [-1,1]){
   const a=s*3.58;
   box(a,0,-.298,.32,3.75,.64,'#b6afa3');
   box(a,0,-3.27,.32,3.75,.62,'#b6afa3');
   box(a,2.93,-1.8,.33,.82,2.57,'#b6afa3');
   for(const y of [.13,1.37,2.6])for(const z of [-.298,-3.27])box(a,y,z,.337,.016,.66,'#6b6962');
   label(s>0?'东楼梯':'西楼梯',a-s*.17,1.78,-.303,.5,-s*Math.PI/2,ink,.187);
  }
  for(const x of [-2.76,0,2.76])deck(x-.41,x+.41,-3.4,-.08,.007,true);
  for(let i=-10;i<=10;i++)if(Math.abs(i)>=3){
   box(i*1.88,.003,-1.73,.118,.005,3.43,'#a7a59d');
   box(i*1.88+.91,.003,-1.73,.164,.005,.73,'#b5b0a7');
  }
  wall(-3.5,3.5,-3.6,'#b8b1a5');
  for(let i=-3;i<=3;i++)box(i*1.04,0,-3.502,.014,3.74,.014,'#807a72');
  for(const y of [.14,1.37,2.6])box(0,y,-3.502,7,.019,.016,'#69655f');
  if(!f){
   directory();
   for(const side of [-1,1]){
    const a=side*6;
    rod(a,.003,-1.57,a,.009,-1.57,.247,'#416490',stone);
    for(const dx of [-.054,.054]){
     box(a+dx,.01,-1.605,.06,.004,.103,'#e3e3d5',stone,dx*2.8);
     box(a+dx,.01,-1.515,.054,.004,.042,'#e3e3d5');
    }
   }
  }
  rail(-3.64,.015,3.64,.015);
  rail(-3.64,4.09,3.64,4.09);
  deck(-9.15,9.15,4.09,8.48);ceiling(-9.15,9.15,4.09,8.48);
  for(const s of [-1,1]){
   north(s,f);
   deck(s===1?3.64:-9.15,s===1?9.15:-3.64,0,4.09);
   ceiling(s===1?3.64:-9.15,s===1?9.15:-3.64,0,4.09);
   rail(s*3.64,0,s*3.64,4.09);
   for(const x of [3.69,8.95]){
    box(s*x,0,.12,.36,3.77,.4,'#b6afa3');
    box(s*x,0,4.12,.36,3.77,.4,'#b6afa3');
   }
   box(s*9.1,0,4.23,.22,rise,8.48);
   box(s*9.1,0,4.23,.25,.14,8.48,ink);
   for(const x of [1.99,4.31,6.65,8.96])box(x*s,0,8.46,.107,rise,.14,ink);
   box(s*5.47,.12,8.46,6.88,3.75,.03,'#92adb6',glass);
   box(s*5.47,.015,8.46,6.88,.12,.14,ink);
   box(s*5.47,1.12,8.46,6.88,.062,.15,steel,metal);
   box(s*5.47,3.02,8.46,6.88,.085,.15,ink);
   wall(s<0?-start:14.84,s<0?-14.84:start,0);
   wall(s<0?-10.05:9,s<0?-9:10.05,0);
   stairs(s,f);if(!f){finish('门厅与双梯');machine(s)}
  }
  box(0,2.8,8.46,4,.26,.2,ink);
  label('南侧外廊',0,3.02,8.347,1.36);
  label('C  ·  '+(f+1)+'F',.83,1.82,-3.478,1.046,0);
  finish('门厅与双梯');
 }
 for(const f of levels)level(f);
 group=root;
 const wingLevel=new T.Group();wingLevel.scale.z=-1;addArcade(wingLevel,cWings);
 for(const f of levels){
  const ref=f?wingLevel.clone():wingLevel;ref.position.y=f*rise;ref.name='C座 '+(f+1)+'F 教室与长廊';root.add(ref);
 }
 // Silver cladding, black glazing and the two planted approaches at 00:04.
 const height=5*rise;
 box(0,height,-3.4,18.53,.58,4.38,trim);
 box(0,height,2.5,41.32,.43,12.23,trim);
 box(0,-first,5.56,41.2,first-.26,10.06,trim);
 box(0,-first,-1.75,41.18,first-.26,3.47,trim);
 for(let i=0;i<28;i++){
  const a=(i+.5)*Math.PI/28,rot=Math.PI/2-a,x=3.48*Math.cos(a),z=-3.56-3.48*Math.sin(a);
  const dark=i>=10&&i<18;
  box(x,-first,z,.404,height+first,.18,dark?'#263c47':'#bbc1c2',metal,rot);
  box(x*1.027,-first,-3.56+(z+3.56)*1.027,.022,height+first,.037,dark?ink:'#9eaaaa',metal,rot);
  for(let j=-2;j<15;j++)box(x*1.026,j*rise/3,-3.56+(z+3.56)*1.026,.413,.023,.026,dark?ink:'#889294',metal,rot);
 }
 for(const s of [-1,1]){
  const x=s*6;
  deck(x-2.52,x+2.52,-5.2,-3.58);
  for(let i=0;i<18;i++){
   const y=-first*i/18,z=-5.2-(i+.5)*.35;
   box(x,-first-.08,z,4.12,first+y+.08,.35,'#c6c4bb');
   box(x,y-.031,z-.149,4.12,.032,.045,'#797c78');
   box(x,y+.001,z-.09,4.12,.002,.018,'#868881');
  }
  for(const e of [-1,1]){
   const u=x+e*1.97;
   for(const h of [.24,1.04])rod(u,h,-5.2,u,h-first,-11.5,.043);
   for(let j=0;j<=6;j++)rod(u,-j*first/6,-5.2-j*1.05,u,1.04-j*first/6,-5.2-j*1.05,.037);
   const g=new T.BoxGeometry(.014,.81,6.3);
   const v=g.attributes.position;
   for(let j=0;j<v.count;j++)v.setY(j,v.getY(j)+v.getZ(j)*first/6.3);
   g.computeVertexNormals();add(g.translate(u,.62-first/2,-8.35),'#9dbbbd',glass);
   for(let j=0;j<3;j++){
    const a=x+e*2.92,z=-6.21-1.79*j,y=.24-j*.82;
    box(a,-first,z,1.76,first+y,1.76,trim);
    box(a,y-.04,z,1.81,.09,1.82,'#ddd9c9');
    rod(a,y,z,a,y+.67,z,.096,'#554331',stone);
    for(let k=0;k<14;k++){
     const t=k*2.4,r=.6*rand();
     add(new T.SphereGeometry(.44+.24*rand(),9,6).scale(1,.87,1).translate(a+r*Math.sin(t),y+.68+rand()*.42,z+r*Math.cos(t)),['#476534','#506e38','#628047','#6f8b4a'][k%4]);
    }
   }
  }
 }
 finish('双入口与弧形幕墙');
 const lights=new T.Group();lights.add(new T.HemisphereLight('#fffdf7','#e5ded0',.66));
 for(const x of [-11,0,11]){
  const l=new T.PointLight('#fffaee',9,10,2);l.position.set(cOrigin.x+x,first+3.26,cOrigin.z-1.8);lights.add(l);
 }
 lights.visible=false;scene.add(lights);
 hallC={model:root,lights,first,rise};
}
