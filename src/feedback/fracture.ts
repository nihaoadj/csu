import * as T from 'three'
import type {Physics} from '../physics/world'
import {trace} from '../player/aim'
import {orientation,type Part} from '../world/campus'

const limit=960
const axes=[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)]
const prism=new T.CylinderGeometry(.05,1,2,4).rotateZ(-Math.PI/2)
const xAxis=axes[0]!

// Keep chips attached only to real surviving edges, never to a destroyed panel.
// The ring buffer can drop the oldest details without changing collisions.
export class Fracture {
  private debris=new T.InstancedMesh(prism,
    new T.MeshStandardMaterial({flatShading:true,roughness:.87}),limit)
  private owners:(Part|undefined)[]=[]
  private cursor=0
  private pose=new T.Object3D()
  private tint=new T.Color()
  private zero=new T.Matrix4().makeScale(0,0,0)
  private origin=new T.Vector3()
  private direction=new T.Vector3()
  private tangent=new T.Vector3()

  constructor(scene:T.Scene,private physics:Physics) {
    this.debris.count=0
    this.debris.frustumCulled=false
    this.debris.receiveShadow=true
    this.debris.setColorAt(0,this.tint)
    scene.add(this.debris)
  }

  break(parts:Part[],eye:T.Vector3) {
    if(!parts.length) return
    const {owners,debris,origin,direction,tangent,pose}=this
    const removed=new Set(parts)
    let dirty=false
    for(let i=0;i<owners.length;i++) {
      const p=owners[i]
      if(p && removed.has(p)) {
        debris.setMatrixAt(i,this.zero)
        owners[i]=undefined
        dirty=true
      }
    }
    const stride=Math.max(1,Math.ceil(parts.length/32))
    for(let i=0;i<parts.length;i+=stride) {
      const part=parts[i]!
      const glass=part.material==='glass'
      if(!glass && !['tile','pillar','slab','wall','brick','porcelain','lining'].includes(part.finish)) continue
      if(origin.set(...part.center).distanceToSquared(eye)>180**2) continue
      const order=([0,1,2] as const).slice().sort((a,b)=>part.size[a]-part.size[b])
      const rotation=orientation(part)
      for(const [along,across] of [[order[1]!,order[2]!],[order[2]!,order[1]!]] as const) {
        const span=part.size[across]
        if(span<.38) continue
        tangent.copy(axes[across]!).applyQuaternion(rotation)
        for(const side of [-1,1]) {
          direction.copy(axes[along]!).applyQuaternion(rotation).multiplyScalar(side)
          origin.set(...part.center).addScaledVector(direction,part.size[along]/2-.12)
          const hit=trace(this.physics.world,origin,direction,.32)
          const owner=hit.collider && this.physics.byHandle.get(hit.collider.handle)
          if(!owner || owner.material==='wood' || owner.material==='foliage') continue
          direction.negate()
          const width=Math.min(.72,span*.6,Math.max(...owner.size)*.56)
          for(let j=0;j<7;j++) {
            const radius=(glass ? .038 : .092)*(.53+Math.random()*.58)
            const length=radius*(.68+Math.random()*1.76)
            pose.position.copy(hit.point).addScaledVector(tangent,(j/6-.5)*width)
              .addScaledVector(direction,length*.66)
            pose.quaternion.setFromUnitVectors(xAxis,direction)
            pose.rotateX(j*2.4)
            pose.rotateZ(Math.random()*.48-.24)
            pose.scale.set(length,radius,glass?radius*.31:radius)
            pose.updateMatrix()
            const slot=this.cursor
            this.cursor=(slot+1)%limit
            owners[slot]=owner
            debris.setMatrixAt(slot,pose.matrix)
            const tint=glass ? (j%2?0x82cfe5:0xd7faff) : (j%2?0x8e8275:0xb9aa97)
            debris.setColorAt(slot,this.tint.setHex(tint))
            debris.count=Math.max(debris.count,slot+1)
            dirty=true
          }
        }
      }
    }
    if(dirty) {
      debris.instanceMatrix.needsUpdate=true
      debris.instanceColor!.needsUpdate=true
    }
  }

  clear() {
    this.cursor=this.debris.count=this.owners.length=0
  }
}
