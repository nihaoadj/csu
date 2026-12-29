import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { createAssets } from './catalog.js'
import { assemble,plazaBase } from './plaza.js'

const exporter=new GLTFExporter()
const bytes = async node => {
  const buffer = await exporter.parseAsync(node,{binary:true,onlyVisible:true})
  const data = new Uint8Array(buffer)
  let text=''
  for(let i=0;i<data.length;i+=16384) text+=String.fromCharCode(...data.subarray(i,i+16384))
  return btoa(text)
}

function measure(mesh) {
  const bounds = new T.Box3().setFromObject(mesh)
  let triangles=0
  mesh.traverse(o=>{
    if(o.isMesh) triangles+=(o.geometry.index?.count ?? o.geometry.attributes.position.count)/3
  })
  return {size:bounds.getSize(new T.Vector3()).toArray().map(n=>Number(n.toFixed(3))),triangles}
}

window.bake = async far => {
  const assets=createAssets(far)
  const models=new Map(assets.map(a=>[a.meta.id,a.mesh]))
  const plaza=assemble(models,plazaBase(far))
  assets.push({mesh:plaza,meta:{id:'walk',name:'校园步道',category:'组合样景',description:'图书馆前坪与骑行区的组合示意，非校园实测布局。'}})
  const output=[]
  for(const {mesh,meta} of assets) output.push({...meta,...measure(mesh),data:await bytes(mesh)})
  return output
}
