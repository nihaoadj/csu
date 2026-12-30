// Render overlapping off-axis sub-frusta. The guard includes the 64 px AO
// kernel, so samples on both sides of a join see the same neighbourhood.
export function dimensions(aspect,edge){
 const scale=Math.min(edge/Math.max(1,aspect),Math.sqrt(edge*edge*.625/aspect))
 return [Math.max(1,Math.round(scale*aspect)),Math.max(1,Math.round(scale))]
}
export function capture({renderer,cam,scene,lake,refine,outline,drawBoundary,edge,touch}){
 const [width,height]=dimensions(cam.aspect,edge)
 const image=document.createElement('canvas')
 image.width=width;image.height=height
 const ctx=image.getContext('2d',{alpha:false,willReadFrequently:true})
 if(!ctx||width*height>image.width*image.height)throw Error('无法分配画布')
 const canvas=renderer.domElement,gl=renderer.getContext(),guard=72
 const target=lake.getRenderTarget(),mw=target.width,mh=target.height,mirror=lake.onBeforeRender
 const ratio=renderer.getPixelRatio(),aspect=cam.aspect
 const maxSide=Math.min(touch?1992:3840,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)-2*guard)
 const limit=touch?2400000:9400000
 const nx=Math.ceil(width/Math.min(maxSide,Math.sqrt(limit*aspect)))
 const ny=Math.ceil(height/Math.min(maxSide,Math.sqrt(limit/aspect)))
 const tw=Math.ceil(width/nx),th=Math.ceil(height/ny),w=tw+guard*2,h=th+guard*2
 try{
  renderer.setDrawingBufferSize(w,h,1)
  if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('设备不支持目标画布')
  // A single full-view reflection keeps the lake distortion continuous.
  const factor=Math.min(.5,(touch?1880:3840)/Math.max(width,height))
  target.setSize(Math.max(1,Math.round(width*factor)),Math.max(1,Math.round(height*factor)))
  renderer.render(scene,cam)
  lake.onBeforeRender=()=>{}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=i*tw,y=j*th
   cam.setViewOffset(width,height,x-guard,y-guard,w,h)
   if(refine)refine(scene);else renderer.render(scene,cam)
   if(gl.isContextLost())throw Error('显存不足')
   ctx.drawImage(canvas,guard,guard,tw,th,x,y,tw,th)
  }
 }finally{
  lake.onBeforeRender=mirror
  target.setSize(mw,mh)
  cam.aspect=aspect;cam.clearViewOffset()
  renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
 }
 if(outline)drawBoundary(ctx,width,height)
 return new Promise((resolve,reject)=>image.toBlob(blob=>{
  image.width=image.height=1
  if(blob)resolve(blob);else reject(Error('无法编码图片'))
 },'image/jpeg',.96))
}
