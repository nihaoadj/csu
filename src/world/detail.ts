import * as T from 'three'
import {orientation, type Part} from './campus'

interface Piece { id:string; matrix:T.Matrix4; color:number }

// Secondary profiles belong to their panel. Use its local coordinates so that
// side elevations and rotated teaching blocks keep the same reveal depth.
export function facadeProfiles(districts:Map<string,T.Group>,parts:Part[]) {
  const geometry=new T.BoxGeometry()
  const material=new T.MeshStandardMaterial({roughness:.42,metalness:.41})
  const rows=new Map<string,Piece[]>()
  const local=new T.Matrix4()
  const base=new T.Matrix4()
  const turn=new T.Matrix4().makeRotationY(Math.PI/2)
  const links=new Map<string,{mesh:T.InstancedMesh;index:number;pose:T.Matrix4}[]>()
  for(const part of parts) {
    const district=part.id.split('.')[0]!
    if(!['library','A','B','C','D'].includes(district)) continue
    const interior=part.id.startsWith('library.inside.') || part.id.includes('.classroom.')
    if(!interior && part.finish!=='glass' && part.finish!=='lattice') continue
    const [x,h,z]=part.size
    const width=Math.max(x,z),depth=Math.min(x,z)
    if(!interior && (width<.45 || h<.45 || depth>.45)) continue
    if(!rows.has(district)) rows.set(district,[])
    const row=rows.get(district)!
    base.makeRotationFromQuaternion(orientation(part)).setPosition(...part.center)
    if(!interior && z>x) base.multiply(turn)
    function trim(u:number,v:number,w:number,height:number,d:number,color:number,out=0) {
      local.makeScale(w,height,d).setPosition(u,v,out)
      row.push({id:part.id,matrix:new T.Matrix4().multiplyMatrices(base,local),color})
    }
    if(interior) {
      if(part.id.includes('.service.')) {
        if(part.finish==='oak') {
          for(let i=0;i<24;i++) trim((i-11.5)*.122,0,.083,.81,.056,0xad7646,z/2)
          trim(0,-.48,x,.12,z+.045,0x433531)
          trim(0,.445,x,.042,z+.092,0xf2c583)
          trim(0,.5,x,.055,z+.08,0x1f383b)
        } else if(part.finish==='sash') {
          trim(0,0,.79,.47,.026,0x235f71,.093)
          trim(0,.16,.72,.053,.012,0xc9e7e7,.111)
          for(let i=0;i<4;i++) trim(-.08,-.15+i*.064,.49,.026,.014,0x87d8d6,.111)
          trim(.26,-.06,.14,.23,.014,0xf1be6a,.111)
        } else if(part.finish==='fabric') {
          for(let i=0;i<7;i++) trim((i-3)*.422,0,.016,h,.025,0x1d4544,z/2)
          trim(0,1.89,x,.05,z+.05,0xd6af74)
          trim(0,-.03,x,.026,z+.045,0xb6905d)
        }
      } else if(part.finish==='books') {
        for(let i=0;i<6;i++) trim(0,(i-2.5)*h/5,x,.044,z+.065,0xbc8a51)
        for(const side of [-1,1]) trim(side*x/2,0,.056,h,z+.064,0x68462d)
      } else if(part.id.endsWith('.blackboard')) {
        for(const side of [-1,1]) {
          trim(side*x/2,0,.055,h,z+.06,0xb0b9b4)
          trim(0,side*h/2,x,.05,z+.076,0xc9cecb)
        }
        trim(0,-h/2,x,.032,.16,0x94a6a3,.076)
        trim(0,0,.028,h,z+.025,0x517570)
        trim(-1.94,-h/2+.055,.19,.067,.075,0x705e44,.095)
        for(let i=0;i<3;i++) trim(.51+.155*i,-h/2+.03,.115,.023,.024,0xfff6dc,.111)
      } else if(part.finish==='lamp') {
        for(const side of [-1,1]) trim(0,0,x,.12,.022,0x53626a,z/2*side)
      } else if(part.id.includes('.hall.column.')) {
        for(const side of [-1,1]) trim(side*x*.47,0,.038,h,z+.026,0xd5bc8a)
      }
      continue
    }
    if(part.finish==='lattice') {
      for(let i=0;i<=6;i++) trim(width*(i/6-.5),0,.028,h,depth+.07,0xe2ddcc)
      for(let j=0;j<=4;j++) trim(0,h*(j/4-.5),width,.035,depth+.065,0xd3cebc)
      continue
    }
    for(const side of [-1,1]) {
      trim(side*(width/2-.021),0,.042,h,depth+.043,0x233447)
      trim(0,side*(h/2-.024),width,.048,depth+.052,0x4b6574)
    }
    trim(0,-h/2+.06,width,.032,depth+.14,0x92a6a8)
    if(part.id.startsWith('library.entry.pane.') && part.center[1]<1.8) {
      trim(0,.03,width,.063,depth+.009,0x91b3b7)
      trim(0,.135,width,.016,depth+.009,0x91b3b7)
      const side=Number(part.id.split('.')[3])%2?-1:1
      trim(side*(width/2-.15),-.18,.045,.66,depth+.16,0xc8d0c7)
    }
  }
  for(const [district,row] of rows) {
    const mesh=new T.InstancedMesh(geometry,material,row.length)
    mesh.receiveShadow=true
    const tint=new T.Color()
    row.forEach(({id,matrix,color},index)=>{
      mesh.setMatrixAt(index,matrix)
      mesh.setColorAt(index,tint.setHex(color))
      if(!links.has(id)) links.set(id,[])
      links.get(id)!.push({mesh,index,pose:matrix})
    })
    mesh.computeBoundingSphere()
    districts.get(district)!.add(mesh)
  }
  const hidden=new T.Matrix4().makeScale(0,0,0)
  return (id:string,on:boolean)=>{
    const slots=links.get(id)
    if(!slots) return
    for(const {mesh,index,pose} of slots) mesh.setMatrixAt(index,on?pose:hidden)
    const {mesh,index}=slots[0]!
    mesh.instanceMatrix.addUpdateRange(index*16,slots.length*16)
    mesh.instanceMatrix.needsUpdate=true
  }
}
