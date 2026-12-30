import * as T from 'three'
import { colors, type Impact } from '../weapons/pulse'

const transparent = {transparent:true,depthWrite:false}
const axis = new T.Vector3(0,0,1)
const white = new T.Color(0xffffff)
const tau = Math.PI*2

// One batch for the bright filament and one for its wider, coloured envelope.
class Filaments {
  private core = new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,7).rotateX(Math.PI/2),new T.MeshBasicMaterial(transparent),384)
  private glow = new T.InstancedMesh(this.core.geometry,new T.MeshBasicMaterial(transparent),384)
  private pose = new T.Object3D()
  private remaining = 0
  constructor(scene:T.Scene) {
    this.core.frustumCulled=this.glow.frustumCulled=false
    this.core.renderOrder=3
    this.glow.renderOrder=2
    this.core.setColorAt(0,white)
    scene.add(this.core,this.glow)
    this.clear()
  }

  begin(color:number) {
    this.remaining=.32
    this.glow.material.color.setHex(color)
    this.glow.count=this.core.count=0
    this.core.visible=this.glow.visible=true
  }

  line(a:T.Vector3,b:T.Vector3,r:number,tint=white) {
    const {pose,core,glow}=this
    if (core.count>=core.instanceMatrix.count) return
    pose.position.lerpVectors(a,b,.5)
    pose.lookAt(b)
    pose.scale.set(r,r,a.distanceTo(b)+r*.38)
    pose.updateMatrix()
    core.setColorAt(core.count,tint)
    core.setMatrixAt(core.count++,pose.matrix)
    pose.scale.x=pose.scale.y=r*3.1
    pose.updateMatrix()
    glow.setMatrixAt(glow.count++,pose.matrix)
  }

  shaft(a:T.Vector3,b:T.Vector3,radius:number) {
    // Taper the first metres so the wide end of the beam never covers the camera.
    let prev=a
    const reach=Math.min(1,10/Math.max(.01,a.distanceTo(b)))
    for (const t of [.08,.22,.46,.75,1]) {
      const point=a.clone().lerp(b,t*reach)
      this.line(prev,point,Math.min(radius,.011+radius*t*.66))
      prev=point
    }
    if (reach<1) this.line(prev,b,radius)
  }

  flush() {
    this.core.instanceColor!.needsUpdate=true
    this.core.instanceMatrix.needsUpdate=this.glow.instanceMatrix.needsUpdate=true
    this.update(0)
  }

  update(dt:number) {
    this.remaining-=dt
    if (this.remaining<=0) return this.clear()
    this.core.material.opacity=Math.min(1,this.remaining*5)
    this.glow.material.opacity=this.remaining*1.66
  }

  clear() {
    this.remaining=0
    this.core.visible=this.glow.visible=false
  }
}

function hoop() {
  const ring=new T.Mesh(new T.RingGeometry(.955,1,96),
    new T.MeshBasicMaterial({...transparent,side:T.DoubleSide}))
  ring.visible=false
  return ring
}

// Radial streaks follow the same impact normals as the physical fragments.
// A single bounded batch covers the latest high-energy discharge.
class Ejecta {
  private mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(transparent),160)
  private rays=Array.from({length:160},()=>({dir:new T.Vector3(),start:new T.Vector3(),speed:0}))
  private pose=new T.Object3D()
  private age=1

  constructor(scene:T.Scene) {
    this.mesh.frustumCulled=false
    this.mesh.setColorAt(0,white)
    scene.add(this.mesh)
    this.clear()
  }

  emit(hit:Impact) {
    this.age=0
    const tint=new T.Color(colors[hit.weapon ?? 'pulse'])
    const {links,wave,point,normal}=hit
    this.mesh.visible=true
    this.mesh.count=links?96:160
    for(let i=0;i<this.mesh.count;i++) {
      const {dir,start}=this.rays[i]!
      dir.randomDirection()
      if (dir.dot(normal)<0) dir.reflect(normal)
      start.copy(links?.[i%links.length]?.[1] ?? point)
      if (wave) start.addScaledVector(dir,wave*.48)
      this.rays[i]!.speed=(12+Math.random()*30)*(links ? .49 : wave ? 1.28 : .83)
      this.mesh.setColorAt(i,i%4===0?white:tint)
    }
    this.mesh.instanceColor!.needsUpdate=true
  }

  update(dt:number) {
    if (!this.mesh.visible) return
    this.age+=dt
    const t=this.age
    if (t>.6) return this.clear()
    const {pose}=this
    for (let i=0;i<this.mesh.count;i++) {
      const {dir,start,speed}=this.rays[i]!
      const fade=Math.max(0,1-t*(1.67+(i%5)*.38))
      pose.position.copy(start).addScaledVector(dir,speed*t*(1-t*.49))
      pose.position.y-=7*t*t
      pose.quaternion.setFromUnitVectors(axis,dir)
      pose.scale.set(.082*fade,.082*fade,speed*.069*fade)
      pose.updateMatrix()
      this.mesh.setMatrixAt(i,pose.matrix)
    }
    this.mesh.instanceMatrix.needsUpdate=true
  }

  clear() { this.mesh.visible=false }
}

function corona() {
  const material=new T.ShaderMaterial({
    ...transparent,
    uniforms:{ fade:{value:1} },
    vertexShader:`
      varying float facing;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        facing=max(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying float facing;
      uniform float fade;
      void main() {
        float rim=pow(1.-facing,2.);
        vec3 heat=mix(vec3(1.,.085,.006),vec3(1.,.82,.25),rim);
        gl_FragColor=vec4(heat,fade*(.13+.87*rim));
        #include <colorspace_fragment>
      }`,
  })
  return new T.Mesh(new T.SphereGeometry(1,48,32),material)
}

export class SpecialFX {
  private beam:Filaments
  private sparks:Ejecta
  private core = new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:0x260b27}))
  private shell=corona()
  private imploding=false
  private radius=0
  private elapsed=0
  private bands = [hoop(),hoop(),hoop()]
  private rings = Array.from({length:10},()=>({mesh:hoop(),age:1,size:1,inward:false}))
  private cursor=0
  private age=1
  private shake=0
  private time=0
  constructor(scene:T.Scene) {
    this.beam=new Filaments(scene)
    this.sparks=new Ejecta(scene)
    scene.add(this.shell,this.core,...this.bands,...this.rings.map(r=>r.mesh))
    this.clear()
  }

  private ring(point:T.Vector3,normal:T.Vector3,radius:number,color:number,inward=false) {
    const entry=this.rings[this.cursor]!
    this.cursor=(this.cursor+1)%this.rings.length
    entry.age=0
    entry.size=radius
    entry.inward=inward
    entry.mesh.position.copy(point).addScaledVector(normal,.16)
    entry.mesh.quaternion.setFromUnitVectors(axis,normal)
    entry.mesh.material.color.setHex(color)
    entry.mesh.visible=true
  }

  private lightning(a:T.Vector3,b:T.Vector3,width:number,source=false) {
    const count=T.MathUtils.clamp(Math.ceil(a.distanceTo(b)*2),6,32)
    let prev=a
    for (let i=1;i<=count;i++) {
      const point=a.clone().lerp(b,i/count)
      if (i<count) point.addScaledVector(new T.Vector3().randomDirection(),Math.min(.6,i*.055))
      this.beam.line(prev,point,source && i<=3 ? width*i*.25 : width)
      if (i%5===3) {
        const branch=point.clone().addScaledVector(new T.Vector3().randomDirection(),.74)
        this.beam.line(point,branch,width*.54)
      }
      prev=point
    }
  }

  emit(start:T.Vector3,hit:Impact) {
    const {weapon,point,normal,part}=hit
    if (weapon!=='rail' && weapon!=='arc' && weapon!=='nova') return
    const color=colors[weapon]
    if (part && (weapon!=='nova' || hit.wave)) this.sparks.emit(hit)
    if (hit.wave) {
      this.imploding=!!hit.implosion
      this.radius=hit.wave
      this.elapsed=0
      this.shell.visible=true
      this.shell.position.copy(point)
      this.ring(point,normal,hit.wave*1.28,color,hit.implosion)
      this.ring(point,new T.Vector3(0,1,.18).normalize(),hit.wave*1.42,0xff591c,hit.implosion)
      this.shake=.27+hit.wave*.031
    } else {
      this.beam.begin(color)
      if (weapon==='arc') {
        this.lightning(start,point,.072,true)
        for (const [a,b] of hit.links ?? []) {
          this.lightning(a,b,.132)
          this.ring(b,normal,1.8,color)
        }
      } else if (weapon==='rail') {
        const energy=hit.power ?? 0
        const end=hit.end ?? point
        const direction=end.clone().sub(start).normalize()
        const orient=new T.Quaternion().setFromUnitVectors(axis,direction)
        const tint=new T.Color(color)
        this.beam.shaft(start,end,.09+.17*energy)
        for (const sign of [-1,1]) {
          let prev=start
          for (let i=1;i<=96;i++) {
            const t=i/96, angle=t*tau*5
            const radius=sign*(.34+energy*.8)*Math.min(1,t*4)
            const next=new T.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius,0)
              .applyQuaternion(orient).add(start.clone().lerp(end,t))
            this.beam.line(prev,next,(.044+energy*.038)*Math.min(1,i*.22),tint)
            prev=next
          }
        }
        if (part) {
          for (let i=0;i<5;i++) this.ring(point.clone().lerp(end,i/5),direction,2+energy*4,color)
          this.shake=.42+energy*.46
        }
      } else {
        this.beam.shaft(start,point,.18)
        if (part) {
          this.age=0
          this.core.position.copy(point).addScaledVector(normal,1.2)
          this.core.visible=true
          for (const [i,band] of this.bands.entries()) {
            band.visible=true
            band.material.color.setHex(i===1?0xff5822:0xffcf60)
            band.position.copy(this.core.position)
          }
        }
      }
      this.beam.flush()
    }
    this.update(0)
  }

  update(dt:number) {
    this.time+=dt
    this.shake*=Math.exp(-dt*13)
    this.sparks.update(dt)
    this.beam.update(dt)
    if (this.shell.visible) {
      this.elapsed+=dt
      const t=Math.min(1,this.elapsed/.45)
      this.shell.visible=t<1
      this.shell.scale.setScalar(this.radius*(this.imploding?1-t*t:.18+Math.sqrt(t)))
      this.shell.material.uniforms.fade!.value=1-t
    }
    this.age+=dt
    if (this.core.visible) {
      const t=Math.min(1,this.age/.42)
      this.core.scale.setScalar(2.24-t*1.96)
      this.core.visible=t<1
      for (const [i,band] of this.bands.entries()) {
        band.visible=t<1
        band.rotation.set(t*4+i*1.2,i+t*3,t*5)
        band.scale.setScalar(.4+(1-t)*(5.2+i*1.9))
      }
    }
    for (const ring of this.rings) {
      if (!ring.mesh.visible) continue
      const progress=Math.min(1,(ring.age+=dt)/.52)
      ring.mesh.scale.setScalar(ring.size*(ring.inward?1-progress:.1+.9*Math.sqrt(progress)))
      ring.mesh.material.opacity=1-progress
      ring.mesh.visible=progress<1
    }
  }

  aftershock(stage:number) {
    this.shake=Math.max(this.shake,stage===3?.94:.49)
  }

  recoil(camera:T.PerspectiveCamera) {
    if (this.shake<.01) return
    camera.rotateX(Math.sin(this.time*85)*this.shake*.018)
    camera.rotateY(Math.cos(this.time*67)*this.shake*.009)
    camera.updateMatrixWorld()
  }

  clear() {
    this.sparks.clear()
    this.beam.clear()
    this.shake=0
    this.shell.visible=false
    this.core.visible=false
    for (const band of this.bands) band.visible=false
    for (const ring of this.rings) ring.mesh.visible=false
  }
}
