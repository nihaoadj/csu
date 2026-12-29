import {T,map,surface} from './core.js';

// A shared stipple texture breaks up smooth facets at street level.
export function leafMaterial(){
 const c=surface(512);
 let state=511;
 const next=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle='#879388';c.fillRect(0,0,512,512);
 for(let n=0;n<16500;n++){
  const x=next()*512,y=next()*512,r=1.3+next()*(n<1900?14:4),a=next()*3;
  c.fillStyle=['#152b2285','#fffbbf70','#c2c7838a','#3a5337aa','#e3ebb392'][n%5];
  for(const u of [0,x<256?512:-512])for(const v of [0,y<256?512:-512]){
   if(x+u<-18||x+u>530||y+v<-18||y+v>530)continue;
   c.beginPath();c.ellipse(x+u,y+v,r,r*.56,a,0,Math.PI*2);c.fill()
  }
 }
 const speckle=map(c);speckle.anisotropy=4;
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
 m.onBeforeCompile=s=>{
  s.uniforms.leaves={value:speckle};
  s.vertexShader='varying vec3 leafPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleafPos=(instanceMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 leafPos;uniform sampler2D leaves;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uv=vec2(leafPos.x*.78-leafPos.z*.5,leafPos.y+leafPos.z*.51+leafPos.x*.38);
   vec3 fine=texture2D(leaves,uv*.145).rgb;
   vec3 coarse=texture2D(leaves,leafPos.xz*.047+leafPos.y*.062).rgb;
   diffuseColor.rgb*=vec3(.645,.61,.77)+fine*.87+coarse*.56;
  `)
 };
 return m
}
