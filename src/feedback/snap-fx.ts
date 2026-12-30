import * as T from 'three'
import type {Abilities} from '../player/abilities'
import type {Impact} from '../weapons/pulse'

const forward=new T.Vector3(0,0,1)
const tau=2*Math.PI
const stones=[0xff7118,0xff234b,0x168aff,0xa341ff,0xffcb14,0x18ea8a].map(value=>new T.Color(value))
const white=new T.Color(0xfff9e4)
const sparks=144
const life=1.14

// A bright edge with a soft falloff into the sphere's equator. The translucent
// interior stays clear so the fracture and the material under the reticle show.
function front(inner:number,color:number) {
  const geometry=new T.RingGeometry(inner,1,144,4)
  const rgba:number[]=[]
  const tint=new T.Color(color)
  for(const alpha of [0,.11,.36,1,0]) for(let i=0;i<=144;i++) {
    const v=alpha===1?white:tint
    rgba.push(v.r,v.g,v.b,alpha)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  material.forceSinglePass=true
  return new T.Mesh(geometry,material)
}

function align(group:T.Group,point:T.Vector3,normal:T.Vector3,radius:number) {
  group.position.copy(point).addScaledVector(normal,.28)
  group.quaternion.setFromUnitVectors(forward,normal)
  group.scale.setScalar(radius)
}

export class SnapFX {
  private marker=new T.Group()
  private blast=new T.Group()
  private particles=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),sparks)
  private orbit=new T.InstancedMesh(this.particles.geometry,new T.MeshBasicMaterial(),stones.length*16)
  private shock=front(.86,0xb055ff)
  private echo=front(.93,0xffb32c)
  private pose=new T.Object3D()
  private time=0
  private age=life

  constructor(scene:T.Scene) {
    // Both batches move inside the same local volume for their entire lifetime.
    this.orbit.boundingSphere=new T.Sphere(new T.Vector3(),1.15)
    this.particles.boundingSphere=new T.Sphere(new T.Vector3(),1.8)
    for(let i=0;i<sparks;i++) {
      this.particles.setColorAt(i,i%7===0?white:stones[i%6]!)
    }
    for(let i=0;i<this.orbit.count;i++) this.orbit.setColorAt(i,i<6?white:stones[i%6]!)
    this.marker.add(front(.968,0xf39f20),this.orbit)
    this.blast.add(this.shock,this.echo,this.particles)
    scene.add(this.marker,this.blast)
    this.clear()
  }

  draw(skill:Abilities,reduced:boolean) {
    const {anchor,charge}=skill
    this.marker.visible=skill.id==='thanos' && !!anchor
    if(reduced) {
      this.age=life
      this.blast.visible=false
    }
    if(!anchor || !this.marker.visible) return
    align(this.marker,anchor.point,anchor.normal,skill.snapRadius)
    const {pose,orbit}=this
    // Place the stones inside the maximum radius. The outer halo remains
    // metric while the six trails wind towards the centre as charge rises.
    orbit.count=reduced?12:orbit.instanceMatrix.count
    for(let i=0;i<orbit.count;i++) {
      const tail=Math.max(0,Math.floor(i/6)-1)
      const a=i%6*tau/6+(reduced?0:this.time*1.8)-tail*.046
      const r=(reduced?.36:.58-.31*charge)+tail*.012
      pose.position.set(Math.cos(a)*r,Math.sin(a)*r,i<6?.068:.038)
      pose.rotation.set(0,0,a)
      const width=i<6?.014:i<12?.029:.018*(1-tail/15)
      pose.scale.set(width,width*(i<12?1.56:2.8),width)
      pose.updateMatrix()
      orbit.setMatrixAt(i,pose.matrix)
    }
    orbit.instanceMatrix.needsUpdate=true
  }

  emit(hit:Impact,reduced:boolean) {
    if(!hit.implosion || !hit.wave || reduced) return
    align(this.blast,hit.point,hit.normal,hit.wave)
    this.blast.visible=true
    this.age=0
    this.update(0)
  }

  update(dt:number) {
    this.time+=dt
    if(!this.blast.visible) return
    const t=this.age+=dt
    if(t>=life) {
      this.blast.visible=false
      return
    }
    // The ordinary nova renderer contracts into the target. This pair
    // travels outwards with the two follow-up breaks.
    const first=T.MathUtils.clamp((t-.18)/.42,0,1)
    const last=T.MathUtils.clamp((t-.44)/.64,0,1)
    this.shock.scale.setScalar(.08+.72*Math.sqrt(first))
    this.shock.material.opacity=1-first
    this.shock.visible=first>0 && first<1
    this.echo.scale.setScalar(.21+.86*Math.sqrt(last))
    this.echo.material.opacity=1-last*last
    this.echo.visible=last>0 && last<1
    const {pose,particles}=this
    for(let i=0;i<sparks;i++) {
      const lane=i%6
      const seed=(i*.61803399)%1
      const delay=.32+.12*seed
      const pull=Math.min(1,t/delay)
      const outward=Math.max(0,(t-delay)/(life-delay))
      const angle=lane*tau/6+(.5-seed)*.62+pull*1.7+seed*outward
      const distance=(.56+seed*.53)*(1-pull)+outward*(2-outward)*(.61+seed*.79)
      const width=.009*(1+seed)*(1-outward)
      pose.position.set(Math.cos(angle)*distance,Math.sin(angle)*distance-.48*outward*outward,
        .046+seed*(.25*(1-pull)+.9*outward))
      pose.rotation.set(0,0,angle-(1-pull)*.99)
      pose.scale.set(width*(outward>0?3:6),width,width)
      pose.updateMatrix()
      particles.setMatrixAt(i,pose.matrix)
    }
    particles.instanceMatrix.needsUpdate=true
  }

  clear() {
    this.time=0
    this.age=life
    this.marker.visible=this.blast.visible=false
  }
}
