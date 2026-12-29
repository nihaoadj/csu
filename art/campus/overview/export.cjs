const path=require('node:path'),fs=require('node:fs');
const {rolldown}=require('rolldown'),{chromium}=require('@playwright/test');
(async()=>{
 const b=await rolldown({input:__dirname+'/export.js',resolve:{modules:['node_modules']}});
 const {output}=await b.generate({format:'iife',minify:true});
 await b.close();
 if(!output[0].code||output[0].imports.length)throw Error('Unexpected external import');
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{});
 try{
  const p=await browser.newPage({acceptDownloads:true});
  p.on('console',m=>console.log(m.text()));p.on('pageerror',m=>console.error(m));
  await p.addScriptTag({content:output[0].code});
  const download=p.waitForEvent('download',{timeout:90000});
  const [result,file]=await Promise.all([p.evaluate(()=>window.makeModel()),download]);
  console.log(result);
  await file.saveAs(path.resolve(__dirname,'../../../public/assets/campus/xiaoxiang/overview/xiaoxiang.glb'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
