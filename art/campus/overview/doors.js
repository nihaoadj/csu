import {T,block,bar,tri,quad,surface,map,dusk,layer,white,stone,steel} from './core.js';
import {fittings,reader} from './entrance-detail.js';
import {local,portals} from './portals.js';

// Textured reflection and an illuminated upper pane. The opaque gradient
// represents a closed glass door and also survives export to a static GLB.
function finishGlass(){
 const ctx=surface(256,512,2);
 const g=ctx.createLinearGradient(0,0,0,512);
 ['#263944','#6b8b98','#a5bcca','#3c555e','#1f3441'].forEach((c,i)=>g.addColorStop([0,.3,.51,.58,1][i],c));
 ctx.fillStyle=g;ctx.fillRect(0,0,256,512);
 for(const x of [6,20,161,219]){ctx.fillStyle='#ecffff1a';ctx.fillRect(x,0,11,512)}
 ctx.fillStyle='#0e25344d';ctx.fillRect(0,0,256,24);
 const mat=new T.MeshStandardMaterial({map:map(ctx,false),vertexColors:true,side:T.DoubleSide,roughness:.26});
 mat.onBeforeCompile=s=>{
  s.uniforms.dusk=dusk;
  s.fragmentShader='uniform float dusk;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float edge=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
   totalEmissiveRadiance+=mix(vec3(.032,.063,.081)*(.6+edge),vec3(.56,.295,.099)*(.26+.74*vMapUv.y),dusk);`)
 };
 return mat
}
const pane=finishGlass(),silver='#ced5d2',base='#263e49',granite='#b9b9ad',bronze='#936440';
const panel=surface(1024,2048,2);
const names=new T.MeshBasicMaterial({map:map(panel,false),vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false});
let row=0;
function plaque(text,point,w,h){
 const k=row++,x=k%2*512,y=Math.floor(k/2)*96;
 panel.fillStyle='#ffedc2';panel.font='600 62px Microsoft YaHei';panel.textAlign='center';panel.textBaseline='middle';
 panel.fillText([...text].join(' '),x+256,y+48,478);
 // Map all nameplates into one texture so they can be batched.
 const a=x/1024,b=1-(y+96)/2048,uv=[a,b],U=[a+.5,b],V=[a+.5,b+96/2048],L=[a,b+96/2048];
 const p=point(-w/2,0),q=point(w/2,0),r=point(w/2,h),s=point(-w/2,h);
 tri(p,q,r,white,names,uv,U,V);tri(p,r,s,white,names,uv,V,L)
}

function build(p){
 const {kind,level:y,pairs:n}=p;
 const point=(a,h,d)=>{const [x,z]=local(p,a,d);return [x,h,z]};
 const box=(a,h,d,w,H,D,c)=>block(...point(a,h,d),w,H,D,c,p.r);
 const beam=(a,b,w,c)=>bar(point(...a),point(...b),w,c);
 const glass=(a,h,z,w,H,c=white)=>quad(point(a-w/2,h,z),point(a+w/2,h,z),point(a+w/2,h+H,z),point(a-w/2,h+H,z),c,pane);
 const utility=kind==='utility',compact=utility||kind==='small',shop=kind==='shop';
 const inset=kind==='inset',arena=kind==='arena',bank=kind==='bank',arcade=kind==='arcade';
 const open=kind==='atrium'||inset||arcade||bank;
 const module=utility?1.66:arena?2.16:inset?1.94:1.96;
 const extra=inset?.15:compact?.18:bank?.66:arena?.91:1.24;
 const w=module*n+2*extra,door=utility?2.18:arena?2.88:inset?2.32:2.48;
 const H=door+(utility?.22:inset?.44:arena?1.05:.63),top=y+H;
 const dark=kind==='arts'||kind==='atrium'?bronze:kind==='brick'?'#693f36':shop?'#344c62':base;
 const trim=kind==='brick'?'#a95841':kind==='arts'?'#b3895c':shop?'#7893a6':arena?'#d9ded9':stone;
 const d=inset?.12:compact?.22:bank?.51:arena?.64:.48;
 // Flush backplate extends behind the wall finish and covers facade window bands.
 box(0,y-.035,d/2-.065,w+.24,H+.08,d+.13,dark);
 for(const s of [-1,1]){
  if(extra>.32)glass(s*(module*n+extra)/2,y+.13,d+.016,extra-.07,H-.23,'#abc1c9');
  box(s*(w/2+.095),y,d*.5+.07,.22,H+.12,d+.3,inset?steel:trim)
 }
 for(let i=0;i<n;i++){
  const a=(i-(n-1)/2)*module;
  fittings(box,a,y,d+(utility?.074:.024),module,door,false);
  box(a,y,d+.039,module-.05,.125,.09,silver);
  for(const s of [-1,1]){
   const u=a+s*module*.25;
   if(utility){
    box(u,y+.11,d+.03,module*.5-.072,door-.11,.07,'#6c858d');
    glass(u,y+1.34,d+.074,.52,.62);
    for(let k=0;k<4;k++)box(u,y+.26+k*.075,d+.076,.51,.035,.032,base)
   }else{
    glass(u,y+.11,d+.024,module*.5-.048,door-.12);
    box(u,y+1.16,d+.044,module*.5-.04,.076,.042,'#d5ded8');
    box(u,y+1.22,d+.046,module*.5-.04,.023,.044,'#d29d5f')
   }
   const pull=a+s*.125;
   for(const b of [.82,1.58])box(pull,y+b,d+.127,.045,.05,.18,steel);
   box(pull,y+.8,d+.21,.054,.82,.048,utility?base:silver)
  }
  box(a,y,d+.058,.051,door,.094,silver);
  glass(a,y+door+.1,d+.018,module-.106,H-door-.15,'#b7cbd2');
  box(a-module/2,y,d+.073,.106,H,.15,steel)
 }
 reader(box,module*n/2,y,d+.174);
 box(module*n/2,y,d+.073,.106,H,.15,steel);
 box(0,y+door,d+.085,w,.11,.16,dark);
 box(0,top-.045,d+.103,w+.24,.113,.24,dark);
 const title=p.title??(utility||bank||kind==='atrium'?'':p.name);
 const canopy=!open||p.name==='商学院'||p.name==='外语网络楼';
 const depth=compact?1.12:inset?.31:arcade?2.02:shop?2.48:arena?2.28:2.92;
 if(canopy){
  const span=w+(compact?.87:arena?2.12:1.64);
  box(0,top+.06,depth/2,span,.18,depth+.13,trim);
  box(0,top+.24,depth/2,span+.08,.08,depth+.25,dark);
  if(depth>1)for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*module;
   box(u,top+.006,depth*.73,.75,.059,.19,steel);
   box(u,top-.012,depth*.73,.67,.021,.115,'#fff2d8')
  }
  for(let i=0;i<=n;i++)box((i-n/2)*module,top-.007,depth*.53,.09,.075,depth*.88,steel);
  for(const s of [-1,1]){
   const u=s*(w/2+.39);
   if(['stone','brick','arena','shop'].includes(kind)){
    box(u,y,depth-.29,.41,top-y+.1,.42,trim);
    box(u,y,depth-.29,.52,.33,.52,granite)
   }else if(!compact&&!arcade){
    beam([u,top+1.32,.12],[u,top+.32,depth-.14],.064,steel);
    box(u,top+1.22,.15,.19,.24,.34,steel)
   }
  }
 }
 if(title){
  const width=Math.min(w+.21,Math.max(2.15,title.length*.64+.65));
  const b=p.fascia??(canopy?depth+.17:d+.3);
  const h=compact?.48:arena?.79:.57;
  const baseY=p.fascia?(n===5?4.17:4.27):top-.18;
  box(0,baseY,b,width+.21,h,.135,dark);
  plaque(title,(u,v)=>point(u,baseY+v,b+.079),width,h)
 }
 if(kind==='arts'){
  for(const s of [-1,1])for(let i=0;i<6;i++)box(s*(w/2+.48+.19*i),y,.52,.099,6.84,.55,i%2?bronze:trim)
 }
 if(kind==='glass'){
  for(const s of [-1,1]){
   box(s*(w/2+.165),y,.49,.35,H+.52,.98,steel);
   box(s*(w/2+.165),y+.27,1,.18,H-.28,.062,silver)
  }
 }
 if(shop||kind==='stone'){
  for(const s of [-1,1])for(let i=0;i<5;i++)box(s*(w/2+.4),y+.32+i*.61,depth-.29,.44,.042,.46,'#868e8a')
 }
 if(!inset&&!bank&&kind!=='atrium'){
  const front=compact?.99:bank?1.23:inset?.48:Math.max(2,depth+.16);
  const width=w+(compact?.91:inset?.58:1.95);
  box(0,0,front/2-.025,width,y,front+.05,granite);
  const matW=n*module-.18;
  if(!compact){
   box(0,y+.003,1.19,matW,.018,.8,'#485354');
   for(let i=-3;i<=3;i++)box(0,y+.022,1.19+i*.11,matW-.06,.007,.014,'#8c918a')
  }
  const steps=Math.max(0,Math.round(y/.15)-1);
  p.landing={half:width/2,start:front,end:front+.44*steps+.2};
  for(let i=0;i<steps;i++){
   const h=y*(1-(i+1)/(steps+1)),w=width+.08*i;
   box(0,0,front+.22+i*.44,w,h,.445,'#d3d0c2');
   box(0,h,front+.39+i*.44,w-.04,.006,.042,'#858c89')
  }
  if(steps>0)for(const s of [-1,1]){
   const x=s*(width/2-.17);
   const end=front+.44*steps;
   beam([x,y+.91,front-.72],[x,y+.91,front],.058,steel);
   beam([x,y+.91,front],[x,1.05,end],.058,steel);
   for(const [z,h] of [[front-.72,y],[front,y],[end,.14]])box(x,h,z,.056,.92,.056,steel)
  }
 }
 // Workshop loading doors sit next to a separate pedestrian entrance.
 if(shop){
  const u=w/2+4.7;
  box(u,0,.21,6.54,4.61,.47,dark);
  for(let i=0;i<23;i++)box(u,.05+.186*i,.487,5.98,.165,.091,i===16?'#39535d':'#a9b6b8');
  box(u,4.53,1.15,6.88,.21,2.38,steel);
  for(const s of [-1,1])for(let i=0;i<5;i++)box(u+s*3.29,i*.18,.94,.19,.18,.19,i%2?dark:'#e9ad41')
 }
}
export function doorways(){
 for(const p of portals){
  if(p.kind==='existing')continue;
  layer('大门 · '+p.name);build(p)
 }
 names.map.needsUpdate=true
}
