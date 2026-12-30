import {T,layer,data,block,bar,wing,glass,quad,tri,stone,white,steel,surface,map} from './core.js';
import {bridge} from './skywalk.js';
import {doorReflection,fittings,reader} from './entrance-detail.js';
import {hallsBC} from './teaching-bc.js';
const trim='#efece2',edge='#b9b9b3',dark='#284656',frame='#224758';
function cap(x,y,z,w,d){
 block(x,y,z,w,1.36,d,'#909994');
 block(x,y+1.36,z,w+.38,.23,d+.38,'#d9ded8')
}
// 03-04, y29. Each bay has one row of three diamonds, clear of the handrail.
function colonnadeScreen(){
  const c=surface(256,192,2);
  c.strokeStyle='#bac9c8';
  c.lineWidth=3;
  for(let i=0;i<3;i++){
    const x=128+(i-1)*84;
    for(const dx of [-33,0,33]){
      c.moveTo(x+dx,2);c.lineTo(x+dx,190)
    }
    for(let y=12;y<190;y+=13){
      c.moveTo(x-33,y);c.lineTo(x+33,y)
    }
    c.stroke();
    c.beginPath();
    c.moveTo(x,73);c.lineTo(x+31,112);c.lineTo(x,151);c.lineTo(x-31,112);
    c.closePath();
    c.save();c.clip();c.clearRect(0,0,256,192);c.restore();
    c.lineWidth=4;c.stroke();c.lineWidth=3;c.beginPath()
  }
  return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,alphaTest:.36,alphaToCoverage:true})
}

// y44–45 and the map outline give unequal returns on the two sides of the court.
// The bridge thresholds are estimates coordinated with B across the garden.
function courtA(){
  const west=1035.45,east=1164.5,westEnd=1378.24,eastEnd=1374.12;
  const outline=[
    [1031.8,1336.5],[1031.8,1338.5],[1023.7,1338.5],[1023.7,1343.2],
    [1017.2,1343.2],[1017.2,1361.4],[1014.5,1361.4],[1014.5,westEnd],
    [1038.7,westEnd],[1038.7,1364.9],[1032.1,1364.9],[1032.1,1356.1],
    [1087.9,1356.1],[1087.9,1349.2],[1096.8,1349.2],[1096.8,1355.5],
    [1120.8,1355.5],[1120.8,1358],[1128.4,1358],[1128.4,1369.1],
    [1126,1369.1],[1126,eastEnd],[1188.15,eastEnd],[1188.15,1353.3],
    [1180.6,1353.3],[1180.6,1339.7],[1169.6,1339.7],[1169.6,1336.5]
  ];
  const point=(i,y)=>[outline[i][0],y,outline[i][1]];
  const faces=T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const [a,b,c] of faces){
    tri(point(a,2.71),point(b,2.71),point(c,2.71),stone);
    tri(point(c,16.12),point(b,16.12),point(a,16.12),'#acb1ae')
  }
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    const [x,z]=outline[i],[X,Z]=outline[j],length=Math.hypot(X-x,Z-z);
    const wall=(lo,hi,color,material,n=1,floors=1)=>
      quad(point(i,lo),point(j,lo),point(j,hi),point(i,hi),color,material,n/4,floors);
    const bays=Math.max(1,Math.round(length/4.65));
    wall(2.71,3.05,stone);
    wall(15.95,16.12,stone);
    bar(point(i,16.31),point(j,16.31),.27,stone,.45);
    // y34. The trusses enter recessed openings, leaving two storeys below the deck.
    if(z===Z&&(z===westEnd||z===eastEnd)){
      const center=z===westEnd?west:east;
      const panel=(left,right,lo,hi,floors)=>{
        const n=Math.max(1,Math.round((right-left)/4.5)),span=right-left;
        quad([left,lo,z],[right,lo,z],[right,hi,z],[left,hi,z],white,glass[0],n/4,floors);
        if(floors>1){
          for(let k=0;k<=n;k++){
            const post=left+k*span/n+(k===0?.24:k===n?-.24:0);
            block(post,0,z-.37,.56,2.78,.66,stone);
            block(post,2.73,z+.09,.46,13.48,.69,stone)
          }
        }
        for(let k=0;k<floors;k++){
          for(const offset of [.34,3.82]){
            block((left+right)/2,lo+k*4.3+offset,z+.12,span,.21,.45,stone)
          }
        }
      };
      panel(x,center-2.1,3.05,15.95,3);
      panel(center+2.1,X,3.05,15.95,3);
      panel(center-2.1,center+2.1,3.05,7.35,1);
      panel(center-2.1,center+2.1,11.65,15.95,1);
      block(center,7.05,z-1.76,4.36,.3,3.55,stone);
      block(center,11.38,z-1.76,4.36,.27,3.55,stone);
      for(const s of [-1,1])block(center+s*2.2,7.04,z-1.72,.22,4.62,3.58,stone);
      block(center,7.35,z-3.55,4.21,4.03,.24,dark);
      for(const dx of [-1.75,-.88,0,.88,1.75])block(center+dx,7.35,z-3.41,.075,4.03,.1,edge);
      continue
    }else if(length<3||(X===x&&[1038.7,1126,1128.4].includes(x))){
      wall(3.05,15.95,stone)
    }else{
      wall(3.05,15.95,white,glass[0],bays,3)
    }
    if(length<3)continue;
    const nx=(Z-z)/length,nz=(x-X)/length;
    for(let k=0;k<bays;k++){
      const a=x+(X-x)*k/bays,b=z+(Z-z)*k/bays;
      if(!k&&(b===westEnd||b===eastEnd))continue;
      block(a+.51*nx,0,b+.51*nz,.62,2.75,.62,stone);
      if(z===Z&&z===1336.5)continue;
      block(a,2.73,b,.36,13.48,.36,stone)
    }
  }
  // Recessed stair glazing and the open ground storey under the south returns.
  for(const [x,z,w,d] of [[1020.6,1346.4,6.54,6.66],[1174.8,1343.8,10.6,8.35]]){
    wing(x,z,w,d,15.98,4,3,'#9ab2b9');
    for(const side of [-1,1])block(x+side*(w/2-.14),0,z-d/2,.35,16.96,.42,stone)
  }
  for(const [x,z,w,d] of [[1025,1363,9.3,14],[1140,1361.5,12,12],[1177,1360,10,17]]){
    wing(x,z,w,d,2.68,1,1,stone)
  }
  bridge(west,westEnd,1392.5);
  bridge(east,eastEnd,1392.5)
}

function hallA(){
  layer('03 综合教学楼 A 座');
  courtA();
  const cx=1092.4,pitch=5.05,screenA=colonnadeScreen();
  const front=1331,back=1336.5;
  wing(cx,1342.2,120.8,11.34,2.66,1,1,white);
  // 03-04. The middle ten bays project forward. The upper room spans the deep porch.
  for(const [first,n,z,top] of [[-5,10,front,18.92],[-12,7,1333.45,17.08],[5,8,1333.45,17.08]]){
    const width=n*pitch,x=cx+(first+n/2)*pitch,depth=back-z;
    block(x,11.98,z+depth/2,width,.45,depth+.12,stone);
    block(x,16.06,z+depth/2,width,.39,depth+.13,'#b8bab2');
    quad([x-width/2,12.43,z+.53],[x+width/2,12.43,z+.53],
      [x+width/2,16.06,z+.53],[x-width/2,16.06,z+.53],white,glass[1],n/4,1);
    for(const side of [-1,1])block(x+side*(width/2-.12),12.4,z+depth/2,.24,3.67,depth,stone);
    for(const y of [3.78,11.99,16.01,top-.43])block(x,y,z,width+.37,.43,.73,trim);
    if(first===-5){
      block(x,17.15,z,width,.35,.62,trim);
      block(x,16.44,z+1.16,width-.6,2.06,.22,'#bfbdaf')
    }
    for(const h of [12.98,15.49])block(x,h,z+.1,width,.13,.25,stone);
    for(let i=0;i<=n;i++){
      const index=first+i,px=cx+index*pitch;
      const start=index===0?11.98:0;
      block(px,start,z,.62,top-start,1.04,trim);
      if(index!==0)block(px,0,z,.78,.48,1.19,edge);
      block(px,11.81,z+depth/2,.44,.53,depth,stone);
      if(i===n)continue;
      const middle=px+pitch/2;
      block(middle,12.43,z+.1,.14,3.58,.21,edge);
      if(index===-1||index===0)continue;
      const a=px+.33,b=px+pitch-.33;
      quad([a,6.03,z+.24],[b,6.03,z+.24],[b,9.47,z+.24],[a,9.47,z+.24],white,screenA);
      for(const h of [5.92,9.47])block(middle,h,z+.24,b-a,.13,.24,edge)
    }
  }
  // The two central bays contain a recessed glazed entrance with a narrow canopy.
  const w=2*pitch;
  block(cx,0,1334.3,w,3.77,4.75,dark);
  const doorPt=(a,y,d)=>[cx+a,y,1331.9-d]
  const doorBox=(a,y,d,width,h,l,c)=>block(...doorPt(a,y,d),width,h,l,c)
  doorReflection(doorPt,-4.68,9.36,.48,3.05,.015)
  for(const a of [-3.81,-1.11,1.11,3.81]){
   const width=Math.abs(a)>3?1.72:2.15
   fittings(doorBox,a,.48,.015,width,2.57)
   doorBox(a,.48,.072,.059,2.57,.056,edge)
   for(const s of [-1,1])doorBox(a+s*.14,1.274,.158,.05,.818,.068,white)
   doorBox(a,3.477,1.79,1.06,.094,.244,steel)
   doorBox(a,3.456,1.79,.98,.022,.174,'#fff2dc')
  }
  reader(doorBox,2.67,.48,.692)
  for(let j=0;j<3;j++)doorBox(0,.48-j*.14,.663+j*.69,11.05+j*.28,.009,.047,steel)
  quad([cx-pitch,4.15,1331.82],[cx+pitch,4.15,1331.82],
       [cx+pitch,11.98,1331.82],[cx-pitch,11.98,1331.82],white,glass[1],.5,2);
  block(cx,4.14,1331.35,.45,7.84,.74,trim);
  block(cx,7.51,1331.42,w,.53,.71,trim);
  block(cx,10.76,1331.42,w,.31,.71,trim);
  for(const a of [-4.68,-2.95,-2.21,0,2.21,2.95,4.68])doorBox(a,.42,.02,.09,3.31,.17,edge);
  for(const side of [-1,1]){
    block(cx+side*2.67,.42,1331.64,.53,3.35,.81,stone);
    bar([cx+4.36*side,4.6,1331.68],[cx+4.36*side,3.82,1329.77],.08,steel);
    block(cx+side*15.38,.03,1329.5,18.9,.36,1.64,edge);
    block(cx+side*15.38,.39,1329.5,18.6,.48,1.46,'#627f38')
  }
  block(cx,3.05,1331.74,w,.19,.28,steel);
  block(cx,3.57,1330.93,w+.61,.26,2.96,steel);
  for(let j=0;j<3;j++)block(cx,0,1331.54-j*.69,11.27+j*.28,.48-j*.14,.7,trim);
  for(const x of [1048,1135])cap(x,16.12,1346,8.4,4.5)
}

function seams(){
 const c=surface(128,128,2);
 c.fillStyle='#f2f3f1';c.fillRect(0,0,128,128);
 for(let j=0;j<128;j+=16){
  c.fillStyle='#bac3c6';c.fillRect(j,0,2,128);
  c.fillStyle='#ffffff';c.fillRect(j+2,0,2,128)
 }
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,roughness:.5,metalness:.09})
}
const metal=seams();
function turf(){
 const c=surface(256,256,2);
 c.fillStyle='#9bb367';c.fillRect(0,0,256,256);
 for(let i=0;i<970;i++){
  c.fillStyle=['#426c392b','#e7d89e38','#dcc28631'][i%3];
  c.beginPath();c.ellipse(128+126*Math.sin(i*73),128+126*Math.cos(i*91),2+i%8,2+i%6,i*.17,0,Math.PI*2);c.fill()
 }
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,roughness:1})
}
const grass=turf();
const loop=data.roads.find(r=>r[0]===382816117)[3];
function setback([x,,z]){
 let dist=15;
 for(let i=1;i<loop.length;i++){
  const [a,b]=loop[i-1],dx=loop[i][0]-a,dz=loop[i][1]-b;
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  dist=Math.min(dist,Math.hypot(x-a-dx*t,z-b-dz*t)-5.4)
 }
 return Math.max(0,dist)
}
// 03-01, 03-03, 03-06. The space between the roofs is an open court.
// Only the two transverse crossings have glazing over the exposed rafters.
function fan(s,cx,cz,R,flat,n,gaps,gate){
 const width=Math.abs(cx-(1093+s*26)),count=flat+n;
 const p=(i,r,h)=>{
  const a=Math.max(i-flat,0)/n*Math.PI/2;
  return [cx+s*(r*Math.sin(a)+Math.min(i-flat,0)*width/flat),h,cz+r*Math.cos(a)]
 };
 const [inner,joint,light]=s<0?[5,21,33]:[22,40,56];
 const y=r=>6.8+(R-r)*(s<0?.105:.112);
 const notch=i=>gaps.some(k=>i===k||i===k+1);
 const eave=i=>R-(notch(i)?11:3.45);
 const toe=i=>p(i,R+1+setback(p(i,R+1,0)),.05);
 for(let i=0;i<count;i++){
  const j=i+1,e=eave(i),portal=i===gate||i===gate+1;
  const wall=(r,b,t,c,m,k=1,l=1)=>quad(p(i,r,b),p(j,r,b),p(j,r,t),p(i,r,t),c,m,k,l);
  const panel=(r,t,c,m)=>quad(p(i,r,y(r)),p(j,r,y(r)),p(j,t,y(t)),p(i,t,y(t)),c,m);
  const path=(r,t,h,c)=>quad(p(i,r,h),p(j,r,h),p(j,t,h),p(i,t,h),c);
  panel(inner,joint-7,white,metal);
  const crossing=[2,3,count-5,count-4].includes(i);
  if(crossing){
   panel(joint-7,light,'#4b6072');
   for(let k=0;k<8;k++){
    const r=joint-7+(light-joint+7)*k/8;
    bar(p(i,r,y(r)),p(j,r,y(r)),.09,'#8596a0')
   }
  }else panel(joint-7,joint,white,metal);
  panel(light,e,white,metal);
  // White beams alternate with the dark gaps above the planted floor.
  path(joint,light,.12,'#c3bbaa');
  path(joint+1.2,joint+3.9,.16,'#57763e');
  bar(p(i,joint,y(joint)-.38),p(i,light,y(light)-.38),.37,stone,.69);
  wall(inner,0,y(inner),white,glass[1],.25,2);
  wall(joint,0,y(joint)-.4,white,glass[2],.5,2);
  wall(light,0,y(light)-.4,stone,glass[1],.5,1);
  wall(e-.58,0,y(e)-.4,white,glass[2],.5,1);
  for(const r of [joint,light,e]){
   wall(r,y(r)-.42,y(r)-.14,steel);
   wall(r,y(r)-.14,y(r),edge)
  }
  for(const r of [joint+.12,light-.12,e-.42])bar(p(i,r,.08),p(i,r,y(r)-.33),.43,stone);
  if(i===0||j===count){
   const end=i===0?0:count;
   for(const [r,t] of [[inner,joint],[light,e]]){
    quad(p(end,r,0),p(end,t,0),p(end,t,y(t)),p(end,r,y(r)),stone,glass[1],1,r===inner?2:1)
   }
  }
  if(i>0&&notch(i)!==notch(i-1)){
   const a=Math.min(e,eave(i-1))-.58,b=Math.max(e,eave(i-1));
   quad(p(i,a,0),p(i,b,0),p(i,b,y(b)),p(i,a,y(a)),stone,glass[2],.75,1);
   bar(p(i,a,y(a)-.2),p(i,b,y(b)-.2),.35,edge)
  }
  if(!portal){
   wall(R+1,0,5.37,'#c6c2b7');
   wall(R+.49,0,5.37,stone);
   path(R+.49,R+1,5.37,trim);
   bar(p(i,R+1.23,3.28),p(i,R+.87,5.5),.52,edge);
   if(!notch(i))bar(p(i,R+.6,5.26),p(i,e-.32,y(e)-.4),.35,stone);
   else path(e-.58,R+.49,.14,'#496a3c');
   quad(p(i,R+1,3.7),p(j,R+1,3.7),toe(j),toe(i),white,grass,.5,1)
  }else{
   // The two lateral stairs cut through the bank beyond the roof recess.
   path(e-.58,R+1,1.51,'#cfcabf');
   wall(R+1,0,1.51,edge);
   quad(p(i,R+1,.07),p(j,R+1,.07),toe(j),toe(i),'#cfcabf');
   for(let k=0;k<9;k++){
    const r=R+1+k*.4,t=1.51-k*.16;
    path(r,r+.4,t,trim);
    wall(r+.4,t-.16,t,edge)
   }
  }
  if([0,gate,gate+2].includes(i)||j===count){
   const k=j===count?j:i;
   tri(p(k,R+1,.01),toe(k),p(k,R+1,3.7),stone);
   bar(p(k,R+1,3.85),toe(k),.32,stone);
   quad(p(k,R+.49,0),p(k,R+1,0),p(k,R+1,5.37),p(k,R+.49,5.37),stone)
  }
 }
}
// The descending lecture hall roof is interrupted twice by transverse rooflights.
// The approach from the lake ends in a bank. Access runs down its two sides.
function dLectureHall(){
 const ridge=z=>6.12+(1601-z)*.146;
 const spans=[1530,1550,1563,1576,1587,1601];
 for(let i=0;i<spans.length-1;i++){
  const z=spans[i],t=spans[i+1],a=ridge(z),b=ridge(t),light=i%2===1;
  quad([1083,a,z],[1103,a,z],[1103,b,t],[1083,b,t],light?'#506574':white,light?undefined:metal,4,1);
  for(const x of [1083,1103]){
   quad([x,.02,z],[x,.02,t],[x,b-.55,t],[x,a-.55,z],white,glass[1],Math.round((t-z)/3)/4,i<2?3:i<4?2:1);
   quad([x,a-.55,z],[x,b-.55,t],[x,b,t],[x,a,z],edge)
  }
  if(light){
   for(let j=0;j<=8;j++)bar([1083+j*2.5,a,z],[1083+j*2.5,b,t],.085,'#89969a');
   for(let j=0;j<=4;j++){
    const r=z+(t-z)*j/4;
    bar([1083,ridge(r),r],[1103,ridge(r),r],.08,'#829199')
   }
  }
 }
 block(1093,0,1530,20,ridge(1530),.27,stone);
 block(1093,0,1600.8,20,6.12,.4,stone);
 for(let i=0;i<=4;i++)block(1083+i*5,3.58,1601.13,.32,2.52,.4,edge);
 quad([1083,3.7,1601],[1103,3.7,1601],[1103,.05,1613],[1083,.05,1613],white,grass,1.4,1);
 for(const x of [1083,1103]){
  tri([x,3.7,1601],[x,.05,1601],[x,.05,1613],stone);
  bar([x,3.8,1601],[x,.15,1613],.32,stone)
 }
}
function dGallery(s){
 const x=1093+s*16.7;
 // Shared bridge deck at 7.35. The outer pier and glazing return around the landing.
 bridge(x,1497.2,1517.5);
 for(const dx of [-2.23,2.23])block(x+dx,0,1517.63,.46,11.7,1.05,stone);
 block(x,0,1517.75,4.06,7.02,.36,stone);
 block(x,6.99,1517.44,4.37,.32,1.3,edge);
 // A single elevated glazed strip, with open platforms and slender piers below.
 block(x,7.03,1555.6,4.24,.32,76.2,steel);
 for(const side of [-1,1]){
  const a=x+side*2;
  quad([a,7.35,1517.4],[a,7.35,1593.6],[a,11.35,1593.6],[a,11.35,1517.4],'#a4bdc9',glass[3],6,1);
  for(let i=1;i<24;i++)block(a,7.35,1517.4+i*3.175,.18,4,.11,frame);
  block(a,11.33,1555.5,.28,.51,76.5,edge)
 }
 quad([x-2,7.35,1593.6],[x+2,7.35,1593.6],[x+2,11.35,1593.6],[x-2,11.35,1593.6],'#92aab7',glass[3],.5,1);
 block(x,11.32,1555.5,4.27,.3,76.4,'#859295');
 for(const z of [1537,1545,1553,1561,1569,1577,1585,1591]){
  for(const dx of [-1.47,1.47])block(x+dx,0,z,.42,7.08,.42,stone)
 }
 for(const [a,z,h] of [[x-s*2.5,1554,14.95],[x+s*2.5,1580,12.35]]){
  block(a,0,z,3.36,h,7.1,'#b0aea8');
  block(a,h,z,3.42,.22,7.15,steel);
  quad([a-1.26,.34,z+3.58],[a+1.26,.34,z+3.58],[a+1.26,h-.13,z+3.58],[a-1.26,h-.13,z+3.58],'#8daabb',glass[3],.25,3)
 }
 const middle=1093+s*18;
 block(middle,0,1571,16,.1,86,'#c9c4b9');
 if(s>0){
  wing(1114.8,1536,8.4,4.8,3.96,1,3,'#b1c6cf',7.35);
  block(1114.8,7.02,1536,8.42,.33,4.84,edge)
 }
 for(const z of [1568,1589]){
  block(middle,3.46,z,16.3,.48,4.35,trim);
  for(const dz of [-2.1,2.1]){
   block(middle,4.91,z+dz,16.18,.07,.08,steel);
   for(let k=-7;k<=7;k++)block(middle+k,3.94,z+dz,.057,1,.057,steel)
  }
 }
 // Sloping edges and a short flight on either side of the central lawn.
 const lane=1093+s*19;
 for(let k=0;k<8;k++)block(lane,.1,1597+k*.43,5.25,1.36-k*.17,.44,trim);
 block(lane,.1,1594,5.25,1.36,5.6,'#d8d3c9');
 for(const dx of [-2.85,2.85]){
  const a=lane+dx;
  tri([a,.1,1591],[a,1.46,1591],[a,.1,1613],stone);
  quad([a,1.46,1591],[a,.1,1613],[a+dx*.55,.1,1613],[a+dx*.55,1.46,1591],edge);
  bar([a,1.52,1591],[a,.16,1613],.27,stone)
 }
}
function hallD(){
 layer('03 综合教学楼 D 座');
 // The floor directory places the third storey in the north centre and east return.
 // Both outer banks shelter single-height rooms, with two floors along the courts.
 wing(1093,1524,29.6,14.7,11.55,3,1);
 wing(1127.6,1536.1,17.6,23.1,11.6,3,1);
 wing(1138.8,1532,4.8,14.1,12.8,3,3,'#adbfcb');
 wing(1054.5,1554.3,25,9.7,9.28,2,1);
 wing(1016,1551,54,3.38,8.65,2,1);
 wing(1175.5,1523.8,73,3.34,8.7,2,1);
 fan(-1,1045,1552,51,5,17,[3,9,15],9);
 fan(1,1132,1525,78,3,26,[3,9,15,21],15);
 for(const s of [-1,1])dGallery(s);
 dLectureHall()
}
export function teaching(){hallA();hallsBC();hallD()}
