import * as T from 'three'
import { grounds, bicycles } from './grounds'
import { landscape } from './landscape'
import type { Physics } from '../physics/world'
import type { Vec3 as Point } from './campus'
import { randomSequence, texture } from './surfaces'

function daylight(scene: T.Scene) {
  const sky = new T.Mesh(new T.SphereGeometry(330, 42, 28), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec3 pos;
      void main(){
        pos = position;
        gl_Position = (projectionMatrix * modelViewMatrix * vec4(position,1.)).xyww;
      }`,
    fragmentShader: `varying vec3 pos;
      float hash(vec2 p){return fract(sin(dot(p,vec2(43.38,91.7)))*16232.31);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(pos);
        float h=max(0.,d.y);
        vec2 p=d.xz/(h+.13)*2.1;
        float f=noise(p)*.5+noise(p*2.1)*.25+noise(p*4.4)*.14+noise(p*9.)*.07+noise(p*18.)*.04;
        vec3 sky=mix(vec3(.79,.93,.98),vec3(.025,.31,.8),pow(smoothstep(.0,.82,h),.42));
        sky+=vec3(.16,.12,.04)*max(0.,-d.x);
        vec3 cloud=mix(vec3(.86,.93,1.),vec3(1.3),smoothstep(.54,.79,f));
        sky=mix(sky,cloud,smoothstep(.535,.72,f)*smoothstep(.0,.13,h));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  }))
  sky.renderOrder = -20
  sky.frustumCulled = false
  scene.fog = new T.FogExp2(0xc8e8ff, .0042)
  const sun = new T.DirectionalLight(0xffebcc, 2.6)
  sun.position.set(-75, 98, 83)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -106, right: 106, top: 88, bottom: -88, near: .5, far: 295 })
  sun.shadow.normalBias = .035
  sun.shadow.bias = -.0002
  scene.add(sky, sun, sun.target, new T.HemisphereLight(0xd3e6ff, 0xffe1c4, 1.74))
  return (position:T.Vector3) => {
    sky.position.copy(position)
    const x = Math.round(position.x/24)*24
    const z = Math.round(position.z/24)*24
    sun.target.position.set(x,0,z)
    sun.position.set(x-75,98,z+83)
  }
}

function paving() {
  const rand = randomSequence(1)
  const map = texture(1024, 1024, c => {
    c.fillStyle = '#898a87'
    c.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) {
      const u = x * 128 + (y % 2) * 64
      const v = y * 64
      const value = 185 + rand() * 17
      c.fillStyle = '#e7e6de'
      c.fillRect(u, v, 127, 63)
      c.fillStyle = `rgb(${value + 6},${value + 3},${value})`
      c.fillRect(u + 1, v + 1, 126, 62)
    }
    const pixels = c.getImageData(0, 0, 1024, 1024)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const n = (rand() - .5) * 16
      for (let j = i; j < i + 3; j++) pixels.data[j] = pixels.data[j]! + n
    }
    c.putImageData(pixels, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(200, 200)
  return map
}

export function plaza(scene: T.Scene, physics: Physics) {
  const follow = daylight(scene)
  const ground = new T.Mesh(new T.PlaneGeometry(2560,2560),
    new T.MeshStandardMaterial({ map: paving() }))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(-520,0,310)
  ground.receiveShadow = true
  scene.add(ground)
  grounds(scene,physics)
  bicycles(scene)
  furnishPlaza(scene,physics)
  landscape(scene,physics)
  return follow
}

export function furnishPlaza(scene: T.Scene, physics: Physics) {
  const random = randomSequence(731)
  const batches = new Map<T.BufferGeometry, { matrix: T.Matrix4; color: number }[]>()
  const cube = new T.BoxGeometry()
  const crown = new T.IcosahedronGeometry(1, 1)
  const leaf = new T.IcosahedronGeometry(1, 0)
  const rod = new T.CylinderGeometry(.4, .51, 1, 9)
  const hill = new T.IcosahedronGeometry(1, 1)
  const dummy = new T.Object3D()
  function place(g: T.BufferGeometry, pos: Point, size: Point, color: number, zRotation = 0) {
    dummy.position.set(...pos)
    dummy.scale.set(...size)
    dummy.rotation.set(0, 0, zRotation)
    dummy.updateMatrix()
    if (!batches.has(g)) batches.set(g, [])
    batches.get(g)!.push({ matrix: dummy.matrix.clone(), color })
  }
  const putBox = (p: Point, size: Point, color: number, solid = false) => {
    place(cube, p, size, color)
    if (solid) physics.box(p, size)
  }
  function tree(x: number, z: number, h: number) {
    place(rod, [x, h*.27, z], [h*.061, h*.57, h*.061], 0x694938)
    for (let i = -1; i <= 1; i += 2) {
      place(rod, [x+i*h*.068,h*.49,z], [h*.034,h*.37,h*.034], 0x73533f, -i*.58)
    }
    for (let i = 0; i < 17; i++) {
      const a = i*2.4, d = Math.sqrt(i/17)*h*.28
      const u = x + Math.sin(a)*d, v = z + Math.cos(a)*d
      const y = h*(.94+random()*.16) - d*1.26, r = h*(.12+random()*.092)
      place(crown,[u,y,v],[r*1.2,r,r],i > 9 ? 0x31734c : 0x75a733)
      for (let j = 0; j < 22; j++) {
        const b = j*2.4, t = random()*1.85-.85
        const s = Math.sqrt(1-t*t)*r, l = r*(.2+random()*.36)
        const shade = t - Math.sin(b)*.45 + random()*.8 - i*.065
        const color = shade > .92 ? 0xbcda4d : shade > .4 ? 0x92be3b : shade > -.1 ? 0x629f3b
          : shade > -.48 ? 0x39864b : 0x246049
        place(leaf, [u+Math.sin(b)*s*1.18,y+t*r,v+Math.cos(b)*s], [l,l*.77,l*.95],color, b)
      }
    }
  }
  function bed(x: number, z: number, w: number, d: number, height: number) {
    putBox([x,.21,z],[w,.42,d],0xb6ad99,true)
    putBox([x,.44,z],[w+.18,.12,d+.18],0xf1e8d6)
    putBox([x,.51,z],[w-.42,.08,d-.42],0x7eac45)
    tree(x,z,height)
    for (let i = 0; i < w*d*2; i++) {
      const u=x+(random()-.5)*(w-.8), v=z+(random()-.5)*(d-.8)
      place(leaf,[u,.62,v],[.52,.27+random()*.39,.55],random()>.5?0x509339:0x82aa35)
      if (random()>.38) place(leaf,[u,.98,v],[.12,.1,.1],random()>.5?0xffc245:0xf47149)
    }
  }
  function lamp(x: number, z: number) {
    const metal = 0x384d57
    const side = x < 0 ? 1 : -1
    place(rod,[x,2.85,z],[.15,5.7,.15],metal)
    physics.box([x,2.85,z],[.16,5.7,.16])
    putBox([x,.3,z],[.28,.6,.28],metal)
    putBox([x+side*.46,5.68,z],[1.18,.13,.24],metal)
    putBox([x+side*.7,5.59,z],[.59,.06,.22],0xfff1c3)
    putBox([x-side*.46,4.0,z],[.8,1.8,.05],0xe76c28)
    for (const y of [3.25,4.76]) putBox([x-side*.46,y,z+.03],[.8,.037,.026],0xffdd99)
    for (let i=-1;i<=1;i++) place(cube,[x-side*.46+i*.16,4,z+.03],[.081,.41,.02],0xffefd4,-.43)
  }
  function bench(x: number,z: number) {
    for (const end of [-1,1]) putBox([x+end*1.38,.23,z],[.15,.46,.63],0x3d464b)
    for (let j=-2;j<=2;j++) putBox([x,.49,z+j*.14],[3.35,.075,.12],0xb57136)
    physics.box([x,.25,z],[3.35,.52,.72])
  }
  for (const [x,z] of [[-59,28],[-48,26],[-36,33],[19,13],[36,10],[51,2],[67,-4]] as const) {
    bed(x,z,5,4,6.6+random()*2.3)
    bench(x,z+2.7)
    lamp(x+3.8,z)
  }
  const drum = new T.CylinderGeometry(1,1,1,44)
  for (const [y,r,h,tint] of [[.29,5.4,.58,0xb96842],[.63,5.55,.14,0xece0ca],[.73,5.2,.1,0x94a649]] as const) {
    place(drum,[0,y,29.7],[r,h,r],tint)
  }
  for (let j=0;j<2;j++) tree(-1.6+j*3,29.7,10.2+j)
  for (let j=0;j<6;j++) {
    const a=j*Math.PI/6
    physics.box([0,.35,29.7],[10.4,.7,2.72]).setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a))
  }
  for(const z of [14,19]) physics.box([-37.8,.48,z],[12,.96,1.8])
  physics.box([-1.2,.48,15.5],[1.85,.96,14.7])
  for (const x of [-114,-102,-90,-82,-66,-50,-15.5,-9,0]) {
    if(x !== -15.5) lamp(x,46.5)
    bed(x,50,4.3,4.3,6.1+random()*3.65)
  }
  for(const [z, lakesideZ] of [[62,62],[77,73],[93,93],[109,112]] as const) {
    for(const x of [-120,-5]) bed(x,z,4.5,5,7.3+random()*2.5)
    bed(30,lakesideZ,4.5,5,7.3+random()*2.5)
    for(const x of [10.5,18.4]) bed(x,z-2,2.5,3,6.3+random()*2)
  }
  for(const x of [-118,-98,-79,-51,-29,-9,15,34,51]) bed(x,131,12,7,10)
  for(const z of [-71,-55,-39,-22,-9,10,26]) bed(-95,z,7,9,8.5)
  for(const x of [-68,-57,-41,-33,-28,16,27,38,50,61]) bed(x,-79,6,6,6.8+random()*4)
  for (const x of [-28.5,-3,5.4]) putBox([x,.001,18],[.40,.002,35],0x817f7a)
  for (const z of [10,24,35]) putBox([-13,.002,z],[59,.002,.29],0x878684)
  for(let i=0;i<52;i++) {
    const a=i*2.4, h=12+random()*23
    place(hill,[-520+Math.sin(a)*1320,-4,310+Math.cos(a)*1390],[168,h*4,144],0x4e8791)
  }
  const tint = new T.Color()
  for (const [geo, instances] of batches) {
    const batch = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ flatShading: true }), instances.length)
    instances.forEach(({matrix,color},i) => { batch.setMatrixAt(i,matrix);batch.setColorAt(i,tint.setHex(color)) })
    batch.castShadow = geo !== hill
    batch.receiveShadow = true
    scene.add(batch)
  }
}

export function disposeScene(scene: T.Scene) {
  const materials = new Set<T.Material>()
  const geometries = new Set<T.BufferGeometry>()
  scene.traverse(node => {
    if (!(node instanceof T.Mesh || node instanceof T.Sprite || node instanceof T.Line || node instanceof T.Points)) return
    if (node instanceof T.InstancedMesh) node.dispose()
    geometries.add(node.geometry)
    for(const m of [node.material].flat()) materials.add(m)
  })
  for(const g of geometries) g.dispose()
  for(const m of materials) {
    if ('map' in m && m.map instanceof T.Texture) m.map.dispose()
    m.dispose()
  }
}
