import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {T,scene,surface,map,v} from './core.js'

// Use the trunk reference frame (local height = 1) so forks stay attached
// even when the crown instance is tilted.
function forks(count){
 const parts=[],Y=v(0,1,0)
 function limb(a,b,r,t){
  const dir=b.clone().sub(a),m=a.clone().lerp(b,.5)
  const geo=new T.CylinderGeometry(t,r,dir.length(),8,1,true)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  geo.translate(m.x,m.y,m.z);parts.push(geo)
 }
 for(let i=0;i<6;i++){
  const a=i*2.4,pt=(r,h,t=0)=>v(r*Math.sin(a+t),h,r*Math.cos(a+t))
  limb(pt(.145,.34),pt(.67,.045),.148,.043)
  const low=pt(.024,2.17+i*.23),bend=pt(.62,3.07+i*.21,.21)
  limb(low,bend,.119,.091)
  limb(bend,pt(1.68,4.46+i*.22),.092,.04)
  limb(bend,pt(1.05,4.52+i*.24,.71),.074,.026)
 }
 const geo=mergeGeometries(parts)
 for(const part of parts)part.dispose()
 const obj=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:'#735940',roughness:.94}),count)
 obj.frustumCulled=false;obj.receiveShadow=true;obj.count=0;scene.add(obj)
 return obj
}

// Grow leaf clusters on the same lobes as the solid canopy. Only the viewer
// needs these alpha-cut twigs. The static export keeps its simplified trees.
export function nearbyFoliage(){
 const crowns=scene.children.find(o=>o.isInstancedMesh&&o.instanceColor)
 if(!crowns)return ()=>{}
 let seed=1397
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const c=surface(512)
 function leaf(x,y,angle,len,w){
  c.save();c.translate(x,y);c.rotate(angle)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w,-len*.48,0,-len)
  c.quadraticCurveTo(-w,-len*.38,0,0)
  c.fillStyle=['#c8d8a1','#f6f4c7','#adbf88','#e2eba9','#9fb786'][Math.floor(rand()*5)]
  c.fill();c.lineWidth=1.1;c.strokeStyle='#788d546a';c.beginPath();c.moveTo(0,0);c.lineTo(0,-len*.8);c.stroke();c.restore()
 }
 function twig(x,y,a,L,w,k){
  const X=x+L*Math.sin(a),Y=y-L*Math.cos(a)
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='#78643e';c.lineWidth=w;c.stroke()
  for(let j=1;j<=6;j++){
   const t=j/6,b=a+(j%2?1:-1)*(.48+rand()*.61)
   const u=x+(X-x)*t,r=y+(Y-y)*t
   if(k>0&&j>1)twig(u,r,b,L*(.34+.24*rand()),w*.59,k-1)
   else leaf(u,r,b,24+rand()*32,13+rand()*17)
  }
  leaf(X,Y,a,47,23)
 }
 for(const a of [-.85,-.48,.04,.51,.91])twig(255,463,a,225+rand()*64,5,2)
 const tex=map(c,false);tex.anisotropy=4
 const {position,normal}=crowns.geometry.attributes
 const p=[],colors=[],uv=[],normals=[],idx=[]
 for(let i=0;i<position.count;i+=3){
  const at=v(0,0,0),dir=v(0,0,0)
  for(let j=0;j<3;j++){
   at.add(v().fromBufferAttribute(position,i+j));dir.add(v().fromBufferAttribute(normal,i+j))
  }
  at.multiplyScalar(1/3);dir.normalize()
  if(at.dot(dir)<.25)continue
  const axis=dir.clone().cross(v(rand()-.5,rand()-.5,rand()-.5)).normalize()
  const len=.32+.22*rand(),across=dir.clone().cross(axis).normalize()
  const K=p.length/3,light=.83+at.y*.27+.4*rand()
  for(const [u,h] of [[0,0],[1,0],[1,1],[0,1]]){
   const point=at.clone().addScaledVector(dir,(h-.29)*len*.76).addScaledVector(axis,(u-.5)*len)
     .addScaledVector(across,(h-.5)*len*.52)
   p.push(...point.toArray());uv.push(u,h);normals.push(...dir.toArray())
   colors.push(light*(.86+.48*h),light*(.9+.4*h),light*(1+.14*h))
  }
  idx.push(K,K+1,K+2,K,K+2,K+3)
 }
 const geom=new T.BufferGeometry()
 for(const [key,arr,n] of [['position',p,3],['color',colors,3],['normal',normals,3],['uv',uv,2]])geom.setAttribute(key,new T.Float32BufferAttribute(arr,n))
 geom.setIndex(idx)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tex,alphaTest:.34})
 // Use a lobe's outward normal on both sides of a twig.
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying float fadeLeaves;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fadeLeaves=1.-smoothstep(70.,128.,distance(cameraPosition,instanceMatrix[3].xyz));
  `)
  s.fragmentShader='varying float fadeLeaves;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=fadeLeaves;\n#include <alphatest_fragment>')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
 }
 const branches=forks(crowns.count)
 const layer=new T.InstancedMesh(geom,mat,crowns.count)
 layer.frustumCulled=false;layer.receiveShadow=true;layer.count=0;scene.add(layer)
 const matrix=new T.Matrix4(),color=new T.Color(),point=v(),last=v(0,1e6,0)
 return (cam,level)=>{
  if(!level){layer.visible=branches.visible=false;return}
  if(layer.visible&&last.distanceToSquared(cam.position)<4)return
  last.copy(cam.position);layer.visible=branches.visible=true;layer.count=branches.count=0
  const src=crowns.instanceMatrix.array
  for(let i=0;i<crowns.count;i++){
   point.fromArray(src,i*16+12)
   if(cam.position.distanceToSquared(point)>130*130)continue
   crowns.getMatrixAt(i,matrix);crowns.getColorAt(i,color)
   layer.setMatrixAt(layer.count,matrix);layer.setColorAt(layer.count++,color)
   const h=point.y/.638,scale=Math.min(1.25,h/10)
   matrix.makeRotationY(2.4*i);matrix.scale(v(scale,h/10,scale))
   matrix.setPosition(point.x,0,point.z);branches.setMatrixAt(branches.count++,matrix)
  }
  layer.instanceMatrix.needsUpdate=branches.instanceMatrix.needsUpdate=true
  if(layer.instanceColor)layer.instanceColor.needsUpdate=true
 }
}
