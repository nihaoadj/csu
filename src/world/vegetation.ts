import * as T from 'three'
import type { Part, Vec3 } from './campus'

interface Slot { mesh:T.InstancedMesh; index:number; pose:T.Matrix4 }
type Animate = (matrix?:T.Matrix4)=>void
interface Falling { base:T.Vector3; axis:T.Vector3; age:number; slots:Slot[]; hooks:Animate[] }
const hidden = new T.Matrix4().makeScale(0,0,0)
const up = new T.Vector3(0,1,0)

function show(slot:Slot, matrix:T.Matrix4) {
  slot.mesh.setMatrixAt(slot.index,matrix)
  slot.mesh.instanceMatrix.addUpdateRange(slot.index*16,16)
  slot.mesh.instanceMatrix.needsUpdate=true
}

export class Vegetation {
  readonly parts:Part[]=[]
  private slots=new Map<string,Slot[]>()
  private falling:Falling[]=[]
  private transform=new T.Matrix4()
  private pose=new T.Matrix4()
  private rotation=new T.Quaternion()
  private scale=new T.Vector3()
  private motions=new Map<string,Animate>()
  private hooks=new Map<string,(on:boolean)=>void>()

  add(id:string,finish:'trunk'|'crown'|'bush'|'flowers',center:Vec3,size:Vec3,support?:string,yaw=0) {
    if(this.slots.has(id)) throw new Error('重复植物编号 '+id)
    this.parts.push({id,center,size,finish,support,yaw,material:finish==='trunk'?'wood':'foliage'})
    this.slots.set(id,[])
    return id
  }

  bind(id:string,mesh:T.InstancedMesh,index:number,pose:T.Matrix4) {
    this.slots.get(id)!.push({mesh,index,pose})
  }

  // Imported props rebuild their instance lists when the selected LOD changes.
  onVisibility(id:string,hook:(on:boolean)=>void,animate:Animate) {
    this.hooks.set(id,hook)
    this.motions.set(id,animate)
  }

  visible(id:string,on:boolean) {
    for(const slot of this.slots.get(id)!) show(slot,on?slot.pose:hidden)
    this.hooks.get(id)?.(on)
  }

  // Animate only pieces that broke in the same step. Previously pruned crowns
  // must stay gone. These are transient visuals, separate from solid colliders.
  step(dt:number,detached:Part[],eye:T.Vector3,reduced:boolean) {
    if (!reduced && detached.length) {
      for(const trunk of detached) {
        if(trunk.finish!=='trunk' || this.falling.length>=8) continue
        const slots=this.slots.get(trunk.id)!
        if (!slots.length && !this.motions.has(trunk.id)) continue
        const base=new T.Vector3(...trunk.center)
        base.y-=trunk.size[1]/2
        const axis=base.clone().sub(eye).cross(up).normalize().negate().applyAxisAngle(up,.93)
        if(!axis.lengthSq()) axis.set(1,0,0)
        const pieces=slots.slice()
        const hooks:Animate[]=[]
        for(const p of detached) if(p===trunk || p.support===trunk.id) {
          if(p!==trunk) pieces.push(...this.slots.get(p.id)!)
          const animate=this.motions.get(p.id)
          if(animate) hooks.push(animate)
        }
        this.falling.push({base,axis,age:0,slots:pieces,hooks})
      }
    }
    for(let i=this.falling.length-1;i>=0;i--) {
      const fall=this.falling[i]!
      fall.age+=dt
      if(reduced || fall.age>=1.22) {
        for(const slot of fall.slots) show(slot,hidden)
        for(const animate of fall.hooks) animate()
        this.falling.splice(i,1)
        continue
      }
      const t=Math.min(1,fall.age/.94)
      const angle=1.38*t*t-.08*Math.sin(19*Math.max(0,fall.age-.94))
      this.rotation.setFromAxisAngle(fall.axis,angle)
      this.scale.setScalar(Math.min(1,(1.22-fall.age)*4))
      const {x,y,z}=fall.base
      this.transform.compose(fall.base,this.rotation,this.scale)
        .multiply(this.pose.makeTranslation(-x,-y,-z))
      for(const animate of fall.hooks) animate(this.transform)
      for(const slot of fall.slots) show(slot,this.pose.multiplyMatrices(this.transform,slot.pose))
    }
  }

  reset() {
    for(const fall of this.falling) for(const animate of fall.hooks) animate()
    this.falling.length=0
  }
}
