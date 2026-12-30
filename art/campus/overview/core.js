import * as T from 'three';
import data from './terrain.json';
export {T,data};
export const scene=new T.Scene(), TAU=Math.PI*2, v=(x,y,z)=>new T.Vector3(x,y,z);
let seed=50;
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const pick=a=>a[Math.floor(rand()*a.length)];
export function surface(w,h=w,density=1){
 const c=document.createElement('canvas');c.width=w*density;c.height=h*density;
 const ctx=c.getContext('2d');ctx.scale(density,density);return ctx
}
export function map(c,repeat=true){let m=new T.CanvasTexture(c.canvas); m.colorSpace=T.SRGBColorSpace;m.anisotropy=16;if(repeat)m.wrapS=m.wrapT=T.RepeatWrapping;return m}
const batch=new Map(), cache=new Map();
export const base=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
// The shared solid-material batch also contains small fittings. Restrict
// joints to pale masonry, with a wider module on near-horizontal faces.
base.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 tilePoint;varying vec3 wallAxis;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntilePoint=position;wallAxis=abs(normal);');
 s.fragmentShader='varying vec3 tilePoint;varying vec3 wallAxis;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 tint=diffuseColor.rgb;
  float amount=smoothstep(.35,.63,min(tint.r,tint.g))*(1.-smoothstep(.07,.22,abs(tint.r-tint.b)));
  vec2 p=wallAxis.y>.76?tilePoint.xz/1.55:vec2(wallAxis.x>wallAxis.z?tilePoint.z:tilePoint.x,tilePoint.y)/vec2(1.12,.72);
  vec2 footprint=max(fwidth(p),vec2(.0002));
  float fade=1.-smoothstep(.045,.31,max(footprint.x,footprint.y));
  vec2 grid=1.-smoothstep(vec2(.001),footprint+.008,abs(fract(p+.5)-.5));
  vec2 idx=floor(p);
  float d=fract(52.982*fract(dot(idx,vec2(.06711,.00584))))-.5;
  // Aggregate and the bright bevel sit on opposite sides of each joint.
  float size=max(footprint.x,footprint.y);
  vec2 lip=1.-smoothstep(vec2(.001),footprint+.005,abs(fract(p+.488)-.5));
  vec3 gran=fract(floor(p.xyx*vec3(162.,141.,67.))*vec3(.1031,.1099,.0973));
  gran+=dot(gran,gran.yzx+33.33);
  float grit=(fract((gran.x+gran.y)*gran.z)-.5)*(1.-smoothstep(.002,.008,size));
  float grain=fract(52.982*fract(dot(floor(p*43.),vec2(.06711,.00584))))-.5;
  diffuseColor.rgb*=1.+amount*fade*(d*.063-.216*max(grid.x,grid.y)+.08*max(lip.x,lip.y)
     +.15*grit+.074*grain*(1.-smoothstep(.009,.028,size)));
 `)
};
function tint(color){if(typeof color!='string')return color;if(!cache.has(color))cache.set(color,new T.Color(color));return cache.get(color)}
export function tri(p,q,r,col,mat=base,u=[0,0],v=[1,0],w=[1,1]){
 if(!batch.has(mat))batch.set(mat,{p:[],c:[],uv:[]});
 const g=batch.get(mat),a=tint(col);g.p.push(...p,...q,...r);g.uv.push(...u,...v,...w);for(let j=0;j<3;j++)g.c.push(a.r,a.g,a.b)
}
export function quad(a,b,c,d,col,mat=base,n=1,k=1){
 tri(a,b,c,col,mat,[0,0],[n,0],[n,k]);tri(a,c,d,col,mat,[0,0],[n,k],[0,k])
}
export function finish(){
 for(const [mat,B] of batch){
  const g=new T.BufferGeometry();for(const [name,src,count] of [['position',B.p,3],['color',B.c,3],['uv',B.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(src,count));
  g.computeVertexNormals();let m=new T.Mesh(g,mat);
  m.castShadow=!mat.transparent;m.receiveShadow=true;scene.add(m)
 }batch.clear()
}
// Runtime draws by material. The static exporter flushes batches at editable landmarks.
let splitting=false, current='', first=0;
export function enableLayers(){splitting=true}
export function layer(name){
 if(!splitting||name===current)return;
 finish();
 for(let i=first;i<scene.children.length;i++)scene.children[i].name=current;
 first=scene.children.length;current=name
}
export function block(x,y,z,w,h,l,color,rot=0,mat=base){
 let c=Math.cos(rot),s=Math.sin(rot);
 const p=(a,b)=>[x+(a*w*c-b*l*s)/2,z+(a*w*s+b*l*c)/2];
 const ps=[p(-1,-1),p(-1,1),p(1,1),p(1,-1)],lo=ps.map(([x,z])=>[x,y,z]),hi=ps.map(([x,z])=>[x,y+h,z]);
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],color,mat)}
 quad(...hi,color,mat);if(y>.1)quad(...lo.reverse(),color,mat)
}
export function bar(a,b,w,col,depth=w){
 const A=v(...a),B=v(...b),n=B.clone().sub(A).normalize(),side=n.clone().cross(Math.abs(n.y)>.97?v(1,0,0):v(0,1,0)).normalize(),up=n.clone().cross(side).normalize();
 const ring=P=>[[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>P.clone().addScaledVector(side,w*.5*a).addScaledVector(up,depth*.5*b).toArray());
 const top=ring(B),bot=ring(A);for(let i=0;i<4;i++){let j=(i+1)%4;quad(bot[i],bot[j],top[j],top[i],col)}
 quad(...top,col);quad(...bot.reverse(),col)
}
export function slab(ps,h,col,y=.05){
 const arr=ps.map(([x,z])=>new T.Vector2(x,z)),f=T.ShapeUtils.triangulateShape(arr,[]);
 const hi=ps.map(([x,z])=>[x,y+h,z]);for(const [i,j,k] of f)tri(hi[k],hi[j],hi[i],col);
 walls(ps,h,y,col)
}
export function walls(ps,h,y,col,mat=base,floors=1,pitch=4){
 for(let i=0;i<ps.length;i++){
  let [x,z]=ps[i],[X,Z]=ps[(i+1)%ps.length],len=Math.hypot(X-x,Z-z);if(len<.02)continue;
  quad([x,y,z],[X,y,Z],[X,y+h,Z],[x,y+h,z],col,len<1.5?base:mat,Math.max(1,Math.round(len/pitch))/4,floors)
 }
}
export function rect(x,z,w,d,r=0){
 const p=(a,b)=>[x+(a*w*Math.cos(r)-b*d*Math.sin(r))/2,z+(a*w*Math.sin(r)+b*d*Math.cos(r))/2];
 return [p(-1,-1),p(-1,1),p(1,1),p(1,-1)]
}
export const mesh=(g,m,x,y,z)=>{let obj=new T.Mesh(g,m);obj.position.set(x,y,z);scene.add(obj);return obj};
function facade(style){
 const c=surface(512,128,4);
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 fill(0,0,512,128,'#f7f6f2');
 for(let j=0;j<4;j++){
 let x=128*j, inset=[12,3,21,4,9][style],top=[21,10,14,4,28][style],end=[105,105,108,124,96][style],wid=128-2*inset;
 fill(x,0,128,2,'#b7b5ab');fill(x,0,2,128,'#bdbbb5');
 fill(x+inset-2,top-3,wid+4,end-top+6,'#a4a69f');
 let grad=c.createLinearGradient(0,top,0,end);
 grad.addColorStop(0,'#203641');grad.addColorStop(.17,'#446575');grad.addColorStop(1,['#839ca4','#67848c','#9bacb4','#7195a1'][j]);
 c.fillStyle=grad;c.fillRect(x+inset,top,wid,end-top);
 // Draw transoms and sash profiles at separate depths in the texture.
 const cols=style===2?2:3,bay=wid/cols;
 for(let k=0;k<cols;k++){
  const a=x+inset+bay*k,b=a+bay;
  fill(a,top+1,bay,end-top-2,['#16293920','#c3e9ff16','#25394e0d'][(k+j)%3]);
  const sheen=c.createLinearGradient(a,top,b,end);
  for(const [t,col] of [[0,'#bbd7e200'],[.48,'#b8deed25'],[.5,'#b6def233'],[.67,'#e1f4ff10'],[1,'#182a3928']])sheen.addColorStop(t,col);
  fill(a,top,bay,end-top,sheen);
  if((k+j*3+style)%5===0){
   const shade=16+(j*9+k*7)%42;
   fill(a,top+2,bay,shade,'#cad2c341');
   for(let y=top+4;y<top+shade;y+=1.75){
    fill(a,y,bay,.75,'#f1ebd75c');fill(a,y+.75,bay,.5,'#20323b50')
   }
   for(const u of [.15,.85])fill(a+bay*u,top+2,.35,shade,'#e9e9d659')
  }
  fill(a,top,2,end-top,'#24384666');fill(b-1,top,1,end-top,'#d1e6ec55');
  if(k){
   fill(a-1.2,top,2.4,end-top,'#314852');fill(a-.83,top,1.6,end-top,'#a6b4b5');
   fill(a-.76,top,.47,end-top,'#e6ece6');
  }
 }
 fill(x+inset,top,wid,4.5,'#0d202946');
 fill(x+inset,top+20.5,wid,3.75,'#18303c99');fill(x+inset,top+21,wid,2,'#9baeb0');
 fill(x+inset,top+21,wid,.5,'#d8e3e4');fill(x+inset,end-2,wid,3,'#303e46');
 fill(x+inset-1,end+1,wid+2,.8,'#fdfcf0');
 fill(x+inset,end+3,wid,4,'#d1cfc6');fill(x,126,128,2,'#9b9e99');
 if(style===3){fill(x,0,128,4,'#294552');fill(x,0,4,128,'#293d45');fill(x+inset,top+61,wid,4,'#42606a')}
 }
 return new T.MeshStandardMaterial({vertexColors:true,map:map(c),roughness:.52,side:T.DoubleSide});
}
export const glass=[0,1,2,3,4].map(facade);
// Only the viewer changes the light. The static GLB retains the daylight material.
export const dusk={value:0};
for(const material of glass){
 material.onBeforeCompile=shader=>{
  shader.uniforms.uDusk=dusk;
  shader.fragmentShader='uniform float uDusk;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 bay=floor(vMapUv*vec2(4.,1.));
   vec3 hash=fract(bay.xyx*vec3(.1031,.1099,.0973)+.123);
   hash+=dot(hash,hash.yzx+33.33);
   float room=fract((hash.x+hash.y)*hash.z);
   float pane=1.-smoothstep(.26,.56,sampledDiffuseColor.r);
   float fres=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
   totalEmissiveRadiance+=vec3(.10,.163,.207)*fres*pane*(1.-uDusk)*(.55+.45*fract(vMapUv.y));
   float floorY=fract(vMapUv.y);
   float shade=smoothstep(.06,.42,floorY)*(1.-smoothstep(.65,.97,floorY));
   float light=(.065+.45*smoothstep(.6,.96,room))*(.18+.82*shade);
   diffuseColor.rgb*=1.-pane*(.16+.34*uDusk);
   totalEmissiveRadiance+=pane*(vec3(.017,.049,.079)*(1.-uDusk)
      +uDusk*light*mix(vec3(1.,.47,.17),vec3(1.,.82,.51),fract(room*27.)));
  `)
 }
}
export const steel='#415966',white='#fcf8ef',stone='#dddaca',roof='#b1b8b5',pane='#3f6679';
export function sign(str,x,y,z,w,h,rotation=0,color='#383c3c'){
 const W=Math.round(128*w/h),c=surface(W,128,Math.max(1,Math.min(4,Math.floor(4096/W))));c.fillStyle=color;c.font='bold 96px Microsoft YaHei';c.textAlign='center';c.textBaseline='middle';c.fillText([...str].join(' '),W/2,66,W*.95);
 let obj=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:map(c,false),transparent:true,depthWrite:false}),x,y,z);obj.rotation.y=rotation;return obj
}
export function footprint(ps,h,floors,style=0,col=white,y=0,top=roof){
 walls(ps,h,y,col,glass[style],floors,style===3?3:4);
 slab(ps,.65,top,h+y);walls(ps,1.05,h+y,stone);
 if(!y)walls(ps,.82,0,'#89918e')
}
export const wing=(x,z,w,d,h,n,sty=0,t=white,y=0,r=0,cap=roof)=>footprint(rect(x,z,w,d,r),h,n,sty,t,y,cap);
export function eachSegment(p,fn){
 for(let i=1;i<p.length;i++){
 let [x,z]=p[i-1],[X,Z]=p[i],len=Math.hypot(X-x,Z-z);if(len<.1)continue;
 fn(x,z,X,Z,len,Math.atan2(Z-z,X-x))
 }
}
export const inside=(x,z,ps)=>{let yes=false;for(let i=0,j=ps.length-1;i<ps.length;j=i++){
 const [a,b]=ps[i],[c,d]=ps[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
}return yes};
