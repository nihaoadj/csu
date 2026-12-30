import {T,bar,block,surface,map,quad,rect} from './core.js';
import {bicycle} from './bicycle.js';

// Brick paving in the two lanes between B and C. The transverse joints and
// hatch scale are estimates from the courtyard photographs, not road markings.
function bricks(){
 const c=surface(512);
 c.fillStyle='#77736b';c.fillRect(0,0,512,512);
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
  const b=177+Math.round(9*Math.cos(i*82+j*63));
  c.fillStyle='rgb('+b+','+(b-3)+','+(b-7)+')';
  c.fillRect(i*64+32*(j%2)+1,j*32+1,62,30)
 }
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,roughness:1})
}
const brick=bricks();
function pavingStrip(a,b,z,Z,w,y,tint){
 const dz=(Z-z)/(b-a);
 const pts=[[a,z+w/2],[b,Z+w/2],[b,Z-w/2],[a,z-w/2]];
 quad(...pts.map(([x,v])=>[x,y,v]),tint,brick,(b-a)*Math.hypot(1,dz)/3.84,w/3.84)
}
function hatch(x,z,w,d){
 const gold='#eeb843';
 const stripe=(u,v,U,V)=>{
  const dx=U-u,dz=V-v,r=.077/Math.hypot(dx,dz);
  const p=(a,b,s)=>[x-w/2+a+s*dz*r,.051,z-d/2+b-s*dx*r];
  quad(p(u,v,1),p(u,v,-1),p(U,V,-1),p(U,V,1),gold)
 };
 for(const j of [0,d])stripe(0,j,w,j);
 for(const i of [0,w])stripe(i,0,i,d);
 for(let a=2.6;a<w+d-.15;a+=2.6){
  const p=Math.max(0,a-d),q=Math.min(w,a);
  stripe(p,a-p,q,a-q);stripe(w-p,a-p,w-q,a-q)
 }
}
export function courts(pave){
 pave(rect(1094,1458,214,41),'#b8b3a7');
 pave(rect(1093,1457,45,39),'#afa99c');
 for(const [a,b,z,Z,s] of [[984,1094.49,1449.65,1447.44,1],[1094.49,1224,1447.44,1448.06,1],
   [981,1094.31,1468.81,1468.16,-1],[1094.31,1224,1468.16,1466.5,-1]]){
  pavingStrip(a,b,z,Z,7.18,.025,'#e0dfdc');
  for(const dir of [-1,1]){
   const offset=s*dir*(dir===1?4.12:3.72);
   pavingStrip(a,b,z+offset,Z+offset,dir===1?1.06:.26,.027,'#c78974')
  }
 }
 for(const [x,z,w,d] of [[1093,1457.85,16.6,9.6],[1093,1440.95,16.6,5.25],[1093,1473.97,16.6,4.08]]){
  pave(rect(x,z,w+.5,d+.5),'#887e74');pave(rect(x,z,w,d),'#c5bdb0');hatch(x,z,w,d)
 }
 for(const x of [1074.6,1111])pave(rect(x,1457.8,5,11.3),'#d6cfc2');
 // The planted court is open behind A. Keep its central path and the
 // two short bridges clear and leave the cross corridors of B unobstructed.
 pave(rect(1082,1368.3,87,24.3),'#d3cfc1');
 for(const [x,z,w,d] of [[1060,1368,33,14],[1108,1367,22,14],[1050,1415.1,46,14.7],[1151,1414.1,71,12.9]]){
  pave(rect(x,z,w,d),'#93aa62')
 }
 for(const x of [1034,1051,1069,1126,1150,1177])pave(rect(x,1414.4,3.5,15),'#d1cebf');
 for(const [a,b] of [[1043,1078],[1100,1155],[1170,1189]])pave(rect((a+b)/2,1387.7,b-a,3.2),'#8da05a');
 // The low canopy leaves room for bicycle parking under the upper walks.
 for(const [x,z] of [[1031,1437.25],[1052,1437.25],[1127,1435.2],[1163,1435.2],
   [1026,1484.38],[1054,1484.38],[1121,1483.82],[1168,1483.82]]){
  for(let i=0;i<6;i++)bicycle(x+i*.91,z+.13*Math.cos(i+x),i+x,Math.PI*.51)
 }
 // Service road along the south of C. The bright strip in the photo
 // is a planted verge, leaving the centre free under the two galleries.
 for(const [a,b] of [[1006,1069],[1117,1187]]){
  pave(rect((a+b)/2,1501.98,b-a,2.19),'#93aa65');
  pave(rect((a+b)/2,1499.56,b-a,2.45),'#c8c4bc')
 }
 for(const [x,z] of [[1069,1604.9],[1079.4,1605.1],[1105.8,1606.4],[1116.85,1604.8]]){
  block(x,.12,z,2,.36,11.5,'#b4b09f');
  block(x,.48,z,1.74,.41,11.29,'#729043')
 }
 for(const x of [1074,1112])for(const s of [-1,1]){
  const a=x+s*2.53;
  for(let i=0;i<4;i++)block(a,1.46-.425*i,1596.95+i*1.1,.066,.93,.066,'#5a6971');
  bar([a,2.39,1596.95],[a,1.115,1600.25],.069,'#5a6971')
 }
}

export function gardenTrees(trees){
 for(let x=1009;x<=1185;x+=8.25){
  if(x>1067&&x<1119||Math.min(Math.abs(x-1031.36),Math.abs(x-1154.4))<3)continue;
  const z=1501.98;
  block(x,.035,z,3.75,.21,2.09,'#c2c0ab');
  block(x,.245,z,3.49,.06,1.87,'#819848');
  trees.push([x,z,6.51+1.5*Math.sin(x),2.22,true]);
  for(const s of [-1,1])bar([x,.04+2.33,z],[x+s*1.02,.3,z+.37],.071,'#927459')
 }
 for(const [x,z] of [[1069.1,1594],[1116.85,1594],[1070.2,1576],[1116.5,1573],[1029,1515],[1052,1515],[1130,1515],[1166,1514]]){
  trees.push([x,z,8.3+1.43*Math.sin(x),z>1570?1.97:3.26,true])
 }
 for(const [x,z,h] of [[1048,1367,9],[1056,1364,7],[1063,1368,9],[1072,1370,8],[1105,1365,7],[1114,1370,9],
  [1041,1416,7],[1061,1414,8],[1136,1415,8],[1162,1414,7],[1182,1414,6],[1020,1387,7],[1051,1388,7],
  [1122,1387,6],[1147,1387,7],[1178,1388,8]]){
  // In the walkable variant the north gallery projects into this court.
  const insideB=typeof __B_HALL__!=='undefined'&&__B_HALL__&&z>=1414&&z<=1416;
  trees.push(insideB?[x,1418.88,h,1.83,true]:[x,z,h,h*.4,true])
 }
 for(let i=0;i<=13;i++){
  const x=995+i*18,z=1458.5-.009*(x-1000);
  if(x>1063&&x<1122)continue;
  block(x,.033,z,13.7,.1,7.85,'#ded5bf');
  block(x,.133,z,13.35,.03,7.52,'#879d57');
  block(x,.163,z,11.8,.6,3.5,i%2?'#718a41':'#627f3e');
  for(const a of [-5.8,5.8])trees.push([x+a,z+Math.sign(a)*2.82,5.6+.62*Math.cos(i+a),1.83,true]);
  if(x<1009||x>1195)continue;
  for(const s of [-1,1]){
   const u=x+3.6*s,v=s<0?1441.23+.011*(1093-x):1477.47-.006*(x-1093);
   block(u,.02,v,6.9,.32,3.64,'#d4cdb9');
   block(u,.34,v,6.61,.04,3.38,'#8d9c58');
   for(const r of [-1,1])block(u,.35,v+1.72*r,6.9,.09,.22,'#a5784c');
   trees.push([u,v,7.12+1.34*Math.cos(x),2.86,true])
  }
 }
 for(const x of [1081.3,1104.7])for(const z of [1439.7,1475.52]){
  block(x,.02,z,4.68,.39,4.23,'#c4bcb1');
  block(x,.41,z,4.5,.04,4.01,'#7f9c54');
  trees.push([x,z,5.8,2.18,true])
 }
}
