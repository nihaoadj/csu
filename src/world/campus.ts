import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { facadeMaterials } from './surfaces'

export type Vec3 = [number, number, number]
export type Substance = 'glass' | 'metal' | 'stone'
export interface Part {
  id: string
  material: Substance
  finish: string
  center: Vec3
  size: Vec3
}
export interface Manifest { building: string; unit: string; up: string; parts: Part[] }

const finishes: Record<string, Substance> = {
  tile: 'stone', pillar: 'stone', soffit: 'stone', lining: 'stone',
  glass: 'glass', aluminium: 'metal', sash: 'metal', nameplate: 'metal', lattice: 'metal',
}

function matches(actual: T.Vector3, expected: Vec3) {
  return Array.isArray(expected) && expected.length === 3 && expected.every(Number.isFinite)
    && actual.distanceTo(new T.Vector3(...expected)) < 0.001
}

// The export consists of axis-aligned unit meshes. Never use glTF node order for identity.
export function bindParts(data: Manifest, model: T.Group) {
  if (data.building !== 'library' || data.unit !== 'm' || data.up !== 'Y' || !data.parts?.length) {
    throw new Error('library · 校园清单的楼栋、坐标或单位错误')
  }
  const meshes = new Map<string, T.Mesh>()
  model.updateMatrixWorld()
  model.traverse(node => {
    if (!(node instanceof T.Mesh)) return
    const id = node.userData.partId
    if (!id || meshes.has(id)) throw new Error(`library · 网格编号异常 ${id ?? node.name}`)
    meshes.set(id, node)
  })
  const parts = new Map<string, Part & { mesh: T.Mesh }>()
  for (const p of data.parts) {
    const mesh = meshes.get(p.id)
    if (parts.has(p.id) || !mesh || !p.id.startsWith('library.')) {
      throw new Error(`library · 重复编号或缺少网格 ${p.id}`)
    }
    const bounds = new T.Box3().setFromObject(mesh)
    if (mesh.userData.finish !== p.finish || finishes[p.finish] !== p.material ||
        !matches(bounds.getCenter(new T.Vector3()), p.center) ||
        !matches(bounds.getSize(new T.Vector3()), p.size)) {
      throw new Error(`library · 材质或碰撞错位 ${p.id}`)
    }
    parts.set(p.id, { ...p, mesh })
  }
  for (const id of meshes.keys()) if (!parts.has(id)) throw new Error(`library · 清单缺少 ${id}`)
  return parts
}

const base = './assets/campus/xiaoxiang/'

async function readAsset<T>(url: string, decode: (response: Response) => Promise<T>) {
  const signal = AbortSignal.timeout(15_000)
  try {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await decode(response)
  } catch (error) {
    const reason = signal.aborted ? '请求超时' : error instanceof Error ? error.message : '读取失败'
    throw new Error(`${url.split('/').pop()} 加载失败（${reason}）`, { cause: error })
  }
}

export async function loadCampus() {
  const data = await readAsset<Manifest>(base + 'campus.json', response => response.json())
  const { scene } = await readAsset(base + 'library.glb', async response =>
    new GLTFLoader().parseAsync(await response.arrayBuffer(), base))
  const parts = bindParts(data, scene)
  const group = new T.Group()
  const slots = new Map<string, { batch: T.InstancedMesh; index: number; pose: T.Matrix4 }>()
  const materials = facadeMaterials()
  const batches = new Map<string, {id: string; mesh: T.Mesh}[]>()
  for (const part of parts.values()) {
    const batch = batches.get(part.finish)
    if (batch) batch.push(part)
    else batches.set(part.finish,[part])
  }
  for (const [finish, material] of Object.entries(materials)) {
    const entries = batches.get(finish)
    if (!entries) continue
    const geo = entries[0]!.mesh.geometry
    // Blender's cube atlas packs six faces. Map each front face to a full panel.
    const xyz = geo.getAttribute('position')
    const uv = geo.getAttribute('uv')
    for (let i = 0; i < xyz.count; i++) uv.setXY(i, xyz.getX(i) + .5, xyz.getY(i) + .5)
    const batch = new T.InstancedMesh(geo, material, entries.length)
    batch.castShadow = finish !== 'glass' && finish !== 'lattice'
    batch.receiveShadow = true
    entries.forEach(({ id, mesh }, index) => {
      batch.setMatrixAt(index, mesh.matrixWorld)
      slots.set(id, { batch, index, pose: mesh.matrixWorld })
    })
    group.add(batch)
  }
  const hidden = new T.Matrix4().makeScale(0, 0, 0)
  function visible(id: string, show: boolean) {
    const { batch, index, pose } = slots.get(id)!
    batch.setMatrixAt(index, show ? pose : hidden)
    batch.instanceMatrix.needsUpdate = true
  }
  return { group, parts: data.parts, visible }
}
