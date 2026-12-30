const path=require('node:path'),fs=require('node:fs');
const nm=fs.existsSync(path.join(__dirname,'node_modules/three'))?path.join(__dirname,'node_modules'):path.resolve(__dirname,'../../../node_modules');
const {rolldown}=require(nm+'/rolldown'),{chromium}=require(nm+'/playwright');
(async()=>{
 const hall=true;
 const destination=path.resolve(__dirname,'../../scratch/overview/xiaoxiang.glb');
 fs.mkdirSync(path.dirname(destination),{recursive:true});
 const b=await rolldown({input:__dirname+'/export.js',transform:{define:{__B_HALL__:String(hall)}},resolve:{modules:[nm,'node_modules']}});
 const {output}=await b.generate({format:'iife',minify:true});
 await b.close();
 if(!output[0].code||output[0].imports.length)throw Error('Unexpected external import');
 const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge}:{});
 try{
  const p=await browser.newPage({acceptDownloads:true});
  p.on('console',m=>console.log(m.text()));p.on('pageerror',m=>console.error(m));
  await p.addScriptTag({content:output[0].code});
  const download=p.waitForEvent('download',{timeout:180000});
  const [result,file]=await Promise.all([p.evaluate(()=>window.makeModel()),download]);
  if(!!result.atrium!==hall)throw Error('Missing interior hierarchy');
  console.log(result);
  await file.saveAs(destination);
  if(fs.statSync(destination).size!==result.bytes)throw Error('Incomplete GLB file');
  console.log(destination)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
