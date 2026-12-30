const path=require('node:path'),fs=require('node:fs');
const dir=__dirname,root=path.resolve(dir,'../../../public/assets/campus/xiaoxiang/overview/');
fs.mkdirSync(root,{recursive:true});
const nm=fs.existsSync(path.join(dir,'node_modules/three'))?path.join(dir,'node_modules'):path.resolve(dir,'../../../node_modules');
const {rolldown}=require(nm+'/rolldown');
(async()=>{
 const hall=true;
 const b=await rolldown({input:dir+'/main.js',transform:{define:{__B_HALL__:String(hall)}},resolve:{modules:[nm,'node_modules']}});
 const {output}=await b.generate({format:'iife',minify:true});
 if(!output[0].code||output[0].imports.length)throw Error('Unexpected external import');
 if(hall && !output[0].code.includes('hallMenu'))throw Error('Missing B hall viewer');
 const notice='/*! Three.js r188\n'+fs.readFileSync(nm+'/three/LICENSE','utf8')+'\n*/\n';
 const template=fs.readFileSync(dir+'/page.html','utf8').replace('/*hall-css*/',fs.readFileSync(dir+'/stair-study/hall.css','utf8'));
 const bundled=template.replace('/*bundle*/',()=>notice+output[0].code.replace(/<\/script/gi,'<\\/script'));
 // Normalize whitespace in embedded Three.js shader sources.
 const html=bundled.replace(/[ \t]+\r?$/gm,'').replace(/^(?: +\t)+/gm,part=>part.replace(/ /g,''));
 fs.writeFileSync(path.join(root,'index.html'),html);
 console.log('Offline bundle',html.length);await b.close()
})().catch(e=>{console.error(e);process.exitCode=1})
