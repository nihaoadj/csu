import * as T from 'three'
import { loadModel } from './assets'
import { assembleOverview, districtKey } from './overview'
import { props } from './props'
import { libraryInterior, classrooms } from './interior'
import type { Physics } from '../physics/world'
import { districtParts } from './district'
import { landmarkParts } from './landmarks'
import { facadeProfiles } from './detail'
import { Vegetation } from './vegetation'
import { facadeMaterials } from './surfaces'

export type Vec3 = [number, number, number]
export type Substance = 'glass' | 'metal' | 'stone' | 'wood' | 'foliage'
export interface Part {
  id: string
  material: Substance
  finish: string
  center: Vec3
  size: Vec3
  yaw?: number
  roll?: number
  support?: string
  /** Triangle soup relative to center, shared with the clipped rendering surface. */
  triangles?: Float32Array
}
export function orientation(part: Part) {
  return new T.Quaternion().setFromEuler(new T.Euler(0,part.yaw,part.roll,'YXZ'))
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

export async function loadCampus() {
  const plants=new Vegetation()
  const [model,furniture] = await Promise.all([loadModel('overview/xiaoxiang.glb'),props(plants)])
  const campus=landmarkParts(model)
  const furnishings=[...libraryInterior(),...classrooms(),...districtParts()]
  const parts=[...campus.parts,...furnishings]
  const materials: Record<string,T.Material> = facadeMaterials()
  const box = new T.BoxGeometry()
  const group = new T.Group()
  const slots = new Map<string, { batch: T.InstancedMesh; index: number; pose: T.Matrix4 }>()
  const districts = new Map<string,T.Group>()
  const batches = new Map<string,Part[]>()
  for (const part of furnishings) {
    const area = districtKey(part.id)
    const key = area + '.' + part.finish
    if (!batches.has(key)) batches.set(key,[])
    batches.get(key)!.push(part)
  }
  for (const entries of batches.values()) {
    const first = entries[0]!
    const material = materials[first.finish]
    if (!material) throw new Error(`缺少材质 ${first.id} · ${first.finish}`)
    const batch = new T.InstancedMesh(box,material,entries.length)
    batch.castShadow = first.material !== 'glass' && first.finish !== 'lattice'
    batch.receiveShadow = true
    entries.forEach((part,index) => {
      const {id} = part
      if (slots.has(id)) throw new Error(`重复部件 ${id}`)
      const pose = new T.Matrix4().compose(
        new T.Vector3(...part.center),orientation(part),new T.Vector3(...part.size))
      batch.setMatrixAt(index, pose)
      slots.set(id, { batch, index, pose })
    })
    batch.computeBoundingSphere()
    const district = districtKey(first.id)
    if (!districts.has(district)) districts.set(district,new T.Group())
    districts.get(district)!.add(batch)
  }
  const profiles=facadeProfiles(districts,furnishings)
  group.add(...districts.values(),furniture.group,campus.group)
  const overview = assembleOverview(model,group,districts)
  const hidden = new T.Matrix4().makeScale(0,0,0)
  function visible(id:string, show:boolean) {
    if (id.startsWith('plant.')) return plants.visible(id,show)
    if (campus.visible(id,show)) return
    const { batch, index, pose } = slots.get(id)!
    profiles(id,show)
    overview.proxies.get(districtKey(id))?.change(show)
    batch.setMatrixAt(index, show ? pose : hidden)
    batch.instanceMatrix.addUpdateRange(index*16,16)
    batch.instanceMatrix.needsUpdate = true
  }
  return {
    group,parts,plants,visible,
    collide(physics:Physics) {
      overview.collide(physics)
      furniture.collide(physics)
    },
    update(eye:T.Vector3) {
      furniture.update(eye)
      for (const landmark of overview.proxies.values()) landmark.update(eye)
    },
  }
}
