import {wings,start,depth,doors,desks,banks} from './b-plan.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// The floor, ceiling and pier facing share a single atlas.
// One floor module is the distance between the existing outer piers.
function arcadeMap(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  let seed=744;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function rect(x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h);
  }
  rect(0,0,1024,1024,'#b9b9b4');
  // Large warm terrazzo slabs, narrow transverse bands and short grey
  // inserts down the centre as seen in the approach to the turn at 80 s.
  rect(0,0,1024,608,'#87847b');
  const edges=[0,72,88,292,316,520,544,608];
  for(let i=0;i<4;i++)for(let j=0;j<edges.length-1;j++){
    const x=256*i,y=edges[j],h=edges[j+1]-y;
    const grey=j===1||j===5||(j===3&&i%2===0);
    const shade=Math.floor(7*random());
    const col=grey?[166,165,159]:[219,212,197];
    rect(x+1,y+1,255,h-1,'rgb('+col.map(v=>v+shade).join(',')+')');
    if(i%2===1&&j===3)rect(x+1,y,255,h+1,'#ded7c7');
  }
  for(const x of [0,512])rect(x,0,21,608,'#a8a7a2');
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
    const shade=233+Math.floor(7*random());
    rect(i*51.2+1,620+j*52+1,50.2,51,'rgb('+[shade,shade,shade-4].join(',')+')');
  }
  rect(520,620,244,384,'#8f8e88');
  for(let i=-1;i<4;i++)for(let j=0;j<48;j++){
    const tone=175+Math.floor(random()*15);
    const x=520+61*i+(j%2)*30;
    if(x+61<=520)continue;
    rect(Math.max(x+1,520),620+j*8+1,Math.min(x+61,764)-Math.max(x+1,520),7,
      'rgb('+[tone,tone-2,tone-7].join(',')+')');
  }
  const pixels=c.getImageData(0,0,1024,1024);
  for(let i=0;i<pixels.data.length;i+=4){
    const delta=(random()-.5)*(i<608*4096?55:9);
    for(let k=0;k<3;k++)pixels.data[i+k]+=delta;
  }
  c.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  return texture;
}

// One reusable, furnished, two-door bay per wing. Local +Z faces the rail.
// Repeated bays share buffers in both the viewer and the exported GLB.
export function addArcade(group,layout=wings){
 const mat=opt=>new T.MeshStandardMaterial({vertexColors:true,roughness:.72,...opt});
 const solid=mat(),metal=mat({metalness:.22,roughness:.33});
 const glass=mat({transparent:true,side:T.DoubleSide,opacity:.18,depthWrite:false,roughness:.2});
 const tile=mat({map:arcadeMap(),roughness:.55}),lit=mat({emissive:'#fff8e7',emissiveIntensity:.85});
 const board=document.createElement('canvas');board.width=512;board.height=160;
 const ctx=board.getContext('2d');ctx.fillStyle='#1f5071';ctx.fillRect(0,0,512,160);
 ctx.fillStyle='#fff';ctx.font='bold 84px Microsoft YaHei';ctx.fillText('教 室',36,110);
 ctx.font='28px Arial';ctx.fillText('CLASSROOM',278,92);
 const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const sign=mat({map:tex,emissive:'#404448'});
 const wall='#f0f0ea',base='#3e4141',frame='#374348',alu='#a8b4b6',wood='#c49866';
 for(const w of layout){
  const wing=new T.Group();wing.name=w.label+'与教室';group.add(wing);
  wing.position.set(start*w.side,0,w.wall);wing.scale.x=w.side;
  const W=w.width,D=depth,parts=new Map();
  function add(g,c,m=solid){
   const rgb=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);
   for(let j=0;j<a.length;j+=3)rgb.toArray(a,j);
   g.setAttribute('color',new T.BufferAttribute(a,3));
   if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  const box=(x,y,z,b,h,d,c,m)=>add(new T.BoxGeometry(b,h,d).translate(x,y,z),c,m);
  function sheet(x,y,z,b,h,region,rx=0,ry=0){
   const g=new T.PlaneGeometry(b,h).rotateX(rx).rotateY(ry).translate(x,y,z);
   const [u,v,du,dv]=region,uv=g.attributes.uv;
   for(let i=0;i<4;i++)uv.setXY(i,(u+1+(du-2)*uv.getX(i))/1024,1-(v+1+(dv-2)*(1-uv.getY(i)))/1024);
   add(g,'#ffffff',tile);
  }
  function finish(name){
   const module=new T.Group();module.name=name;
   for(const [m,geos] of parts){
    const mesh=new T.Mesh(mergeGeometries(geos),m);
    mesh.castShadow=mesh.receiveShadow=m!==glass&&m!==lit&&m!==sign;
    mesh.name=m===metal?'五金与扶手':m===glass?'栏板与窗玻璃':m===tile?'铺装与吊顶':m===lit?'灯具':m===sign?'教室标牌':'教室与廊道';
    module.add(mesh);for(const g of geos)g.dispose();
   }
   parts.clear();return module;
  }
  function guard(a,b){
   const n=Math.ceil((b-a)/1.22),step=(b-a)/n;
   const part=(u,y,l,h,d,c,m)=>box(u,y,3.21,l,h,d,c,m);
   part((a+b)/2,.06,b-a,.12,.115,base);
   for(const h of [.19,.9,1.075]){
    const r=h>1?.035:.017;
    const g=new T.CylinderGeometry(r,r,b-a,10);
    g.rotateZ(Math.PI/2).translate((a+b)/2,h,3.21);
    add(g,alu,metal);
   }
   for(let i=0;i<n;i++){
    const t=a+i*step;
    part(t,.57,.041,1,.053,'#889399',metal);
    part(t,.14,.089,.044,.097,alu,metal);
    for(const y of [.23,.835])part(t,y,.105,.037,.06,alu,metal);
    part(t+step/2,.54,step-.057,.71,.009,'#a1c1c6',glass);
   }
  }
  // Wall segments surround real openings, including the glazed transoms.
  function panel(l,r,z){
   box((l+r)/2,1.96,z,r-l,3.92,.16,wall);
   box((l+r)/2,.07,z,r-l,.14,.194,base);
  }
  function window(l,r,z,n){
   const x=(l+r)/2,b=r-l;
   box(x,.43,z,b,.86,.16,wall);box(x,.069,z,b,.138,.19,base);
   box(x,3.39,z,b,1.06,.16,wall);
   box(x,.855,z,b+.06,.075,.276,'#c2c1b9');
   for(const h of [.916,2.29,2.85])box(x,h,z,b,.062,.102,frame);
   for(let i=0;i<=n;i++)box(l+i*b/n,1.88,z,.056,1.98,.108,frame);
   add(new T.PlaneGeometry(b,1.93).translate(x,1.88,z),'#80adba',glass);
   for(const t of [-1,1])box(x+t*.093,1.58,z+.074,.023,.179,.042,alu,metal);
  }
  const [front,rear]=doors(W);
  panel(0,front-.81,0);panel(front+.81,front+1.17,0);
  panel(rear-1.18,rear-.81,0);panel(rear+.81,W,0);
  window(front+1.17,rear-1.18,0,6);
  panel(0,.78,-D);panel(W-.78,W,-D);
  window(.78,W-.78,-D,9);
  for(const x of [front,rear]){
   for(const t of [-1,1])box(x+t*.77,1.441,0,.08,2.882,.2,frame);
   for(const y of [2.45,2.85])box(x,y,0,1.54,.08,.204,frame);
   box(x,3.405,0,1.62,1.03,.16,wall);
   box(x,2.65,0,1.47,.33,.012,'#77939e',glass);
   // Open leaves against the inside of the jamb, with vision strips.
   const u=x+(x===front?-.74:.74);
   box(u,1.18,-.84,.067,2.36,1.46,'#9da5a5');
   box(u+.038,1.59,-1.078,.018,1.056,.34,frame);
   box(u+.051,1.59,-1.078,.012,.976,.269,'#53707d');
   box(u+.09,1.04,-1.395,.165,.04,.185,alu,metal);
   box(x,3.08,.104,.958,.32,.055,'#31485e');
   add(new T.PlaneGeometry(.94,.299).translate(x,3.08,.134),'#ffffff',sign);
   if(w.side*(w.reverse?-1:1)<0){
    const g=parts.get(sign).at(-1);
    // Mirror the text UVs instead of reversing the face winding.
    for(let i=0;i<4;i++)g.attributes.uv.setX(i,1-g.attributes.uv.getX(i));
   }
  }
  box(.072,1.96,-D/2,.144,3.92,D,wall);
  box(.072,.07,-D/2,.18,.14,D,base);
  box(W/2,-.124,-D/2,W,.24,D,'#b6afa3');
  box(W/2,4.036,(3.6-D)/2,W,.252,D+3.6,'#d9d8cf');
  if(w.wall<0)box(W/2,-.15,1.79,W,.299,3.58,'#b0aea2');
  for(let i=0;i<2;i++){
   const x=(i+.5)*W/2;
   sheet(x,.009,1.79,W/2,3.58,[0,0,1024,608],-Math.PI/2);
   sheet(x,3.899,1.79,W/2,3.58,[0,620,512,312],Math.PI/2);
   for(let j=0;j<3;j++){
    const d=-(j+.5)*D/3;
    sheet(x,.001,d,W/2,D/3,[90,92,800,195],-Math.PI/2);
    sheet(x,3.899,d,W/2,D/3,[0,620,512,312],Math.PI/2);
   }
   const p=i*W/2;
   if(w.wall<0)box(p,1.95,3.43,.53,3.9,.53,'#bdbcb8');
   const z=3.43;
   if(w.wall<0){
    // Facing of the piers visible across the courtyard at 27.5 s.
    sheet(p,1.95,z-.271,.54,3.9,[520,620,149,384],0,Math.PI);
    for(const t of [-1,1])sheet(p+t*.271,1.95,z,.54,3.9,[520,620,149,384],0,t*Math.PI/2);
    box(p,.08,z,.56,.16,.56,base);
   }
   box(p,3.682,1.72,.27,.418,3.47,'#e8e8e3');
   for(const offset of [-1,1]){
    const q=x+offset*W/8;
    add(new T.CylinderGeometry(.179,.179,.046,18).translate(q,3.855,1.62),alu,metal);
    add(new T.CylinderGeometry(.151,.151,.02,18).translate(q,3.824,1.62),'#fff8e8',lit);
    for(const a of [.47,2.84])box(q,3.66,a,.054,.44,.044,'#696d68',metal);
   }
  }
  for(const a of [.47,2.84]){
   box(W/2,3.557,a,W,.167,.35,'#deded7');
   box(W/2,3.464,a,W,.026,.38,'#b4b6b1');
  }
  guard(0,W);
  // Fire equipment, a recessed information case, handle and door closer.
  box(.52,1.37,.083,.522,.854,.025,'#8b9291');
  box(.52,1.37,.099,.48,.812,.013,'#c7cbca');
  box(.52,1.704,.109,.41,.094,.009,'#a34b3e');
  box(.33,1.33,.121,.02,.166,.021,frame);
  box(.5,.364,.105,.477,.173,.049,frame);
  box(.5,.364,.136,.43,.133,.02,'#097057');
  box(.5,.364,.151,.195,.022,.012,'#99ffcc');
  for(const t of [-1,1])box(.5+t*.139,.364,.151,.032,.088,.011,'#99ffcc');
  for(const x of [front,rear]){
   box(x,2.383,.038,.38,.079,.091,alu,metal);
   box(x,2.35,-.16,.068,.057,.38,alu,metal);
  }
  // Front wall, chalk tray, screen, teaching station and paired desks.
  box(.195,1.826,-5.18,.115,2.045,7.62,'#939a98');
  box(.263,1.827,-5.18,.036,1.932,7.51,'#214941');
  box(.299,.815,-5.18,.192,.043,7.62,alu,metal);
  box(.303,3.061,-5.18,.193,.132,3.77,wall);
  box(.316,2.10,-5.18,.036,1.809,3.48,'#e5e8e2');
  box(.323,1.19,-5.18,.047,.042,3.51,frame);
  box(1.38,.526,-5.18,.734,1.04,1.54,'#79604b');
  box(1.38,1.074,-5.18,.86,.064,1.69,wood);
  box(1.56,1.29,-5.48,.077,.36,.56,frame);
  for(const u of desks(W))for(const v of banks){
   box(u,.743,-v,.505,.056,1.71,'#daad75');
   box(u-.195,.549,-v,.041,.315,1.60,wood);
   for(const k of [-1,1]){
    const z=-v+k*.425;
    box(u+.493,.448,z,.401,.057,.663,wood);
    box(u+.698,.74,z,.049,.36,.663,'#b48051');
    const d=-v+k*.732;
    box(u+.23,.043,d,1.01,.074,.057,frame);
    box(u,.376,d,.057,.68,.057,frame);
    box(u+.566,.242,d,.058,.421,.057,frame);
    box(u+.678,.57,d,.047,.31,.046,frame);
   }
  }
  for(const x of [1.12,W*.32,W*.59,W*.86])for(const v of banks){
   box(x,3.65,-v,.059,.49,.056,alu,metal);
   box(x,3.402,-v,.29,.092,1.43,'#bdbfb9');
   for(const t of [-.08,.08])box(x+t,3.34,-v,.087,.039,1.35,'#fffdee',lit);
  }
  const room=finish('教学单元');
  if(w.wall>0){
   const span=w.side===1?79.84/13:56.05/9;
   for(let x=0;x<w.end-start;x+=span){
    sheet(x,1.988,3.074,.6,3.976,[520,620,149,384],0,Math.PI);
    for(const t of [-1,1])sheet(x+t*.302,1.988,3.54,.94,3.976,[520,620,244,384],0,t*Math.PI/2);
    box(x,.08,3.54,.62,.16,.954,base);
   }
  }
  for(let i=0;i<w.count;i++){
   const copy=room.clone();copy.position.x=i*W;copy.name=w.label+' · 教室示意 '+(i+1);
   wing.add(copy);
  }
  box(W*w.count-.067,1.96,-D/2,.134,3.92,D,wall);

  wing.add(finish('廊端与山墙'));
 }
}
