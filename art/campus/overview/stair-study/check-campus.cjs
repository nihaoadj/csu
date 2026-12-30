// Run after node build.cjs.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),nm=path.resolve(__dirname,'../../../../node_modules');
const {chromium}=require(nm+'/playwright'),{rolldown}=require(nm+'/rolldown');
const root=path.resolve(__dirname,'../../../../public/assets/campus/xiaoxiang/overview/'),dir=path.resolve(__dirname,'../../../scratch/overview/B');
async function main(){
 const bundle=await rolldown({input:path.join(__dirname,'tour.js'),resolve:{modules:[nm,'node_modules']}});
 const {output}=await bundle.generate({format:'iife',name:'hallTest'});
 await bundle.close();
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const b=await chromium.launch({...(fs.existsSync(edge)?{executablePath:edge}:{}),args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addScriptTag({content:output[0].code});
  console.log(await p.evaluate(()=>{
   const f=3.05,r=4.3, points=[[0,23,0],[0,9.8,f],[0,5.85,f],[0,-6.18,f]];
   const outAndBack=route=>points.push(...route,...route.slice(0,-1).reverse(),points.at(-1));
   outAndBack([[18.15,-6.18,f],[18.15,13.4,f],[88.9,13.4,f]]);
   if(hallTest.walkHeight(-14.82,6.04,f,f,r)!==null)throw Error('Walk through cooler');
   for(const s of [-1,1])for(const z of [4.92,-6.31,0]){
    if(hallTest.walkHeight(20.42*s,z,f,f,r)!==null)throw Error('Through railing');
   }
   for(const [s,wall,end,count] of [[-1,-9.52,70,4],[1,-9.52,93,6],[-1,13.91,70,4],[1,11.84,93,6]]){
    const aisle=wall+1.62,w=(end-20.64)/count,z=wall<0?-6.18:5.2;
    const path=[[0,z,f],[s*18.2,z,f],[s*18.2,aisle,f]];
    for(let i=0;i<count;i++){
     const a=s*(20.64+i*w+1.92),b=s*(20.64+(i+1)*w-1.6);
     path.push([a,aisle,f],[a,wall-.91,f],[b,wall-.91,f],[b,aisle,f]);
     for(const [x,d] of [[a+s*2,wall],[a+s*1.42,wall-2.45],[a,wall+3.1],[a,wall-10.4]]){
      if(hallTest.walkHeight(x,d,f,f,r)!==null)throw Error('Walkable classroom obstacle '+[x,d]);
     }
    }
    path.push([s*(end-.65),aisle,f]);outAndBack(path);
   }
   for(const s of [-1,1]){
    const up=s*5.75,outer=s*8.55;
    outAndBack([[up,-6.18,f],[up,-14.64,f+r/2],[outer,-14.64,f+r/2],[outer,-6.18,f+r]]);
    outAndBack([[outer,-6.18,f],[outer,-14.64,f-1.525]]);
    outAndBack([[s*11.5,-6.18,f],[s*11.5,-7.75,f]]);
    outAndBack([[s*7.72,-6.18,f],[s*7.72,4.85,f],[0,4.85,f]]);
    for(const [a,d] of [[2.58,1.75],[4.7,0],[0,-8.25],[3.12,-10.1],[1.78,8.2],[7.1,-10.2]]){
     if(hallTest.walkHeight(s*a,d,f,f,r)!==null)throw Error('Walkable obstacle '+[s*a,d]);
    }
   }
   for(const s of [-1,1]){
    const circuit=[],u=s*(s<0?71.7:94.7),south=s<0?15.53:13.46;
    for(let i=0;i<5;i++){
     const h=f+i*r;
     if(i) circuit.push([s*5.75,-6.18,h-r],[s*5.75,-14.6,h-r/2],[s*8.55,-14.6,h-r/2],[s*8.55,-6.18,h]);
     circuit.push([s*18.2,-6.18,h],[s*18.2,-7.9,h],[u,-7.9,h]);
     for(const d of [-3.25,1.45])circuit.push([u,d,h],[u+5.4*s,d,h],[u,d,h]);
     circuit.push([u,south,h],[s*18.2,south,h],[s*18.2,5.2,h],[s*7.72,5.2,h],[s*7.72,-6.18,h],[0,-6.18,h]);
     for(const [a,d] of [[u+s*1.7,0],[u+s*5,-4.2],[u-s*1.64,-2],...(i?[[0,0],[0,7.2]]:[])]){
      if(hallTest.walkHeight(a,d,h,f,r)!==null)throw Error('Walkable obstacle '+[a,d,h]);
     }
    }
    outAndBack(circuit);
   }
   // Core door, lower window, first three runs, then pairs up to 5F.
   const start=[[0,5.2,f],[-11.5,5.2,f],[-11.5,7.63,f]];
   outAndBack([...start,[-11.5,11.88,f-1.525]]);
   const escapePath=[...start,[-14.49,7.63,f],[-14.49,11.88,f+r/3]];
   for(let i=1;i<=4;i++){
    const h=f+i*r,prev=i===1?f+r/3:h-r,mid=i===1?f+2*r/3:h-r/2;
    escapePath.push([-11.28,11.88,prev],[-11.28,7.58,mid],[-14.49,7.58,mid],[-14.49,11.88,h],
     [-18.2,11.91,h],[-18.2,15.53,h],[-24.44,15.53,h],[-18.2,15.53,h],[-18.2,11.91,h],[-14.49,11.88,h]);
    if(hallTest.walkHeight(-11.5,6.76,h,f,r)!==null)throw Error('Wrong core entrance '+i);
   }
   outAndBack(escapePath);
   for(const [u,d,h] of [[-16.08,11.91,f],[-11.28,10.95,f+4*r],[-13,8.43,f],[-14.49,10.9,f-1.525],
    [-12.88,10,f+r/6],[-12.79,6.76,f],[-14.38,12.53,f+r],[-15.45,11.17,f+r],[-16.08,11.91,f+r/3]]){
    if(hallTest.walkHeight(u,d,h,f,r)!==null)throw Error('Unsafe stair opening '+[u,d,h]);
   }
   let [x,z,y]=points[0],n=0;
   for(const [u,d,target] of [...points,...points.slice(0,3).reverse()]){
    const count=Math.ceil(Math.hypot(u-x,d-z)/.055),a=x,c=z;
    for(let j=1;j<=count;j++){
     x=a+(u-a)*j/count; z=c+(d-c)*j/count;
     const h=hallTest.walkHeight(x,z,y,f,r);
     if(h===null||Math.abs(h-y)>.19)throw Error('Blocked at '+[x,z,y,h]);
     y=h; n++;
    }
    if(Math.abs(y-target)>.001)throw Error('Unexpected landing '+[x,z,y,target]);
   }
   return {roundTripSamples:n,loops:10,levels:5,escapeEntrances:5};
  }));
  await p.goto(pathToFileURL(path.join(root,'index.html')).href+'#hall-1');
  async function ready(){
   await p.waitForTimeout(270);
   await p.waitForSelector('#scene[aria-busy=false][data-quality=still]',{timeout:40000});
  }
  fs.mkdirSync(dir,{recursive:true});
  async function shot(name){
   await ready();
   const buf=await p.screenshot({path:path.join(dir,name+'.jpg'),quality:95});
   assert(buf.length>25000);console.log(name,buf.length);
   return buf;
  }
  const first=await shot('一楼大厅');
  assert.equal(await p.getAttribute('#scene','data-hall'),'一楼');
  await p.keyboard.press('t');await shot('1F安全通道');
  await p.keyboard.down('w');
  await p.waitForSelector('#scene[data-hall="西南安全梯"]',{timeout:18000});
  await p.keyboard.up('w');await ready();
  for(const i of [2,3,4,5]){
   await p.click('[data-floor="'+i+'"]');await ready();
   assert.equal(await p.getAttribute('#scene','data-floor'),String(i));
   if(i===4){
    await shot('4F安全通道');
    await p.keyboard.down('w');await p.waitForSelector('#scene[data-hall="西南安全梯"]');
    await p.keyboard.up('w');await ready();
   }
  }
  await p.keyboard.press('b');await ready();
  for(const [id,name] of [['flight','西南安全梯上行'],['landing-4','4F安全梯平台'],['wallrun-3','安全梯白墙折返'],['returnrun-4','安全梯窗前上行'],['wallrun-5','5F安全梯封顶'],['returnrun-5','5F安全梯上行']]){
   await p.evaluate(id=>location.hash='hall-'+id,id);await shot(name);
   if(id==='wallrun-5')assert.equal(await p.getAttribute('#scene','data-floor'),'5');
  }
  await p.keyboard.press('b');await ready();
  await p.click('#hallMap [data-wing="ne"]');await ready();
  assert(await p.locator('nav [data-hall="ne"][aria-pressed=true]').isVisible());
  await p.keyboard.press('m');assert(await p.locator('#hallMap').isHidden());
  await p.keyboard.press('m');await p.keyboard.press('b');await ready();
  await p.click('#hallRoute'); const line=await shot('两侧楼梯路线');assert(!line.equals(first));
  assert.equal(await p.getAttribute('#hallRoute','aria-pressed'),'true');
  await p.click('#hallRoute');
  for(const [id,name] of [['cases','展柜'],['atrium','中庭天窗'],['lifts','电梯厅'],['left','左侧楼梯'],['right','右侧楼梯'],
      ['fork','分岔口'],['facing','隔院'],['front','门侧横廊'],['nw','西北廊'],['ne','东北廊'],['sw','西南廊'],['room','教室'],['gallery','回廊'],['court','临院'],['passage','临院转角'],['arcade','长外廊'],['outside','楼外'],['gate','正门']]){
   if(['passage','front','facing'].includes(id)){
    await p.evaluate(id=>location.hash='hall-'+id,id);
   }else await p.click('[data-hall="'+id+'"]');
   await shot(name);
  }
  await p.keyboard.down('Shift');await p.keyboard.down('w');
  await p.waitForSelector('#scene[data-hall="一楼"]');
  await p.evaluate(async()=>{for(let i=0;i<9;i++)await new Promise(r=>requestAnimationFrame(r))});
  await p.keyboard.up('w');await p.keyboard.up('Shift');
  await shot('进门后');
  await p.mouse.move(610,370);await p.mouse.down();await p.mouse.move(480,447);await p.mouse.up();
  await ready();await p.click('#hallReset');await ready();
  await p.click('#hallCampus');await shot('校园中的B座');
  assert(await p.locator('#enterHall').isVisible());
  await p.click('#walk');await ready();
  assert.equal(await p.getAttribute('#scene','data-hall'),'南门外');
  for(const id of ['left','right']){
   await p.click('[data-hall="'+id+'"]');await ready();
   await p.keyboard.down('Shift');await p.keyboard.down('w');
   await p.waitForSelector('#scene[data-hall="上行梯段"]',{timeout:40000});
   await p.keyboard.up('w');await p.keyboard.up('Shift');
  }
  await p.keyboard.press('Escape');await ready();
  await p.click('.nav button:nth-child(2)');await ready();
  await p.click('#enterHall');await ready();
  assert(await p.locator('[data-hall="1"][aria-pressed=true]').isVisible());
  for(let i=1;i<=5;i++){
   await p.click('[data-floor="'+i+'"]');await ready();
   for(const id of ['west','east']){
    await p.click('nav [data-hall="'+id+'"]');await ready();
    assert.equal(await p.getAttribute('#scene','data-floor'),String(i));
    if(i===1||i===5)await shot(i+'F'+(id==='west'?'西端回环':'东端回环'));
    await p.click('[data-wing="'+id+'WC"]');await ready();
    assert.equal(await p.getAttribute('#scene','data-floor'),String(i));
    if(i===3&&id==='east'){
     await shot('3F东端卫生间入口');await p.keyboard.down('w');
     await p.waitForSelector('#scene[data-hall="东端卫生间"]');
     await p.keyboard.up('w');await shot('3F卫生间内');
    }
   }
   await p.click('nav [data-hall="1"]');await ready();
   if(i>1)await shot(i+'F中庭');
   await p.click('nav [data-hall="room"]');await ready();
   assert.equal(await p.getAttribute('#scene','data-floor'),String(i));
  }
  await p.keyboard.press('PageDown');await ready();
  assert.equal(await p.getAttribute('#scene','data-hall'),'东南廊 · 教室');
  assert.equal(await p.getAttribute('#scene','data-floor'),'4');
  await p.click('[data-hall="sw"]');await ready();await shot('4F西南廊');
  await p.click('[data-floor="5"]');await ready();await shot('5F西南廊');
  await p.setViewportSize({width:390,height:844});await ready();
  await p.click('#hallPlan');await p.click('[data-hall="right"]');await shot('手机梯口');
  assert(await p.locator('#hallMenu nav').evaluate(n=>n.offsetWidth>=n.scrollWidth));
  await p.click('[data-hall="room"]');await shot('手机教室');
  await p.keyboard.press('b');await ready();
  assert.equal(await p.getAttribute('#scene','data-hall'),'一楼');
  assert.deepEqual(errors,[]);
  console.log('Indoor cameras, controls, campus navigation and narrow screen OK');
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
