import {T,layer,block,bar,wing,glass,sign,quad,rect,mesh,white,steel,stone,surface,map,TAU,slab} from './core.js';
import {paving} from './land.js';
function plane(c,x,z,w,d,r=0,repeat=1){
 const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
 if(repeat>1)for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*repeat);
 const m=mesh(g,new T.MeshLambertMaterial({map:map(c,repeat>1),alphaTest:.4}),x,.21,z);
 m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.rotation.y=-r;m.receiveShadow=true
}
function lights(x,z,h){
 block(x,0,z,.32,h,.32,white);
 for(let y of [h-1,h-.28]){
  block(x,y,z,3.4,.15,.18,steel);
  for(let i=-1;i<=1;i++)block(x+i*1.2,y,z,.93,.57,.46,white)
 }
}
// 05-27/28. The north track abuts a green apron, with open grass to the east.
function field(x,z,rot,stands){
 // Draw directly at the GLB texture size. The plane restores the 110 × 190 m aspect.
 const c=surface(2048,4096);c.scale(2048/110,4096/190);c.translate(55,95);
 const paint='#fff1da',half=42.195,inner=36.5;
 function ring(r,fill){
  c.beginPath();c.arc(0,-half,r,Math.PI,TAU);c.arc(0,half,r,0,Math.PI);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}else c.stroke()
 }
 c.lineWidth=.13;c.strokeStyle=paint;ring(stands?49:46.8,'#b95548');
 for(let i=0;i<=8;i++)ring(inner+i*1.22);
 for(let s of [-1,1]){
  c.fillStyle='#ba594b';c.fillRect(s*36.5,-55,s*9.76,110);
  for(let i=0;i<=8;i++){
   const u=s*(inner+i*1.22);
   c.beginPath();c.moveTo(u,-55);c.lineTo(u,55);c.stroke()
  }
  c.fillStyle=paint;for(let v of [-50,42,50])c.fillRect(s*36.5,v,s*9.76,.16);
  c.font='bold 1.12px Arial';c.textAlign='center';
  for(let i=0;i<8;i++)c.fillText(i+1,s*(37.11+i*1.22),44)
 }
 for(let i=0;i<16;i++){c.fillStyle=i%2?'#669453':'#7eac57';c.fillRect(-34,i*6.5625-52.5,68,6.59)}
 c.lineWidth=.23;c.strokeRect(-34,-52.5,68,105);c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.stroke();
 c.beginPath();c.arc(0,0,9.15,0,TAU);c.stroke();
 const p=(u,y,v)=>[x+u*Math.cos(rot)-v*Math.sin(rot),y,z+u*Math.sin(rot)+v*Math.cos(rot)];
 for(let s of [-1,1]){
  c.strokeRect(-20.16,s*52.5,40.32,-s*16.5);c.strokeRect(-9.16,s*52.5,18.32,-s*5.5);
  c.beginPath();c.arc(0,s*41.5,9.15,s>0?3.79:.65,s>0?5.63:2.49);c.stroke();
  c.fillRect(-.2,s*41.5,.4,.4);
  for(let u of [-3.66,3.66]){
   bar(p(u,.21,52.5*s),p(u,2.65,52.5*s),.16,white);
   bar(p(u,.21,54.3*s),p(u,2.65,52.5*s),.09,white)
  }
  bar(p(-3.66,2.65,52.5*s),p(3.66,2.65,52.5*s),.16,white);
  bar(p(-3.66,.3,54.3*s),p(3.66,.3,54.3*s),.1,white)
 }
 plane(c,x,z,110,190,rot);
 if(!stands){
  paving([[138,578],[183,708],[339,709],[336,674],[301,674],[263,564],[246,541],[218,536],[192,542]],'#528c7e');
  paving([[163,574],[209,695]],'#a96757',4);
  for(const [a,b] of [[165,570],[209,700],[272,579],[301,667]])lights(a,b,21);
  return
 }
 // 05-22 to 05-25. Continuous low east and end tiers, taller western stand.
 paving(rect(343,1024,226,226),'#be9180');
 for(let i=-11;i<=11;i++){
  paving(rect(343+i*10,1024,.48,226),stone);
  paving(rect(343,1024+i*10,226,.48),stone)
 }
 for(let s of [-1,1]){
  const curve=(t,r,y)=>[x+(51+r)*Math.cos(t),y,z+s*(42+(51+r)*Math.sin(t))];
  for(let i=0;i<25;i++){
   const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
   for(let j=0;j<6;j++){
    let h=j*1.07,r=j*1.61;
    quad(curve(a,r,h+1),curve(b,r,h+1),curve(b,r+1.61,h+2.07),curve(a,r+1.61,h+2.07),i%6?'#72949c':stone)
   }
   quad(curve(a,9.66,7.42),curve(b,9.66,7.42),curve(b,15,7.42),curve(a,15,7.42),stone);
   quad(curve(a,9.66,0),curve(b,9.66,0),curve(b,9.66,7.4),curve(a,9.66,7.4),'#76868a');
   bar(curve(a,15,7.7),curve(b,15,7.7),.58,white);
   if(i%2===0)bar(curve(a,14,0),curve(a,14,7.4),.74,stone)
  }
 }
 for(let i=0;i<16;i++){
  let v=z-42+i*5.25;
  for(let j=0;j<6;j++){
   let u=x+51+j*1.61,h=1+j*1.07;
   quad([u,h,v],[u,h,v+5.25],[u+1.61,h+1.07,v+5.25],[u+1.61,h+1.07,v],i%5?'#69929e':stone)
  }
  block(x+63,6.8,v+2.625,6,.61,5.25,stone);block(x+65,0,v,.54,9,.54,white);
  block(x+60.5,0,v+2.625,.4,7.4,5.25,'#728b91')
 }
 layer('05 主体育场西看台');
 const P=(t,r,h)=>[x-r+(r-39.43)*t*t*.56,h,z+t*(74+(r-52)*.39)],H=t=>34-t*t*12;
 // Entry passages separate the shallow end tiers from the west stand.
 for(const s of [-1,1]){
  const end=(r,h)=>[x+r*Math.cos(25*Math.PI/32),h,z+s*(42+r*Math.sin(25*Math.PI/32))];
  quad(end(51,0),end(51,1),end(60.66,7.42),end(60.66,0),stone);
  quad(P(s,52,0),P(s,52,2),P(s,88,17.5),P(s,88,0),stone);
  quad(end(52,4.6),end(66,4.6),P(s,88,4.6),P(s,57,4.6),'#c2b8a7');
  bar(P(s,88,0),P(s,88,H(s)-2),1,white)
 }
 for(let i=0;i<32;i++){
  const a=i/16-1,b=(i+1)/16-1;
  for(let j=0;j<10;j++){
   const r=52+j*3.6,h=2+j*1.55;
   quad(P(a,r,h),P(b,r,h),P(b,r+3.6,h+1.55),P(a,r+3.6,h+1.55),i%5===1?white:j===4&&i>=13&&i<19?'#be4339':'#c7b7a0')
  }
  quad(P(a,88,0),P(b,88,0),P(b,88,17.5),P(a,88,17.5),'#667b83');
  quad(P(a,90,H(a)-2),P(b,90,H(b)-2),P(b,50,H(b)),P(a,50,H(a)),'#f6f2e6');
  for(const d of [0,1.6])bar(P(a,50,H(a)-d),P(b,50,H(b)-d),.36,white);
  bar(P(a,50,H(a)-1.6),P(b,50,H(b)),.22,steel);
  bar(P(a,50,H(a)),P(a,90,H(a)-2),.35,'#b2bfbe');
  if(i%2===0){
   bar(P(a,88,0),P(a,88,H(a)-2),1,white);
   bar(P(a,88,H(a)-6),P(a,50,H(a)-1.6),.53,steel);
   for(let j=0;j<5;j++)bar(P(a,50+j*7.6,H(a)-1.6-j*.88),P(a,57.6+j*7.6,H(a)-.4-j*.4),.28,stone)
  }
 }
 for(const v of [972,1074])for(const u of [241,459])lights(u,v,19)
}
function fence(x,z,w,d){
 for(const s of [-1,1]){
  for(let i=-w/2;i<=w/2;i+=5)block(x+i,0,z+s*d/2,.14,3.7,.14,'#36574f');
  for(let i=-d/2;i<=d/2;i+=5)block(x+s*w/2,0,z+i,.14,3.7,.14,'#36574f');
  for(let h of [.5,1.9,3.6]){
   block(x,h,z+s*d/2,w,.1,.1,'#44685a');
   block(x+s*w/2,h,z,.1,.1,d,'#44685a')
  }
 }
}
function games(){
 // OSM 382863552 steps outward to the southeast. 05-01, 05-30, 05-31.
 paving([[209,751],[348,751],[348,785],[352,785],[352,817],[372,817],[372,850],[210,850]]);
 for(let j=0;j<3;j++){
  const count=j===2?8:7,w=count*19.5,z=768+j*32.5,x=211+w/2;
  // A single court tile preserves fine lines without a texture as wide as the entire row.
  const c=surface(512,1024);c.scale(512/19.5,1024/32);
  c.fillStyle='#477c74';c.fillRect(0,0,19.5,32);
  c.strokeStyle='#fff2dd';c.lineWidth=.16;
  c.translate(9.75,16);
  c.strokeRect(-7.5,-14,15,28);c.beginPath();c.arc(0,0,1.8,0,TAU);c.stroke();
  c.fillStyle='#aa6258';c.fillRect(-7.5,-.08,15,.16);
  for(let s of [-1,1]){
   c.save();c.scale(1,s);c.beginPath();c.arc(0,-12.425,6.75,0,Math.PI);c.fill();c.stroke();
   c.fillRect(-6.75,-14,13.5,1.6);c.strokeRect(-2.45,-14,4.9,5.8);
   c.beginPath();c.arc(0,-8.2,1.8,0,TAU);c.stroke();c.restore();
   for(let i=0;i<count;i++){
    const a=211+i*19.5+9.75;
    block(a,0,z+15.3*s,.22,3.4,.22,steel);
    block(a,3.2,z+14*s,.18,.18,3,steel);
    block(a,3,z+12.8*s,1.85,1.12,.12,white);
    block(a,3.23,z+12.42*s,.5,.08,.5,'#c75739')
   }
  }
  plane(c,x,z,w,32,0,count);
  for(let i=0;i<=count;i+=2)lights(211+i*19.5,z+15.6,10)
 }
 fence(279.25,784,137.5,65);fence(289,833.1,157,32.6);
 paving(rect(262,728.9,141,35.8));
 const tennis=surface(256,512,2);
 tennis.fillStyle='#468c7f';tennis.fillRect(0,0,256,512);tennis.fillStyle='#397ba0';tennis.fillRect(45,68,166,376);
 tennis.strokeStyle='#eff4ec';tennis.lineWidth=3;tennis.strokeRect(45,68,166,376);tennis.strokeRect(66,68,124,376);tennis.strokeRect(66,155,124,202);tennis.strokeRect(66,155,62,202);
 for(let j=0;j<8;j++){
  const x=202+j*17;
  plane(tennis,x,728,16.8,32);
  block(x,.22,728,12.8,.98,.08,steel);block(x,1.2,728,12.8,.08,.1,white);
  if(j%2)block(x-8.5,2.4,728,2.1,.14,5.6,white);
  if(j%2)for(const s of [-1,1])block(x-8.5,0,728+s*2,.15,2.4,.15,steel)
 }
 fence(261.5,728,136,33);
 for(let i=0;i<=8;i+=2)lights(193.5+i*17,728,14)
}
function badminton(){
 // Mapped outline 1029568860. Internal markings are indicative.
 paving([[222,850.5],[403,850.5],[403,871.5],[418,871.5],[418,893],[222,893]],'#d8c9b5');
 for(const [z,count,pitch] of [[861,9,20],[882,10,19.5]]){
  const w=count*pitch,c=surface(512);c.scale(512/pitch,512/20);
  c.fillStyle='#d1c4b1';c.fillRect(0,0,pitch,20);c.lineWidth=.13;c.strokeStyle='#fff9ea';
  c.translate(pitch/2,0);
  c.fillStyle='#b1ab91';c.fillRect(-7.6,6,15.2,8);
  c.strokeRect(-6.7,6.95,13.4,6.1);c.strokeRect(-6.7,7.41,13.4,5.18);
  c.strokeRect(-1.98,6.95,3.96,6.1);
  for(let s of [-1,1]){
   c.beginPath();c.moveTo(6.7*s,10);c.lineTo(1.98*s,10);c.stroke()
  }
  for(let i=0;i<count;i++){
   const x=(i+.5)*pitch;
   for(let s of [-1,1])block(223+x,0,z+s*3.1,.1,1.78,.1,steel);
   block(223+x,1,z,.075,.75,6.2,'#697873');block(223+x,1.75,z,.1,.06,6.2,white)
  }
  plane(c,223+w/2,z,w,20,0,count)
 }
}
function gym(x,z,w,d,r,h){
 function p(u,y,v){return [x+u*Math.cos(r)-v*Math.sin(r),y,z+u*Math.sin(r)+v*Math.cos(r)]}
 wing(x,z,w-4,d-4,8.7,2,3,white,0,r);block(x,h,z,w+2,1.6,d+2,white,r);
 const sections=w>80?9:5,step=d/sections;
 for(let i=0;i<sections;i++){
  const v=-d*.5+step*i;
  const arch=(k,u)=>p(k*w/2,h+1.7+(1-k*k)*(w>80?3.2:1.5),v+u);
  for(let j=0;j<18;j++){
   let a=j/9-1,b=(j+1)/9-1;
   quad(arch(a,.35),arch(a,step-1.2),arch(b,step-1.2),arch(b,.35),j%2?'#8fa6b1':'#94aab4');
   for(let u of [.35,step-1.2]){
    bar(arch(a,u),arch(b,u),.36,white);
    quad(arch(a,u),arch(b,u),p(b*w/2,h+1.67,v+u),p(a*w/2,h+1.67,v+u),'#405464')
   }
  }
 }
 for(let s of [-1,1]){
  quad(p(s*(w/2-3),8,-d/2),p(s*(w/2-3),8,d/2),p(s*w/2,h,d/2),p(s*w/2,h,-d/2),'#d8dcda');
  for(let i=-d/2;i<=d/2;i+=10)bar(p(s*(w/2-3),3,i),p(s*(w/2+.2),h+.4,i),.6,'#99a7b1');
  quad(p(-w*.5,5,s*d*.5),p(w*.5,5,s*d*.5),p(w*.5,h,s*d*.5),p(-w*.5,h,s*d*.5),'#859dab',glass[3],w/16,4);
  for(let l of [-1,1]){
   bar(p(l*(w/2-3.1),5,s*d/2),p(l*(w/2+.1),h,s*d/2),2.7,white)
  }
  for(let i=-w*.5;i<=w*.5;i+=2.55)bar(p(i,6,s*(d/2+.2)),p(i,h,s*(d/2+.2)),.28,'#9baeb6');
  for(let i=0;i<2;i++)bar(p(-w/2,6+i*(h-6),s*d/2),p(w/2,6+i*(h-6),s*d/2),2.1,white);
 }
}
export function sports(){
 layer('05 主体育场');field(359,1024,0,true);
 layer('05 北侧田径场');field(235,624,-.374,false);
 layer('05 室外球场');games();
 layer('05 羽毛球场');badminton();
 layer('05 体育馆');gym(585,894,95,125,0,28);gym(491,859,47,78,-.36,19);
 // Curved raised link and exterior stairs, photo set 05-05, 05-10, 05-14.
 const arc=(a,r,h)=>[511+r*Math.sin(a),h,878+r*Math.cos(a)];
 // OSM 1253865411. Join the mapped platform to the inner edge of the curved gallery.
 const step=Math.PI/24;
 const platform=[[510.93,846.32],[525.15,841.29],[530.58,853.69],[537.36,854.48],[537.24,878]];
 for(let i=12;i>=0;i--){
  const [x,,z]=arc(i*step,20,6);platform.push([x,z])
 }
 platform.push([497.69,899.61],[496.22,894.28],[525.46,883.25]);
 slab(platform,1.1,stone,4.9);
 for(const [x,z] of [[517,846],[527,855],[534,856],[534,867],[530,878],[524,887],[513,893],[501,896]])block(x,0,z,.72,4.92,.72,white);
 for(let i=0;i<12;i++){
  const a=i*step,b=(i+1)*step,r=26.24;
  quad(arc(a,20,6),arc(a,r,6),arc(b,r,6),arc(b,20,6),stone);
  quad(arc(a,r,6),arc(b,r,6),arc(b,r,4.9),arc(a,r,4.9),white);
  bar(arc(a,r,7),arc(b,r,7),.14,steel);bar(arc(a,r,6),arc(a,r,7),.13,steel);
  if(i%3===0)bar(arc(a,24,0),arc(a,24,5.99),.72,stone)
 }
 for(let i=0;i<24;i++){
  block(510.68-i*.64,0,901.2,.64,6-i*.24,6.2,stone);
  block(614,0,958+i*.68,19,6-i*.24,.7,stone)
 }
 block(585,6,958,94,3.4,2,stone);
 sign('中南大学体育馆',585,7.6,959.1,39,2.7);
 block(505,15,896.2,48,4,1.2,stone,-.36);
 sign('游泳馆 · 羽毛球馆',505.35,17,897.1,38,2.6,.36)
}
