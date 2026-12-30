import * as T from 'three'
import {relief} from './relief'

// Studio strips in linear radiance. Assign this reflection probe only to the
// character meshes so the campus retains its existing outdoor illumination.
function studioLights() {
  const width=512,height=256
  const rgb=new Float32Array(width*height*4)
  const boxes=[
    [-2.32,.54,.16,.68,4.4,4.7,5.9],[-1.37,.72,.53,.14,3.2,3.2,3.2],
    [-.55,.11,.11,.82,4.4,3.9,3.2],[.43,.7,.37,.33,2.2,3.1,4.1],
    [1.02,.06,.11,.8,5.6,5.1,4.6],[2.08,.46,.31,.18,2.8,3.1,3.6],
    [2.76,.12,.08,.81,3.3,3.4,3.8],[-1.8,-.57,.55,.035,.86,.73,.57],
  ] as const
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const az=(x/width-.5)*Math.PI*2,el=(y/height-.5)*Math.PI
    const i=(y*width+x)*4
    const v=el>0?.12+.13*el:.057
    let r=v,g=v*1.04,b=v*1.21
    for(const [a,h,w,d,red,green,blue] of boxes) {
      if(Math.abs(az-a)>w*1.4||Math.abs(el-h)>d*1.4) continue
      const power=Math.exp(-(((az-a)/w)**8+((el-h)/d)**8))
      r+=power*red
      g+=power*green
      b+=power*blue
    }
    rgb[i]=r
    rgb[i+1]=g
    rgb[i+2]=b
    rgb[i+3]=1
  }
  const probe=new T.DataTexture(rgb,width,height,T.RGBAFormat,T.FloatType)
  probe.mapping=T.EquirectangularReflectionMapping
  probe.needsUpdate=true
  return probe
}

type Finish='cloth'|'skin'|'metal'|'lacquer'
function microSurface(kind:Finish) {
  const n=256
  const data=new Uint8Array(n*n*4)
  const gloss=new Uint8Array(data.length)
  let seed=32
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
  const tau=Math.PI*2
  for(let y=0;y<n;y++) {
    const brush=noise()
    for(let x=0;x<n;x++) {
      const i=(y*n+x)*4
      let dx=noise()*.48,dy=noise()*.48,k=noise()*.11
      if(kind==='cloth') {
        const u=x*tau/8+y*tau/16,v=y*tau/8
        dx+=.56*Math.sin(u)*Math.cos(v)
        dy+=.6*Math.cos(u)*Math.sin(v)
        k+=Math.cos(u)*Math.cos(v)*.19
      } else if(kind==='metal') {
        dx*=.28
        dy+=brush*.68
        k+=brush*.23
      } else if(kind==='skin') {
        dx+=noise()*.36
        dy+=noise()*.36
      } else {
        k+=.07*Math.sin(x*tau/128)*Math.cos(y*tau/64)
      }
      const normal=127/Math.hypot(dx,dy,1)
      data[i]=128+dx*normal
      data[i+1]=128+dy*normal
      data[i+2]=128+normal
      data[i+3]=255
      const roughness=T.MathUtils.clamp(212+k*255,80,255)
      gloss[i]=gloss[i+1]=gloss[i+2]=roughness
      gloss[i+3]=255
    }
  }
  function map(pixels:Uint8Array) {
    const t=new T.DataTexture(pixels,n,n)
    t.wrapT=t.wrapS=T.RepeatWrapping
    t.generateMipmaps=true
    t.minFilter=T.LinearMipmapLinearFilter
    t.magFilter=T.LinearFilter
    t.repeat.set(kind==='cloth'?9:4,kind==='cloth'?5:3)
    t.anisotropy=4
    t.needsUpdate=true
    return t
  }
  return {normalMap:map(data),roughnessMap:map(gloss)}
}

export function finishCharacters(roots:T.Group[]) {
  const probe=studioLights()
  const layers=new Map<Finish,ReturnType<typeof microSurface>>()
  const details:{normalMap:T.Texture,roughnessMap:T.Texture}[]=[]
  const seen=new Set<T.Material>()
  for(const root of roots) root.traverse(obj=>{
    if(!(obj instanceof T.Mesh)) return
    const m=obj.material
    if(!(m instanceof T.MeshStandardMaterial)||seen.has(m)) return
    seen.add(m)
    m.envMap=probe
    m.envMapIntensity=m.name?m.metalness>.22?.51:.19:m.metalness>.22?.7:.32
    if(!obj.geometry.getAttribute('uv') || m.emissive.getHex()) return
    if(m.map && /^(iron-(body|mask|upper|lower|thigh|shin|palm)|thanos-(body|helm|belt|bracer|shoulder|skirt|shin)|web-(mask|body))$/.test(m.name)) {
      details.push(relief(m))
      return
    }
    const kind:Finish=m.name.startsWith('iron-')?'lacquer'
      :m.name.startsWith('thanos-')?m.name==='thanos-arm'||m.name==='thanos-face'?'skin':'metal'
      :m.map?'cloth':m.roughness>.59?'skin':m.color.r>m.color.g*4?'lacquer':'metal'
    if(!layers.has(kind)) layers.set(kind,microSurface(kind))
    const maps=layers.get(kind)!
    m.normalMap=maps.normalMap
    m.roughnessMap=maps.roughnessMap
    m.normalScale.setScalar(kind==='cloth'?.64:kind==='skin'?.32:kind==='lacquer'?.055:.12)
  })
  return ()=>{
    for(const {normalMap,roughnessMap} of [...layers.values(),...details]) {
      normalMap.dispose()
      roughnessMap.dispose()
    }
    probe.dispose()
  }
}
