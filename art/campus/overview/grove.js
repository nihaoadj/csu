import {T,TAU,bar,quad,tri,block,inside,data} from './core.js';
import {gardenTrees} from './teaching-court.js';

// Every instance shares a layered canopy. The exporter deliberately uses a
// simpler silhouette, so the saved file does not grow with every branch.
export function crownGeometry(){
 const lobe=new T.IcosahedronGeometry(1,0),g=new T.BufferGeometry(),p=[],c=[],n=[];
 const vertex=lobe.attributes.position;
 for(let i=0;i<17;i++){
  const a=i*2.4,r=i<6?.51:i<10?.245:.796,y=i<6?-.13+.16*Math.sin(i*5):i<10?.29+.13*Math.sin(i*3):.05+.29*Math.sin(i*4);
  const scale=i<6?.569:i<10?.535:.29+.076*Math.cos(i*2),cs=Math.cos(a),sn=Math.sin(a);
  for(let j=0;j<vertex.count;j++){
   const u=vertex.getX(j),h=vertex.getY(j),w=vertex.getZ(j);
   const x=u*cs-w*sn,z=w*cs+u*sn;
   const size=scale*(1+.161*Math.sin(11*x+17*h+7*z+i*3));
   const v=y+size*h*1.06;
   p.push(r*cs+size*x,v,r*sn+size*z);
   // Shared corners on the same lobe need identical shading across faces.
   n.push(x,h/1.06,z);
   const k=(.78+.45*v)*(.97+.136*Math.sin(i*7+4*x+3*h+8*z));
   c.push(k*(1+.13*v),k,k*(.94-.12*v))
  }
 }
 lobe.dispose();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
 g.normalizeNormals();return g
}

// Weeping willows at the bank, based on 02-08, 02-10, 02-11 and 02-18.
// The hanging leaf curtains and branches use the existing opaque mesh batch.
function willow(x,z,h,r,angle){
 const pos=(t,d,y)=>[x+d*Math.cos(t+angle),y,z+d*Math.sin(t+angle)];
 const bark='#66543f',root=pos(0,0,0),fork=pos(.3,.56,h*.32);
 bar(root,fork,.47,bark);
 for(let i=0;i<6;i++){
  const a=i*2.4,d=i===5?.4:r*.48,b=pos(a,d,h*(.77+.07*Math.sin(i*2)));
  bar(fork,b,.21,bark);
  const f=(j,s,y)=>[b[0]+r*s*Math.cos(j),b[1]+h*y,b[2]+r*s*Math.sin(j)];
  // Redistribute the facets on a curved profile with a darker underside.
  const peak=f(0,0,.18),step=TAU/11;
  const crown=u=>f(u,.34+.041*Math.sin(4*u+a),.117+.042*Math.sin(u*3+a));
  const edge=u=>f(u,.51+.059*Math.sin(u*4+a),.025+.054*Math.cos(3*u+a));
  for(let k=0;k<11;k++){
   const t=k*step,left=edge(t),right=edge(t+step);
   tri(peak,crown(t),crown(t+step),'#94ac50');
   quad(crown(t),crown(t+step),right,left,k%3?'#769643':'#859834');
   // Interpolate along the actual facet so every spray meets the canopy.
   const seam=j=>left.map((x,q)=>x+(right[q]-x)*j/3);
   for(let j=0;j<3;j++){
    const phase=13.4*k+11.2*j+i*7+angle;
    const len=.37+.155*Math.sin(phase),drift=.07*Math.sin(phase*1.9);
    const u=t+step*(j+.5)/3,d=.6+.049*Math.cos(phase);
    const shade=['#709143','#a1b351','#608348','#859834'][(k+i+j)%4];
    const l=f(u-.073,d,-len*.28),m=f(u+.073,d,-len*.28);
    const ll=f(u+drift-.044,d+.033,-len*.71),mm=f(u+drift+.044,d+.033,-len*.66);
    quad(seam(j),seam(j+1),m,l,shade);
    quad(l,m,mm,ll,j===1?'#608348':'#709143');
    tri(ll,mm,f(u+drift*1.45,d+.018,-len),j===1?'#709143':'#608348')
   }
  }
 }
}

// A narrow raised stone lip casts a shadow around the recessed planting.
function planter(x,z){
 block(x,.038,z,2.88,.27,2.88,'#b8b9aa');
 block(x,.308,z,2.48,.04,2.48,'#738c40');
 const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
 const ring=(r,y)=>corners.map(([a,b])=>[x+r*a,y,z+r*b]);
 const base=ring(1.44,.308),outer=ring(1.44,.405),inner=ring(1.24,.405),bed=ring(1.24,.348);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  quad(base[i],base[j],outer[j],outer[i],'#a2a497');
  quad(outer[i],outer[j],inner[j],inner[i],'#d0d0c3');
  quad(inner[i],inner[j],bed[j],bed[i],'#8b907a')
 }
}

export function courtyardTrees(trees){
 // Hand-placed trees on planted areas that are excluded from random scattering.
 for(const [x,z,h,w] of [[1071,1323,9,4],[1116,1322,10,4.4],[1056,1324,9.6,4],
  [1131,1324,11,4.7],[1689,1345,8,3.8],[1643,1355,9.7,4.1],[1323,1373,10,4],
  [1334,1473,10.2,4.3],[1346,1515,8.1,3.25],[1243,1411,9.3,4.4],
  [1204,1599,9.4,3.9],[1160,1622,8,3.4],[1060,1611,9,4],[1260,1542,10.5,4.2]]){
  if(x>=1322||z<=1325){
   planter(x,z)
  }
  trees.push([x,z,h,w,true])
 }
 gardenTrees(trees);
 for(const p of [[1258,1694,9.3,3.82,2.36],[1282,1689,8.8,3.44,-1.44],[1311,1681,8.7,3.5,1.17],
  [1274.7,1579.6,8.9,3.9,2],[1293.5,1562.2,9.8,3.6,.5],
  [1248,1617.9,10,4.6,2.4],[1217,1645.3,8.7,3.85,1.8],[1178,1659,9.6,4.33,1.1],
  [1127,1649,10.2,4.8,.3],[1438,1469,11.4,5,1.5],[1469,1437,9.5,4.8,1.9],
  [1472,1403,10.5,4.9,2.6],[1286.8,1581.7,7.6,3.4,.3]]){
  if(!data.lakes.some(([,lake])=>inside(p[0],p[1],lake)))willow(...p)
 }
}
