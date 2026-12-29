import type { Part } from './campus'
import site from './site.json'
import { stadiumParts } from './stadium'
import { museum } from './museum'

// Additional campus buildings use mapped perimeter runs and horizontal roof slices.
// Coordinates are in the same XZ frame as the detailed library and teaching blocks.
export function districtParts() {
  const parts: Part[] = stadiumParts()
  const footprints = new Map(site.features.filter(f=>f.kind==='building').map(f=>[f.way,f.points]))
  for (const {way,height,floors,roof} of site.blocks) {
    if (way === 1304083515) continue // West stand is inside the mapped stadium ring.
    if (way===983566665) {
      parts.push(...museum())
      continue
    }
    if (way===1257104115) {
      // Jiangwan tower's end wall and rooftop plant, reference 01.
      for(const end of [-1,1]) {
        const z=end===1?-402.4:-527.7
        parts.push({id:`osm${way}.end.${end}`,finish:'sash',material:'metal',
          center:[-42.5,23.4,z],size:[4.9,20.8,.69]})
        parts.push({id:`osm${way}.name.${end}`,finish:'jiangwan',material:'metal',
          center:[-42.5,31.2,z+.49*end],size:[7,1.92,.2],yaw:end===1?0:Math.PI})
      }
      for(let i=0;i<4;i++) parts.push({id:`osm${way}.plant.${i}`,finish:'ribbed',material:'metal',
        center:[-43,36.45,-427-26*i],size:[6,2.3,5]})
    }
    const path = footprints.get(way)
    if (!path) throw new Error(`缺少楼栋轮廓 ${way}`)
    const gym = way===983556518 || way===1253865410
    const accent = gym ? 'ribbed' : way===382863583 ? 'porcelain' :
      [660915679,660915680,1029393708,1029393717,1029393718].includes(way) ? 'brick' : 'tile'
    const floorHeight = height/floors
    function run(id:string,x:number,z:number,xx:number,zz:number,depth:number,top=false,iRow=0) {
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
          // Subdivide each interior along the same clipped strips as the roof.
          // The sports halls have a clear span over the central playing area.
          for (let level=1;level<floors;level++) {
            if(gym && j>0 && j<bays-1) continue
            const base=level*floorHeight
            parts.push({id:tag+'.slab.'+level,center:[cx,base-.15,cz],
              size:[width,.3,depth+.005],yaw,material:'stone',finish:'slab'})
            if(width<4 || depth<2 || gym) continue
            if(j>0) parts.push({id:tag+'.column.'+level,center:[cx-dx/bays*.45,base-floorHeight/2,cz-dz/bays*.45],
              size:[.48,floorHeight,.48],yaw,material:'stone',finish:'pillar'})
            if(iRow%3===1 && j%3!==1) parts.push({id:tag+'.room.'+level,
              center:[cx,base-(floorHeight+.3)/2,cz],size:[width-2,floorHeight-.3,.19],
              yaw,material:'stone',finish:'wall'})
          }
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
    roof.forEach((p,i)=>run('roof'+i,p[0]!,p[1]!,p[2]!,p[3]!,p[4]!,true,i))
  }
  return parts
}
