import type { Part } from '../world/campus'

const points = {glass:10,metal:20,stone:30,wood:25,foliage:5}
const duration = 2.5

export class Score {
  total = 0
  combo = 0
  longest = 0
  private remaining = 0
  get meter() { return this.remaining/duration }
  get multiplier() { return Math.min(5,1+Math.floor(this.combo/10)) }

  // Called once per simulation step, only with newly detached parts.
  advance(parts:readonly Part[],dt:number) {
    this.remaining=Math.max(0,this.remaining-dt)
    if (!this.remaining) this.combo=0
    for (const part of parts) {
      this.remaining=duration
      this.combo++
      this.total+=points[part.material]*this.multiplier
    }
    this.longest=Math.max(this.longest,this.combo)
  }

  reset() {
    this.total=this.combo=this.longest=this.remaining=0
  }
}
