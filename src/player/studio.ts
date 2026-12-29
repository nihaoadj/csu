import * as T from 'three'
import { roster, type Appearance, type Character } from './characters'
import { setExpression } from './mascots'

export function portraitStudio(renderer:T.WebGLRenderer, models:Record<Character,T.Group>) {
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,8)
  camera.position.set(0,.28,4)
  camera.lookAt(0,0,0)
  const key=new T.DirectionalLight(0xfff4df,2.05)
  key.position.set(-3,4,4)
  const rim=new T.DirectionalLight(0xbceaff,3.4)
  rim.position.set(2,3,-3)
  const pivot=new T.Group()
  scene.add(pivot,key,rim,new T.HemisphereLight(0xf1f8ff,0xffe4e1,1.76))
  // Snapshot the neutral poses before gameplay. Geometry and materials stay owned by the suit.
  const portraits=roster.map(id=>{
    const model=models[id].clone()
    model.scale.setScalar(1)
    const bounds=new T.Box3().setFromObject(model)
    const scale=1.66/(bounds.max.y-bounds.min.y)
    model.scale.setScalar(scale)
    model.position.y=-(bounds.min.y+bounds.max.y)*scale/2
    pivot.add(model)
    return {id,model}
  })
  const size=480
  const target=new T.WebGLRenderTarget(size,size,{samples:2})
  target.texture.colorSpace=T.SRGBColorSpace
  let pixels:Uint8Array | undefined
  let frame:ImageData | undefined
  function draw({id,expression}:Appearance,angle:number,canvas:HTMLCanvasElement) {
    for(const item of portraits) {
      item.model.visible=item.id===id
      if(item.model.visible && id==='ink') setExpression(item.model,expression)
    }
    pivot.rotation.y=Math.PI+angle
    const previous=renderer.getRenderTarget()
    const color=renderer.getClearColor(new T.Color())
    const alpha=renderer.getClearAlpha()
    pixels??=new Uint8Array(size*size*4)
    try {
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      renderer.clear()
      renderer.render(scene,camera)
      renderer.readRenderTargetPixels(target,0,0,size,size,pixels)
    } finally {
      renderer.setRenderTarget(previous)
      renderer.setClearColor(color,alpha)
    }
    if(canvas.width!==size || canvas.height!==size) canvas.width=canvas.height=size
    frame??=new ImageData(size,size)
    const stride=size*4
    for(let row=0;row<size;row++) {
      frame.data.set(pixels.subarray(row*stride,(row+1)*stride),(size-row-1)*stride)
    }
    canvas.getContext('2d')!.putImageData(frame,0,0)
  }
  return {draw,dispose:()=>target.dispose()}
}
