import * as T from 'three'
import type {Abilities} from '../player/abilities'

const tau=Math.PI*2
const sections=120, fibres=3, faces=5
const ring=faces*fibres
const skyNormal=new T.Vector3(0,-1,0)
const forward=new T.Vector3(0,0,1)

// Three interwoven filaments. Keep the cross sections and triangle indices
// fixed, updating only their position along the current span.
function braidedSilk() {
  const geometry=new T.BufferGeometry()
  const profile=new Float32Array((sections+1)*ring*2)
  const positions=new T.BufferAttribute(new Float32Array((sections+1)*ring*3),3)
  const colors=new T.BufferAttribute(new Float32Array(positions.array.length),3)
  const indices:number[]=[]
  const silk=[0xffffff,0x6592ac,0xeffaff].map(color=>new T.Color(color))
  for(let i=0;i<=sections;i++) {
    // Denser turns near the wrist, where the individual strands are visible.
    const twist=tau*12*Math.log2(1+3*i/sections)*.5
    for(let k=0;k<fibres;k++) {
      const angle=twist+tau*k/fibres
      const color=silk[k]!
      for(let j=0;j<faces;j++) {
        const a=angle+tau*j/faces
        const h=i*ring+k*faces+j
        profile[2*h]=Math.cos(angle)+1.06*Math.cos(a)
        profile[2*h+1]=Math.sin(angle)+1.06*Math.sin(a)
        const light=.74+.26*Math.sin(a)
        colors.setXYZ(h,color.r*light,color.g*light,color.b*light)
        if(i===sections) continue
        const next=j===faces-1?h-j:h+1
        indices.push(h,next,h+ring,next,next+ring,h+ring)
      }
    }
  }
  geometry.setIndex(indices)
  geometry.setAttribute('color',colors)
  geometry.setAttribute('position',positions.setUsage(T.DynamicDrawUsage))
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
  mesh.frustumCulled=false
  return {mesh,positions,profile}
}

// The anchor spreads along the hit surface, with all radial spokes meeting
// at the elevated tip where the strands merge into the load-bearing line.
function webAnchor() {
  const lines:number[]=[]
  const gap=tau/9
  for(let i=0;i<9;i++) {
    const a=i*gap
    const x=Math.cos(a),y=Math.sin(a)
    const reach=.88+.12*Math.cos(i*17)
    lines.push(0,0,.18,x*reach,y*reach,0)
    for(const r of [.16,.36,.62]) {
      const z=.18*(1-r/reach)
      let u=r*x,v=r*y
      for(let j=1;j<=5;j++) {
        const t=j/5,b=a+gap*t
        const radius=r*(1-.16*Math.sin(Math.PI*t))
        const p=Math.cos(b)*radius,q=Math.sin(b)*radius
        lines.push(u,v,z,p,q,z)
        u=p
        v=q
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(lines,3))
  return new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xe8faff,transparent:true,opacity:.9,depthWrite:false}))
}

export class AbilityFX {
  private silk=braidedSilk()
  private castTime=0
  private lastKnot=-1
  private target=webAnchor()
  private axis=new T.Vector3()
  private down=new T.Vector3()
  private inverse=new T.Quaternion()

  constructor(scene:T.Scene) {
    this.silk.mesh.visible=this.target.visible=false
    scene.add(this.silk.mesh,this.target)
  }

  draw(skill:Abilities,origin:T.Vector3,time:number) {
    const {mesh,positions,profile}=this.silk
    const point=skill.webPoint
    mesh.visible=this.target.visible=!!point
    if(!point) {
      this.lastKnot=-1
      return
    }
    // Unspool from the wrist. This only controls the visible triangles,
    // leaving the simulation and the exact catch time independent of FPS.
    const sky=!skill.anchor
    const knot=sky?skill.links:-1
    if(knot!==this.lastKnot) {
      this.lastKnot=knot
      this.castTime=time
    }
    const travel=sky && time?Math.min(1,.08+(time-this.castTime)/.085):1
    mesh.geometry.setDrawRange(0,Math.ceil(sections*travel)*ring*6)
    this.target.visible=travel===1
    const normal=skill.anchor?.normal??skyNormal
    this.target.scale.setScalar(sky?2.6:1)
    this.target.position.copy(point).addScaledVector(normal,.035)
    this.target.quaternion.setFromUnitVectors(forward,normal)
    const span=this.axis.subVectors(this.target.position,origin).addScaledVector(normal,.18*this.target.scale.x).length()
    mesh.position.copy(origin)
    mesh.quaternion.setFromUnitVectors(forward,this.axis.normalize())
    // Project gravity into the plane normal to the line so a vertical web
    // stays straight while a slack horizontal one visibly hangs down.
    const down=this.down.set(0,-1,0).applyQuaternion(this.inverse.copy(mesh.quaternion).invert())
    const slack=1-skill.tension
    const sag=Math.min(1.8,span*.09)*slack
    for(let i=0;i<=sections;i++) {
      const t=i/sections,bow=4*t*(1-t)
      const flutter=time?bow*(sag*.1+.17*(1-travel))*Math.sin((travel<1?3:12)*tau*t-17*time):0
      const x=down.x*sag*bow-down.y*flutter
      const y=down.y*sag*bow+down.x*flutter
      // Keep far sections legible against the sky without a thick wrist.
      const radius=.0058+Math.min(.029,span*t*.00088)
      for(let j=0;j<ring;j++) {
        const h=i*ring+j
        positions.setXYZ(h,x+profile[2*h]!*radius,y+profile[2*h+1]!*radius,span*t)
      }
    }
    positions.needsUpdate=true
  }
}
