import {readFileSync} from 'node:fs'
import {expect,it} from 'vitest'
import * as T from 'three'
import {campusTransform,Landmark} from '../../src/world/overview'
import site from '../../src/world/site.json'

it('以实际 GLB 坐标核对两套地图的共有建筑、道路和水面顶点',()=>{
  const buffer=readFileSync('public/assets/campus/xiaoxiang/overview/xiaoxiang.glb')
  const gltf=JSON.parse(buffer.toString('utf8',20,20+buffer.readUInt32LE(12)))
  const transform=campusTransform(gltf.scenes[0].extras)
  const terrain:Record<string,[number,...unknown[]][]>=JSON.parse(readFileSync('art/campus/overview/terrain.json','utf8'))
  const pos=new T.Vector3()
  for(const [key,count] of [['buildings',51],['roads',131],['lakes',6]] as const) {
    const ids=new Set<number>()
    let error=0
    for(const feature of terrain[key]!) {
      const points=site.features.filter(f=>f.way===feature[0] && f.kind!=='bank').flatMap(f=>f.points)
      if(!points.length) continue
      ids.add(feature[0])
      for(const [x,z] of feature.at(-1) as [number,number][]) {
        pos.set(x-1000,0,z-1000).applyMatrix4(transform)
        error=Math.max(error,Math.min(...points.map(([u,v])=>Math.hypot(pos.x-u!,pos.z-v!))))
      }
    }
    expect(ids.size,key).toBe(count)
    expect(error,key).toBeLessThan(.02)
  }
  expect(()=>campusTransform({})).toThrow('坐标')
})

it('远处只能显示完好的代理，部分恢复不能遮回破洞',()=>{
  const near=new T.Group(),far=new T.Group()
  near.add(new T.Mesh(new T.BoxGeometry(10,10,10)))
  const item=new Landmark(near,far)
  const eye=new T.Vector3(240,0,0)
  item.update(eye)
  expect([near.visible,far.visible]).toEqual([false,true])
  item.change(false)
  item.change(false)
  item.change(true)
  item.update(eye)
  expect([near.visible,far.visible]).toEqual([true,false])
  item.change(true)
  item.update(eye)
  expect(far.visible).toBe(true)
  item.update(eye.set(185,0,0))
  expect(near.visible).toBe(true)
})
