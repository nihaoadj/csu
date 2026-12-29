import {T,scene,layer,data,block,wing,footprint,glass,sign,quad,tri,bar,slab,rect,eachSegment,rand,pick,white,stone,steel,roof,pane,TAU,inside} from './core.js';
import {paving} from './land.js';
const cream='#f7f2e7', dk='#324f60',mid='#819499',black='#273c46';
function steps(x,z,w,n,dir=1){
 for(let i=0;i<n;i++)block(x,0,z+dir*i*.52,w,.16*(n-i),.55,stone)
}
function cornice(x,z,w,d,h,n){
 for(let i=1;i<=n;i++)block(x,h*i/n-.31,z,w+.7,.42,d+.7,cream)
}
function plant(x,h,z,w=4,d=5){
 block(x,h,z,w,1.4,d,'#919a97');block(x,h+1.4,z,w+.35,.21,d+.35,'#daddd4')
}
function library(){
 layer("02 图书馆与中南讲堂");
 // Raised central reading block, glazed west entrance and low north and south halls.
 wing(1380,1435,58,71,35,7,2,cream);
 wing(1357,1438,14,73,32,7,0);
 wing(1361,1383,34,37,17,3,1,white);
 wing(1382,1495,48,53,15,3,1);
 wing(1397,1496,20,49,16,3,3);
 for(let z of [1382,1495]){
  let x=z===1382?1342:1357,l=z===1382?35:48;
  for(let i=-l/2;i<=l/2+.1;i+=5)block(x,0,z+i,2.3,15.8,1.15,stone);
  block(x,15,z,3,1.8,l+2,cream)
 }
 block(1352,0,1435,6,33,64,cream);
 wing(1348,1447,3.8,28,29.5,6,3,'#aac5cf');block(1347,29.7,1447,5,4.4,31,cream);
 for(let z of [1432,1461])block(1347.6,0,z,5.2,34.1,2.6,stone);
 block(1351,0,1429,16,40,4.2,'#e6e2d7');
 block(1342.9,0,1429,.3,33,3.8,pane);
 for(let z=1401;z<1428;z+=3.6)block(1346.8,0,z,2.5,32,1.2,cream);
 for(let i=0;i<24;i++)block(1410.6,3,1402+i*2.92,2,31,.52,cream);
 block(1412,30,1435,2.4,2.75,71,pane);
 block(1411.7,33,1435,3.2,2.6,73,cream);
 wing(1409,1455,4,23,29,6,3);
 for(let z of [1400,1469])block(1409,0,z,5,35.8,2.6,cream);
 for(let i=0;i<6;i++)block(1345-i*.62,0,1446,.65,1.04-i*.15,26,'#c4c3ba');
 block(1344,5,1446,7,.55,25,'#6a7f81');
 block(1356,14.2,1496,3,2.7,47,stone);
 sign('中南讲堂',1354.4,15.55,1496,18,2.3,-Math.PI/2,'#a46823');
 sign('图书馆',1344.43,31.75,1447,24,3.7,-Math.PI/2,'#544838');
 block(1382,35,1435,16,2.5,28,'#b6c1c1');
 for(let i=0;i<10;i++)block(1382,37.55,1422+i*2.85,15,.35,.32,'#6f8188');
 for(let z of [1410,1458])plant(1398,35.5,z,7,10);
 for(let i=0;i<5;i++)block(1365,36,1410+i*11,6,1,6,'#ced1ca');
 for(const z of [1385,1413,1477,1505]){
  for(const x of [1316,1324]){
   block(x,.04,z,6.6,.41,19.5,'#bfbdb2');
   block(x,.46,z,6,.55,18.8,'#708a46')
  }
 }
 for(let z of [1401,1432,1462,1492])for(let x of [1283,1334]){
  block(x,0,z,.25,5.6,.25,'#59636a');block(x,5.5,z,.6,.83,.6,'#fff3ce');block(x,6.3,z,.8,.19,.8,'#425360')
 }
 for(let i=0;i<12;i++)block(1304,.022,1439+i*1.23,11,.022,.61,'#f4f2e7')
}
function arcRoof(cx,cz,inner,outer,start,end,top){
 const pt=(a,r,h)=>[cx+Math.cos(a)*r,h,cz+Math.sin(a)*r];
 const n=26;
 for(let i=0;i<n;i++){
  let a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
  let face=(r,h1,h2,col)=>quad(pt(a,r,h1),pt(b,r,h1),pt(b,r,h2),pt(a,r,h2),col);
  let roofPart=(r1,r2,h,col)=>quad(pt(a,r1,h),pt(b,r1,h),pt(b,r2,h),pt(a,r2,h),col);
  const bay=i%5===2||i%5===3,edge=outer-(bay?9.5:0),band=outer-20;
  quad(pt(a,edge-1,.1),pt(b,edge-1,.1),pt(b,edge-1,top-1),pt(a,edge-1,top-1),'#9aafb9',glass[3],.5,2);
  face(inner,0,top,steel);face(edge,top-1.1,top,cream);
  face(outer+1,.05,1.08,stone);
  roofPart(inner,band,top-1.48,'#354653');roofPart(inner-1,inner+12,top,white);
  roofPart(band,edge+.25,top,white);
  face(inner+12,top-1.5,top,stone);face(band,top-1.48,top,stone);
  bar(pt(a,inner+11,top-.24),pt(a,band,top-.24),.55,'#9babb2');
  bar(pt(a,inner+12,top-.31),pt(b,band,top-1.31),.22,'#828d92');
  bar(pt(a,outer+.5,.18),pt(a,outer+.5,1.52),.57,cream);
  if(!bay)bar(pt(a,edge-.8,.15),pt(a,edge-.5,top-.13),.82,stone);
  if(i%5===2||i%5===4){
   quad(pt(a,outer-10.6,.1),pt(a,outer-1,.1),pt(a,outer-1,top),pt(a,outer-10.6,top),stone);
   bar(pt(a,outer+1,.08),pt(a,outer-.7,top-.6),1.02,stone)
  }
 }
 for(const a of [start,end])quad(pt(a,inner,0),pt(a,outer,0),pt(a,outer,top),pt(a,inner,top),stone)
}
function teaching(){
 layer("03 综合教学楼 A 座");
 wing(1101,1345,157,20,22,4,1);wing(1027,1359,20,33,21,4);wing(1159,1358,54,32,21,4,2);
 for(let i=0;i<=34;i++)block(1022+i*4.6,0,1333,1.1,22.8,2.5,white);
 cornice(1101,1345,158,22,22,4);block(1100,0,1331,22,5,7,pane);steps(1100,1328,25,5,-1);
 layer("03 综合教学楼 B 座");
 wing(1101,1403,187,21,26.5,6,0);wing(1051,1426,86,21,23,5,1);wing(1153,1424,88,24,24,5,0);
 for(let x of [1037,1164])wing(x,1382,5,22,4,1,3,white,6);
 for(let x of [1025,1097,1179])plant(x,27,1405,13,5);
 layer("03 综合教学楼 C 座");
 wing(1097,1490,197,16,27,6,1);cornice(1097,1490,198,17,27,6);
 for(let x=999;x<=1194;x+=4.8)block(x,0,1499.6,.58,27.6,1.8,cream);
 for(let x of [1004,1077,1111,1188]){wing(x,1490,8,21,28,6,3,'#bfcfd1');plant(x,28.6,1490,6,8)}
 for(let x of [1075,1111]){
  wing(x,1458,5,49,4.3,1,3,'#9ec2c5',7);
  block(x,6.6,1458,5.6,.5,49,steel);
  for(let i=0;i<10;i++)for(let dx of [-2.65,2.65]){
   bar([x+dx,7,1434+i*4.8],[x+dx,11.35,1438.8+i*4.8],.27,steel);
   bar([x+dx,11.35,1434+i*4.8],[x+dx,7,1438.8+i*4.8],.27,steel)
  }
 }
 layer("03 综合教学楼 D 座");
 wing(1094,1550,30,105,13.5,3,3);block(1094,14.2,1553,15,.7,106,white);
 for(let k=0;k<4;k++)block(1094,14.91,1517+k*23,16,1,4.8,'#728792');
 wing(1094,1609,52,10,9,2,3);block(1094,9.8,1609,54,.6,12,cream);
 wing(1038,1554,82,13,10,2,3);wing(1159,1534,104,16,10,2,3);
 arcRoof(1052,1545,17,59,.08*Math.PI,.975*Math.PI,11.6);
 arcRoof(1133,1520,30,80,.018*Math.PI,.63*Math.PI,13.2);
 block(1094,3.9,1615,27,.45,5,steel);
 for(let j=-2;j<=2;j++){
  block(1094+4*j,.93,1614.17,3.75,2.95,.24,'#2e4d5a');
  for(let k of [-1,1])block(1094+4*j+k*.17,1.89,1614.38,.08,.93,.15,white)
 }
 for(let i=0;i<4;i++)block(1094,.15,1614+i*.67,43,1.12-i*.23,.68,cream);
 for(let i=0;i<5;i++){
  const p=Array.from({length:17},(_,k)=>[1094+Math.cos(k*Math.PI/16)*13,1500+Math.sin(k*Math.PI/16)*9.3]);
  footprint(p,3.7,1,3,'#afc2c7',9.2+4*i,'#c4c9ca')
 }
 for(let [x,z,txt] of [[1083,1333,'A'],[1165,1437,'B'],[1150,1499,'C']]){
  layer("03 综合教学楼 "+txt+" 座");
  if(txt==='A')sign('A',x,18,1331.5,5,3,Math.PI);else sign(txt,x,20,z+2,4,3)
 }
}
function east(){
 layer("01 东门");
 // East gate pillars spread on a circular approach.
 for(let sign of [-1,1])for(let j=0;j<7;j++){
  const z=sign*(14+j*12),x=1979+z*z*.0033,h=10.8-j*.41,r=-Math.atan(.0065*z);
  block(x,0,1312+z,4.4,h,5.3,'#dfc497',r);
  block(x,0,1312+z,5,.63,6,'#aa9e80',r);
  if(j<6)block(x+z*.034,3.3,1312+z+sign*6,1.3,1.6,10,'#c6ad7f',r);
  if(!j)signText(x,1312+z)
 }
 function signText(x,z){for(let j=0;j<4;j++)sign('中南大学'[j],x+2.24,9-2.05*j,z+.0065*(z-1312)*-2.24,2.05,1.99,Math.PI/2+Math.atan(.0065*(z-1312)),'#563e27')}
 for(let s of [-1,1]){block(1968,0,1314+s*6,4,2.8,3,steel);block(1968,2.8,1314+s*6,5,.4,4,cream)}
 layer("01 校史馆");
 const r=-.37;
 for(let x=-31;x<=31;x+=12.4)for(let z=-23;z<=24;z+=11.5){
  if(Math.abs(x)<28&&Math.abs(z)<20)continue;
  block(1667+x*Math.cos(r)-z*Math.sin(r),0,1315+x*Math.sin(r)+z*Math.cos(r),1,10,1,'#513d34',r)
 }
 wing(1667,1316,48,33,9.5,2,3,'#819792',0,r);block(1667,9,1315,73,13,57,'#f0f2ec',r);
 for(let i=0;i<5;i++){
  let x=-27+i*13.5;
  block(1667+x*Math.cos(r),22,1315+x*Math.sin(r),10,2.5,42,'#b9c3c5',r)
 }
 for(let i=0;i<8;i++)block(1667,9.5+i*1.55,1315,73.3,.16,57.4,'#b9c9c7',r);
 sign('中南大学校史馆',1685,2.4,1344,26,2.6,.37,'#faf8ef');
 layer("01 商学院");
 wing(1813,1399,123,18,34,9,2);
 // Follow the two north setbacks and angled east wing of 1257104114.
 // The low courtyard deck remains below the enclosing upper storey.
 const podium=data.buildings.find(b=>b[0]===1257104114)[4];
 const ring=[...podium.slice(0,7),[1850,1391],[1846,1377],[1801,1386],[1802,1390.9],podium[7]];
 footprint(ring,12.3,3,1,white,0,'#d0cfc3');
 slab([[1800,1385],[1847,1376],[1851,1391],[1801,1391]],.42,'#bdbab0',7.68);
 for(let [a,b] of [[0,1],[2,3],[3,4]]){
  eachSegment([podium[a],podium[b]],(x,z,X,Z,len,r)=>{
   block((x+X)/2,11.45,(z+Z)/2,len+.35,1.9,1.1,cream,r);
   const n=Math.round(len/3.9);
   for(let j=0;j<=n;j++)block(x+(X-x)*j/n,.18,z+(Z-z)*j/n,.56,11.3,.88,cream,r)
  })
 }
 for(let j=0;j<4;j++)block(1776,0,1365-j*.7,26,.72-j*.17,.72,stone,-.198);
 block(1874.66,12.95,1399,.69,21.4,5.25,'#324d61');
 for(let s of [-1,1])block(1874.77,12.95,1399+s*5.8,1.05,21.75,6.6,cream);
 for(let i=0;i<3;i++)sign('商学院'[i],1875.4,32.7-i*1.96,1405.5,1.8,1.8,Math.PI/2);
 block(1751.32,12.94,1399,.74,21.6,18,cream);
 block(1750.84,12.94,1399,.3,20.4,2.7,dk);
 sign('江湾楼',1750.87,31.5,1394.1,6.6,2,-Math.PI/2);
 for(let i=0;i<4;i++)plant(1773+26*i,34.6,1399,5,6)
}
// Photo references 06-01 and 06-02. Local axes follow each surveyed facade.
function north(id,p){
 const brick='#bb6950',trim='#dfb598',dark='#314652';
 if(id===660915679){
  // The surveyed outline includes the open portico. Set the glazed line back
  // inside that envelope so the piers never project onto the eastern drive.
  const r=-.131,pt=(a,b)=>[130.16+a*Math.cos(r)-b*Math.sin(r),294.31+a*Math.sin(r)+b*Math.cos(r)];
  const box=(a,y,b,w,h,d,c)=>{const [x,z]=pt(a,b);block(x,y,z,w,h,d,c,r)};
  const shell=[p[0],p[1],pt(0,-23),pt(-11.5,-23),pt(-11.5,23),pt(0,23),p[6],p[7]];
  footprint(shell,24.6,6,2,'#e19b7d',0,'#c7c2b4');
  edgeDetail(shell,24.6,true);
  paving([pt(-12,-25),pt(12,-25),pt(12,25),pt(-12,25)],'#d1caba');
  box(-5.1,0,0,13,.94,46,stone);
  for(let i=0;i<6;i++)box(1.7+i*.59,0,0,.61,.92-.15*i,22+i*.42,stone);
  for(let b of [-8,8]){
   box(-11.15,.95,b,.7,22.6,5.8,dark);
   for(let j=-1;j<=1;j++)box(-10.74,1,b+j*1.48,.16,22.5,.11,steel);
   for(let j=1;j<6;j++)box(-10.74,j*4.1,b,.16,.16,5.8,steel);
   box(-10.55,.95,b,.55,5.5,6.2,'#b8b9ae');
   box(-10.22,.95,b,.2,3.8,4.2,dk);
   for(let offset of [-1.75,1.75])box(-.45,.94,b+offset,2.35,23.7,1.54,brick)
  }
  for(let side of [-1,1]){
   box(-.12,0,side*26.3,.96,25.55,7.4,brick);
   box(.09,.65,side*30.9,.75,23.6,1.99,pane);
   for(let j=1;j<6;j++)box(.5,j*4.1,side*30.9,.14,.15,2,steel);
   box(-5,23.8,side*22.8,12.2,1.75,1,brick);
   box(2.8,0,side*18.2,2.65,.43,7.9,'#879f55')
  }
  box(-.22,23.6,0,2,2.05,46,brick);
  for(let b=-22;b<=22;b+=1.37)box(-5.91,23.98,b,10.35,.62,.39,'#e3d9ba');
  for(let b of [-16,16])box(-20,25.22,b,6,1.7,9,'#b2b5ae');
  box(-20,25.26,0,5,.23,22,'#a5aba4')
 }
 if(id===660915680){
  const r=-.108;
  const box=(a,y,b,w,h,d,c)=>block(127.7+a*Math.cos(r)-b*Math.sin(r),y,215.69+a*Math.sin(r)+b*Math.cos(r),w,h,d,c,r);
  // South elevation. Two-storey pale entrance, recessed doors and a tall
  // glazed stair bay at the right edge of the brick wing.
  paving(rect(124,223.1,56,12.8,r),'#d7d1c3');
  box(-5,0,2.2,54,12,5.1,'#deded8');
  box(-5,0,4.89,17,8.15,.4,dark);
  box(-5,0,5.35,7,4.1,1.15,'#b5b2aa');
  box(-5,0,6,5.6,3.48,.2,pane);
  box(-5,.1,6.13,.1,3.37,.14,cream);
  box(-5,8.15,5.12,34,1.7,1.1,'#939593');
  box(0,9.85,4.9,44,2.14,.54,dk);
  for(let j=-10;j<=10;j++)box(j*2,9.85,5.21,.12,2.14,.18,steel);
  for(let a of [-15,5])box(a,0,5.22,1.95,8.3,1.43,'#979998');
  for(let a of [-29,-26,-23,-19,8,11,14,17,20]){
   for(let k=0;k<2;k++)box(a,.48+k*4.05,4.89,1.48,3.24,.38,dk)
  }
  for(let j=0;j<4;j++)box(-5,0,6.31+j*.5,12,.55-j*.13,.52,stone);
  box(30,0,.58,7.15,19.94,1.32,dk);
  for(let i=-1;i<=1;i++)box(30+i*1.71,.2,1.29,.12,19.8,.17,'#7797a6');
  for(let i=1;i<5;i++)box(30,i*4.1,1.29,7.1,.15,.17,'#7797a6');
  for(let i=0;i<18;i++)box(-42+i*3.99,12.05,.47,.56,8.1,.69,brick);
  box(0,20,.24,87.4,1.7,1.61,brick);
  plant(135,21.14,205,15,5)
 }
 if(id===601681750){
  wing(151,486,12,19,23,5,3,'#b8c8cf',0,-.12);
  block(151,23,486,13,1.1,20,cream,-.12);
  for(let x of [113,168])plant(x,21.14,476-.12*(x-94),9,6);
  for(let j=0;j<4;j++)block(150,0,455-j*.68,21,.8-j*.18,.7,stone,-.12)
 }
}
// Information building, 04-01 to 04-03. The entrance faces north across the lake.
function information(){
 layer('04 信息楼 · 主入口');
 const light='#e9e4da',slate='#344953';
 block(1266,0,1743.7,47,20.7,2.4,light);
 for(let i=0;i<13;i++)for(let k=0;k<4;k++){
  const x=1245+i*3.28;
  block(x,.7+k*4.08,1742.4,1.62,3,.27,k===0?slate:pane)
 }
 block(1265,16.6,1742.3,44,3.6,.4,slate);
 for(let i=0;i<22;i++)block(1244+i*2,16.6,1742,.12,3.6,.21,steel);
 block(1292,0,1742.2,7,22.2,7,light);
 for(const [i,name] of ['计算机学院','自动化学院'].entries()){
  [...name].forEach((c,j)=>sign(c,1293.5-i*3,20-j*2,1738.62,1.72,1.72,Math.PI,'#24374a'))
 }
 // Glazed entrance behind the deep lintel, with the paving carried to the steps.
 paving(rect(1305,1746.5,17,17),'#cdc8bd');
 block(1306.5,0,1759.72,15.6,15.35,1.03,slate);
 for(let j=0;j<7;j++)block(1299.74+j*2.23,.5,1759.06,.13,14.8,.24,'#88979b');
 for(let j=1;j<=3;j++)block(1306.5,j*4.1,1759.03,15.5,.24,.34,steel);
 block(1305,15,1749,20,5.6,22,light);
 block(1305,20.6,1749,20.2,.32,22.1,roof);
 for(let i=0;i<5;i++)block(1306.3,0,1758.83-i*.65,15,.89-i*.16,.68,stone);
 block(1326,0,1747.2,24,20.4,1.9,light);
 block(1326,0,1746.04,22,6.4,.46,slate);
 for(let j=0;j<=5;j++)block(1315.45+j*4.2,0,1745.82,.53,6.53,.67,light);
 block(1326,5.98,1745.9,24,.59,1.2,light);
 for(let i of [1316,1319,1322,1330.65])block(i,7,1746.04,i>1325?4.55:1.33,11.9,.5,slate);
 for(let j=0;j<3;j++)block(1329.58+j*1.1,7,1745.72,.1,11.87,.16,steel);
 block(1338,0,1775,2.8,21,53,light);
 block(1339.5,4,1775,.35,12,17,slate);
 block(1340,0,1775,1.3,7.7,12,light);
 block(1340.75,0,1775,.3,3.98,10.2,slate);
 for(let j=-2;j<=2;j++)block(1340.75,4.7,1775+j*1.3,.3,2.42,.74,slate);
 for(let z of [1754,1758,1762,1788,1792,1796])block(1339.5,1,z,.32,15,1.5,pane);
 for(let z=1756;z<1800;z+=4)block(1339.5,17,z,.32,2,1.6,slate);
 [...'信息楼'].forEach((c,i)=>sign(c,1339.62,19-i*2.05,1750,2,2,Math.PI/2));
 for(let x of [1254,1277,1325])plant(x,21.14,1754,9,6);
 block(1266,20.83,1742.5,47,.35,.75,steel);
 block(1338.5,21.02,1775,3.1,.33,54,steel)
}
// Small mechanical housings aligned with the south wing roof axes.
function southRoofs(id,p,h){
 const units={
  382863581:[[1491,1712],[1524,1699],[1513,1759],[1540,1748]],
  382873097:[[1569,1639],[1602,1625],[1606,1686],[1623,1732]],
  1026484199:[[1551,1795],[1565,1816,0]],
  1051625135:[[853,1762,0],[874,1785,0]],
  1051625136:[[813,1653,0],[863,1653,0],[892,1659,.25]],
  382863583:[[1564,1517],[1534,1540,0],[1555,1572,0]]
 };
 for(const [x,z,r=-.38] of units[id]||[]){
  if(!rect(x,z,10,5,r).every(([a,b])=>inside(a,b,p)))continue;
  block(x,h+.64,z,9,1.27,4.6,'#a3aba8',r);
  block(x,h+1.91,z,9.45,.22,4.98,'#dfded3',r);
  for(let j=-2;j<=2;j++)block(x+j*1.6*Math.cos(r),h+2.13,z+j*1.6*Math.sin(r),.65,.14,3.3,'#92a0a2',r)
 }
}
function research(id){
 // Low industrial volumes with clerestory strips visible in the overhead imagery.
 if(id===382863604){
  for(let [x,w,c] of [[252,35,'#d8dad3'],[304,61,'#ae8470'],[357,39,'#dfe3dc']]){
   const z=1287+(x-304)*.028;block(x,10.53,z,w,1.3,40,c,.028);
   for(let a=-w/2+3;a<w/2;a+=5)block(x+a,11.83,z+a*.028,1.3,.29,37,'#8c9b9f',.028)
  }
 }else{
  const r=-.28;
  for(let a of [-17,0,17]){
   const x=355+a*Math.cos(r),z=1400+a*Math.sin(r);
   block(x,12.64,z,16,1.4,114,'#a7b7c3',r);
   for(let k=-2;k<=2;k++)block(x+k*3*Math.cos(r),14.04,z+k*3*Math.sin(r),.27,.29,113,cream,r)
  }
 }
}
function dining(){
 layer('校内 餐饮楼 · 内庭');
 // The white roof ring and open light well are visible south of the lab.
 for(let [x,z,w,d] of [[936,1495,60,15],[933,1542,54,17],[914,1518,16,34],[952,1518,16,34]]){
  wing(x,z,w,d,15,3,1,cream,0,0,'#e1e0d7')
 }
 for(let i=0;i<12;i++)block(910+i*4.5,0,1486.6,.62,15.7,1.6,cream);
 block(935,4.3,1485,22,.53,6,steel);
 steps(935,1484,24,4,-1);
 plant(944,15.7,1543,12,6);plant(914,15.7,1519,6,9)
}
function edgeDetail(p,h,brick){
 // Keep all wall additions on the original polygon edges, including courtyards.
 eachSegment([...p,p[0]],(x,z,X,Z,len,r)=>{
  if(len<14)return;
  let c=Math.cos(r),s=Math.sin(r);
  const face=(u,y,w,dy,d,col)=>block(x+u*c,y,z+u*s,w,dy,d,col,r);
  face(len*.5,h+.6,len+.2,.48,.83,brick?'#b7654e':'#eee9dc');
  if(len<26)return;
  face(len*.5,3.95,len,.43,.78,brick?'#d19472':'#d5cfc1');
  const n=Math.ceil(len/(brick?7:9));
  for(let j=0;j<=n;j++)face(.42+(len-.84)*j/n,.28,brick?.72:.48,h-.3,.76,brick?'#bb6a50':'#ece8dd');
 })
}
export function buildings(){
 const custom=new Set([272333087,381902395,382786880,382796818,382796822,983556518,983566665,1253865410,1253865411,1253896187,1253896188,1257104114,1257104115,1304083515,1546451604]);
 const pending=new Set([1029393717,1029393718,1029410057,1029410058]);
 const names={1029393708:'地信楼东翼',1029393709:'地信楼内院附楼',382873103:'西侧厂房',1546451604:'餐饮楼',1026484198:'物理学院北连廊',1026484201:'物理学院南连廊',1026484200:'数学院连接段',1051625130:'机电楼南连廊',1051625131:'机电楼中连廊',1051625132:'机电楼北连廊'};
 const floors={1029393708:3,1029393709:2,601681750:5,382863583:5,382873097:5,381902403:5,382863581:5,1026484199:4,1051625136:4,1051625135:3,1051625137:5,1051625138:5};
 for(const [id,n,levels,own,p] of data.buildings){
  if(!own||custom.has(id)||pending.has(id))continue;
  const z=p[0][1],group=z<600?'06 ':z>1620||[382863583,382873097].includes(id)?'04 ':z>1600?'04 ':'校内 ';
  const service=id>=1552365348&&id<=1552365353;
  layer(group+(service?'南侧低层附房':n||names[id]||'附房 '+id));
  if([1026484198,1026484201,1026484200,1051625130,1051625131,1051625132].includes(id)){
   footprint(p,7.6,2,3,'#ccdbdc',4.6);continue
  }
  if([382863604,382873103].includes(id)){
   footprint(p,id===382863604?9.9:12,2,1,'#d6d8d3');research(id);continue
  }
  const brick=z<600,f=levels||floors[id]||1,h=4.1*f;
  if(id===660915679){north(id,p);continue}
  footprint(p,h,f,brick?2:id===382863583?1:0,brick?'#df9979':'#f3f0e8',0,service?'#729cbd':brick?'#a49f94':'#b6bcb9');
  if(f>=3)edgeDetail(p,h,brick);
  if(brick)north(id,p);
  if(!brick&&f>=3&&z>1490)southRoofs(id,p,h);
  if(id===382786879){
   wing(818,1417,39,16,6,1,3,'#aac0c5');block(818,6.6,1417,42,.7,17,cream);
   for(let x=800;x<=836;x+=4)block(x,0,1425,1,6.8,1,stone);
   for(let x of [776,816,847])plant(x,25.3,1350,8,5)
  }
  if(id===381902397){
   block(936,4.1,1428,28,.72,7,steel);steps(936,1431,28,5);
   for(let x of [926,946])block(x,0,1430,.8,4.3,.8,stone);
   plant(933,17.1,1359,13,6)
  }
  if(id===381902403)for(const z of [1715,1752,1790])plant(986,21.2,z,10,6);
  if(id===1051625136)for(let j=0;j<7;j++)block(833+j*6,17.1,1716,2,.71,17,'#96abb4');
  if(id===382863583)for(let j=0;j<8;j++)block(1547+j*5,21.2,1610-j*2,1.9,.4,12,'#81979d',-.38)
 }
 information();dining();teaching();library();east()
}
