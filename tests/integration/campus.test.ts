import { readFile } from 'node:fs/promises'
import { expect, it, beforeAll } from 'vitest'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { bindParts, type Manifest } from '../../src/world/campus'
import site from '../../src/world/site.json'
import ids from '../fixtures/library-bay.json'

const base = 'public/assets/campus/xiaoxiang/'
const manifest: Manifest = JSON.parse(await readFile(base + 'campus.json', 'utf8'))
let model: Awaited<ReturnType<GLTFLoader['parseAsync']>>['scene']
beforeAll(async () => {
  const bytes = await readFile(base + 'library.glb')
  model = (await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '')).scene
})

it('玻璃、框、衬面与 GLB 的变换和材质逐件对应', () => {
  const parts = bindParts(manifest, model)
  for (const [key, id] of Object.entries(ids)) {
    const part = parts.get(id)!
    expect(part.material).toBe(key === 'frame' ? 'metal' : key)
    expect(part.center[1]).toBeGreaterThan(0)
  }
  expect(parts.size).toBe(manifest.parts.length)
  expect(parts.get(ids.stone)!.center[2]).toBeLessThan(parts.get(ids.glass)!.center[2])
})

it('拒绝重复编号、缺失网格和错位的碰撞，提示具体编号', () => {
  const item = manifest.parts.find(p => p.id === ids.glass)!
  const invalid = (last: typeof item) => bindParts({ ...manifest, parts: [...manifest.parts, last] }, model)
  expect(() => invalid(item)).toThrow(ids.glass)
  expect(() => invalid({ ...item, id: 'library.unknown' })).toThrow('library.unknown')
  const moved = structuredClone(manifest)
  moved.parts[0]!.center[0] += 1
  expect(() => bindParts(moved, model)).toThrow(moved.parts[0]!.id)
})

it('模型包含北翼、主馆与南翼，包围盒与选定设计尺度一致', () => {
  const bounds = [0,1,2].map(axis => {
    const high = manifest.parts.map(p => p.center[axis]! + p.size[axis]!/2)
    const low = manifest.parts.map(p => p.center[axis]! - p.size[axis]!/2)
    return Math.max(...high) - Math.min(...low)
  })
  expect(bounds[0]).toBeCloseTo(144.6,2)
  expect(bounds[1]).toBeCloseTo(33.6,2)
  expect(bounds[2]).toBeCloseTo(72,2)
})

it('天鹅路的两条车道分别与桥面相接，自行车停放区位于图书馆西侧前坪', () => {
  expect([site.unit, site.x, site.z]).toEqual(['m','south','west'])
  const path = (way: number) => site.features.find(f=>f.way===way)!.points
  expect(path(382804977)[0]).toEqual(path(382807524).at(-1))
  expect(path(1026958181).at(-1)).toEqual(path(1026958182)[0])
  expect(path(601858255).every(([, z])=>z! > 9 && z! < 37)).toBe(true)
})

it('全区投影保留东西两侧教学、体育区和两条空中连廊的独立轮廓', () => {
  const ways = new Map(site.features.map(f => [f.way,f]))
  for (const id of [966198402,382786880,382796822,382796818,381902395,1253896187,
    1253896188,382863583,382873097,381902403,983556518,1184141286,1028640412,382813681,
    1304083514,382863569]) {
    expect(ways.has(id),String(id)).toBe(true)
  }
  expect(ways.get(382863583)!.points.every(([,z])=>z! < -165)).toBe(true)
  expect(ways.get(1184141286)!.points.every(([x,z])=>x! < -720 && z! > 1000)).toBe(true)
  expect(site.stadium.relation).toBe(17880215)
  for (const [x,z,u,v] of site.stadium.sections) {
    expect(Math.hypot(u!+419,v!-987)).toBeGreaterThan(Math.hypot(x!+419,z!-987))
  }
})
