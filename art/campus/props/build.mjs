import { build } from 'vite'
import { chromium } from '@playwright/test'
import { resolve,dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir,readFile,writeFile } from 'node:fs/promises'

const dir=dirname(fileURLToPath(import.meta.url))
const target=resolve(dir,'../../../public/assets/campus/xiaoxiang/props')
const out=resolve(process.argv[2] || 'art/scratch/props')
const text=path=>readFile(resolve(dir,path),'utf8')
const bundle=async file=>{
  const built=await build({configFile:false,logLevel:'error',build:{
    write:false,lib:{entry:resolve(dir,file),formats:['iife'],name:'CSU'},
  }})
  return built[0].output[0].code
}

await mkdir(target,{recursive:true})
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'chrome':undefined)})
try {
  const page=await browser.newPage()
  page.on('pageerror', e=>console.error(e))
  page.on('console', msg=>{ if(msg.type()==='error') console.error(msg.text()) })
  await page.setContent('<!doctype html><meta charset="utf-8"><body></body>')
  await page.addScriptTag({content:await bundle('bake.js')})
  const catalog=[],embedded={}
  for(const lod of ['near','far']){
    const entries=await page.evaluate(far=>window.bake(far),lod==='far')
    for(const {id,data,triangles,size,...fields} of entries) {
      const filename=id+(lod==='near'?'':'-far')+'.glb'
      const payload=Buffer.from(data,'base64')
      if(id!=='walk') await writeFile(resolve(target,filename),payload)
      else await writeFile(resolve(out,filename),payload)
      embedded[filename]=data
      if(lod==='near') catalog.push({id,...fields,size})
      const entry=catalog.find(e=>e.id===id)
      entry[lod]={filename,triangles,bytes:payload.length}
    }
  }
  const manifest={
    version:1,date:'2026-12-29',author:'CSU 沙盒 · Codex 程序化建模',source:'art/campus/props',
    origin:'原创程序化造型与标牌，用于 CSU 项目。照片仅作环境参考，无外部模型、图片或字体文件。尺寸与导视方向为美术估计。',
    units:'m',up:'+Y',front:'+Z',pivot:'ground',colliders:'局部坐标；size 为完整边长；树池可跨越。',assets:catalog.filter(e=>e.id!=='walk'),
  }
  await writeFile(resolve(target,'catalog.json'),JSON.stringify(manifest,null,2)+'\n')
  console.table(catalog.map(e=>({id:e.id,near:e.near.triangles,far:e.far.triangles,KB:Math.round(e.near.bytes/1024)})))
  const viewer=await bundle('viewer.js')
  const license=await text('../../../node_modules/three/LICENSE')
  const html=(await text('index.html'))
    .replace('<head>',()=>'<head>\n<!-- Three.js\n'+license+'-->')
    .replace('<film-data />',()=>'<script>window.assets='+JSON.stringify({catalog,embedded})+'</script>')
    .replace('<film-view />',()=>'<script>'+viewer.replaceAll('</script','<\\/script')+'</script>')
  await writeFile(resolve(out,'校园场景道具库.html'),html)
} finally { await browser.close() }
