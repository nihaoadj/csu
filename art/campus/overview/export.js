import {T,scene,data,layer,enableLayers} from './core.js';
import {bridgework} from './waterside.js';
import {landscape,water,greenery} from './land.js';
import {buildings} from './architecture.js';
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
window.makeModel=async()=>{
 enableLayers();layer('湖岸与景观');landscape();sports();buildings();layer('桥梁');bridgework();
 layer('地面与道路');greenery();layer('水面');const lake=water();layer('结束');
 lake.material=new T.MeshStandardMaterial({color:'#408f97',roughness:.35,side:T.DoubleSide});
 const model=new T.Scene(),groups=new Map();
 model.name='中南大学 · 潇湘校区';
 model.userData={source:data.credits,localOrigin:data.origin,xOffset:-1000,zOffset:-1000,xPerDegree:data.xPerDegree,zPerDegree:data.zPerDegree,notes:'Metres, X east, Y up, Z south. Approximate geometry only.'};
 // group.add() removes children from scene, so always traverse a snapshot.
 const sourceObjects=scene.children.slice();
 for(let obj of sourceObjects){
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
 exportProps(model,groups);
 model.updateMatrixWorld(true);
 const exporter=new GLTFExporter();exporter.register(writer=>({afterParse(){writer.json.asset.copyright=data.credits}}));
 const glb=await exporter.parseAsync(model,{binary:true});
 const check=await new GLTFLoader().parseAsync(glb,'');
 let meshes=0,triangles=0;
 check.scene.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index||o.geometry.getAttribute('position')).count/3}});
 if(check.scene.children.length!==groups.size||!check.scene.getObjectByName('05_体育馆')||!check.scene.getObjectByName('06_毓秀楼'))throw Error('Model round-trip failed');
 const size=new T.Box3().setFromObject(check.scene).getSize(new T.Vector3());
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([glb],{type:'model/gltf-binary'}));a.download='Xiaoxiang.glb';a.click();
 return {bytes:glb.byteLength,groups:groups.size,meshes,triangles,size}
};
