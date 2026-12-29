import { Parts } from '../destruction/parts'
import { SOLID, type Physics } from '../physics/world'
import type { Part } from '../world/campus'

export class Round {
  readonly parts: Parts
  serial = 0

  constructor(private physics: Physics, parts: Part[], private visible: (id:string, on:boolean) => void) {
    this.parts = new Parts(parts)
  }

  private project(part: Part, intact: boolean) {
    // Rapier can still return disabled colliders before the next broad-phase update.
    this.physics.byId.get(part.id)!.setCollisionGroups(intact ? SOLID : 0)
    this.visible(part.id, intact)
  }

  advance(dt: number) {
    const detached = this.parts.advance(dt)
    for (const part of detached) this.project(part,false)
    return detached
  }

  reset() {
    this.serial++
    const restored = this.parts.reset()
    for (const part of restored) this.project(part,true)
    return restored
  }
}
