const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const nm=path.resolve(__dirname,'../../../../node_modules'),{chromium}=require(nm+'/playwright'),{pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'../../../scratch/overview/C'),url=pathToFileURL(path.resolve(__dirname,'../../../../public/assets/campus/xiaoxiang/overview/index.html')).href+'#hall-c-1';
async function test(){
 const {cStops}=await import('./c-views.js'),{cHeight,cWings,stair,crossing,bridges}=await import('./c-plan.js');
 const first=3.05,r=4.3;
 let count=0;
 function walk(points){
  let [x,z,y]=points[0];
  for(const [X,Z,Y] of [...points,...points.slice(0,-1).reverse()]){
   const l=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.055)),a=x,b=z;
   for(let j=1;j<=l;j++){
    x=a+(X-a)*j/l;z=b+(Z-b)*j/l;
    const h=cHeight(x,z,y,first,r);
    assert(h!==null&&Math.abs(h-y)<.19,'Blocked '+[x,z,y,h]);y=h;count++;
   }
   assert(Math.abs(y-Y)<.01,'Height '+[x,z,y,Y]);
  }
 }
 for(const s of [-1,1]){
  const a=s*stair.center,b=s*stair.up,c=s*stair.down;
  const route=[[s*6,-16,0],[s*6,-1.88,first],[a,-1.88,first]];
  for(let f=0;f<5;f++){
   const y=first+r*f;
   walk([[s*6,-1.88,y],[s*6,6,y],[0,6,y],[0,13.4,y]]);
   if(f<4)route.push([a,1,y],[b,1,y],[b,6.23,y+r/2],[c,6.23,y+r/2],[c,1,y+r],[a,1,y+r],[a,-1.88,y+r]);
   for(const [x,z] of [[0,2],[a,3],[s*10,4],[0,16],[s*6,-6.9]])if(f||z>0)assert.equal(cHeight(x,z,y,first,r),null);
  }
  walk(route);
 }
 for(const w of cWings)for(let f=0;f<5;f++){
  const y=first+f*r,p=[[0,-1.87,y]];
  for(let j=0;j<w.count;j++){
   const a=w.side*(20.64+w.width*j+1.92),b=w.side*(20.64+w.width*(j+1)-1.6);
   p.push([a,-1.87,y],[a,1.01,y],[b,1.01,y],[b,-1.87,y]);
  }
  walk(p);
 }
 for(const b of bridges){
  walk([[b.x,-2,7.35],[b.x,b.b-65.08,7.35]]);
  assert(crossing(false,b.x+.2,b.b-.64,7.35,first,r));assert(crossing(true,b.x,b.b-65.08,7.35,first,r));
 }
 console.log('C movement samples',count);
 fs.mkdirSync(dir,{recursive:true});
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...(fs.existsSync(edge)?{executablePath:edge}:{}),args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  let errors=[];p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}});p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  async function ready(id){
   await p.waitForTimeout(260);
   if(errors.length)throw Error(errors.join());
   await p.waitForSelector('#scene[data-quality="still"][aria-busy="false"]'+(id?'[data-view="'+id+'"]':''),{timeout:32000});
  }
  async function shot(name){
   const buf=await p.screenshot({path:path.join(dir,name+'.jpg'),quality:94});
   console.log(name,buf.length);assert(buf.length>20000);
  }
  await p.goto(url);await ready('1');assert.equal(await p.getAttribute('#scene','data-building'),'C');
  for(const id of ['1','stair','east','west','outside','gate','guide','south','court','room','bridge','aisle','rotunda','drink','weststair','gateEast']){
   const f=cStops[id][1]+1;
   await p.evaluate(h=>location.hash=h,'hall-c-'+id+'-'+f);
   await ready(id);await shot(cStops[id][0]);
  }
  for(const f of [2,3,4,5]){await p.click('[data-floor="'+f+'"]');await ready();assert.equal(await p.getAttribute('#scene','data-floor'),String(f))}
  await p.click('[data-hall="stair"]');await ready('stair');await shot('5F东楼梯');
  await p.click('#otherHall');await ready('1');assert.equal(await p.getAttribute('#scene','data-building'),'B');
  await p.keyboard.press('c');await ready('1');assert.equal(await p.getAttribute('#scene','data-building'),'C');
  await p.setViewportSize({width:390,height:844});await ready();await shot('手机门厅');
  await p.click('[data-hall="bridge"]');await ready('bridge');
  await p.keyboard.down('Shift');await p.keyboard.down('w');
  await p.waitForSelector('#scene[data-building="B"]',{timeout:75000});
  await p.keyboard.up('w');await p.keyboard.down('s');
  await p.waitForSelector('#scene[data-building="C"]',{timeout:15000});
  await p.waitForSelector('#scene[data-hall="东楼梯厅"]',{timeout:75000});
  await p.keyboard.up('s');await p.keyboard.up('Shift');
  console.log('C–B–C keyboard crossing OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
