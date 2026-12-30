const path=require('node:path'),fs=require('node:fs');
const nm=fs.existsSync(path.join(__dirname,'node_modules/playwright'))?path.join(__dirname,'node_modules'):path.resolve(__dirname,'../../../node_modules');
const {chromium}=require(nm+'/playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...(fs.existsSync(edge)?{executablePath:edge}:{}),args:['--enable-unsafe-swiftshader']});
 const test=process.argv.includes('test'),dir=test?path.resolve(__dirname,'../../scratch/overview/test'):path.resolve(__dirname,'previews');
 fs.mkdirSync(dir,{recursive:true});
 try{
  const viewport=test?{width:1100,height:690}:{width:1440,height:900};
  const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:test?'no-preference':'reduce'});
  let errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e)});
  page.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()));if(m.text().includes('Campus ready'))console.log(m.text())});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../../../public/assets/campus/xiaoxiang/overview/index.html')).href);
  await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:45000});
  async function settled(){
   await page.waitForSelector('#scene[aria-busy="false"][data-quality="still"]',{state:'attached'});
  }
  async function shot(n){
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   await settled();
   const [w,h]=await page.locator('#scene').evaluate(c=>{
    const gl=c.getContext('webgl2');
    if(gl.isContextLost()||c.clientWidth!==innerWidth||c.clientHeight!==innerHeight)throw Error('Invalid WebGL surface');
    return [gl.drawingBufferWidth,gl.drawingBufferHeight]
   });
   const {width,height}=page.viewportSize();
   if(w<=width||h<=height)throw Error(n+' unexpected render size '+w+'×'+h)
   if(!test){
    const download=page.waitForEvent('download',{timeout:90000})
    await page.locator('#save8').evaluate(button=>button.click())
    const file=await download,output=path.join(dir,n+'.jpg')
    await file.saveAs(output);await file.delete()
    const size=fs.statSync(output).size
    if(size<150000)throw Error(n+' unexpectedly small export')
    console.log(n,size)
    return
   }
   const bytes=await page.screenshot({type:'jpeg',quality:94,path:path.join(dir,n+'.jpg')});
   console.log(n,bytes.length)
  }
  if(test){
   await shot('界面');
   await page.click('#find');await shot('校内定位');
   if(await page.locator('#index article button').count()!==40)throw Error('Expected 40 landmarks');
   for(const label of ['金贵楼','地信楼','商学院','艺术楼']){
    await page.locator('#index article button').getByText(label,{exact:true}).click();
    await settled();
    await shot('近看'+label);await page.click('#find')
   }
   await page.click('#closeIndex');await page.click('#info');await page.click('#close')
  }
  const names=await page.locator('.nav b').allTextContents();
  if(names.length!==12)throw Error('Missing cameras');
  await page.keyboard.press('h');
  const list=process.argv.slice(2).filter(x=>+x).map(Number);
  for(const n of list.length?list:[2,8,10,1,3,4,5,6,7,9,11,12]){
   await page.keyboard.press('1234567890-='[n-1]);await settled();
   await shot(names[n-1]);
   if(n===1){
    await page.evaluate(()=>document.querySelector('#sun').click());await shot('湖畔黄昏');
    await page.evaluate(()=>document.querySelector('#sun').click())
   }
  }
  const details=await page.locator('#details button').allTextContents();
  if(details.length!==34)throw Error('Expected 34 detail views');
  if(!list.length){
   fs.mkdirSync(path.join(dir,'近景'),{recursive:true});
   for(const name of details){
    await page.keyboard.press('v');await settled();
    if(!((await page.locator('#detailBar span').textContent()).endsWith(name)))throw Error('Wrong detail '+name);
    await shot('近景/'+name);
    if(['求真桥','图书馆前坪','信息楼东路口','主体育场西看台'].includes(name)){
     await page.evaluate(()=>document.querySelector('#sun').click());await shot('近景/'+name+'黄昏');
     await page.evaluate(()=>document.querySelector('#sun').click())
    }
   }
   await page.keyboard.press('Escape');await settled()
  }
  const props=await page.locator('#props button').allTextContents();
  if(props.length!==18)throw Error('Expected 18 prop views');
  if(!list.length){
   fs.mkdirSync(path.join(dir,'道具'),{recursive:true});
   for(const name of props){
    await page.keyboard.press('p');await settled();
    if(!(await page.locator('#detailBar span').textContent()).endsWith(name))throw Error('Wrong prop '+name);
    await shot('道具/'+name);
    if(['东门指路牌','玉带湖观景台','冷饮橱窗','图书馆电动车区'].includes(name)){
     await page.evaluate(()=>document.querySelector('#sun').click());await shot('道具/'+name+'黄昏');
     await page.evaluate(()=>document.querySelector('#sun').click())
    }
   }
   await page.keyboard.press('Escape');await settled()
  }
  if(test){
   await page.keyboard.press('h');await page.locator('#walk').click();await page.keyboard.press('w');await page.keyboard.press('Escape');
   await page.click('#find');await page.locator('#details button').getByText('东侧天桥内部',{exact:true}).click();
   await settled();await page.click('#walk');
   if(!(await page.locator('#hint').textContent()).includes('东侧天桥'))throw Error('Expected elevated walk mode');
   await page.keyboard.down('w');await page.waitForTimeout(600);await page.keyboard.up('w');
   await shot('桥面漫游');await page.keyboard.press('Escape');await settled();
   if(!(await page.locator('#detailBar span').textContent()).endsWith('东侧天桥内部'))throw Error('Failed to return to the bridge');
   await page.locator('#reset').click();await settled();
   await page.setViewportSize({width:390,height:844});await settled();await shot('手机界面');await page.click('#find');await shot('手机定位');await page.locator('#details button').getByText('B、C 座连廊',{exact:true}).click();
   await settled();await shot('竖屏连廊');
   await page.click('#prevDetail');await settled();await shot('竖屏双弧');
   await page.click('#nextDetail');await settled();
   if(!((await page.locator('#detailBar span').textContent()).endsWith('B、C 座连廊')))throw Error('Detail button mismatch');
   await page.click('#leaveDetail');await settled();
   if(await page.locator('#detailBar').isVisible())throw Error('Detail controls still visible');
   await page.click('#find');await page.click('#propsTab');await page.locator('#props button').last().click();await settled();
   await shot('竖屏电动车区');await page.click('#nextDetail');await settled();
   if(!(await page.locator('#detailBar span').textContent()).endsWith(props[0]))throw Error('Prop loop mismatch');
   await shot('竖屏导览栏');await page.click('#leaveDetail');
  }
  if(errors.length)throw errors[0]
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
