import {hallC} from './stair-study/hall-c.js';
import {cOrigin,cWings,stair,bridges} from './stair-study/c-plan.js';
import {escape,stairProfile} from './stair-study/b-escape.js';
import {wings,start,junction,doors,returns,levels,wcDoors} from './stair-study/b-plan.js';
import {T,scene,data,layer,enableLayers} from './core.js';
import {westSites} from './west-sites.js';
import {bridgework} from './waterside.js';
import {landscape,water,greenery} from './land.js';
import {buildings} from './architecture.js';
import {exteriorDetails} from './exterior-detail.js';
import {hallEnabled,hall,origin} from './stair-study/hall-b.js';
import {exportProps} from './props.js';
import {sports} from './athletics.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// Merge vegetation into two ordinary indexed meshes to avoid importing thousands of objects.
function vegetation(obj){
 const crown=!!obj.instanceColor,raw=crown?new T.IcosahedronGeometry(1,1):new T.CylinderGeometry(.16,.29,1,5,1,true);
 raw.deleteAttribute('normal');raw.deleteAttribute('uv');
 const reduced=mergeVertices(raw),v=reduced.getAttribute('position'),idx=reduced.index.array;
 const pos=new Float32Array(obj.count*v.count*3),faces=new Uint32Array(obj.count*idx.length);
 const rgb=new Uint8Array(pos.length),point=new T.Vector3(),mat=new T.Matrix4(),color=new T.Color('#745d46');
 for(let i=0;i<obj.count;i++){
  obj.getMatrixAt(i,mat);if(crown)obj.getColorAt(i,color);
  for(let j=0;j<v.count;j++){
   point.fromBufferAttribute(v,j);
   if(crown){
    const {x,y,z}=point;
    point.multiplyScalar(1+.117*Math.sin(9*x+7*y+4*z)+.079*Math.cos(12*z+3*x))
   }
   const l=crown?.84+.39*point.y:1,base=(i*v.count+j)*3;
   rgb[base]=color.r*255*l;rgb[base+1]=color.g*255*l;rgb[base+2]=color.b*255*l;
   point.applyMatrix4(mat).toArray(pos,base)
  }
  for(let j=0;j<idx.length;j++)faces[i*idx.length+j]=v.count*i+idx[j]
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
 g.setIndex(new T.BufferAttribute(faces,1));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 mesh.name=crown?'绿化 树冠':'绿化 树干';
 return mesh
}
const bName='03 综合教学楼 B 座';
function attachHall(groups,model){
 // layer() names every direct scene child after its active landmark. Keep
 // the indoor hierarchy intact, parenting its root to the recentered shell.
 const building=groups.get(bName);
 if(!building||!hall)throw Error('Missing B building or atrium');
 const {model:room,route}=hall;
 if(route)route.removeFromParent();
 room.name='B座一至五层';
 room.position.x+=model.userData.xOffset;
 room.position.z+=model.userData.zOffset;
 room.position.sub(building.position);
 room.userData.notes='一楼大厅、两侧梯间、展陈及外廊参照实拍建模，西南安全梯一层接核心区、楼上接西南廊，五楼封顶，梯段尺寸为估测。五层两端回环按用户说明，2–5 楼沿用一楼布局，卫生间分隔、教室数量与尺寸均为示意。';
 building.add(room)
}
function checkHall(scene,offset){
 const building=scene.getObjectByName(bName.replaceAll(' ','_'));
 const room=building?.getObjectByName('B座一至五层');
 if(!room||room.getObjectByName('一楼参观路线'))throw Error('Bad B lobby hierarchy');
 let cabinets=0;
 room.traverse(o=>{if(o.isMesh&&o.name.startsWith('玻璃罩'))cabinets++});
 if(cabinets!==4)throw Error('Expected four glazed exhibit cases, found '+cabinets);
 scene.updateMatrixWorld(true);
 const {first,rise}=hall, x=origin.x+offset.xOffset, z=origin.z+offset.zOffset;
 const point=(u,y,d)=>new T.Vector3(x+u,y,z+d);
 if(room.getWorldPosition(new T.Vector3()).distanceTo(point(0,first,0))>.001)
  throw Error('B lobby shifted relative to entrance');
 // Check both the stair geometry and its surroundings in the decoded GLB.
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),north=new T.Vector3(0,0,-1);
 let samples=0,treads=0;
 function floor(u,y,d,tolerance=.005,bay=null) {
  ray.set(point(u,y+1.6,d),down);
  const hit=ray.intersectObject(building,true)[0];
  if(!hit||Math.abs(hit.distance-1.6)>tolerance)throw Error('Unexpected B floor at '+[u,y,d,hit?.distance]);
  if(bay){
   if(!bay.getObjectById(hit.object.id))throw Error('A slab cuts through the stair at '+[u,y,d]);
   treads++;
  }
  samples++
 }
 function clear(u,from,to){
  for(const h of [.3,1.6,1.95]){
   ray.set(point(u,first+h,from),north);
   if(ray.intersectObject(building,true)[0]?.distance<from-to-.005)
    throw Error('Blocked B lobby approach at '+[u,h,from,to]);
  }
 }
 for(const d of [-7.4,-6,-4.5,-2,0,2,4.5,5,6.7,7,8,9.6])floor(0,first,d,.03);
 for(let i=0;i<18;i++)floor(0,first*(1-i/18),1431.74-origin.z+(i+.5)*.35);
 for(const u of [-.9,0,.9])clear(u,9.7,-7.4);
 for(const s of [-1,1]){
  const bay=room.getObjectByName(s<0?'左侧楼梯':'右侧楼梯');
  if(!bay||!['梯段与平台','不锈钢扶手','梯间玻璃'].every(name=>
   bay.children.some(m=>m.isMesh&&m.name.startsWith(name))))throw Error('Bad B stair hierarchy at '+s);
  // The central hall has two open wells. Probe the void and the floor
  // on the front, back and outer sides of each, clear of the parapet.
  ray.set(point(s*4.75,first+.12,0),down);
  if(ray.intersectObject(building,true)[0]?.distance<.35)throw Error('Sealed B light well at '+s);
  for(const d of [-5.5,5])floor(s*4.75,first,d,.03);
  floor(s*7.8,first,0,.03);
  const up=s*5.75,outer=s*8.55;
  for(const u of [up,outer]){
   clear(u,-6,-9.7);
   for(const d of [-6,-8,-9.55])floor(u,first,d,.03);
  }
  // Each of the three runs has thirteen treads and a fourteenth rise
  // onto the landing. Both outer flights occupy the same footprint.
  for(let j=0;j<13;j++){
   const d=-9.7-.3*(j+.5),t=(j+1)/14;
   floor(up,first+2.15*t,d,.005,bay);
   floor(outer,first-1.525*t,d,.005,bay);
   floor(outer,first+rise-2.15*t,d,.005,bay);
  }
  floor(up,first+2.15,-14.7);
  floor(outer,first+2.15,-14.7);
  floor(outer,first-1.525,-14.7);
  const eye=point(up,first+1.6,-6),target=point(up,first+2.15/14,-9.85);
  ray.set(eye,target.clone().sub(eye).normalize());
  const hit=ray.intersectObject(building,true)[0];
  if(!hit||hit.point.distanceTo(target)>.005)throw Error('First tread obscured at '+up);
 }
 // Test the actual decoded structure at each landing, bend and doorway.
 let corridorRays=0;
 const segments=[];
 const extra=room.getObjectByName('西南安全楼梯');
 if(!extra)throw Error('Missing southwest stair');
 const {core,side,left,right,near,far,back}=escape;
 let escapeRays=0,enclosureRays=0,roofRays=0;
 const roof=extra.getObjectByName('五层封顶');
 if(!roof||roof.material.transparent)throw Error('Missing solid fifth floor roof');
 for(const u of [9.79,10.4,11.28,12.89,14.49,15.98]){
  for(const z of [6.86,7.58,8.48,9.68,11.08,11.88,12.64]){
   ray.set(point(-u,first+4*rise+1.62,z),new T.Vector3(0,1,0));
   const hit=ray.intersectObject(roof)[0];
   if(!hit||Math.abs(hit.distance-1.84)>.01)throw Error('Roof gap at '+[u,z]);
   roofRays++;
  }
 }
 function enclosure(u,z,h,dx,dz,expected,glass=false){
  ray.set(point(-u,h,z),new T.Vector3(dx,0,dz));
  const hit=ray.intersectObject(building,true)[0];
  if(!hit||Math.abs(hit.distance-expected)>.025||!!hit.object.material.transparent!==glass)
   throw Error('Unexpected stair enclosure '+[u,z,h,dx,dz,expected,hit?.distance,hit?.object.name]);
  enclosureRays++;
 }
 function passage(x0,z0,x1,z1,h){
  const dir=new T.Vector3(x1-x0,0,z1-z0),len=dir.length();dir.normalize();
  for(const k of [-.25,0,.25])for(const height of [.29,1.62,2.03]){
   ray.set(point(x0+dir.z*k,h+height,z0-dir.x*k),dir);
   const hit=ray.intersectObject(building,true)[0];
   if(hit&&hit.distance<len-.001)throw Error('Safety stair blocked '+[h,x0,z0,x1,z1,height,k,hit.distance,hit.object.name]);
   escapeRays++;
  }
 }
 for(const w of wings){
  const u=w.side*junction;
  segments.push([0,w.wall<0?-6.18:5.2,u,w.wall<0?-6.18:5.2],
   [u,-6.18,u,w.aisle],[u,w.aisle,w.side*(w.end+1.7),w.aisle]);
  for(let i=0;i<w.count;i++)for(const t of doors(w.width)){
   const x=w.side*(start+w.width*i+t);
   segments.push([x,w.aisle,x,w.wall-2.33]);
  }
 }
 for(const e of returns){
  const u=e.center*e.side;
  segments.push([u,e.north,u,e.south],[e.side*7.72,-6.18,e.side*7.72,5.2]);
  for(const z of wcDoors)segments.push([u,z,e.side*(e.end+7.3),z]);
 }
 for(const f of levels){
  const y=first+rise*f;
  if(!f){
   passage(-core,5.2,-core,near,y);
   passage(-core,near,-right,near,y);
   enclosure(10.4,near,y+1.62,1,0,.63);
   enclosure(14.78,near,y+1.62,-1,0,1.192);
   for(const run of stairProfile(rise)){
    const {u,z0,z1,steps,top}=run;
    for(let j=0;j<steps;j++){
     const d=z0+(z1-z0)*(j+.5)/steps,h=y+run.y+(top-run.y)*(j+1)/steps;
     floor(-u,h,d,.006,extra);
     ray.set(point(-u,h+.04,d),new T.Vector3(0,1,0));
     if(ray.intersectObject(building,true)[0]?.distance<2.01)throw Error('Safety stair headroom '+[u,d,h]);
    }
   }
   for(const dh of [-1.525,rise/3,rise,2*rise,3*rise,4*rise]){
    passage(-left,far,-right,far,y+dh);
    floor(-12,y+dh,far,.005,extra);
    enclosure(11.87,far,y+dh+1.61,0,1,back-far,true);
    enclosure(11.87,far,y+dh+.55,0,1,back-.28-far,true);
    enclosure(12.45,far,y+dh+1.61,0,1,back-.058-far);
    enclosure(14.85,far,y+dh+1.61,0,1,back-.13-far);
   }
   for(const dh of [2*rise/3,1.5*rise,2.5*rise,3.5*rise]){
    passage(-left,near,-right,near,y+dh);
    floor(-12,y+dh,near,.005,extra);
    enclosure(12.43,near,y+dh+1.61,0,-1,near-6.84);
    enclosure(14.78,near,y+dh+1.61,-1,0,1.22);
   }
  }else{
   passage(-18.4,side,-right,side,y);
   floor(-right,y,side,.005,extra);
   if(f===4)enclosure(11.87,far,y+3.09,0,1,back-.32-far);
  }
  if(f){
   for(const s of [-1,1]){
    const bay=room.getObjectByName(s<0?'左侧楼梯':'右侧楼梯');
    for(let j=0;j<13;j++){
     const d=-9.7-.3*(j+.5),t=(j+1)/14;
     floor(s*8.55,y-rise*t/2,d,.005,bay);
     floor(s*5.75,y-rise*(1-t/2),d,.005,bay);
    }
    floor(s*7.18,y-rise/2,-14.6);
   }
  }
  for(const [a,b,c,d] of segments){
  const dir=new T.Vector3(c-a,0,d-b),length=dir.length();dir.normalize();
  for(const k of [-.55,0,.55]){
   const u=a+k*dir.z,w=b-k*dir.x;
   for(const h of [.3,1.6,2]){
    ray.set(point(u,y+h,w),dir);
    const hit=ray.intersectObject(building,true)[0];
    if(hit&&hit.distance<length)throw Error('B gallery blocked '+[f+1,u,w,h,hit.object.name,hit.distance]);
    corridorRays++;
   }
  }
  for(let i=0;i<length;i+=1.43)floor(a+i*dir.x,y,b+i*dir.z,.03);
  }
 }
 return {floorSamples:samples,treads,cabinets,doorRays:9,treadSightlines:2,corridorRays,escapeRays,enclosureRays,roofRays,origin:room.getWorldPosition(new T.Vector3())}
}
const cName='03 综合教学楼 C 座';
function attachC(groups,model){
 const building=groups.get(cName),room=hallC.model;
 room.position.x+=model.userData.xOffset;room.position.z+=model.userData.zOffset;
 room.position.sub(building.position);building.add(room);
 room.name='C座一至五层';
 room.userData.notes='VID20261230111225，北门、连廊与楼梯厅参考实拍。上层、教室及楼梯尺寸按楼体推定。';
}
function checkC(scene,offset){
 const c=scene.getObjectByName(cName.replaceAll(' ','_')),b=scene.getObjectByName(bName.replaceAll(' ','_'));
 const room=c?.getObjectByName('C座一至五层');
 if(!room)throw Error('C hall missing from GLB');
 const {first,rise}=hallC;
 const point=(x,y,z)=>new T.Vector3(cOrigin.x+offset.xOffset+x,y,cOrigin.z+offset.zOffset+z);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 let floors=0,rays=0;
 function floor(x,z,y,targets=[c]){
  ray.set(point(x,y+1.58,z),down);
  const hit=ray.intersectObjects(targets,true)[0];
  if(!hit||Math.abs(hit.distance-1.58)>.026)throw Error('C deck '+[x,z,y,hit?.distance,hit?.object.name]);
  floors++;
 }
 function path(x,z,X,Z,y,targets=[c]){
  const d=new T.Vector3(X-x,0,Z-z),l=d.length();d.normalize();
  for(const t of [.36,1.62,2.05])for(const k of [-.22,.22]){
   ray.set(point(x+d.z*k,y+t,z-d.x*k),d);
   const hit=ray.intersectObjects(targets,true)[0];
   if(hit&&hit.distance<l-.005)throw Error('C passage '+[x,z,X,Z,y,k,t,hit.distance,hit.object.name]);
   rays++;
  }
 }
 for(const s of [-1,1]){
  path(s*6,-5.16,s*6,6.2,first);
  for(let j=0;j<18;j++)floor(s*6,-5.2-(j+.5)*.35,first*(1-j/18));
 }
 for(const f of levels){
  const h=first+rise*f;
  path(-87,-1.91,94,-1.91,h);
  path(0,6.1,0,13.6,h);floor(0,13.6,h);
  for(const w of cWings){
   const s=w.side;
   path(s*6,-1.91,s*6,6.1,h);path(s*6,6.1,0,6.1,h);
   path(s*stair.center,-1.91,s*stair.center,1.12,h);
   path(s*stair.down,1.12,s*stair.up,1.12,h);
   for(let i=0;i<w.count;i++)for(const a of doors(w.width)){
    const x=s*(start+w.width*i+a);
    path(x,-1.91,x,1.16,h);floor(x,1,h);
   }
   if(f===4)continue;
   path(s*stair.up,stair.half,s*stair.down,stair.half,h+rise/2);
   for(let j=0;j<stair.steps;j++){
    const z=stair.front+(stair.turn-stair.front)*(j+.5)/stair.steps;
    floor(s*stair.up,z,h+rise*(j+1)/24);
    floor(s*stair.down,z,h+rise*(1-j/24));
   }
  }
 }
 const spans=scene.children.filter(o=>o.name.includes('B-C'));
 if(spans.length!==2)throw Error('Missing B-C bridges '+spans.length);
 for(const {x,b:end} of bridges){
  const targets=[c,b,...spans];
  path(x,-1.88,x,end-66,first+rise,targets);
  for(let z=-2;z>end-66;z-=.56)floor(x,z,first+rise,targets);
 }
 return {floors,rays,bridges:spans.length};
}
window.makeModel=async()=>{
 enableLayers();layer('湖岸与景观');landscape();sports();buildings();
 if(hallEnabled){layer('综合教学楼 B、C 座入口铺装');exteriorDetails()}
 layer('桥梁');bridgework();westSites();
 layer('地面与道路');greenery();layer('水面');const lake=water();layer('结束');
 lake.material=new T.MeshStandardMaterial({color:'#408f97',roughness:.35,side:T.DoubleSide});
 const model=new T.Scene(),groups=new Map();
 model.name='中南大学 · 潇湘校区';
 model.userData={source:data.credits,localOrigin:data.origin,xOffset:-1000,zOffset:-1000,xPerDegree:data.xPerDegree,zPerDegree:data.zPerDegree,notes:'Metres, X east, Y up, Z south. Approximate geometry only.'};
 // group.add() removes children from scene, so always traverse a snapshot.
 const sourceObjects=scene.children.slice();
 for(let obj of sourceObjects){
  if(hallEnabled&&(obj===hall.model||obj===hall.lights||obj===hallC.model||obj===hallC.lights))continue;
  if(['周边建筑','远景占位'].includes(obj.name))throw Error('Unexpected exterior geometry');
  if(obj.isInstancedMesh)obj=vegetation(obj);
  if(obj.material.isMeshLambertMaterial){
   const {color,map,alphaTest,side}=obj.material;
   obj.material=new T.MeshStandardMaterial({color,map,alphaTest,side,roughness:.93})
  }
  if(!obj.material.map){
   obj.geometry.deleteAttribute('uv')
  }else{
   const map=obj.material.map,src=map.image;
   const w=T.MathUtils.ceilPowerOfTwo(src.width),h=T.MathUtils.ceilPowerOfTwo(src.height);
   if(w!==src.width||h!==src.height){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    c.getContext('2d').drawImage(src,0,0,w,h);map.image=c;map.needsUpdate=true
   }
  }
  if(!groups.has(obj.name)){
   const group=new T.Group();group.name=obj.name;groups.set(obj.name,group);model.add(group)
  }
  const group=groups.get(obj.name);
  obj.name=group.name+' '+(obj.material.transparent?(obj.material.map?'标识':'玻璃'):obj.material.map?'贴图':'结构')+' '+(group.children.length+1);
  obj.position.x-=1000;obj.position.z-=1000;
  if(!obj.geometry.index&&obj.geometry.attributes.position.count>256)obj.geometry=mergeVertices(obj.geometry);
  group.add(obj)
 }
 for(let group of model.children){
  const center=new T.Box3().setFromObject(group).getCenter(new T.Vector3());center.y=0;
  group.position.copy(center);
  for(const o of group.children){
   o.position.sub(center);
   if(o.quaternion.w===1&&o.geometry.attributes.position.count>12){
    o.geometry.translate(...o.position.toArray());o.position.setScalar(0)
   }
  }
 }
 if(hallEnabled){attachHall(groups,model);attachC(groups,model)}
 exportProps(model,groups);
 model.updateMatrixWorld(true);
 const exporter=new GLTFExporter();exporter.register(writer=>({afterParse(){writer.json.asset.copyright=data.credits}}));
 const glb=await exporter.parseAsync(model,{binary:true});
 const check=await new GLTFLoader().parseAsync(glb,'');
 let meshes=0,triangles=0;
 check.scene.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index||o.geometry.getAttribute('position')).count/3}});
 if(check.scene.children.length!==groups.size||!check.scene.getObjectByName('05_体育馆')||!check.scene.getObjectByName('06_毓秀楼'))throw Error('Model round-trip failed');
 const size=new T.Box3().setFromObject(check.scene).getSize(new T.Vector3());
 const report=hallEnabled?{cHall:checkC(check.scene,model.userData),atrium:checkHall(check.scene,model.userData)}:{};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([glb],{type:'model/gltf-binary'}));a.download='Xiaoxiang.glb';a.click();
 return {bytes:glb.byteLength,groups:groups.size,meshes,triangles,size,...report}
};
