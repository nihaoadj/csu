import { beforeAll, expect, it } from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import { Scene, Vector3 } from 'three'
import { buildWorld } from '../../src/physics/world'
import { Vegetation } from '../../src/world/vegetation'
import { furnishPlaza, disposeScene } from '../../src/world/plaza'
import { trace } from '../../src/player/aim'
import site from '../../src/world/site.json'
import {placements,placeColliders,propBoxes} from '../../src/world/props'
import catalog from '../../public/assets/campus/xiaoxiang/props/catalog.json'

beforeAll(async () => { await RAPIER.init() })

it('前坪步道和进场车道边线不被树池或灯杆截断', () => {
  const physics = buildWorld([])
  const scene = new Scene()
  try {
    const plants=new Vegetation()
    furnishPlaza(scene, physics,plants)
    for (const part of plants.parts) physics.add(part)
    for(const [key,poses] of placements()) {
      const model=catalog.assets.find(a=>a.id===key)!
      placeColliders(physics,poses,propBoxes(key,model.colliders))
    }
    physics.world.step()
    const blocked = new Set<number>()
    for (const { way, points, kind } of site.features) {
      if (!['walk','street','service','bridge'].includes(kind)) continue
      const inset = kind === 'walk' ? .65 : kind === 'service' ? 2.2 : 2.4
      const path = points.map(([x,z]) => new Vector3(x,.23,z))
      for (let i = 1; i < path.length; i++) {
        const start = path[i-1]!
        const direction = path[i]!.clone().sub(start)
        const length = direction.length()
        direction.normalize()
        const side = new Vector3(-direction.z,0,direction.x)
        for (const offset of [-inset,0,inset]) {
          const from = start.clone().addScaledVector(side,offset)
          if (trace(physics.world, from, direction, length).collider) blocked.add(way)
        }
      }
    }
    expect([...blocked]).toEqual([])
  } finally {
    disposeScene(scene)
    physics.world.free()
  }
})
