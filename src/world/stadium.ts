import { Vector2 } from 'three'
import type { Part } from './campus'
import site from './site.json'

// Radial sections run between the mapped boundaries of the open field
// and the stadium exterior. Seating, height profile and roof panels are estimates.
export function stadiumParts() {
  const sections = site.stadium.sections.map(([x,z,u,v])=>({
    inner:new Vector2(x,z), outer:new Vector2(u,v),
  }))
  const parts:Part[] = []
  sections.forEach((a,i)=>{
    const b = sections[(i+1)%sections.length]!
    const at = (t:number) => a.inner.clone().lerp(a.outer,t)
    const across = (t:number) => b.inner.clone().lerp(b.outer,t)
    const west = Math.max(0,(a.outer.y-987)/118)
    const height = 10+10*west+4*Math.max(0,(987-a.outer.y)/98)
    const depth = a.inner.distanceTo(a.outer)
    function beam(name:string,finish:string,start:Vector2,end:Vector2,y:number,h:number,d:number) {
      const delta = end.clone().sub(start)
      parts.push({id:`stadium.${i}.${name}`,material:finish==='soffit'?'stone':'metal',finish,
        center:[(start.x+end.x)/2,y,(start.y+end.y)/2],size:[delta.length()+.07,h,d],
        yaw:-Math.atan2(delta.y,delta.x)})
    }
    const rows = i%24===0 ? 0 : Math.min(18,Math.floor(depth*.63))
    const aisle = i%8===0
    for(let row=0;row<rows;row++) {
      const t = (row+.6)/depth
      const y = .6+row*.44
      const from = at(t), to = across(t)
      beam('step'+row,'soffit',from,to,y/2,y,1.18)
      if (!aisle) beam('seats'+row,row%9<5?'blueSeats':'aquaSeats',
        from.clone().lerp(to,.035),to.clone().lerp(from,.035),y+.17,.4,.61)
    }
    // Leave four gaps connecting the field to the concourse.
    beam('post','aluminium',at(.91),at(.91+.5/depth),height/2,height,.48)
    beam('rim','ribbed',a.outer,b.outer,height-1.5,2.6,.52)
    beam('fascia','canopy',a.inner,b.inner,height,.85,.38)
    beam('rib','aluminium',a.inner,a.outer,height-.47,.61,.32)
    const panels = Math.ceil(depth/5)
    for(let j=0;j<panels;j++) {
      const t=(j+.5)/panels
      beam('roof'+j,'canopy',at(t),across(t),height+.05,.48,depth/panels+.46)
    }
  })
  return parts
}
