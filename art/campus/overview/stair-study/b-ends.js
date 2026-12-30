import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {returns,wcDoors,levels} from './b-plan.js';

function plaque(label,color){
 const c=document.createElement('canvas');c.width=512;c.height=160;
 const g=c.getContext('2d');
 g.fillStyle=color;g.fillRect(0,0,512,160);
 g.fillStyle='#fff';g.textAlign='center';g.font='bold 76px Microsoft YaHei';g.fillText(label,256,105,478);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return new T.MeshBasicMaterial({map});
}

export function addEnds(group){
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
 const pane=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false});
 const light=new T.MeshBasicMaterial({vertexColors:true});
 const wall='#eeeae4',steel='#a6b4b5',dark='#404b4f',trim='#d0cfc4',white='#faf9f4';
 const signs=[plaque('男卫生间','#225878'),plaque('女卫生间','#864659')];
 for(const e of returns){
  const root=new T.Group(),parts=new Map();
  group.add(root);root.name=e.name+'连廊及卫生间';root.position.x=e.side*e.end;
  const top=e.north-1.62,bottom=e.south+1.59,center=(top+bottom)/2,len=bottom-top;
  function add(g,c,m=solid){
   const a=new Float32Array(g.attributes.position.count*3),rgb=new T.Color(c);
   for(let i=0;i<a.length;i+=3)rgb.toArray(a,i);
   g.setAttribute('color',new T.BufferAttribute(a,3));
   if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  const box=(d,y,z,w,h,l,c,m)=>add(new T.BoxGeometry(w,h,l).translate(d*e.side,y,z),c,m);
  function sign(mat,d,z,y,width,angle){
   const mesh=new T.Mesh(new T.PlaneGeometry(width,width*.3125),mat);
   mesh.position.set(e.side*d,y,z);mesh.rotation.y=angle;mesh.name='端廊导视';root.add(mesh);
  }
  // Both turns stay clear. The washroom doors are on the outer wall.
  box(1.7,-.128,center,3.4,.24,len,'#99958e');
  box(1.7,3.98,center,3.4,.24,len,wall);
  for(let i=0,n=Math.ceil(len/1.2);i<n;i++){
   const z=top+(i+.5)*len/n;
   for(let j=0;j<3;j++)box((j+.5)*3.4/3,-.004,z,3.4/3-.006,.008,len/n-.006,i%4===1&&j===1?'#b9b7ad':'#ded7c7');
   box(1.7,3.853,z,3.4,.012,.014,'#babbb5');
  }
  for(const d of [.33,3.07])box(d,.002,center,.102,.004,len,'#95958f');
  for(let i=0;i<8;i++){
   const z=top+(i+.5)*len/8;
   box(1.7,3.81,z,.58,.079,.55,steel);
   box(1.7,3.759,z,.52,.032,.49,'#fffce4',light);
  }
  for(const z of [top+.07,bottom-.07]){
   box(1.7,1.94,z,3.4,3.88,.14,wall);box(1.7,.07,z,3.4,.14,.19,dark);
   box(1.7,1.9,z,2.31,.83,.192,'#456675');
   sign(plaque(e.name+'  ·  WC','#456675'),1.7,z+(z<center?.104:-.104),1.9,2.26,z<center?0:Math.PI);
  }
  const railingEnd=e.south-1.62-10.36,span=railingEnd+6.31;
  for(const h of [.15,.89,1.08])box(.065,h,-6.31+span/2,.064,.054,span,steel);
  for(let i=0;i<=7;i++){
   const z=-6.31+span*i/7;
   box(.065,.55,z,.08,1.1,.045,dark);
   if(i<7)box(.065,.53,z+span/14,.012,.72,span/7-.055,'#87acb1',pane);
   if(i%3===0)box(.07,1.93,z,.33,3.86,.32,'#b8b5ae');
  }
  function wallRun(a,b){
   box(3.4,1.94,(a+b)/2,.16,3.88,b-a,wall);
   box(3.4,.071,(a+b)/2,.208,.142,b-a,dark);
  }
  let prev=top;
  for(const [i,z] of wcDoors.entries()){
   wallRun(prev,z-.9);prev=z+.9;
   box(3.4,3.2,z,.16,1.36,1.8,wall);
   for(const k of [-1,1])box(3.4,1.27,z+k*.86,.24,2.54,.09,dark);
   box(3.4,2.52,z,.24,.096,1.8,dark);
   sign(signs[i],3.297,z,2.963,1.66,-e.side*Math.PI/2);
   // Painted lintel, through doorway, tiled common wash area and closed cubicles.
   box(6.04,-.128,z,5.28,.23,4.7,'#90928c');
   box(6.04,3.975,z,5.28,.25,4.7,white);
   for(let u=0;u<9;u++)for(let j=0;j<8;j++)
    box(3.4+(u+.5)*5.28/9,-.0065,z-2.35+(j+.5)*4.7/8,5.28/9-.008,.013,4.7/8-.008,(u+j)%2?'#c5c6c0':'#cfd0ca');
   box(8.61,1.93,z,.14,3.86,4.7,'#e5e7e2');
   for(const k of [-1,1]){
    box(6.03,1.94,z+k*2.31,5.28,3.88,.08,wall);
    box(6.03,.63,z+k*2.244,5.28,1.26,.052,'#aebfbc');
    box(5.99,3.79,z+k*1.08,1.25,.072,.35,'#ffffef',light);
   }
   for(let j=0;j<3;j++){
    const d=5.44+j*1.21;
    box(d,1.155,z-.65,1.194,2.08,.063,'#697f81');
    box(d,1.142,z-.609,1.053,1.993,.038,'#8fa6a5');
    box(d+.37,1.07,z-.549,.067,.18,.078,steel);
    box(d+.37,1.21,z-.549,.052,.04,.08,'#39725d');
    box(d-.587,1.103,z-1.43,.058,2.21,1.64,'#8fa6a5');
   }
   box(6.67,2.22,z-.65,3.68,.082,.091,steel);
   box(8.2,.82,z+1,.74,.11,2.19,'#dadbd4');
   box(8.49,1.76,z+1,.065,1.39,2.18,dark);
   box(8.446,1.76,z+1,.04,1.31,2.09,'#98b6c0');
   for(const k of [.48,1.53]){
    box(8.11,.89,z+k,.48,.057,.76,white);
    box(8.12,.921,z+k,.368,.016,.62,'#adbebd');
    box(8.39,1.006,z+k,.051,.31,.055,steel);
    box(8.285,1.143,z+k,.243,.05,.053,steel);
    box(8.27,.44,z+k,.081,.77,.08,steel);
   }
  }
  wallRun(prev,bottom);
  for(const [m,list] of parts){
   const mesh=new T.Mesh(mergeGeometries(list),m);mesh.name=e.name+'设施';
   mesh.receiveShadow=mesh.castShadow=m===solid;root.add(mesh);
   for(const g of list)g.dispose();
  }
 }
}

export function floorSigns(model,rise){
 for(const f of levels){
  const mat=plaque((f+1)+'F  ·  卫生间','#245665');
  for(const e of returns)for(const z of [e.north,e.south]){
   const board=new T.Mesh(new T.PlaneGeometry(2.09,.653),mat);
   board.name=e.name+'楼层牌';board.rotation.y=-e.side*Math.PI/2;
   board.position.set(e.side*(e.end+3.304),f*rise+1.86,z);model.add(board);
  }
 }
}
