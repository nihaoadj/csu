import type { Part } from './campus'
import site from './site.json'
import { stadiumParts } from './stadium'

// Additional campus buildings use mapped perimeter runs and horizontal roof slices.
// Coordinates are in the same XZ frame as the detailed library and teaching blocks.
export function districtParts() {
  const parts: Part[] = stadiumParts()
  const footprints = new Map(site.features.filter(f=>f.kind==='building').map(f=>[f.way,f.points]))
  for (const {way,height,floors,roof} of site.blocks) {
    if (way === 1304083515) continue // West stand is inside the mapped stadium ring.
    const path = footprints.get(way)
    if (!path) throw new Error(`缺少楼栋轮廓 ${way}`)
    const gym = way===983556518 || way===1253865410
    const accent = gym ? 'ribbed' : way===382863583 ? 'porcelain' :
      [660915679,660915680,1029393708,1029393717,1029393718].includes(way) ? 'brick' : 'tile'
    const floorHeight = height/floors
    function run(id:string,x:number,z:number,xx:number,zz:number,depth:number,top=false) {
      const dx = xx-x, dz = zz-z
      const length = Math.hypot(dx,dz)
      if (length < .05) return
      const bays = Math.ceil(length/(top ? 11 : gym ? 7.5 : 8.4))
      const width = length/bays
      const yaw = -Math.atan2(dz,dx)
      for (let j=0;j<bays;j++) {
        const cx=x+dx*(j+.5)/bays, cz=z+dz*(j+.5)/bays
        const tag = `osm${way}.${id}.${j}`
        if (top) {
          parts.push({ id:tag, center:[cx,height,cz], size:[width+.016,.44,depth+.02],
            yaw, material:'metal', finish:gym ? 'ribbed' : 'roof' })
          continue
        }
        // Separate the spandrel from the window strip to leave real openings.
        const narrow = width < 2 || way===1253865411
        const mullion = gym ? .36 : .56
        if (!narrow) {
          parts.push({id:tag+'.cornice',center:[cx,height+.18,cz],size:[width+.04,.47,gym?2.8:1.26],
            yaw,material:'stone',finish:gym?'ribbed':'pillar'})
        }
        for (let level=0;level<floors;level++) {
          const base = level*floorHeight
          const band = narrow ? floorHeight : floorHeight*(gym ? .18 : .33)
          parts.push({id:`${tag}.${level}.sill`,center:[cx,base+band/2,cz],size:[width,band,depth],
            yaw,material:'stone',finish:accent})
          if (narrow) continue
          parts.push({id:`${tag}.${level}.window`,center:[cx,base+(floorHeight+band)/2,cz],
            size:[width-mullion,floorHeight-band,.15],yaw,material:'glass',finish:gym?'seaGlass':'framed'})
        }
        if (narrow) continue
        for (const side of [-1,1]) {
          const f = side*(width/2-mullion/4)/length
          parts.push({id:tag+'.pier.'+side,center:[cx+dx*f,height/2,cz+dz*f],
            size:[mullion/2,height,.58],yaw,material:'stone',finish:accent})
        }
      }
    }
    for (let i=1;i<path.length;i++) {
      const a=path[i-1]!, b=path[i]!
      run('edge'+i,a[0]!,a[1]!,b[0]!,b[1]!,.38)
    }
    roof.forEach((p,i)=>run('roof'+i,p[0]!,p[1]!,p[2]!,p[3]!,p[4]!,true))
  }
  return parts
}
