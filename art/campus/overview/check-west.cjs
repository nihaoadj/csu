// Node 24: node check-west.cjs [campus.glb]. All distances in model metres.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../scratch/overview/xiaoxiang.glb'));
const nm=fs.existsSync(path.join(__dirname,'node_modules/three'))?'node_modules':'../../../node_modules';
const load=p=>import(pathToFileURL(path.resolve(__dirname,nm,'three',p)).href);
const fmt=x=>x.toFixed(3);
async function run(){
 const T=await load('build/three.module.js'),{GLTFLoader}=await load('examples/jsm/loaders/GLTFLoader.js');
 const loader=new GLTFLoader().register(()=>({name:'GeometryOnly',loadTexture:()=>Promise.resolve(new T.Texture())}));
 const buf=fs.readFileSync(file);
 const {scene}=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'');
 const {xOffset,zOffset}=scene.userData;
 if(![xOffset,zOffset].every(Number.isFinite))throw Error('Missing campus coordinates');
 scene.position.set(-xOffset,0,-zOffset);scene.updateMatrixWorld(true);
 console.log(file,buf.length+' bytes');
 const v=(...args)=>new T.Vector3(...args),box=(...args)=>new T.Box3(v(...args.slice(0,3)),v(...args.slice(3)));
 const regions=[box(580,-1,1445,773,9,1480),box(260,-6,1157,462,10,1306),box(562,-2,1612,775,7,1658)];
 const faces=[];
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const nearby=b=>regions.some(r=>r.intersectsBox(b));
  if(!nearby(new T.Box3().setFromObject(m)))return;
  const g=m.geometry,p=g.attributes.position,idx=g.index;
  const pt=(a,i)=>a.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m.matrixWorld);
  const a=v(),b=v(),c=v(),bounds=new T.Box3();
  for(let i=0;i<(idx||p).count;i+=3){
   bounds.makeEmpty().expandByPoint(pt(a,i)).expandByPoint(pt(b,i+1)).expandByPoint(pt(c,i+2));
   if(nearby(bounds))faces.push({a:a.clone(),b:b.clone(),c:c.clone(),bounds:bounds.clone(),name:m.name});
  }
 });
 const ray=new T.Ray(v(),v(0,-1,0)),hit=v();
 function hasFloor(pool,x,z,y,eps=.005){
  ray.origin.set(x,10,z);
  return pool.some(({bounds:{min,max},a,b,c})=>x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z&&
   y>=min.y-eps&&y<=max.y+eps&&ray.intersectTriangle(a,b,c,false,hit)&&Math.abs(hit.y-y)<=eps);
 }
 function check(ok,msg){if(!ok)throw Error(msg)}
 function test(label,fn){
  try{console.log('PASS',label,fn())}
  catch(e){console.error('FAIL',label,e.message);process.exitCode=1}
 }
 // Transform the actual triangles into longitudinal/lateral coordinates.
 // Shear each section by its slope to test the whole swept vehicle volume.
 function corridor(name,region,local,world,segments,left,right,height){
  const all=faces.filter(f=>region.intersectsBox(f.bounds));
  const deck=all.filter(f=>f.name.includes(name));
  check(deck.length,'missing '+name);
  const transformed=all.map(f=>{
   const pts=[f.a,f.b,f.c].map(local);
   return {name:f.name,pts,bounds:new T.Box3().setFromPoints(pts)}
  });
  for(const [lo,hi,y,Y] of segments){
   const where=' at '+fmt(lo);
   const range=box(left,Math.min(y,Y)+.05,lo,right,Math.max(y,Y)+height,hi);
   const clear=box(left,.05,lo,right,height,hi);
   const shear=p=>v(p.x,p.y-y-(Y-y)*(p.z-lo)/(hi-lo),p.z);
   for(const f of transformed){
    if(!range.intersectsBox(f.bounds))continue;
    if(clear.intersectsTriangle(new T.Triangle(...f.pts.map(shear))))throw Error(f.name+' blocks clearance'+where+' near '+f.pts.map(p=>p.toArray().map(fmt).join(',')).join(' / '));
   }
   for(let j=0;j<=4;j++)for(let k=0;k<=6;k++){
    const t=(j+.01)/4.02,d=left+(right-left)*k/6;
    const [x,z]=world(d,lo+(hi-lo)*t);
    check(hasFloor(deck,x,z,y+(Y-y)*t),'missing road at '+[x,z].map(fmt));
   }
  }
 }
 const flat=(a,b,h)=>Array.from({length:Math.ceil(b-a)},(_,i)=>[a+i,Math.min(a+i+1,b),h,h]);
 test('外语网络楼西南双幅平桥',()=>{
  check(!faces.some(f=>f.name.includes('跨湖短桥')),'obsolete arch remains');
  const decks=faces.filter(f=>f.name.includes('桥梁')&&regions[0].intersectsBox(f.bounds));
  for(const [x,z,X,Z] of [[770.42,1454.66,583.69,1456.42],[583.82,1470.57,770.99,1469.04]]){
   const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
   const world=(d,u)=>[x+c*u-s*d,z+s*u+c*d];
   const local=p=>v((p.z-z)*c-(p.x-x)*s,p.y,(p.x-x)*c+(p.z-z)*s);
   corridor('桥梁',regions[0],local,world,flat(0,L,1.329),-3.3,3.3,3.5);
   for(let u=.1;u<L;u+=1)for(const side of [-1,1]){
    check(hasFloor(decks,...world(side*4.48,u),1.25),'missing 9 m slab');
    check(!hasFloor(decks,...world(side*4.52,u),1.25),'slab wider than 9 m');
   }
  }
  return 'two separate 9 m slabs, level asphalt at 1.329 m';
 });
 const axis=z=>435.61-(z-1206.19)*13.875/50.685;
 const below=faces.filter(f=>f.name.includes('下穿通道'));
 for(const sign of [-1,1])test(sign<0?'玉带路西洞':'玉带路东洞',()=>{
  corridor('下穿通道',regions[1],p=>v(p.x-axis(p.z),p.y,p.z),(d,z)=>[axis(z)+d,z],flat(1159,1304,.058),4*sign-3,4*sign+3,4.3);
  for(let z=1206.6;z<=1256.5;z+=.5)for(const d of [1,4,7]){
   check(hasFloor(below,axis(z)+sign*d,z,4.51),'missing ceiling at '+z);
  }
  return 'level road at 0.058 m for 145 m, clear span 6 m x 4.3 m';
 });
 test('靳江路上层双幅桥面',()=>{
  const world=(t,s)=>{
   const z=1206.19+t+s*.043;return [axis(z)+s,z];
  };
  const local=p=>{const s=p.x-axis(p.z);return v(p.z-1206.19-s*.043,p.y,s)};
  const h=s=>{const k=Math.min(1,(s+157)/126);return .076+5.12*k*k*(3-2*k)};
  const segments=Array.from({length:42},(_,i)=>{
   const a=-157+i*3;return [a,a+3,h(a),h(a+3)];
  });
  segments.push(...flat(-31,10.3,5.196));
  for(const t of [13.1,26.05])corridor('桥面与路堤',regions[1],local,world,segments,t+.5,t+11.44,4.3);
  return 'both carriageways rise from 0.076 to 5.196 m over the crossing';
 });
 test('玉带路南侧弧形桥',()=>{
  // Recover transverse asphalt edges from exported triangles. An edge is
  // shared by its two neighbouring panels, except at the two landings.
  const pool=faces.filter(f=>regions[2].intersectsBox(f.bounds));
  // Narrow expansion-joint covers also span the road but have tiny area.
  const panels=pool.filter(f=>f.name.includes('南侧弧形桥')&&f.bounds.max.z-f.bounds.min.z>10&&
   new T.Triangle(f.a,f.b,f.c).getArea()>8);
  const edges=new Map();
  for(const {a,b,c} of panels)for(const [p,q] of [[a,b],[b,c],[c,a]]){
   if(Math.abs(p.y-q.y)>.0001||p.distanceTo(q)<12.22||p.distanceTo(q)>13.12)continue;
   const mid=p.clone().lerp(q,.5),key=mid.toArray().map(fmt).join(',');
   if(!edges.has(key))edges.set(key,{mid,side:q.clone().sub(p).normalize().multiplyScalar(Math.sign(q.z-p.z)),count:0});
   edges.get(key).count++;
  }
  const rows=[...edges.values()].sort((a,b)=>a.mid.x-b.mid.x);
  check(rows.length===105,'expected 105 cross sections, got '+rows.length);
  const anchors=[[0,568.04,1621.695,.063],[50,665,1645.12,2.32],[104,770.365,1627.42,.063]];
  for(const [i,x,z,y] of anchors)check(rows[i].mid.distanceTo(v(x,y,z))<.004,'bad anchor '+i);
  let last=0,maxSlope=0,eastSlope=0;
  for(let i=0;i<rows.length;i++){
   const {mid:a,side:u,count}=rows[i];
   check(count===(i===0||i===104?1:2),'deck joint at '+fmt(a.x));
   if(i===104)break;
   const {mid:b,side:w}=rows[i+1];
   const len=Math.hypot(b.x-a.x,b.z-a.z),slope=(b.y-a.y)/len;
   const g=i<50?(a.x-568.04)/96.96:(770.365-a.x)/105.365;
   check(Math.abs(a.y-(.063+2.257*g*g*(3-2*g)))<.002,'wrong height at '+fmt(a.x));
   check(len<2.2&&Math.abs(slope-last)<.003&&Math.abs(slope)<.036&&(i<50?slope>0:slope<0),'abrupt grade at '+fmt(a.x));
   maxSlope=Math.max(maxSlope,Math.abs(slope));
   if(i>=50)eastSlope=Math.max(eastSlope,Math.abs(slope));
   last=slope;
   for(const t of [.01,.25,.5,.75,.99])for(let d=-5.5;d<=5.5;d+=1.1){
    const p=a.clone().addScaledVector(u,d).lerp(b.clone().addScaledVector(w,d),t);
    check(hasFloor(panels,p.x,p.z,p.y),'missing asphalt at '+p.toArray().map(fmt));
   }
   // Test clearance in each panel's tangent frame, including all other
   // mesh groups (trees, retaining walls and the road below).
   const c=(b.x-a.x)/len,s=(b.z-a.z)/len;
   const local=p=>v(c*(p.z-a.z)-s*(p.x-a.x),p.y, c*(p.x-a.x)+s*(p.z-a.z));
   const nearby=box(a.x-6,a.y-.1,a.z-7,a.x+8,a.y+3.7,a.z+7);
   const clear=box(-5.5,.05,-.1,5.5,3.5,len+.1);
   const shear=p=>{const r=local(p);r.y-=a.y+slope*r.z;return r};
   for(const f of pool){
    if(!nearby.intersectsBox(f.bounds))continue;
    check(!clear.intersectsTriangle(new T.Triangle(shear(f.a),shear(f.b),shear(f.c))),f.name+' blocks deck at '+fmt(a.x));
   }
  }
  check(Math.abs(last)<.003,'abrupt east landing');
  return 'west/crest/east 0.063/2.320/0.063 m, max grade '+fmt(maxSlope*100)+'%, east '+fmt(eastSlope*100)+'%';
 });
 const ground=faces.filter(f=>f.name.includes('地面与道路')&&f.name.includes('贴图'));
 test('体育场南侧停车场',()=>{
  const lot=faces.filter(f=>f.name.includes('停车场'));
  const cars=lot.filter(f=>f.bounds.max.y>.15);
  const bays=[[348.5,1174],[357.5,1189],[366.5,1174],[369.5,1174],[372.5,1189],[384.5,1189],[387.5,1174],[393.5,1174],[405.5,1189]];
  let count=0;
  for(const [x,z] of bays){
   const car=cars.filter(({bounds:{min,max}})=>min.x>x-1.44&&max.x<x+1.44&&min.z>z-2.71&&max.z<z+2.71);
   count+=car.length;
   check(car.some(f=>f.bounds.max.y>1.45),'missing car '+[x,z]);
   for(const d of [-1.5,1.5])for(const l of [-2,0,2])check(hasFloor(lot,x+d,z+l,.017),'missing bay line '+[x,z]);
   for(const a of [-1,1])for(const b of [-1,1]){
    const pts=car.flatMap(f=>[f.a,f.b,f.c]).filter(p=>(p.x-x)*a>.7&&(p.z-z)*b>1);
    const low=Math.min(...pts.map(p=>p.y));
    check(Math.abs(low)<.002&&pts.some(p=>p.y===low&&hasFloor(ground,p.x,p.z,low,.002)),'wheel contact '+[x,z,a,b]);
   }
  }
  check(count===cars.length,'vehicle triangles outside marked bays');
  return '9 cars in marked bays, 36 wheel contacts';
 });
}
run().catch(e=>{console.error(e);process.exitCode=2});
