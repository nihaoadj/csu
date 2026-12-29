const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('@playwright/test'),{pathToFileURL}=require('node:url');
(async()=>{
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...(fs.existsSync(edge)?{executablePath:edge}:{}),args:['--enable-unsafe-swiftshader']});
 const test=process.argv.includes('test'),dir=test?path.resolve(__dirname,'../../scratch/overview'):path.resolve(__dirname,'previews');
 fs.mkdirSync(dir,{recursive:true});
 try{
  const page=await browser.newPage({viewport:test?{width:1100,height:690}:{width:2400,height:1500}});
  let errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e)});
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Campus ready'))console.log(m.text())});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../../../public/assets/campus/xiaoxiang/overview/index.html')).href);
  await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:45000});
  async function shot(n){
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   const bytes=await page.screenshot({type:'jpeg',quality:94,path:path.join(!test&&n==='湖畔全景'?path.resolve(__dirname,'../../../public/assets/campus/xiaoxiang/overview'):dir,n+'.jpg')});
   console.log(n,bytes.length)
  }
  if(test){
   await shot('界面');
   await page.click('#find');await shot('校内定位');
   if(await page.locator('#index article button').count()!==40)throw Error('Expected 40 landmarks');
   for(const label of ['金贵楼','地信楼','商学院','艺术楼']){
    await page.locator('#index article button').getByText(label,{exact:true}).click();
    await page.waitForTimeout(1150);
    await shot('近看'+label);await page.click('#find')
   }
   await page.click('#closeIndex');await page.click('#info');await page.click('#close')
  }
  const names=await page.locator('.nav b').allTextContents();
  if(names.length!==12)throw Error('Missing cameras');
  await page.keyboard.press('h');
  const list=process.argv.slice(2).filter(x=>+x).map(Number);
  for(const n of list.length?list:[2,8,10,1,3,4,5,6,7,9,11,12]){
   await page.keyboard.press('1234567890-='[n-1]);await page.waitForTimeout(1150);
   await shot(names[n-1]);
   if(n===1){
    await page.evaluate(()=>document.querySelector('#sun').click());await shot('湖畔黄昏');
    await page.evaluate(()=>document.querySelector('#sun').click())
   }
  }
  if(test){
   await page.keyboard.press('h');await page.locator('#walk').click();await page.keyboard.press('w');await page.keyboard.press('Escape');
   await page.locator('#reset').click();await page.waitForTimeout(1200);
   await page.setViewportSize({width:390,height:844});await page.waitForTimeout(400);await shot('手机界面');await page.click('#find');await shot('手机定位');await page.click('#closeIndex')
  }
  if(errors.length)throw errors[0]
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
