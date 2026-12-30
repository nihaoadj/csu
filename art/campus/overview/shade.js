import {T} from './core.js';

// Still views use contact shading at the scale of the current camera.
// While dragging, walking or on touch devices, draw directly to the canvas.
export function stillRenderer(renderer,camera){
 const gl=renderer.getContext();
 if(matchMedia('(pointer:coarse)').matches||gl.getParameter(gl.MAX_SAMPLES)<2)return null;
 const target=new T.WebGLRenderTarget(1,1,{samples:2,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const res=new T.Vector2(),full=new T.Vector2(),origin=new T.Vector2();
 const shader=new T.ShaderMaterial({
  uniforms:{colorPass:{value:target.texture},depthPass:{value:target.depthTexture},res:{value:res},full:{value:full},origin:{value:origin},inv:{value:camera.projectionMatrixInverse}},
  depthWrite:false,depthTest:false,
  vertexShader:`
   varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   uniform sampler2D colorPass,depthPass;
   uniform mat4 inv;
   uniform vec2 res,full,origin;
   varying vec2 st;
   vec3 pointAt(vec2 uv){
    vec4 p=inv*vec4(uv*2.-1.,texture2D(depthPass,uv).r*2.-1.,1.);
    return p.xyz/p.w;
   }
   void main(){
    vec3 c=texture2D(colorPass,st).rgb;
    vec3 p=pointAt(st);vec2 px=1./res;
    vec3 r=pointAt(st+vec2(px.x,0.))-p,l=p-pointAt(st-vec2(px.x,0.));
    vec3 t=pointAt(st+vec2(0.,px.y))-p,b=p-pointAt(st-vec2(0.,px.y));
    vec3 n=cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b);
    n/=max(length(n),1.e-9);
    float reach=clamp(.38-.021*p.z,.42,21.);
    float rad=clamp(reach*full.y/(-p.z),6.,64.);
    vec2 pixel=origin+gl_FragCoord.xy;
    float a=fract(52.982*fract(dot(pixel,vec2(.06711,.00584))))*6.283;
    vec2 u=vec2(cos(a),sin(a));
    float ao=0.;
    for(int i=0;i<16;i++){
     float f=(float(i)+1.)/16.;
     vec3 v=pointAt(st+round(u*(1.4+rad*f*f))*px)-p;
     float d=max(.00001,length(v));
     ao+=max(0.,dot(n,v)/d-.06-.003*reach/d)*(1.-smoothstep(reach*.12,reach*1.53,d));
     u=mat2(-.73737,.67549,-.67549,-.73737)*u;
    }
    c*=1.-min(.565,ao*.108);
    c*=1.065-.17*dot(pixel/full-.5,pixel/full-.5);
    c=max(vec3(0.),(c-.22)*1.042+.22);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 });
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
 let valid=true;
 return scene=>{
  if(!valid){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(res);
  const tile=camera.view;
  if(tile?.enabled){
   full.set(tile.fullWidth,tile.fullHeight);
   origin.set(tile.offsetX,tile.fullHeight-tile.offsetY-tile.height)
  }else{full.copy(res);origin.set(0,0)}
  const resize=target.width!==res.x||target.height!==res.y;
  target.setSize(res.x,res.y);
  renderer.setRenderTarget(target);
  if(resize&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   renderer.setRenderTarget(null);target.dispose();valid=false;renderer.render(scene,camera);return
  }
  renderer.render(scene,camera);
  const triangles=renderer.info.render.triangles;
  renderer.setRenderTarget(null);renderer.render(post,ortho);
  return triangles
 }
}
