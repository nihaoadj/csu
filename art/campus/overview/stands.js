import {T,quad,block,bar,sign,white,steel,stone,surface,map} from './core.js';

// 05-22 to 05-25. Treads follow the existing curved sections without
// changing the outer footprint. Individual seat pitches are illustrative.
const deck='#d8cdb8',dark='#304856',concrete='#aba89d';
function band(color){
 const c=surface(512,128);
 for(let i=0;i<8;i++){
  const x=64*i;
  c.fillStyle='#394e54';c.fillRect(x,0,64,128);
  const g=c.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#e1e4db');g.addColorStop(.09,color);
  g.addColorStop(.68,color);g.addColorStop(.91,'#485854');g.addColorStop(1,'#43565c');
  c.fillStyle=g;c.fillRect(x+2,0,60,123);
  c.fillStyle='#ffffff2a';c.fillRect(x+3,0,4,108);
  c.fillStyle='#08181833';c.fillRect(x+57,2,4,115)
 }
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,roughness:.92})
}
const blue=band('#72a4b8'),red=band('#bc3939'),gold=band('#d4c6ae');
export function steps(left,right,run,height,rows,aisle,mat){
 const count=aisle?rows*2:rows,d=run/count,h=height/count;
 for(let k=0;k<count;k++){
  const a=k*d,b=a+d,y=k*h;
  const L=left(a,y),R=right(a,y),P=left(a,y+h),Q=right(a,y+h);
  quad(L,R,Q,P,aisle?'#b6ae9f':concrete);
  if(aisle){
   quad(P,Q,right(b,y+h),left(b,y+h),white);
   continue
  }
  const t=a+d*.45;
  quad(P,Q,right(t,y+h),left(t,y+h),deck);
  const l=left(t,y+h+.148),r=right(t,y+h+.148);
  const n=Math.max(1,Math.round(Math.hypot(l[0]-r[0],l[2]-r[2])/.49))/8;
  quad(left(t,y+h),right(t,y+h),r,l,mat===red?'#9c3434':mat===blue?'#547886':'#ad9f88');
  quad(l,r,right(b,y+h+.148),left(b,y+h+.148),'#ffffff',mat,n);
  quad(left(b,y+h),right(b,y+h),right(b,y+h+.148),left(b,y+h+.148),concrete)
 }
}
export function sideTiers(a,b,curve,i){
 const l=(d,h)=>curve(a,d,1+h),r=(d,h)=>curve(b,d,1+h);
 steps(l,r,9.66,6.42,12,i%6===0,blue);
 quad(l(0,-1),r(0,-1),r(0,0),l(0,0),concrete);
 for(let h of [7.85,8.44])bar(curve(a,14.88,h),curve(b,14.88,h),.076,steel);
 for(let j=0;j<3;j++){
  const t=a+(b-a)*j/3;
  bar(curve(t,14.88,7.42),curve(t,14.88,8.47),.084,steel)
 }
}
export function eastTiers(x,z,i){
 const l=(d,h)=>[x+51+d,1+h,z],r=(d,h)=>[x+51+d,1+h,z+5.25];
 steps(l,r,9.66,6.42,12,i%5===0,blue);
 quad(l(0,-1),r(0,-1),r(0,0),l(0,0),concrete);
 for(let y of [7.85,8.44])block(x+65,y,z+2.625,.087,.082,5.25,steel);
 block(x+65,7.4,z+2.625,.095,1.12,.095,steel)
}
export function westTiers(P,H,i,a,b){
 const side=t=>(d,h)=>P(t,52+d,2+h);
 const l=side(a),r=side(b),aisle=i%5===3;
 const center=i>=13&&i<19;
 steps(l,r,36,15.5,40,aisle&&!center,center?red:gold);
 quad(l(0,-2),r(0,-2),r(0,0),l(0,0),dark);
 for(let j=0;j<3;j++){
  const at=(t,h)=>P(a+(b-a)*t/3,51.9,h);
  bar(at(j,.06),at(j,2.8),.16,stone);
  if(!j)bar(at(j,2.82),at(3,2.82),.087,steel)
 }
 if(aisle&&!center){
  // Concrete stair cheek walls, railings and dark recessed access bays.
  for(const side of [l,r]){
   for(const h of [0,.88])bar(side(0,h),side(36,h+15.5),.102,steel);
   for(let j=0;j<=10;j++)bar(side(j*3.6,j*1.55),side(j*3.6,j*1.55+.94),.079,steel)
  }
  const [x,y,z]=P((a+b)/2,68,9);
  block(x,y,z,2.92,2.08,3.38,'#a39480');
  block(x+1.48,y+.05,z,.085,1.85,2.93,'#253137');
  block(x,y+2.08,z,3.19,.21,3.57,deck)
 }
 for(let j=0;j<4;j++){
  const t=a+(b-a)*j/4,u=t+(b-a)/4;
  bar(P(t,50,H(t)),P(u,50,H(u)-1.59),.118,white);
  bar(P(t,50,H(t)-1.59),P(u,50,H(u)),.118,white)
 }
 for(let j=0;j<=6;j++){
  const r=51+j*6;
  bar(P(a,r,H(a)-.12-j*.32),P(b,r,H(b)-.12-j*.32),.168,'#677987')
 }
}
export function tribune(x,z){
 for(const d of [-17,-9,0,9,17])block(x-85,17.3,z+d,.35,6,.35,steel);
 block(x-85,21.1,z,.48,3.25,35,'#204963');
 sign('中南大学',x-84.73,22.76,z,29,2.9,Math.PI/2,'#f7e1af');
 // An apron beneath the rostrum and the two low covered benches on the track.
 block(x-64.2,6.46,z,3.52,1.96,26,'#c0483f');
 block(x-62.51,8.39,z,.25,.74,26,'#aa2b35');
 for(let s of [-1,1]){
  const c=z+s*25;
  block(x-48.9,.23,c,.6,.46,11.6,steel);
  block(x-48.8,.69,c,.65,.12,11.75,'#eed3a5');
  for(let j=-3;j<=3;j++)block(x-49.38,.25,c+1.96*j,.08,2.16,.094,white);
  block(x-49.39,1.24,c,.079,1.13,11.86,'#66818b');
  block(x-48.94,2.35,c,1.62,.18,12.1,'#d5d4c9');
  block(x-48.1,2.29,c,.11,.24,12.1,'#467589')
 }
}
const net=surface(128);
net.fillStyle='#f8f4e4';
for(let i=0;i<8;i++){
 net.fillRect(16*i,0,2,128);net.fillRect(0,16*i,128,2)
}
const mesh=new T.MeshStandardMaterial({map:map(net),vertexColors:true,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true});
export function goal(p,s){
 const pt=(x,y)=>p(x,y,s*(54.3-(y-.21)*.739));
 quad(pt(-3.66,.21),pt(3.66,.21),pt(3.66,2.65),pt(-3.66,2.65),white,mesh,6,2.5)
}
