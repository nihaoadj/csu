import { readFile } from 'node:fs/promises'
import { expect, it, beforeAll } from 'vitest'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { bindParts, type Manifest } from '../../src/world/campus'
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
