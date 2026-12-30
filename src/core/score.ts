import type { Part } from '../world/campus'

const points = {glass:10,metal:20,stone:30,wood:25,foliage:5}
const duration = 2.5
const epsilon = 1e-9
const rush = {seconds:.75, parts:15, reward:300}

// The threshold piece already earns the higher multiplier. The first
// milestone is a welcome bonus before the multiplier starts climbing.
const tiers = [
  {count:0, multiplier:1, bonus:0},
  {count:5, multiplier:1, bonus:100},
  {count:10, multiplier:2, bonus:200},
  {count:20, multiplier:3, bonus:400},
  {count:30, multiplier:4, bonus:600},
  {count:40, multiplier:5, bonus:1000},
  {count:75, multiplier:6, bonus:1500},
  {count:125, multiplier:7, bonus:2500},
  {count:200, multiplier:8, bonus:4000},
  {count:300, multiplier:9, bonus:6000},
  {count:500, multiplier:10, bonus:10000},
] as const
const encore = {interval:250, bonus:5000}

export type ScoreCue = 'hit'|'rush'|'tier'|'record'|'bank'

export class Score {
  combo = 0
  longest = 0
  chainPoints = 0
  bestChain = 0
  materialPoints = 0
  extraPoints = 0
  milestoneBonus = 0
  speedBonus = 0
  private remaining = 0
  private tier = 0
  private time = 0
  private recent:number[] = []

  get total() { return this.materialPoints+this.extraPoints+this.milestoneBonus+this.speedBonus }
  get meter() { return this.remaining/duration }
  get multiplier() { return tiers[this.tier]!.multiplier }
  get nextGoal() {
    return tiers[this.tier+1]?.count ?? (Math.floor(this.combo/encore.interval)+1)*encore.interval
  }
  get nextBonus() { return tiers[this.tier+1]?.bonus ?? encore.bonus }

  private endChain() {
    this.chainPoints=this.combo=this.remaining=this.tier=this.time=0
    this.recent.length=0
  }

  // Only newly detached parts arrive here. Use simulation time so that
  // pausing, rendering and grouping several steps never change the payout.
  advance(parts:readonly Part[],dt:number) {
    if(this.combo) {
      this.remaining-=dt
      if(this.remaining<=epsilon) this.endChain()
    }
    this.time+=dt
    if(!parts.length) return

    const before=this.total
    this.remaining=duration
    // This queue holds at most 14 unmatched timestamps between steps.
    while(this.recent.length && this.time-this.recent[0]!>rush.seconds+epsilon) this.recent.shift()
    for(const part of parts) {
      this.combo++
      const next=tiers[this.tier+1]
      if(next && this.combo===next.count) {
        this.tier++
        this.milestoneBonus+=next.bonus
      } else if(!next && this.combo%encore.interval===0) {
        this.milestoneBonus+=encore.bonus
      }
      const value=points[part.material]
      this.materialPoints+=value
      this.extraPoints+=value*(this.multiplier-1)
      this.recent.push(this.time)
      if(this.recent.length===rush.parts) {
        this.speedBonus+=rush.reward
        this.recent.length=0
      }
    }
    this.chainPoints+=this.total-before
    this.longest=Math.max(this.longest,this.combo)
    this.bestChain=Math.max(this.bestChain,this.chainPoints)
  }

  reset() {
    this.endChain()
    this.longest=this.bestChain=this.materialPoints=this.extraPoints=this.milestoneBonus=this.speedBonus=0
  }
}
