import {bicycle} from './bicycle.js';
import {T,layer,block,bar,quad,tri,rect,glass,sign,TAU,white,steel} from './core.js';
import {doorReflection,fittings,reader,matting} from './entrance-detail.js';
import {paving} from './land.js';

// Geometry estimated from the two opposite views 02-04 and 02-01.
// All facades run left to right as seen from outside. r is the outward offset.
const tile='#eee9e2', reveal='#b4b4ad', metal='#98a5a6', sill='#d6d3cb', dark='#283e4d';
function front(x,z,X,Z){
 const len=Math.hypot(X-x,Z-z), c=(X-x)/len, s=(Z-z)/len;
 const p=(u,h,r=0)=>[x+c*u-s*r,h,z+s*u+c*r];
 function face(a,b,y,h,r,col,style,n=1,k=1){
  quad(p(a,y,r),p(b,y,r),p(b,h,r),p(a,h,r),col,glass[style],n/4,k)
 }
 // A projecting pier or lintel against a wall needs no rear face.
 function trim(a,b,y,h,r,d,col){
  face(a,b,y,h,d,col);
  for(const u of [a,b])quad(p(u,y,r),p(u,y,d),p(u,h,d),p(u,h,r),sill);
  for(const v of [y,h])quad(p(a,v,r),p(b,v,r),p(b,v,d),p(a,v,d),v===h?col:reveal)
 }
 return {p,face,trim,len}
}
// Shallow joints in the broad stone returns. The spacing is estimated from 02-03.
function joints({face,len},base,top,offset=0){
 for(let h=base+.84;h<top;h+=.84)face(0,len,h-.018,h+.018,offset,'#cdc9c1');
 for(let i=1;i<len/1.25;i++)face(i*1.25-.016,i*1.25+.016,base,top,offset,'#d6d2ca')
}
function screen(f,count,bottom,top,rows){
 const {len,face,trim}=f, w=len/count;
 face(0,len,bottom,top-4,0,'#d2d9da',0,count,rows-1);
 face(0,len,top-4,top,0,white,0,count,1);
 for(let j=0;j<=count;j++){
  const u=j*w;
  trim(u-.28,u+.28,Math.max(0,bottom-.68),top,0,1.05,tile);
  face(u-.042,u+.042,Math.max(0,bottom-.68),top-.12,1.072,metal);
  // The projecting heads stop short of the piers in views 02-03 and 02-04.
  if(j<count)trim(u+.36,u+w-.36,top-1.22,top-.48,0,.79,tile);
  // Narrow vertical lattice in front of the lower reading rooms.
  if(j<count)for(let k=1;k<=6;k++){
   const v=u+.2+(w-.4)*k/7;
   face(v-.065,v+.065,bottom,top-4,.64,tile)
  }
 }
 for(let i=0;i<rows;i++){
  const v=bottom+(top-4-bottom)*i/(rows-1);
  face(0,len,v-.07,v+.075,.67,tile);
  if(i<rows-1)for(const dz of [.48,(top-4-bottom)/(rows-1)-.65]){
   face(0,len,v+dz,v+dz+.084,.68,sill)
  }
 }
}
function clerestory({len,face,trim},n){
 face(0,len,30,33.35,0,'#cbdbe4',3,n);
 trim(0,len,29,30.02,0,.3,sill);
 trim(0,len,33.32,35.65,0,.3,tile);
 for(let y of [34.1,34.85])face(0,len,y,y+.047,.32,reveal);
 for(let u=0;u<=n;u++){
  const a=len*u/n;
  trim(a-.085,a+.085,30,33.35,0,.22,white);
  for(let dx of [-.7,.7])if(a+dx>0&&a+dx<len)face(a+dx-.071,a+dx+.071,30,33.35,.18,tile)
 }
 face(0,len,32.4,32.52,.25,tile)
}
function atrium({len,face,trim,p},east){
 // In 02-01 and 02-03 the upper four glazed floors project over a
 // narrower band of windows. The cycle passage is recessed again below.
 const bays=4, span=len/bays;
 face(0,len,0,5.1,-6.4,'#27353c');
 quad(p(0,.037,-6.4),p(len,.037,-6.4),p(len,.037),p(0,.037),'#8d908d');
 for(const u of [.035,len-.035]){
  quad(p(u,.04,-6.4),p(u,4.82,-6.4),p(u,4.82),p(u,.04),'#606b70');
  quad(p(u,4.82,-1.52),p(u,9.28,-1.52),p(u,9.28),p(u,4.82),reveal);
  const a=u+(u>1?-.035:.035);
  quad(p(a,2.13,-4.42),p(a,2.13,-1.6),p(a,3.32,-1.6),p(a,3.32,-4.42),'#8ba9b2',glass[3],.5)
 }
 face(0,len,5.1,9.3,-1.52,'#82949c',3,bays);
 face(0,len,9.3,29,0,east?'#a0bccd':'#829fb2',3,bays,4);
 trim(0,len,4.8,5.13,-6.4,-1.47,dark);
 trim(0,len,9.15,9.4,-1.52,.06,steel);
 for(let j=0;j<=4;j++){
  const y=9.3+19.7*j/4;
  trim(0,len,y-.09,y+.09,0,.24,metal)
 }
 for(let j=0;j<=bays;j++){
  const u=j*span;
  trim(u-.085,u+.085,5.1,9.26,-1.52,-1.35,metal);
  trim(u-.085,u+.085,9.3,29,0,.18,metal);
  if(j<bays)face(u+span/2-.05,u+span/2+.05,9.3,29,.075,steel)
 }
 const u=east?len*.46:len*.72;
 trim(u-.48,u+.48,0,4.8,-3.1,-2.1,tile)
}
// Door hardware is estimated. Keep the pull handles clear of the meeting stile.
function pairedDoors({trim},mid,y){
 trim(mid-.055,mid+.055,y,y+2.52,0,.12,metal);
 for(const u of [mid-.16,mid+.16])trim(u-.033,u+.033,y+.79,y+1.58,0,.17,sill)
}
function entrance(){
 // The door is north of the stair tower, beneath the twelve reading-room bays.
 block(1352,0,1420,9,29.1,38,tile);
 const f=front(1347.44,1401,1347.44,1439);
 screen(f,12,9.35,29.8,4);
 f.face(0,38,1.2,8.94,0,'#b1c1ca',3,10,2);
 for(let a of [0,9.5,19,28.5,38])f.trim(a-.47,a+.47,1.2,9.1,0,.74,tile);
 block(1344.95,5.27,1425,5.3,.32,27.8,'#81999e');
 block(1342.25,5.21,1425,.28,.47,27.9,sill);
 for(let z=1412;z<1439;z+=2.25)block(1344.89,5.58,z,5.21,.095,.096,steel);
 for(let z of [1421,1429])block(1346.22,1.36,z,2.54,3.92,.43,tile);
 block(1346.18,4.18,1425,2.68,1.02,8.22,dark);
 sign('图书馆',1344.79,4.69,1425,5.4,.92,-Math.PI/2,'#cc705d');
 const doors=front(1346,1421.22,1346,1428.78);
 const doorBox=(a,y,d,w,h,l,c)=>block(1346-d,y,1425+a,l,h,w,c);
 doorReflection(doors.p,0,7.56,1.4,4.22,.006);
 matting(doorBox,1.4,1.02,7.42);
 reader(doorBox,3.99,1.4,1.085);
 for(const s of [-1,1]){
  doorBox(0,4.69+s*.433,1.177,8.14,.023,.032,'#bba17a');
  const u=s*2.67;
  doorBox(u,4.69,1.177,2.28,.019,.032,'#bba17a')
 }
 for(let j=-5;j<=5;j++){
  const u=2.25*j;
  doorBox(u,5.233,1.08,.066,.044,4.94,metal);
  doorBox(u,5.177,2.81,1.1,.094,.216,steel);
  doorBox(u,5.16,2.81,1.015,.02,.16,'#fff2d3')
 }
 for(let i=0;i<=4;i++){
  const u=i*1.89;
  doors.trim(u-.05,u+.05,1.4,4.18,0,.16,metal);
  if(i<4){
   pairedDoors(doors,u+.945,1.4);
   fittings(doorBox,u+.945-3.78,1.4,.006,1.89,2.52)
  }
 }
 doors.trim(0,7.56,3.92,4.06,0,.2,sill);
 doors.trim(0,7.56,1.4,1.55,0,.2,steel);
 for(const z of [1412,1416.5,1434.5,1438]){
  bar([1342.38,5.6,z],[1347.44,8.26,z],.09,metal)
 }
 // The two stair flights are separated by a wider landing (02-04).
 block(1344.82,0,1429,5.54,1.4,20,'#c4c0b5');
 block(1343.78,0,1426,7.46,.84,29.95,'#c4c0b5');
 block(1336.5,0,1426,7.1,.84,29.95,'#c4c0b5');
 for(let i=0;i<8;i++){
  const x=(i<3?1342.05:1332.95)-.66*((i<3?i:i-3)+.5), h=1.26-.14*i;
  const z=i<3?1429:1426,w=i<3?20:29.95;
  block(x,0,z,.66,h,w,'#b9b7b0');
  block(x-.288,h,z,.084,.018,w+.01,white);
  for(let k=0;k<2;k++)block(x-.196+.052*k,h,z,.026,.006,w-.08,'#747c79');
  if(i<3)for(const s of [-1,1]){
   const side=1429+s*(10+.66*(i+.5));
   block(1344.82,.84,side,5.54,h-.84,.66,'#b9b7b0');
   block(1344.82,h,side+.28*s,5.54,.018,.084,white)
  }
 }
 for(const z of [1419.55,1430.45,1438.45]){
  for(const [x,y] of [[1343.19,1.4],[1342.09,1.4],[1340.01,.84],[1339.34,.84]]){
   block(x,y,z,.08,.974,.08,steel);
   block(x,y,z,.163,.064,.163,metal)
  }
  for(const h of [.54,.98]){
   const pts=[[1343.2,1.4],[1342.09,1.4],[1340.01,.84],[1339.3,.84]];
   for(let i=1;i<pts.length;i++)bar([pts[i-1][0],pts[i-1][1]+h,z],[pts[i][0],pts[i][1]+h,z],h>.6?.077:.043,steel)
  }
 }
 // Two differently glazed faces of the protruding stair tower.
 block(1353,0,1442.5,14,29,7,tile);
 block(1343.75,0,1442.5,4.5,41.1,7,tile);
 block(1351.32,28.99,1442.5,10.7,12.1,7,tile);
 const t=front(1341.46,1439,1341.46,1446);
 joints(front(1341.5,1446.04,1352,1446.04),33.35,41.1);
 joints(front(1346.05,1446.04,1352,1446.04),.1,33.35);
 t.face(.48,2.91,1.4,41.08,0,'#758d9c',3,1,9);
 t.face(3.4,7,1.4,33.35,0,'#c1d5d7',3,1,7);
 t.trim(.48,2.91,40.88,41.08,0,.14,steel);
 t.trim(3.4,7,33.16,33.35,0,.14,steel);
 for(let j=1;j<7;j++){
  const h=1.4+j*31.95/7;
  t.trim(3.4,7,h-.09,h+.09,0,.14,dark)
 }
 for(let j=1;j<=8;j++){
  const h=1.4+j*39.68/9;
  t.face(.48,2.91,h-.1,h+.1,.08,dark);
  t.face(3.4,7,33.35+j*.88,33.42+j*.88,.1,reveal)
 }
 const side=front(1341.5,1446.08,1346.7,1446.08);
 side.face(0,5.2,1.4,33.35,0,'#8ba6b1',3,2,7);
 for(let i=1;i<=3;i++)side.trim(i*1.3-.05,i*1.3+.05,1.4,33.35,0,.16,dark);
 for(let j=0;j<7;j++){
  let h=1.4+j*31.95/7;
  side.trim(0,5.2,h,h+.18,0,.21,steel);
  bar(side.p(.2,h,.035),side.p(5,h+2.26,.035),.14,metal);
  bar(side.p(5,h+2.26,.035),side.p(.2,h+4.56,.035),.14,metal)
 }
 atrium(front(1352,1446,1352,1463),false);
 block(1350.4,0,1468.5,11.5,29,11,tile);
 block(1346.15,0,1464.8,4.7,29,3.6,tile);
 joints(front(1343.75,1463,1343.75,1466.6),.12,29);
 joints(front(1344.61,1466.6,1344.61,1474),12.46,29);
 const link=front(1344.58,1466.6,1344.58,1474);
 link.face(0,link.len,.62,12.46,0,'#cdd8db',0,2,3);
 for(let j=0;j<=3;j++)link.trim(0,link.len,.46+j*3.94,.68+j*3.94,0,.2,sill);
 for(const a of [1.3,3.7,6.1])link.trim(a-.1,a+.1,.6,12.46,0,.14,tile);
 front(1343.76,1463,1343.76,1466.6).face(.18,.51,.1,29,0,steel);
}
function readingRoom(){
 // The recess is open below the atrium on both the west and east faces.
 block(1380,0,1424,49,29,44,tile);
 block(1380,0,1469,49,29,8,tile);
 block(1380,0,1455.5,42,29,19,tile);
 block(1402.75,0,1447,3.5,29,2,tile);
 block(1357.25,0,1464,3.5,29,2,tile);
 entrance();
 // Different curtain wall and depth of the two screens facing the lake.
 block(1408,0,1404,8,29,6,tile);
 block(1405,0,1414,2,29,14,reveal);
 block(1407.5,0,1434.5,7,29,27,tile);
 block(1408,0,1469.5,8,29,9,tile);
 const gallery=front(1411.05,1448,1411.05,1421);
 gallery.face(0,27,1.48,4.3,0,'#a4b9c2',3,9);
 for(let i=0;i<=9;i++)gallery.trim(i*3-.35,i*3+.35,1.48,4.3,0,.42,tile);
 screen(gallery,9,4.3,29.8,5);
 // Four shadowed bays above the recessed east stairs, visible in 02-01.
 const lobby=front(1406.05,1421,1406.05,1407);
 lobby.face(0,14,1.4,8.5,0,'#a4b9c2',3,4,2);
 lobby.trim(0,14,4.64,5,0,1.66,tile);
 lobby.trim(.5,7.5,1.37,4.68,0,.3,tile);
 lobby.face(1,7,1.42,4.12,.34,'#9baeb6',3,3);
 lobby.trim(8.4,8.98,1.4,4.68,0,.43,tile);
 screen(lobby,4,8.5,29,4);
 block(1407.5,0,1414,3,1.4,14,sill);
 for(let i=0;i<9;i++)block(1409.23+i*.46,0,1414,.46,1.26-i*.14,14,'#beb8b0');
 atrium(front(1408,1465,1408,1448),true);
 joints(front(1412.04,1407,1412.04,1401),.2,35.65);
 joints(front(1412.04,1474,1412.04,1465),.2,35.65);
 for(const z of [1407.35,1464.65])block(1412.06,0,z,.16,35.6,.22,steel);
 for(let j=0;j<10;j++)block(1411.1,.02,1449.25+j*1.53,.17,.47,.18,metal);
 for(let z of [1434.5,1404])block(1412.63,.02,z,1.05,.76,z===1404?5.4:26,'#638145');
 // Return walls of the projecting gallery and upper ribbon windows.
 for(const [z,lo,hi] of [[1473,1356,1405],[1402,1405,1356]]){
  let f=front(lo,z+(z===1473?.05:-.05),hi,z+(z===1473?.05:-.05));
  f.face(0,49,.26,8.81,0,white,0,16,2);
  screen(f,16,8.9,29.8,4)
 }
 block(1379.55,29,1437.5,64.5,5.81,72.4,tile);
 for(const [x,z,X,Z,n] of [[1347.22,1401.3,1347.22,1439,8],[1347.22,1446,1347.22,1473.7,6],[1411.88,1465,1411.88,1407,12],[1347.3,1473.78,1411.8,1473.78,13],[1411.8,1401.22,1347.3,1401.22,13]]){
  clerestory(front(x,z,X,Z),n)
 }
 // Close the parapet behind the high ribbon so the corner is solid from above.
 for(let z of [1401.63,1473.37])block(1379.55,34.81,z,64.5,.83,.66,tile);
 for(let x of [1347.63,1411.47])block(x,34.81,1437.5,.66,.83,71.06,tile);
 for(let z of [1404,1469.5])block(1408.5,28.95,z,7,6.72,z===1404?6:9,tile);
}
function parapet(x,z,w,d,y){
 block(x,y,z,w,.21,d,'#9da4a5');
 for(let k of [-1,1]){
  block(x,y+.21,z+k*(d-.44)/2,w,.83,.44,tile);
  block(x+k*(w-.44)/2,y+.21,z,.44,.83,d-.88,tile)
 }
}
function northWing(){
 // The wing steps back on the east (272333087). Both 02-04 and 02-05
 // show six screened bays and a separate high colonnade over an open base.
 block(1359,0,1378.3,36,21,28.6,tile);
 block(1357.7,0,1401.55,23,21,17.9,tile);
 block(1342.5,0,1409.6,8,21,1.8,tile);
 block(1340.5,0,1366,4,21,4,tile);
 block(1338.5,0,1381.9,5.2,20.85,19.4,tile);
 block(1337.9,19.15,1387.25,3.2,2.78,46.5,tile);
 screen(front(1335.86,1372.2,1335.86,1391.6),6,.74,20.7,5);
 const slot=front(1340.95,1368,1340.95,1372.2);
 slot.face(0,4.2,.23,19.15,0,white,0,1,5);
 for(let j=0;j<=5;j++)slot.trim(0,4.2,.23+j*3.74,.45+j*3.74,0,.54,sill);
 block(1341.8,19.15,1401.05,10,1.85,18.9,tile);
 block(1342.4,4.1,1400.15,8.6,.6,17.1,sill);
 const alcove=front(1346.12,1392.6,1346.12,1408.7);
 alcove.face(0,16.1,.18,19.12,0,'#a7b7bd',0,5,5);
 for(let i=0;i<5;i++){
  const z=1394.9+i*3.05;
  block(1337.79,0,z,1.86,19.25,.88,tile);
  block(1336.82,4.1,z,.12,15.1,.1,metal);
  const grating=front(1337.32,z-3.05,1337.32,z);
  for(let j=1;j<=5;j++)grating.face(.24+j*.43,.34+j*.43,10.7,18.56,0,sill);
  for(const y of [10.64,14.43,18.46])grating.trim(0,3.05,y,y+.14,0,.22,sill)
 }
 block(1336.7,0,1406.9,2.4,.86,7.6,sill);
 block(1336.7,.86,1406.9,2.2,.83,7.4,'#617941');
 // The third face is a six-bay elevation between a solid end wall and
 // a taller service core. It does not wrap continuously around the corner.
 block(1359.4,0,1364,19.2,20.5,1.1,tile);
 screen(front(1369,1363.4,1349.8,1363.4),6,.74,20.5,5);
 block(1374.2,0,1365.48,6.5,23.6,4.1,tile);
 joints(front(1377.51,1363.37,1370.95,1363.37),.1,23.58);
 joints(front(1349.8,1363.96,1341,1363.96),.1,21);
 screen(front(1377.05,1387.4,1377.05,1368.2),6,.74,20.5,5);
 front(1377.05,1392.55,1377.05,1387.4).face(0,5.15,.2,19.7,0,white,0,2,5);
 front(1369.24,1401,1369.24,1392.6).face(0,8.4,.2,19.7,0,white,0,3,5);
 parapet(1356.7,1378.3,40.6,28.6,21);
 parapet(1352.8,1401.55,32.8,17.9,21);
 for(let i=0;i<6;i++){
  const x=1351+i*2.7;
  block(x,21.21,1370,2.44,1.37,2.2,metal);
  block(x,22.58,1370,2.5,.18,2.33,sill);
  block(x,22.76,1370,1.5,.04,1.5,steel)
 }
 block(1359,21.21,1382,19,.73,11,sill);
 block(1359,21.94,1382,17,.12,9,'#95a5aa');
 for(let i=0;i<7;i++)block(1351.5+i*2.5,22.06,1382,.11,.13,9,metal)
}
function lectureHall(){
 // The lecture hall steps east by the library, then pulls back at the
 // glazed water corner. The lower storey sits behind the upper sill.
 block(1381.1,0,1496.45,48,14.8,44.9,tile);
 block(1359.5,0,1520.2,4.8,14.8,2.6,tile);
 block(1384.9,4.15,1520.2,46,10.65,2.6,tile);
 block(1406.5,4.15,1496.45,2.8,10.65,44.9,tile);
 block(1408.05,0,1486.75,5.9,14.8,25.5,tile);
 parapet(1409.5,1486.75,3,25.5,14.8);
 parapet(1382.5,1497.75,50.8,47.5,14.8);
 const f=front(1357,1477,1357,1517);
 f.face(0,40,8.13,10.82,0,'#c8dcc2',1,8);
 joints(f,4.7,8.1,.04);
 f.trim(0,40,10.78,13.73,0,2.48,tile);
 // Four central entrances between deeper stone jambs, with windows on either side.
 for(let i=0;i<8;i++){
  const mid=i*5+2.5;
  f.trim(mid-1.8,mid+1.8,10.78,11.42,2.48,2.63,tile);
  f.trim(mid-1.98,mid+1.98,8.04,8.21,0,.27,sill);
  f.face(mid-1.96,mid+1.96,11.98,12.05,2.51,reveal);
  f.face(mid-1.96,mid+1.96,12.9,12.97,2.51,reveal);
  if(i>=2&&i<6){
   doorReflection(f.p,mid-1.26,2.52,.24,2.76,.008,(i-2)/3);
   const box=(a,y,d,w,h,l,c)=>block(...f.p(mid+a,y,d),l,h,w,c)
   fittings(box,0,.24,.008,2.52,2.52);
   matting(box,.24,.89,2.49);
   reader(box,1.31,.24,.263);
   f.face(mid-1.26,mid+1.26,2.76,4.67,0,'#b6cbd2',3);
   for(const u of [mid-1.32,mid+1.32])f.trim(u-.06,u+.06,.24,4.67,0,.23,sill);
   f.trim(mid-1.26,mid+1.26,2.76,2.95,0,.21,metal);
   pairedDoors(f,mid,.24)
  }else{
   f.face(mid-1.98,mid+1.98,.53,4.67,0,'#d1e1db',3,2);
   f.trim(mid-1.98,mid+1.98,.36,.55,0,.31,sill);
   f.trim(mid-.06,mid+.06,.55,4.67,0,.16,metal)
  }
 }
 for(let i=0;i<=8;i++){
  const a=5*i;
  f.trim(a-.51,a+.51,0,13.84,0,2.7,tile);
  f.face(a-.096,a+.096,0,13.79,2.74,metal);
  for(let y=1;y<13.7;y+=.83)f.face(a-.51,a+.51,y,y+.032,2.73,'#c6c2ba')
 }
 block(1355.575,13.73,1497,2.85,.25,41.08,white);
 // One glyph per central bay in 02-13. sign() adds ordinary spaces as well.
 sign('中　南　讲　堂',1354.18,12.32,1497,20,2.57,-Math.PI/2,'#c69a48');
 block(1354.9,0,1497,5,.24,41.8,sill);
 const joint=front(1411.04,1480.6,1411.04,1474);
 joint.face(0,6.6,.48,11.9,0,'#cedade',0,2,3);
 for(let i=1;i<=3;i++)joint.trim(0,6.6,i*3.92,i*3.92+.17,0,.21,tile);
 // Four large paired bays to the south, two to the east and a curtain
 // wall returning around the south-east corner (02-07, 02-09 and 02-15).
 for(const [t,count,span] of [[front(1362,1521.57,1407.9,1521.57),4,29.2],
   [front(1411.06,1499.5,1411.06,1480.6),2,18.9]]){
  t.face(0,t.len,.34,4.12,count===4?-2.6:0,count===4?'#71868b':'#b9cfd8',3,count*2);
  t.face(0,span,4.64,11.9,0,'#afc5cc',3,count*2);
  t.trim(0,span,4.08,4.68,0,.68,tile);
  t.trim(0,span,11.84,13.7,0,.44,tile);
  for(let i=0;i<count;i++){
   const step=span/count,u=step*i;
   t.trim(u,u+.64,4.64,12,0,.7,tile);
   t.trim(u+step*.5-.22,u+step*.5+.22,4.64,12,0,.5,tile);
   for(const v of [.26,.74])t.trim(u+step*v-.11,u+step*v+.11,4.64,12,0,.38,white);
   t.trim(u,u+.62,0,4.1,count===4?-2.6:0,.06,sill)
  }
  t.trim(span-.44,span,4.64,12,0,.69,tile)
 }
 front(1405.15,1521.5,1405.15,1499.5).face(2.6,22,.32,4.1,0,'#6e828c',3,4);
 for(const t of [front(1391.2,1521.57,1407.9,1521.57),front(1407.97,1521.5,1407.97,1499.5)]){
  for(let j=0;j<12;j++){
   const a=t.len*j/12,b=t.len*(j+1)/12;
   t.face(a,b,4.63,10.69,0,['#659696','#729d9f','#67999c','#72a1a4'][j%4]);
   t.face(a,b,10.69,11.86,0,'#3e666c');
   t.face(a+.05,b-.05,9.58,10.47,.025,'#87acb0');
   t.trim(a-.04,a+.04,4.63,11.86,0,.11,metal)
  }
  t.face(0,t.len,9.5,9.62,.09,steel);
  for(let j=0;j<6;j++)t.face(0,t.len,10.66+j*.19,10.75+j*.19,.13,sill);
  for(let j=1;j<3;j++)t.trim(j*t.len/3-.45,j*t.len/3+.45,0,4.18,-2.7,-.84,tile);
  t.trim(0,t.len,4.08,4.7,0,.82,tile);
  t.trim(0,t.len,11.85,13.7,0,.85,tile);
  t.trim(0,t.len,14.24,14.54,0,1.1,sill)
 }
 for(const [y,d,w,c] of [[4.08,.62,.82,tile],[11.85,1.85,.85,tile],[14.24,.3,1.1,sill]]){
  block(1407.9+w*.5,y,1521.5+w*.5,w,d,w,c)
 }
 block(1383,15.01,1498,40,1.35,35,sill);
 for(let i=0;i<26;i++){
  const x=1363.78+i*1.54;
  block(x,16.36,1498,1.49,.086,34.96,'#b0c0c9');
  if(i>8&&i!==18&&i!==19&&i<24)block(x,16.446,1498,1.46,.03,11,'#96645c');
  if(i>15&&i<22)for(const z of [1488.4,1507.6])block(x,16.446,z,1.46,.03,7.3,'#8d635c')
 }
}
function roof(){
 // Vault parallel to the east-west axis, visible across the bridge.
 block(1379.5,34.81,1437.5,63.51,.08,71.51,'#b1b6b5');
 block(1380,34.89,1437,41,1.48,12,'#b7c9cd');
 const shell=(x,i)=>[x,36.9+1.94*Math.sin(Math.PI*i/12),1430+14*i/12];
 // The crown is a thin shell on open trusses (02-04, 02-05).
 for(let x of [1359,1401]){
  block(x,36.66,1437,.18,.23,14,'#a28362');
  for(let i=1;i<12;i++){
   const a=shell(x,i),b=[x,36.7,a[2]];
   bar(a,b,.09,'#af916c');
   bar(b,shell(x,i+1),.08,'#b99c75');
   if(i%2===1)bar(b,[x,34.89,a[2]],.13,metal)
  }
 }
 for(let i=0;i<12;i++){
  const a=shell(1359,i), b=shell(1401,i), c=shell(1401,i+1), d=shell(1359,i+1);
  quad(a,b,c,d,'#c3b898');
  for(let x of [1359,1401]){
   bar(shell(x,i),shell(x,i+1),.14,'#c5a677')
  }
 }
 for(let z of [1414,1460]){
  block(1380,34.81,z,44,.44,15,'#848f94');
  for(let j=0;j<9;j++){
   let x=1361+j*4.75;
   block(x,35.25,z,4.04,.74,10,sill);
   for(let d of [-2.4,2.4])block(x,35.99,z+d,3.21,.12,3.52,metal)
  }
 }
}
function tree(){
 const x=1323.5,z=1442.5;
 const p=(i,r,y)=>[x+r*Math.cos(TAU*i/24),y,z+r*Math.sin(TAU*i/24)];
 for(let i=0;i<24;i++){
  for(const [r,y,R,Y,col] of [[6.8,0,6.8,.36,'#955541'],[6.8,.36,6.43,.36,'#b07958'],[6.43,.36,6.43,1.18,'#bac1c6'],[6.43,1.18,6.08,1.18,tile],[6.08,1.18,3,2.46,'#97a24c']]){
   quad(p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y),col)
  }
  tri(p(i,3,2.46),p(i+1,3,2.46),[x,2.83,z],'#a4ae5b')
 }
 const g=new T.IcosahedronGeometry(1,1), pos=g.attributes.position;
 for(let k of [-1,1]){
  bar([x,2.5,z+.36*k],[x,4.29,z+.44*k],.49,white);
  bar([x,4.26,z+.44*k],[x,10.8,z+k*1.4],.42,'#664e38')
 }
 for(let i=0;i<13;i++){
  const u=i*2.4,r=i<9?4.6+.75*Math.cos(5*u):1.84;
  const a=r*Math.cos(u),b=r*Math.sin(u), h=(i<9?11.72:14.22)+1.03*(i%3);
  bar([x,6.12+.7*(i%4),z+Math.sign(b)],[x+a,h,z+b],.26,'#664e38');
  const pt=j=>[x+a+3.51*pos.getX(j),h+3.28*pos.getY(j),z+b+3.26*pos.getZ(j)];
  for(let j=0;j<pos.count;j+=3)tri(pt(j),pt(j+1),pt(j+2),['#688d40','#8da54c','#719346','#94ac49'][i%4])
 }
 g.dispose()
}
function westCourt(){
 paving([[1312,1364],[1337,1364],[1337,1510],[1312,1471]],'#d3cfc5');
 tree();
 // Short rows on the north side, longer rows facing into the shaded passage.
 for(const x of [1316,1321,1326,1331])for(let i=0;i<11;i++){
  bicycle(x+.19*Math.cos(i),1391+i*1.04,i+Math.round(x))
 }
 for(const z of [1451,1454])for(let i=0;i<22;i++){
  const x=1319+i*1.8;
  bicycle(x,(z===1451?z-Math.max(0,x-1333)*.13:z)+.19*Math.sin(i),i+z,Math.PI/2)
 }
 for(let i=0;i<11;i++){
  const z=1442.5+6.97*Math.sin(-.64+i*.126);
  bicycle(1323.5-7.68*Math.cos(-.64+i*.126),z,i,-.64+i*.126)
 }
 for(let i=0;i<12;i++)block(1305,.018,1439+i*1.23,10,.022,.61,white);
 for(let z of [1401,1432,1462,1492]){
  block(1283,0,z,.25,5.6,.25,steel);block(1283,5.5,z,.6,.83,.6,'#fff3ce');block(1283,6.3,z,.8,.19,.8,steel)
 }
}
function eastCourt(){
 // The east-side semicircle is centred in front of the gallery (02-01).
 const pt=(i,r)=>[1420+Math.cos(i*Math.PI/40)*r,1436+Math.sin(i*Math.PI/40)*r];
 const disk=[pt(-20,32)];
 for(let i=-19;i<=20;i++)disk.push(pt(i,32));
 paving(rect(1449,1427,13,17),'#cec8b8');
 paving(disk,'#c4c1bb');
 for(let r of [7,19,23,31])for(let i=-20;i<20;i++){
  paving([pt(i,r),pt(i+1,r),pt(i+1,r+.59),pt(i,r+.59)],'#9c9e9d');
  if(r===7)paving([[1420,1436],pt(i,r),pt(i+1,r)],'#cfb59c')
 }
 for(let i=-16;i<=16;i+=4)paving([pt(i,7),pt(i,30)],'#a7a8a6',.48);
 const stripe=(a,b)=>quad(...rect((a[0]+b[0])/2,(a[1]+b[1])/2,
  Math.hypot(a[0]-b[0],a[1]-b[1]),.115,Math.atan2(b[1]-a[1],b[0]-a[0]))
  .map(([x,z])=>[x,.045,z]),white);
 for(let i=0;i<10;i++)stripe([1414,1421.5+i*2.8],[1419,1421.5+i*2.8]);
 stripe([1414,1421.5],[1414,1446.7]);
 for(const side of [-1,1]){
  for(let i=0;i<=9;i++){
   const u=side*(8.6+i*1.16);
   stripe(pt(u,26.2),pt(u,31));
   if(i<9)stripe(pt(u,31),pt(u+side*1.16,31))
  }
 }
}
export function library(){
 layer('02 图书馆与中南讲堂');
 readingRoom();northWing();lectureHall();roof();
 westCourt();eastCourt()
}
