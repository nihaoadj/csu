import * as T from 'three'

// Keep seams in the same UV space as the suit. Neighbour differences give
// a shallow relief estimate, while the base mesh defines the silhouette.
// Avoid interpreting the broad studio highlights as changes in geometry.
export function relief(material:T.MeshStandardMaterial) {
  const map=material.map!
  const fabric=material.name.startsWith('web-')
  const enamel=material.name.startsWith('iron-')
  const width=fabric?1024:512
  const height=width/2
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const context=canvas.getContext('2d')!
  context.drawImage(map.image as CanvasImageSource,0,0,width,height)
  const pixels=context.getImageData(0,0,width,height).data
  const relief=new Int16Array(width*height)
  const packed=context.createImageData(width,height)
  const normal=context.createImageData(width,height)
  for(let k=0;k<relief.length;k++) {
    const i=k*4
    const r=pixels[i]!,g=pixels[i+1]!,b=pixels[i+2]!
    const luma=(r*2+g*5+b)>>3
    // Red lacquer, exposed metal and recessed carbon inserts reflect the
    // same light at different widths. The bronze suit keeps a softer finish.
    const trim=enamel?Math.min(1,g/113):Math.min(1,Math.max(0,(r-b)/42))
    relief[k]=fabric?Math.min(126,g+(r>>3)):Math.min(167,luma)
    packed.data[i]=255
    packed.data[i+1]=fabric?219-luma*.32:enamel?166-luma*.23+trim*26:240-65*trim
    packed.data[i+2]=fabric?255:enamel?183+64*trim:72+179*trim
    packed.data[i+3]=255
  }
  for(let y=0;y<height;y++) {
    const up=Math.max(0,y-1)*width, down=Math.min(y+1,height-1)*width
    for(let x=0;x<width;x++) {
      const k=y*width+x
      const left=x===0?width-1:x-1, right=x===width-1?0:x+1
      const vx=relief[k-x+left]!-relief[k-x+right]!
      const vy=relief[down+x]!-relief[up+x]!
      const i=k*4
      normal.data[i]=128+vx*.77
      normal.data[i+1]=128+vy*.77
      normal.data[i+2]=252
      normal.data[i+3]=255
    }
  }
  function bake(data:ImageData) {
    const layer=document.createElement('canvas')
    layer.width=width
    layer.height=height
    layer.getContext('2d')!.putImageData(data,0,0)
    const texture=new T.CanvasTexture(layer)
    texture.anisotropy=4
    return texture
  }
  const normalMap=bake(normal)
  const roughnessMap=bake(packed)
  material.normalMap=normalMap
  material.normalScale.setScalar(fabric?.77:enamel?.42:.64)
  material.roughnessMap=roughnessMap
  if(!fabric) material.metalnessMap=roughnessMap
  return {normalMap,roughnessMap}
}
