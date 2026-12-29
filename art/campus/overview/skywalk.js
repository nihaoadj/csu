import {T,layer,quad,bar,block,v} from './core.js';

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
 block(x,y-.02,z,2.64,.02,l,'#e8cf89');
 for(const s of [-1,1]){
  block(x+s*1.59,y-.02,z,.54,.02,l,'#a2a9ad');
  block(x+s*1.28,y+.001,z,.065,.008,l,'#f7e9b9')
 }
 for(let j=0;j<n*2;j++)block(x,y+.001,z0+(j+.5)*step/2,.095,.008,step*.31,'#acb1ba');
 for(let i=0;i<=2*n;i++){
  const p=z0+i*step/2;
  block(x,top-.09,p,3.85,.14,.105,steel);
  block(x,y-.51,p,3.68,.17,.13,black);
  if(i===2*n)break;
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
  for(let j=0;j<=n;j++){
   const p=z0+j*step;
   tube([a,y-.08,p],[a,top,p],.074,black,8);
   tube([x+s*1.55,y,p],[x+s*1.55,y+1.08,p],.038,steel);
   if(j===n)break;
   const b=p+step;
   for(const k of [-1,1]){
    const foot=p+step*(.5+k*.055);
    tube([a,y-.06,foot],[a,top,p+step*(.5+k*.43)],.062,black,8);
    const u=p+(k<0?0:step/2),end=u+step/2-.022;
    quad([g,y-.26,u],[g,y-.26,end],[g,11.33,end],[g,11.33,u],k<0?'#609fab':'#80b9c0',pane);
    for(const h of [y+.03,11.12])bar([a,h,u+.11],[g+s*.04,h,u+.11],.066,rim)
   }
  }
 }
 // Four clusters span the two lanes and the paved centre. The short
 // galleries between the other wings bear directly on their end landings.
 if(long)for(const u of [1441.27,1453.52,1461.81,1474.75])trestle(x,u);
 layer('03 综合教学楼 '+(long?'C':z0<1400?'A':'D')+' 座')
}
