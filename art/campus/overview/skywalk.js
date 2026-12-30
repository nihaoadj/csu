import {T,layer,surface,map,quad,bar,block,v} from './core.js';

// Yang Ying's campus plan and the bridge photographs show paired glazed spans.
// Dimensions are fitted to the footprints, not survey measurements.
export const deckY=7.35;
export const longBridges=[
 {x:1074.60,start:1436.98,end:1482.60},
 {x:1111.00,start:1436.06,end:1482.11}
];
const black='#1d3234',steel='#34484b',rim='#61767b';
const pane=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.15,depthWrite:false,roughness:.25});
const roof=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.31,depthWrite:false,roughness:.27});

// Rubber walkway, 4 × 5 tiles per structural bay. The texture repeats
// along the span, including in the static model.
const walkway=(()=>{
 const c=surface(1024,1280);
 let seed=8168;
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
  const x=i*256,y=j*256;
  c.fillStyle=['#e3c98a','#e5cc8e','#e7ce8e','#e4c986'][(j*3+i*7+i*j)%4];c.fillRect(x,y,256,256);
  c.fillStyle='#b29969';c.fillRect(x,y,2,256);c.fillRect(x,y,256,2);
  c.fillStyle='#f9dea2';c.fillRect(x+2,y,1,256);c.fillRect(x,y+2,256,1);
  for(let k=8;k<252;k+=8){
   c.fillStyle='#8e71401f';c.fillRect(x+6,y+k,244,1.3);
   c.fillStyle='#fffbd12a';c.fillRect(x+6,y+k+1.3,244,1)
  }
 }
 for(let k=0;k<75000;k++){
  c.fillStyle=k%2?'#fff7cb46':'#84542a30';c.fillRect(next()*1024,next()*1280,1.6,1.4)
 }
 return new T.MeshStandardMaterial({map:map(c),roughness:.93,side:T.DoubleSide,vertexColors:true})
})()
const diffusers=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,emissive:0xffefd6,emissiveIntensity:.55})
// Tubes meet at welded nodes. Omit hidden end caps.
function tube(a,b,r,color,n=6){
 const A=v(...a),B=v(...b),axis=B.clone().sub(A).normalize();
 const side=axis.clone().cross(Math.abs(axis.y)>.98?v(1,0,0):v(0,1,0)).normalize();
 const up=axis.clone().cross(side);
 let p=A.clone().addScaledVector(side,r).toArray(),q=B.clone().addScaledVector(side,r).toArray();
 for(let j=1;j<=n;j++){
  const t=j*2*Math.PI/n,offset=side.clone().multiplyScalar(Math.cos(t)*r).addScaledVector(up,Math.sin(t)*r);
  const P=A.clone().add(offset).toArray(),Q=B.clone().add(offset).toArray();
  quad(p,P,Q,q,color);p=P;q=Q
 }
}

function trestle(x,z){
 for(const s of [-1,1]){
  const a=x+s*1.52;
  block(a,.02,z,.64,.29,2.92,'#cbc9bb');
  for(const sign of [-1,1]){
   const foot=z+sign*1.08;
   block(a,.31,foot,.39,.064,.39,steel);
   block(a,.31,z+sign*.37,.36,.064,.36,steel);
   tube([a,.36,foot],[a,6.96,z+sign*.16],.09,black,8);
   tube([a,.36,z+sign*.37],[a,6.96,z+sign*1.12],.075,steel,8)
  }
  block(a,6.83,z,.32,.16,2.65,black)
 }
}

// The gallery slabs meet the clear span at z0 and z1. No blind end
// panels here: the landing and doorway belong to the receiving building.
export function bridge(x,z0,z1){
 const long=z1-z0>30,side=x<1093?'西':'东';
 const pair=long?'B-C':z0<1400?'A-B':'C-D';
 layer('03 '+pair+' '+side+'天桥');
 const l=z1-z0,z=(z0+z1)/2,n=Math.round(l/3.32),step=l/n;
 const y=deckY,top=11.22;
 block(x,y-.39,z,3.74,.37,l,'#e1ded2');
 block(x,y-.02,z,2.64,.018,l,'#c6ac7a');
 quad([x-1.32,y,z1],[x+1.32,y,z1],[x+1.32,y,z0],[x-1.32,y,z0],'#ffffff',walkway,1,n);
 for(const s of [-1,1]){
  block(x+s*1.59,y-.02,z,.54,.02,l,'#a2a9ad');
  block(x+s*1.28,y+.001,z,.065,.008,l,'#f7e9b9');
  for(const u of [1.335,1.38])block(x+s*u,y+.002,z,.018,.006,l,rim);
  for(let i=1;i<n*4;i++)block(x+s*1.59,y+.001,z0+step*i/4,.533,.004,.012,rim)
 }
 for(let j=0;j<n*2;j++)block(x,y+.001,z0+(j+.5)*step/2,.095,.008,step*.31,'#acb1ba');
 for(let i=0;i<=2*n;i++){
  const p=z0+i*step/2;
  block(x,top-.09,p,3.85,.14,.105,steel);
  block(x,y-.51,p,3.68,.17,.13,black);
  if(i===2*n)break;
  block(x,top+.125,p,4.12,.026,.046,rim);
  if(i%2===1){
   block(x,top-.147,p,1.42,.066,.186,black);
   block(x,top-.174,p,1.32,.029,.125,'#fff5d9',0,diffusers);
   for(const s of [-1,1])block(x+s*.684,top-.174,p,.057,.027,.167,rim)
  }
  const t=p+step/2;
  quad([x-2.04,11.36,p],[x+2.04,11.36,p],[x+2.04,11.36,t-.018],[x-2.04,11.36,t-.018],'#74b2bb',roof);
  for(let k=1;k<=5;k++){
   const a=p+k*step/12;
   quad([x-1.71,y-.39,a-.029],[x+1.71,y-.39,a-.029],[x+1.71,y-.452,a],[x-1.71,y-.452,a],'#a6a296');
   quad([x-1.71,y-.452,a],[x+1.71,y-.452,a],[x+1.71,y-.39,a+.029],[x-1.71,y-.39,a+.029],'#f8f1df')
  }
 }
 for(const s of [-1,1]){
  const a=x+s*1.79,g=x+s*1.92;
  for(const h of [y-.17,top])tube([a,h,z0],[a,h,z1],.126,black,10);
  for(const h of [.29,.55,.81,1.08])tube([x+s*1.55,y+h,z0],[x+s*1.55,y+h,z1],h===1.08?.042:.023,black);
  const rail=x+s*1.55;
  tube([rail,y+1.105,z0],[rail,y+1.105,z1],.027,'#92a4a2',10);
  block(x+s*1.746,y,z,.068,.127,l,steel);
  block(x+s*1.746,y+.126,z,.079,.018,l,rim);
  for(let j=0;j<=n;j++){
   const p=z0+j*step;
   tube([a,y-.08,p],[a,top,p],.074,black,8);
   tube([x+s*1.55,y,p],[x+s*1.55,y+1.08,p],.038,steel);
   const at=Math.max(z0+.115,Math.min(z1-.115,p));
   block(rail,y+.002,at,.194,.035,.235,rim);
   for(const k of [-1,1]){
    block(rail-s*.058,y+.037,at+k*.074,.032,.021,.032,'#d4d9ce');
    block(a-s*.091,top-.177,at+k*.08,.052,.046,.046,'#b5c1ba')
   }
   for(const h of [.09,1.035])tube([rail,y+h-.039,p],[rail,y+h+.039,p],.057,rim,10);
   block(a-s*.057,top-.31,at,.088,.33,.286,steel);
   if(j===n)break;
   const b=p+step;
   for(const k of [-1,1]){
    const foot=p+step*(.5+k*.055);
    tube([a,y-.06,foot],[a,top,p+step*(.5+k*.43)],.062,black,8);
    const u=p+(k<0?0:step/2),end=u+step/2-.022;
    quad([g,y-.26,u],[g,y-.26,end],[g,11.33,end],[g,11.33,u],k<0?'#609fab':'#80b9c0',pane);
    block(g,y-.24,u,.028,3.646,.031,rim);
    for(const h of [y+.175,y+1.07,10.955]){
     block(g-s*.013,h,u,.061,.102,.168,steel);
     for(const t of [-1,1])block(g-s*.048,h+.031,u+.051*t,.018,.032,.029,'#cdd4d2')
    }
    for(const h of [y+.03,11.12])bar([a,h,u+.11],[g+s*.04,h,u+.11],.066,rim)
   }
  }
 }
 // Four clusters span the two lanes and the paved centre. The short
 // galleries between the other wings bear directly on their end landings.
 if(long)for(const u of [1441.27,1453.52,1461.81,1474.75])trestle(x,u);
 layer('03 综合教学楼 '+(long?'C':z0<1400?'A':'D')+' 座')
}
