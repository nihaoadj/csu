import { expect, it } from 'vitest'
import { Vector3 } from 'three'
import { Parts } from '../../src/destruction/parts'
import type { Part } from '../../src/world/campus'

const pane: Part = { id:'pane', center:[0,1,0], size:[1,2,.1], finish:'glass', material:'glass' }
const frame: Part = { ...pane, id:'frame', center:[.6,1,0], size:[.2,2,.1], material:'metal' }
const wall: Part = { ...pane, id:'lining', center:[0,1,-7], material:'stone' }

it('重复命中合并，玻璃脱落后保留窗框和后墙', () => {
  const parts = new Parts([pane,frame,wall])
  parts.hit(pane,new Vector3(0,1,0))
  parts.hit(pane,new Vector3(0,1,0))
  expect(parts.advance(1/60)).toEqual([pane])
  expect(parts.advance(.5)).toEqual([])
  expect(parts.count).toBe(1)
})

it('结构冲击按距离传播，复原取消尚未到达的冲击', () => {
  const parts = new Parts([pane,frame,wall])
  parts.hit(frame,new Vector3(.6,1,0))
  expect(parts.advance(1/60)).toEqual([frame])
  expect(parts.advance(.3)).toEqual([pane])
  expect(parts.reset()).toHaveLength(2)
  parts.hit(frame,new Vector3(.6,1,0))
  expect(parts.reset()).toEqual([])
  expect(parts.advance(1)).toEqual([])
  expect(parts.count).toBe(0)
})

it('楼体完全拆除只带走相邻连廊，共用桥不重复计算，复原重建支承',()=>{
  const block=(id:string)=>({...wall,id})
  const b=block('B.v032.stone'),c=block('C.v032.stone'),frame=block('B.v032.metal')
  const links=['AB','BC','CD'].flatMap(pair=>['east','west'].map(side=>block(pair+'.'+side+'.v032.stone')))
  const parts=new Parts([b,c,frame,...links,block('B.classroom.table')])
  parts.detach(b)
  expect(parts.advance(1)).toEqual([b])
  parts.detach(frame)
  expect(parts.advance(1)).toEqual([frame,...links.slice(0,4)])
  parts.detach(c)
  expect(parts.advance(1)).toEqual([c,...links.slice(4)])
  expect(parts.reset()).toHaveLength(9)
  parts.detach(c)
  expect(parts.advance(1)).toEqual([c,...links.slice(2)])
})
