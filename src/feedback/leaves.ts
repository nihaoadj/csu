import * as T from 'three'
import type {Part} from '../world/campus'

const limit=800
function blade() {
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    0,1,0, -.5,.1,.16, 0,0,0, .5,.1,.22, 0,-1,.12,
  ],3))
  geometry.setIndex([0,1,2,0,2,3,1,4,2,2,4,3])
  geometry.computeVertexNormals()
  return geometry
}

export class LeafFall {
  private mesh=new T.InstancedMesh(blade(),new T.MeshStandardMaterial({
    side:T.DoubleSide,flatShading:true,roughness:.88,
  }),limit)
  private pieces=Array.from({length:limit},()=>({
    point:new T.Vector3(),velocity:new T.Vector3(),life:0,age:0,tint:new T.Color(),size:0,
  }))
  private pose=new T.Object3D()
  private cursor=0
  private remaining=0

  constructor(scene:T.Scene) {
    this.mesh.count=0
    this.mesh.frustumCulled=false
    this.mesh.setColorAt(0,new T.Color())
    scene.add(this.mesh)
  }

  update(dt:number,parts:Part[],reduced:boolean) {
    if(reduced) {
      if(this.remaining) this.clear()
      return
    }
    let budget=300
    for(const part of parts) {
      if(part.material!=='foliage') continue
      const [w,h,d]=part.size
      const flowers=part.finish!=='crown'
      const n=flowers?22:52
      for(let i=0;i<n && budget>0;i++,budget--) {
        const piece=this.pieces[this.cursor]!
        this.cursor=(this.cursor+1)%limit
        piece.age=0
        piece.life=1.76+Math.random()*1.35
        piece.size=.056+Math.random()*.15
        piece.velocity.randomDirection()
        piece.point.set(...part.center)
        piece.point.x+=piece.velocity.x*w*.29
        piece.point.y+=piece.velocity.y*h*.31
        piece.point.z+=piece.velocity.z*d*.29
        piece.velocity.multiplyScalar(2+Math.random()*8)
        piece.velocity.y+=3.85
        piece.tint.setHex(flowers && i%3===0 ? (i%2?0xff7854:0xffcf39)
          : [0x327541,0x639534,0xadcb33,0x98d453][i%4]!)
        this.remaining=Math.max(this.remaining,piece.life)
      }
      if(!budget) break
    }
    if(!this.remaining) return
    this.remaining=Math.max(0,this.remaining-dt)
    const {mesh,pose}=this
    mesh.count=0
    for(const [i,p] of this.pieces.entries()) {
      if(p.age>=p.life) continue
      const t=p.age+=dt
      const phase=t*6+i*2.4
      p.velocity.multiplyScalar(Math.exp(-dt*2.54))
      p.velocity.y-=dt*7
      p.point.addScaledVector(p.velocity,dt)
      p.point.x+=Math.cos(phase)*dt
      p.point.z+=Math.sin(phase)*dt*.74
      if(p.point.y<.045) p.point.y=.045
      pose.position.copy(p.point)
      pose.rotation.set(p.point.y===.045 ? Math.PI/2 : phase*.85,Math.sin(phase)*.72,i+t*2.4)
      pose.scale.setScalar(p.size*Math.min(1,Math.max(0,(p.life-t)*3)))
      pose.updateMatrix()
      mesh.setColorAt(mesh.count,p.tint)
      mesh.setMatrixAt(mesh.count++,pose.matrix)
    }
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor!.needsUpdate=true
  }

  clear() {
    this.remaining=this.mesh.count=0
    for(const p of this.pieces) p.life=0
  }
}
