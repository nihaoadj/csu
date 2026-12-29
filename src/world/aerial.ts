import * as T from 'three'

// Match the SVG projection exactly. North is -X, east is -Z, one SVG unit is one metre.
export const extent = {left:-1370,top:-1500,width:2140,height:1980}

export function aerial(scene:T.Scene,renderer:T.WebGLRenderer,update:(eye:T.Vector3)=>void) {
  const {left,top,width,height}=extent
  const elevation=Math.PI/3
  const halfHeight=height*Math.sin(elevation)/2
  const camera=new T.OrthographicCamera(-width/2,width/2,halfHeight,-halfHeight,1,3500)
  camera.position.set(top+height/2+1600/Math.tan(elevation),1600,-left-width/2)
  camera.up.set(-1,0,0)
  camera.lookAt(top+height/2,0,camera.position.z)
  const hidden=['sky','background','backdrop'].map(name=>scene.getObjectByName(name)!)
  // Draw into an off-screen target so the player's camera, canvas and pointer
  // coordinates do not change even on a portrait display.
  return () => {
    const target=new T.WebGLRenderTarget(width/2,height/2,{samples:2})
    target.texture.colorSpace=T.SRGBColorSpace
    const {fog,background}=scene
    const previous=renderer.getRenderTarget()
    const shadows=renderer.shadowMap.enabled
    const canvas=document.createElement('canvas')
    canvas.width=target.width
    canvas.height=target.height
    const ctx=canvas.getContext('2d')!
    try {
      for (const object of hidden) object.visible=false
      scene.fog=null
      scene.background=new T.Color(0x142a3c)
      renderer.shadowMap.enabled=false
      update(camera.position)
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      const pixels=new Uint8Array(target.width*target.height*4)
      renderer.readRenderTargetPixels(target,0,0,target.width,target.height,pixels)
      const image=ctx.createImageData(target.width,target.height)
      const stride=target.width*4
      for(let y=0;y<target.height;y++) {
        image.data.set(pixels.subarray(y*stride,(y+1)*stride),(target.height-1-y)*stride)
      }
      ctx.putImageData(image,0,0)
      return canvas.toDataURL('image/jpeg',.93)
    } finally {
      renderer.setRenderTarget(previous)
      target.dispose()
      renderer.shadowMap.enabled=shadows
      scene.fog=fog
      scene.background=background
      for(const object of hidden) object.visible=true
    }
  }
}
