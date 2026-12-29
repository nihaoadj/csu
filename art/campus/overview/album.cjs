const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('@playwright/test');
const root=path.resolve(__dirname,'../../../public/assets/campus/xiaoxiang/overview');
(async()=>{
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch({...(fs.existsSync(edge)?{executablePath:edge}:{}),args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e));
  const idle=async()=>{
   await page.waitForSelector('#scene[aria-busy="false"][data-quality="still"]',{state:'attached'});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  };
  await page.goto(pathToFileURL(root+'/index.html').href);await idle();
  await page.keyboard.press('h');
  const names=await page.locator('#gates button').allTextContents();
  if(names.length!==41)throw Error('Unexpected gate count');
  const views=[];
  for(const [k,name] of names.entries()){
   await page.keyboard.press('g');await idle();
   if(!(await page.locator('#detailBar span').textContent()).endsWith(name))throw Error(name);
   const bytes=await page.screenshot({type:'jpeg',quality:89});
   const group=1+[7,13,22,25,33].filter(end=>k>=end).length;
   views.push({name,group,img:'data:image/jpeg;base64,'+bytes.toString('base64')})
  }
  if(errors.length)throw errors[0];
  const html=fs.readFileSync(__dirname+'/album.html','utf8').replace('/*gallery*/',()=>JSON.stringify(views));
  fs.writeFileSync(root+'/建筑大门图册.html',html);
  console.log(views.length+' entrances',html.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
