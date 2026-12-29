const path=require('node:path'),fs=require('node:fs');
const dir=__dirname,root=path.resolve(dir,'../../../public/assets/campus/xiaoxiang/overview');
fs.mkdirSync(root,{recursive:true});
const {rolldown}=require('rolldown');
(async()=>{
 const b=await rolldown({input:dir+'/main.js',resolve:{modules:['node_modules']}});
 const {output}=await b.generate({format:'iife',minify:true});
 if(!output[0].code||output[0].imports.length)throw Error('Unexpected external import');
 const notice='/*! Three.js r188\n'+fs.readFileSync(path.resolve(dir,'../../../node_modules/three/LICENSE'),'utf8')+'\n*/\n';
 const bundled=fs.readFileSync(dir+'/page.html','utf8').replace('/*bundle*/',()=>notice+output[0].code.replace(/<\/script/gi,'<\\/script'));
 // Normalize whitespace in embedded Three.js shader sources.
 const html=bundled.replace(/[ \t]+\r?$/gm,'').replace(/^(?: +\t)+/gm,part=>part.replace(/ /g,''));
 fs.writeFileSync(root+'/index.html',html);
 console.log('Offline bundle',html.length);await b.close()
})().catch(e=>{console.error(e);process.exitCode=1})
