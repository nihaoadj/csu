import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { SOLID, type Physics } from '../physics/world'
import site from './site.json'

// Convert exported coordinates back through WGS84 before applying the game projection.
export function campusTransform(meta:Record<string,unknown>) {
  const {localOrigin,xOffset,zOffset,xPerDegree,zPerDegree} = meta
  if (!Array.isArray(localOrigin) || localOrigin[0]!==112.925 || localOrigin[1]!==28.166 ||
      xOffset!==-1000 || zOffset!==-1000 || xPerDegree!==98200 || zPerDegree!==-110840)
    throw new Error('xiaoxiang.glb · 坐标约定已改变，请重新校准')
  const [lat,lon] = site.origin as [number,number]
  const angle = Math.PI/180, eccentricity = .00669437999014
  const f = 1-eccentricity*Math.sin(lat*angle)**2
  const north = 6378137*angle*(1-eccentricity)/f**1.5
  const east = 6378137*angle*Math.cos(lat*angle)/Math.sqrt(f)
  return new T.Matrix4().set(
    0,0,-north/zPerDegree,north*(lat-localOrigin[1]+zOffset/zPerDegree),
    0,1,0,0,
    -east/xPerDegree,0,0,east*(lon-localOrigin[0]+xOffset/xPerDegree),
    0,0,0,1)
}

const names = new Map<number,string>([
  [983566665,'校史馆'],[382873103,'西侧厂房'],[1546451604,'餐饮楼_·_内庭'],
  [1029393708,'地信楼东翼'],[1029393709,'地信楼内院附楼'],
])
const areas = new Map<string,string>()
for (const {way,name} of site.blocks) {
  const label = names.get(way) ?? name
  if (label && !label.includes('&') && label!=='平台') areas.set('osm'+way,label.replaceAll(' ','_'))
}
for (const id of [1257104114,1257104115]) areas.set('osm'+id,'商学院')
for (const id of [983556518,1253865410,1253865411]) areas.set('osm'+id,'体育馆')

export function districtKey(id:string) {
  const prefix = id.split('.')[0]!
  return areas.get(prefix) ?? prefix
}

// Keep the high-resolution geometry at every weapon-reachable distance.
// One broken panel disables the entire intact proxy until restoration.
export class Landmark {
  private missing = 0
  private bounds = new T.Box3()
  constructor(readonly near:T.Group,readonly far:T.Object3D) {
    this.bounds.setFromObject(near).union(new T.Box3().setFromObject(far))
    far.visible = false
  }
  change(restored:boolean) { this.missing += restored ? -1 : 1 }
  update(eye:T.Vector3) {
    const distant = !this.missing && this.bounds.distanceToPoint(eye) > (this.far.visible ? 194 : 218)
    this.far.visible = distant
    this.near.visible = !distant
  }
}

export function assembleOverview(model:T.Group, group:T.Group, districts:Map<string,T.Group>) {
  model.applyMatrix4(campusTransform(model.userData))
  const layers = new Map(model.children.map(c=>[c.name,c]))
  function layer(name:string) {
    const item = layers.get(name)
    if (!item) throw new Error('xiaoxiang.glb · 缺少图层 '+name)
    return item
  }
  const land = layer('地面与道路')
  const gate = layer('01_东门')
  const courts = [layer('05_室外球场'),layer('05_羽毛球场')]
  const staticLayers = [gate, ...courts, layer('滨水步道与庭院')]
  const retained = new Set([land,...staticLayers])
  const proxies = new Map<string,Landmark>()
  group.add(model)
  model.updateMatrixWorld(true)
  for (const [key,near] of districts) {
    const far = model.children.find(c=>c.name.replace(/^[^_]+_/,'')===key)
    if (!far) continue
    retained.add(far)
    proxies.set(key,new Landmark(near,far))
  }
  // The export includes a plinth and side walls for the standalone viewer.
  land.remove(...land.children.filter(mesh=>!mesh.name.includes('贴图')))
  if (land.children.length!==1) throw new Error('xiaoxiang.glb · 地面贴图缺失')
  land.position.y = .003
  model.remove(...model.children.filter(child=>!retained.has(child)))
  for(const child of model.children) {
    child.traverse(o=>{
      if(o instanceof T.Mesh) {
        o.castShadow = child!==land
        o.receiveShadow = true
        if(o.material.map) o.material.map.anisotropy = 8
      }
    })
  }
  return {
    proxies,
    // Use the imported geometry for the gate and court fixtures. Flat court
    // markings have no thickness and must not introduce steps in the floor.
    collide(physics:Physics) {
      for(const layer of staticLayers) layer.traverse(o=>{
        if (!(o instanceof T.Mesh)) return
        const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld)
        geometry.computeBoundingBox()
        const bounds = geometry.boundingBox!
        if (bounds.max.y-bounds.min.y>.06 && bounds.min.y<2.5) {
          const pos = geometry.getAttribute('position')
          const indices = geometry.index ? new Uint32Array(geometry.index.array)
            : Uint32Array.from({length:pos.count},(_,i)=>i)
          physics.world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(pos.array),indices)
            .setCollisionGroups(SOLID))
        }
        geometry.dispose()
      })
    },
  }
}
