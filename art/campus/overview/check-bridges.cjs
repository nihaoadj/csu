// Run from any directory with Node 24. Geometry check only; no browser or physics engine.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../scratch/overview');
const model=path.resolve(process.argv[2]||path.join(root,'xiaoxiang.glb'));
const y=7.35, margin=1.5;
const spans=[
 ['A-B','西',1035.45,1378.24,1392.5],['A-B','东',1164.5,1374.12,1392.5],
 ['B-C','西',1074.6,1439.05,1482.6],['B-C','东',1111,1436.98,1482.11],
 ['C-D','西',1076.3,1497.2,1517.5],['C-D','东',1109.7,1497.2,1517.5]
];
const roads=JSON.parse(fs.readFileSync(path.join(__dirname,'terrain.json'),'utf8')).roads
 .filter(([id])=>[382863577,382863584,382863596,382863597].includes(id));
const fmt=n=>Number(n.toFixed(3));
async function run(){
 const {pathToFileURL}=require('node:url');
 const nm=fs.existsSync(path.join(__dirname,'node_modules/three'))?path.join(__dirname,'node_modules'):path.resolve(__dirname,'../../../node_modules');
 const load=p=>import(pathToFileURL(path.join(nm,'three',p)).href);
 const T=await load('build/three.module.js'),{GLTFLoader}=await load('examples/jsm/loaders/GLTFLoader.js');
 // Texture decoding is unnecessary for checking triangles, including transparent panes.
 const loader=new GLTFLoader().register(()=>({name:'GeometryOnly',loadTexture:()=>Promise.resolve(new T.Texture())}));
 const src=fs.readFileSync(model);
 const {scene}=await loader.parseAsync(src.buffer.slice(src.byteOffset,src.byteOffset+src.byteLength),'');
 const {xOffset,zOffset}=scene.userData;
 if(![xOffset,zOffset].every(Number.isFinite))throw Error('Missing campus coordinates');
 scene.position.set(-xOffset,0,-zOffset);scene.updateMatrixWorld(true);
 const v=(...a)=>new T.Vector3(...a),box=(x0,y0,z0,x1,y1,z1)=>new T.Box3(v(x0,y0,z0),v(x1,y1,z1));
 const zone=box(1030,-.1,1370,1170,12,1522);
 const faces=[];
 scene.traverse(m=>{
  if(!m.isMesh||!zone.intersectsBox(new T.Box3().setFromObject(m)))return;
  const g=m.geometry,p=g.attributes.position,idx=g.index;
  const pts=Array.from({length:p.count},(_,i)=>v().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));
  const pt=i=>pts[idx?idx.getX(i):i];
  for(let i=0;i<(idx||p).count;i+=3){
   const tri=new T.Triangle(pt(i),pt(i+1),pt(i+2)),bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
   if(zone.intersectsBox(bounds))faces.push({tri,bounds,mesh:m.name,group:m.parent.name,id:i/3})
  }
 });
 console.log(model,fs.statSync(model).mtime.toISOString(),src.length+' bytes');
 console.log('Geometry only. World coordinates in metres. Clear width 2.8, height 2.3. Landings extend 1.5 past both thresholds.');
 let failed=0;
 for(const [pair,side,x,a,b] of spans){
  const name='03_'+pair+'_'+side+'天桥';
  const region=box(x-2.5,-.1,a-2,x+2.5,11.9,b+2);
  const local=faces.filter(f=>region.intersectsBox(f.bounds));
  const own=local.filter(f=>f.group===name);
  const issues=[];
  if(!own.length)issues.push('missing bridge group '+name);
  const hits=(q,pool=local)=>pool.filter(f=>q.intersectsBox(f.bounds)&&q.intersectsTriangle(f.tri));
  const summary=f=>f.mesh+' #'+f.id+' z='+[fmt(f.bounds.min.z),fmt(f.bounds.max.z)].join('..');
  // Sweep the entire headroom box, not just a ray down its centre.
  for(const [label,L,R] of [['north',a-margin,a+.25],['span',a+.25,b-.25],['south',b-.25,b+margin]]){
   const obstacles=hits(box(x-1.4,y+.025,L,x+1.4,y+2.3,R));
   if(obstacles.length)issues.push(label+' obstructed: '+obstacles.length+' triangles, '+[...new Set(obstacles.map(summary))].slice(0,3).join(' | '))
  }
  // Union exact z-intervals from horizontal triangles sliced along 13 longitudinal tracks.
  const horizontal=local.filter(({bounds:{min,max}})=>min.y>=y-.005&&max.y<=y+.016&&max.y-min.y<.001);
  function gap(X,L,R,pool){
   const ranges=[];
   for(const {tri:{a,b,c}} of pool){
    const cuts=[];
    for(const [p,q] of [[a,b],[b,c],[c,a]]){
     if((p.x<=X&&X<q.x)||(q.x<=X&&X<p.x))cuts.push(p.z+(q.z-p.z)*(X-p.x)/(q.x-p.x))
    }
    if(cuts.length>1)ranges.push([Math.min(...cuts),Math.max(...cuts)])
   }
   let end=L;
   for(const [u,w] of ranges.sort((r,s)=>r[0]-s[0])){
    if(end>=R-.002)return null;
    if(u>end+.002)return [end,Math.min(u,R)];
    end=Math.max(w,end)
   }
   return end<R-.002?[end,R]:null
  }
  const tracks=[];
  for(let i=-6;i<=6;i++){
   const X=x+i*.24,g=gap(X,a-margin,b+margin,horizontal);
   if(g)tracks.push([X,...g].map(fmt))
  }
  if(tracks.length)issues.push('deck gaps on '+tracks.length+'/13 tracks [x,z0,z1] '+JSON.stringify(tracks.slice(0,2)));
  for(const s of [-1,1])if(gap(x+s*1.83,a,b,horizontal.filter(f=>f.group===name)))issues.push('outer deck missing '+s);
  const feet=own.filter(f=>f.bounds.max.y<.9);
  let laneGap=Infinity,missing=0;
  const pads=pair==='B-C'?[1441.27,1453.52,1461.81,1474.75]:[];
  if(!pads.length&&own.some(f=>f.bounds.min.y<6.2))issues.push('low geometry under short span');
  for(const z of pads)for(const s of [-1,1]){
   const X=x+s*1.52;
   const base=hits(box(X-.32,0,z-1.47,X+.32,.32,z+1.47),feet);
   if(!base.length||Math.min(...base.map(f=>f.bounds.min.y))>.03)issues.push('missing ground contact '+X+','+z);
   const cap=hits(box(X-.18,6.8,z-1.2,X+.18,7,z+1.2),own);
   if(!cap.some(f=>f.bounds.min.y<6.85&&f.bounds.max.y>=6.959))issues.push('missing bearing '+X+','+z);
   for(const dz of [-1.08,-.37,.37,1.08]){
    const Z=z+dz;
    const leg=hits(box(X-.13,.25,Z-.13,X+.13,.55,Z+.13),own).filter(f=>f.bounds.max.y>6);
    const top=hits(box(X-.04,.23,Z-.04,X+.04,.5,Z+.04),feet);
    if(!leg.length||!top.length||Math.min(...leg.map(f=>f.bounds.min.y))>Math.max(...top.map(f=>f.bounds.max.y))+.004)missing++
   }
  }
  if(missing)issues.push(missing+' unsupported or missing trestle legs');
  for(const {tri} of own){
   for(const p of [tri.a,tri.b,tri.c]){
    if(p.y>1)continue;
    for(const [,type,,points] of roads){
     for(let j=1;j<points.length;j++){
      const [u,w]=points[j-1],dx=points[j][0]-u,dz=points[j][1]-w;
      const t=Math.max(0,Math.min(1,((p.x-u)*dx+(p.z-w)*dz)/(dx*dx+dz*dz)));
      laneGap=Math.min(laneGap,Math.hypot(p.x-u-dx*t,p.z-w-dz*t)-(type==='service'?2.5:3.5))
     }
    }
   }
  }
  if(laneGap<0)issues.push('foot enters vehicle lane');
  if(issues.length)failed++;
  console.log(issues.length?'FAIL':'PASS',name,'x='+x,'z='+a+'..'+b,'triangles='+own.length,'foot/road gap='+ (Number.isFinite(laneGap)?fmt(laneGap):'n/a'));
  for(const issue of issues)console.log('  '+issue)
 }
 console.log((6-failed)+'/6 passed');
 if(failed)process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=2});
