import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

type Model = { filename: string, bytes: number, triangles: number }
type Collider = { center: number[], size: number[], type: string }
type Prop = { id: string, colliders: Collider[], near: Model, far: Model }
type Glb = {
  nodes: { name: string, extras?: { assetId: string, lod: string, colliderBoxes: Collider[] } }[]
  meshes: { primitives: { indices: number }[] }[]
  accessors: { count: number }[]
  buffers: { uri?: string }[]
  images?: { uri?: string }[]
}

const folder = 'public/assets/campus/xiaoxiang/props/'
const catalog: { assets: Prop[] } = JSON.parse(readFileSync(folder + 'catalog.json', 'utf8'))

test('道具编号唯一，近远景使用同一局部碰撞框，GLB 自包含', () => {
  expect(new Set(catalog.assets.map(a => a.id)).size).toBe(catalog.assets.length)
  expect(catalog.assets).toHaveLength(16)
  for (const asset of catalog.assets) {
    for (const box of asset.colliders) {
      expect(box.type).toBe('box')
      expect(box.center).toHaveLength(3)
      expect(box.center.every(Number.isFinite)).toBe(true)
      expect(box.size).toHaveLength(3)
      expect(box.size.every(v => Number.isFinite(v) && v > 0)).toBe(true)
    }
    expect(asset.far.triangles).toBeLessThan(asset.near.triangles)
    for (const lod of ['near', 'far'] as const) {
      const model = asset[lod]
      const bytes = readFileSync(folder + model.filename)
      expect(bytes.length, model.filename).toBe(model.bytes)
      expect(bytes.toString('ascii', 0, 4)).toBe('glTF')
      expect(bytes.readUInt32LE(4)).toBe(2)
      expect(bytes.readUInt32LE(8)).toBe(bytes.length)
      const doc: Glb = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
      const root = doc.nodes.find(n => n.name === asset.id)
      expect(root?.extras, model.filename).toEqual({
        assetId: 'campus.prop.' + asset.id, lod, colliderBoxes: asset.colliders,
      })
      expect([...doc.buffers, ...(doc.images ?? [])].every(b => !b.uri)).toBe(true)
      const triangles = doc.meshes.flatMap(m => m.primitives)
        .reduce((n, p) => n + doc.accessors[p.indices]!.count / 3, 0)
      expect(triangles, model.filename).toBe(model.triangles)
    }
  }
})
