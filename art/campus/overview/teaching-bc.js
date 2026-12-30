import {buildHallC} from './stair-study/hall-c.js';
import {T,layer,block,bar,wing,glass,quad,tri,stone,white,steel,surface,map} from './core.js';
import {doorReflection,fittings,reader,matting} from './entrance-detail.js';
import {bridge,deckY,longBridges} from './skywalk.js';
import {hallEnabled,buildHallB} from './stair-study/hall-b.js';

const trim='#e9e6db',pier='#d1cec2',warm='#c6c0b4',slate='#425057',stoneGrey='#b6b5ae';
const rise=4.3,first=deckY-rise,roofY=first+5*rise;
const xW=1074.6,xE=1111;
const shortNorth=[1035.45,1164.5],shortSouth=[1076.3,1109.7];
const sill=(x0,x1,y,z,h,d,c)=>block((x0+x1)/2,y,z,x1-x0,h,d,c);
function facade(x0,x1,y0,y1,z,c,style,bays,floors){
 quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c,glass[style],bays/4,floors)
}
function rail(a,b,y,z){
 for(const h of [.26,.92,1.1])sill(a,b,y+h,z,.045,.054,slate);
 const n=Math.ceil((b-a)/2.2);
 for(let i=0;i<=n;i++)block(a+(b-a)*i/n,y,z,.048,1.1,.06,slate)
}
// One louvred strip, leaning outward towards the eaves, and three
// diamond motifs in the grille panel below (Yang photos 29, 31, 37).
function grille(){
 const c=surface(512);
 c.strokeStyle='#b1c3c4';c.lineWidth=10;
 for(let i=0;i<=12;i++){c.moveTo(51,16+i*40);c.lineTo(461,16+i*40)}
 for(const x of [51,256,461]){c.moveTo(x,0);c.lineTo(x,512)}
 c.stroke();c.beginPath();c.lineWidth=15;
 c.moveTo(256,176);c.lineTo(445,292);c.lineTo(256,408);c.lineTo(67,292);c.closePath();
 // Open the centre of the diamond instead of painting over the corridor.
 c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over';c.stroke();
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,side:T.DoubleSide,alphaTest:.4,alphaToCoverage:true})
}
const screenMaterial=grille();
function upperBand(a,b,z,s,y,n,through=false){
 const h=rise+.45,p=(x,t,d=0)=>[x,y+t*h,z+s*(t*1.06+d)];
 const sheet=(x,X,l,u,d,col)=>quad(p(x,l,d),p(X,l,d),p(X,u,d),p(x,u,d),col);
 sheet(a,b,0,1,0,pier);
 sill(a,b,y+h,z-s*1.67,.27,5.65,trim);
 for(let i=0;i<n;i++){
  const margin=(b-a)/n*.136,x=a+(b-a)*i/n+margin,X=a+(b-a)*(i+1)/n-margin;
  sheet(x,X,.14,.85,.047,'#273740');
  for(const t of [.176,.223,.27,.718,.765,.812])sheet(x,X,t,t+.016,.066,'#809094')
 }
 if(!through)for(const x of [a,b]){
  quad(p(x,0),p(x,1),p(x,1,-5.6),p(x,0,-4.54),pier)
 }
}
// B and C face each other with open galleries. Classroom windows sit
// behind the balconies, not in the plane of the bridge landings.
function arcade(a,b,z,s,n){
 const back=z-s*3.54,span=(b-a)/n,open=hallEnabled&&s===1;
 if(!open)facade(a,b,first,roofY,back,'#eeeae0',0,n*2,5);
 sill(a,b,.05,back-s*.16,first,.3,'#8a9393');
 for(let f=0;f<5;f++){
  const y=first+rise*f;
  sill(a,b,y-.32,z-s*1.65,.32,3.95,f===0?stoneGrey:trim);
  if(f<4&&!open)rail(a+.28,b-.28,y,z-s*.33);
  if(f===3)sill(a,b,y+2.93,z,.46,.48,pier);
  if(f===4)sill(a,b,y-.42,z+.06*s,.47,.53,trim)
 }
 for(let i=0;i<=n;i++){
  const x=a+span*i;
  block(x,.015,z,.59,first+4*rise+.44,.92,pier);
  block(x,.05,z,.83,.46,1.15,stoneGrey);
  block(x,first+4*rise-.93,z+s*.445,.177,2.15,.11,trim);
  if(i===n)break;
  if(i>0&&i<n-1){
   const p=(u,h)=>[x+u,first+2*rise+h,z+s*.16];
   quad(p(.31,2.69),p(span-.31,2.69),p(span-.31,7.22),p(.31,7.22),white,screenMaterial,3,1);
   sill(x+.27,x+span-.27,first+2*rise+7.17,z+s*.18,.09,.17,steel);
   sill(x+.27,x+span-.27,first+2*rise+2.65,z+s*.18,.09,.17,slate)
  }
  // Long bands of open corridor with alternating recessed doorways.
  for(let f=0;!open&&f<4;f++){
   const mid=x+span*.22,y=first+f*rise;
   block(mid,y,back+s*.088,1.22,2.64,.155,'#d4d5cd');
   facade(mid-.44,mid+.44,y+.96,y+2.35,back+s*.19,'#8da6ae',3,1,1)
  }
 }
 upperBand(a-.27,b+.27,z,s,first+4*rise,3*n,open)
}

function landing(x,z,s,back){
 // A deep portal, continuous floor and return walls. The existing core
 // is set back another bay. The central 3.74 m stays completely clear.
 const mid=(z+back)/2,d=Math.abs(z-back),floor=deckY,open=hallEnabled&&s===1&&(x===xW||x===xE);
 if(open)return;
 block(x,floor-.39,mid,4.58,.39,d,'#d4ccba');
 block(x,11.39,mid,4.58,.31,d,trim);
 block(x,floor-.015,mid,2.66,.024,d-.036,'#e8cf89');
 for(const t of [-1,1]){
  const base=.025;
  block(x+t*2.2,base,mid,.31,roofY+.025-base,d,pier);
  block(x+t*2.22,6.87,z+s*.11,.39,4.74,.36,trim);
  block(x+t*1.69,8.09,mid,.064,.069,d,steel)
 }
 block(x,11.4,z+s*.09,4.8,.3,.42,trim);
 block(x,first-.3,mid,4.52,.3,d,pier);
 const face=back+s*.16;
 block(x,first,back+s*.01,4.46,8.44,.2,slate);
 facade(x-1.89,x+1.89,floor+.04,floor+3.53,face+s*.04,'#b9d4dc',3,3,1);
 for(const t of [-1,0,1])block(x+t*1.78,floor,face+s*.08,.086,3.6,.14,trim);
 block(x,floor+2.52,face+s*.07,3.65,.11,.12,trim);
 for(const t of [-1,1])block(x+t*.16,floor+.87,face+s*.18,.044,.78,.1,steel);
 facade(x-2.01,x+2.01,11.73,roofY,z-s*.21,'#87a7b0',3,2,3);
 for(let f=0;f<3;f++)block(x,11.73+f*rise,z-s*.14,4.3,.29,.29,trim);
 block(x,roofY-.02,mid,4.76,.51,d+.44,pier)
}
function tower(x,z,s,w,h,depth){
 const m=z-s*depth/2;
 if(hallEnabled && z===1500.12){
  block(x,roofY,m,w,h+.06-roofY,depth,'#bdbcb8');
  block(x,.06,m,w,first-.28,depth,stoneGrey);
 }else if(hallEnabled && z===1434.5){
  // Keep a covered opening behind each south tower at the lobby level.
  block(x,roofY,m,w,h+.06-roofY,depth,'#bdbcb8');
  if(x>1092.8)block(x,.06,z-3.05,w,roofY-.06,6.1,'#bdbcb8');
  block(x,.06,m,w,x<1092.8?first-1.8:first-.28,depth,stoneGrey);
 }else block(x,.06,m,w,h,depth,'#bdbcb8');
 if(hallEnabled&&z===1434.5&&x===1080.35){
  for(const [l,r] of [[.37,first-1.525],[roofY,h-.42]])facade(x-w*.375,x+w*.375,l,r,z+.05,'#7897a7',3,2,1);
 }else facade(x-w*.375,x+w*.375,.37,h-.42,z+s*.05,'#7897a7',3,2,6);
 for(const t of [-1,1])block(x+t*w*.411,.12,z+s*.035,w*.105,h-.17,.42,stone);
 if(!(hallEnabled&&z===1434.5&&x===1080.35))for(let i=0;i<12;i++)block(x,.28+i*(h-.44)/12,z+s*.089,w*.78,.06,.082,slate);
 block(x,h,m,w+.23,.32,depth+.17,pier);
 block(x,h+.32,m,w-.51,.11,depth-.64,'#7f8686')
}
function steps(x,z,s,w){
 const n=18;
 for(let j=0;j<n;j++){
  const h=first*(1-j/n);
  block(x,0,z+s*(j+.5)*.35,w,h,.356,'#ccc8bd');
  for(let k=0;k<2;k++)block(x,h,z+s*((j+1)*.35-.041-.047*k),w-.15,.006,.024,'#858984')
 }
 for(const t of [-1,1]){
  const a=x+t*w*.48;
  bar([a,first+.97,z],[a,1.08,z+s*n*.35],.065,steel);
  for(let j=0;j<n;j+=3)block(a,first*(1-j/n),z+s*(j+.5)*.35,.063,1.01,.063,steel)
 }
}
// Main door panels sit on the deep landings between the towers.
function doors(x,z,s){
 const pt=(u,y,d)=>[x+u,y,z+s*d];
 const box=(u,y,d,w,h,l,c)=>block(...pt(u,y,d),w,h,l,c);
 doorReflection(pt,-5.34,10.68,first+.054,first+2.56,.177);
 matting(box,first,1.02,10.57);
 reader(box,5.458,first,.19);
 block(x,first,z,11.16,3.46,.3,slate);
 for(let i=-3;i<3;i++){
  const a=x+i*1.78;
  const mid=a+.88-x;
  fittings(box,mid,first,.177,1.78,2.56);
  box(mid-.89,first,.199,.078,2.61,.093,slate);
  box(mid,first+2.565,.189,1.78,.037,.073,trim);
  box(mid,first+3.348,.724,.88,.085,.167,steel);
  box(mid,first+3.335,.724,.803,.016,.111,'#fff0ca');
  block(a+.88,first,z+s*.21,.058,2.56,.1,stone);
  for(const j of [.74,1.02])block(a+j,first+.92,z+s*.3,.048,.74,.08,trim);
  block(a+.88,first+2.68,z+s*.178,1.68,.56,.04,'#6e8d97')
 }
 box(5.33,first,.199,.078,2.61,.093,slate);
 box(0,first+3.451,1.001,11.54,.072,.028,steel);
 block(x,first+3.43,z+s*.38,11.52,.18,1.22,stoneGrey)
}
function lobbyB(){
 // Recessed glazed centre flanked by two tall stair towers.
 if(hallEnabled){
  buildHallB(first,rise,roofY);
  // The courtyard piers continue down to the lower paving.
  for(const [side,count,width] of [[-1,8,49.36],[1,12,72.36]]){
   for(let j=0;j<=count;j++){
    const u=1092.8+side*(20.64+j*width/count);
    block(u,.04,1415.51,.53,first-.32,.53,stoneGrey);
    block(u,.04,1415.51,.62,.51,.62,slate);
   }
  }

 }else{
  block(1092.8,0,1420.45,24,roofY,15.92,pier);
  facade(1081.68,1103.93,first,roofY-.72,1428.49,'#91b4c3',3,8,5);
  for(let i=-3;i<=3;i++)block(1092.8+i*2.96,first,1428.62,.16,20.98,.34,steel);
  for(let i=0;i<6;i++)block(1092.8,first+i*4.2,1428.69,22.4,.22,.46,trim);
  block(1092.8,0,1429.78,20.6,first,3.95,pier);
  doors(1092.8,1428.9,1);
 }
 for(const x of [1080.35,1105.29])tower(x,1434.5,1,5.36,27.17,12.4);
 block(1092.8,roofY-.33,1431.22,21.25,.68,6.23,trim);
 for(const t of [-1,1])for(const k of [0,1]){
  const x=1092.8+t*(8.98-k*2.69);
  block(x,0,1431.47,.45,roofY,.46,white)
 }
 steps(1092.8,1431.74,1,16.58)
}

function teachingBar(x,z,w,d){
 if(!hallEnabled)return wing(x,z,w,d,roofY,6,0);
 // The interior supplies all five teaching floors. Keep the roof and basement.
 block(x,roofY,z,w,.65,d,stoneGrey);
 block(x,.05,z,w,first-.25,d,stoneGrey);
}
function hallB(){
 layer('03 综合教学楼 B 座');
 // Two north and two south teaching bars around open courts. Match the
 // setbacks in the architect's ground plan instead of filling the courts.
 for(const [a,b,z] of [[1017.2,1083.72,1392.5],[1099.3,1195.24,1392.5]]){
  const u=hallEnabled&&a>1050?1102.95:a, v=hallEnabled&&a<1050?1082.65:b;
  teachingBar((u+v)/2,z+9.42,v-u,11.36);
  const x=a<1050?shortNorth[0]:shortNorth[1];
  landing(x,z,-1,z+3.74);
  for(const [l,r] of [[a,x-2.35],[x+2.35,b]]){
   facade(l,r,.35,roofY,z,'#e3ded4',1,Math.round((r-l)/3.15),6);
   for(let k=0;k<=6;k++)sill(l,r,k*roofY/6,z,.25,.38,trim);
   const n=Math.max(2,Math.round((r-l)/4.67));
   for(let j=0;j<=n;j++)block(l+(r-l)*j/n,0,z,.36,roofY+.37,.56,pier);
   block((l+r)/2,roofY,z+1.83,r-l,.55,4.13,pier);
   for(const e of [l,r])block(e,0,z+1.78,.23,roofY,3.8,stoneGrey)
  }
 }
 for(const [a,b,z] of [[1016.12,1072.17,1439.05],[1113.44,1193.28,1436.98]]){
  const w=b-a;
  teachingBar((a+b)/2,z-9.88,w,12.51);
  arcade(a,b,z,1,Math.round(w/6.09));
  for(const x of [a,b]){
   if(hallEnabled&&(x===1113.44||x===1072.17))continue;
   const base=.1;
   block(x,base,z-1.65,.36,roofY+.1-base,3.51,warm);
  }
  for(let j=0;j<3;j++)block((a+b)/2,roofY+1.09,z-7.2-j*2.72,w*.77,.45,1.22,'#99a4a1')
 }
 // End returns, crossing corridors around the individual planted courts.
 for(const [x,z,w,d] of [[1013.8,1416.8,14.1,28.76],[1193.6,1410.9,12.76,30.88],[1091.93,1410.82,22.27,14.8],[1075.33,1418.2,7.62,15.8],[1109.4,1418,8.3,14.15]]){
  // Fit the north return behind the glass stairs and leave the side aisle clear.
  if(hallEnabled&&x===1091.93) wing(x,1404.26,w,1.68,roofY,6,1,'#e7e6df');
  else if(hallEnabled){
   block(x,roofY,z,w,.65,d,stoneGrey);
   if(x===1013.8||x===1193.6){
    // The exterior is outside the return passage and the washrooms.
    const u=x+(x<1090?-1:1)*(w/2-.1);
    block(u,first,z,.2,roofY-first,d,pier);
    block(x,first,z-d/2+.1,w,roofY-first,.2,pier);
   }
   block(x+(x<1090?-.5:.5),0,z,w-1,first-.21,d,stoneGrey);
  }
  else wing(x,z,w,d,roofY,6,1,'#e7e6df')
 }
 for(const [x,z] of [[1018,1436],[1191,1436.5]])tower(x+(hallEnabled?(x<1090?-1.6:1.6):0),z,1,5.54,26.93,10.42);
 lobbyB();
 for(const [x,z] of [[xW,1436.98],[xE,1436.06]]){
  const back=z-4.27;
  if(hallEnabled){
   block(x,roofY,(back+1423.5)/2,4.64,.65,back-1423.5,stoneGrey);
   block(x,0,(back+1423.5)/2,4.64,first-.21,back-1423.5,stoneGrey);
  }else wing(x,(back+1423.5)/2,4.64,back-1423.5,roofY,6,2);
  landing(x,z,1,back)
 }
 for(const x of [1034,1051,1069,1126,1150,1177]){
  const z1=1407.52,z2=x<1100?1423:1420.93,z=(z1+z2)/2;
  for(let i=0;i<5;i++){
   const from=hallEnabled?1415.66:z1;
   block(x,first-.3+i*rise,(from+z2)/2,2.2,.3,z2-from,pier);
  }
  block(x,roofY-.12,z,.67,.78,z2-z1,stone)
 }
 for(const x of [1045,1093,1155])block(x,roofY+1.06,1403,13.45,1.02,4.6,'#a0aaa9')
}

function southWindows(a,b,n){
 const span=(b-a)/n,z=1497.09;
 facade(a,b,.23,roofY,z,'#f3f1e9',1,n*2,6);
 for(let i=0;i<=n;i++){
  const x=a+span*i;
  block(x,.02,z+.24,.35,roofY+.36,.57,trim);
  if(i===n)break;
  block(x+.5*span,.03,z+.11,.12,roofY-.16,.28,stone);
  if(i%2===0&&i<n-1){
   const w=span*1.87,m=x+span;
   block(m,15.37,z+.94,w,.66,2.15,pier);
   block(m,19.38,z+.94,w,.44,2.15,pier);
   for(const s of [-1,1])block(m+s*(w/2-.19),15.91,z+1.73,.4,3.63,.56,pier);
   facade(m-w*.457,m+w*.457,16.04,19.39,z+1.65,'#dddcd3',1,4,1)
  }
 }
 for(let i=0;i<=6;i++){
  const y=i*roofY/6;
  sill(a,b,y,z+.19,.39,.62,trim);
  if(i<6)sill(a,b,y+.64,z+.135,.12,.36,stone)
 }
 sill(a,b,roofY+.1,z+.26,.5,.74,trim)
}
function rotunda(){
 // Layered open semicircular gallery between the glazed stair shafts.
 const x=1093.02,z=1496.68;
 if(!hallEnabled)block(x,0,1490.1,24,roofY,8.6,'#9da4a2');
 facade(x-8.6,x+8.6,.12,first,1494.48,'#8b9fa1',3,6,1);
 for(const t of [-.72,0,.72]){
  block(x+8.15*Math.sin(t),0,z+4.69*Math.cos(t),.49,first,.47,pier)
 }
 if(!hallEnabled)facade(x-10.55,x+10.55,first,roofY,1494.48,'#a1b8bd',3,6,5);
 for(const t of [-1,1]){
  const u=x+t*11.74;
  tower(u,1500.12,1,5.04,27.05,13.7);
  for(let i=0;i<3;i++)block(u+.91*(i-1),27.35,1496.2,.54,1.78,1.27,trim)
 }
 for(let f=0;f<=5;f++){
  const y=first+f*rise,R=f===5?9.51:8.69;
  block(x,y-.33,1495.55,19,.33,2.34,trim);
  for(let i=0;i<24;i++){
   const p=(j,r,h)=>[x+r*Math.cos(j*Math.PI/24),h,z+r*.58*Math.sin(j*Math.PI/24)];
   tri([x,y,z],p(i+1,R,y),p(i,R,y),trim);
   tri([x,y-.35,z],p(i,R,y-.35),p(i+1,R,y-.35),stoneGrey);
   quad(p(i,R,y),p(i+1,R,y),p(i+1,R,y-.35),p(i,R,y-.35),trim);
   if(f<5){
    quad(p(i,R-.05,y),p(i+1,R-.05,y),p(i+1,R-.05,y+.88),p(i,R-.05,y+.88),pier);
    bar(p(i,R-.09,y+.91),p(i+1,R-.09,y+.91),.12,trim);
    bar(p(i,R-.09,y+1.12),p(i+1,R-.09,y+1.12),.055,steel);
    if(i%3===0)block(...p(i,R-.09,y+.88),.055,.26,.055,steel)
   }
   if(f<5&&i%6===0)block(...p(i,R-.51,y),.23,rise,.24,stone)
  }
 }
 block(x,roofY,1493.24,21.34,.73,7.5,stone);
 for(const t of [-1,1])block(x+t*8.58,0,1496.88,.68,roofY,.62,stone)
}
function hallC(){
 layer('03 综合教学楼 C 座');
 for(const [a,b,z] of [[1001.48,1072.24,1482.6],[1113.36,1191.13,1482.11]]){
  const back=z+3.68;
  if(hallEnabled){
   teachingBar((a+b)/2,1491.4,b-a,11);
   upperBand(a,b,1482.35,-1,first+4*rise,Math.round((b-a)/2.1),true);
   for(let t=a;t<=b;t+=6.25)block(t,.05,1482.53,.45,first-.06,.59,pier);
   for(const [l,r] of [[a, a<1050?1031.36-2.24:1154.4-2.24],[a<1050?1031.36+2.24:1154.4+2.24,b]])southWindows(l,r,Math.round((r-l)/3.92));
   const u=a<1050?1031.36:1154.4;
   block(u,.06,1497.72,4.52,26.59,2.38,stoneGrey);
   facade(u-1.86,u+1.86,.37,26.17,1498.96,'#7897a7',3,2,6);
   continue;
  }
  wing((a+b)/2,(back+1496.98)/2,b-a,1496.98-back,roofY,6,1);
  arcade(a,b,z,-1,Math.round((b-a)/6.18));
  for(const u of [a,b])block(u,.03,z+1.83,.37,roofY,3.9,stoneGrey);
  const x=a<1050?1031.36:1154.4;
  for(const [l,r] of [[a,x-2.24],[x+2.24,b]]){
   southWindows(l,r,Math.round((r-l)/3.92));
   for(const u of [l,r])block(u,.04,1497.06,.19,roofY,.25,pier)
  }
  tower(x,1498.91,1,4.52,26.59,8.56)
 }
 for(const [x,s] of [[1001.8,-1],[1191,1]]){
  tower(x,1497.35,1,6.45,26.3,15.95);
  block(x+s*3.18,.03,1489.4,.33,26.24,15.82,pier);
  for(let j=0;j<3;j++)block(x+s*.88,26.59,1484+j*4,.93,1.97,.84,j===1?white:'#c9825c');
  wing(x+s*6.88,1489.9,7.3,6.95,17.63,4,2)
 }
 rotunda();
 if(hallEnabled){
  buildHallC(first,rise);
  for(const x of shortSouth)landing(x,1497.2,1,1493.59);
  return;
 }
 for(const {x,end} of longBridges)landing(x,end,-1,end+3.74);
 for(const x of shortSouth)landing(x,1497.2,1,1493.59);
 for(const {x,end} of longBridges){
  const z=end+3.74,u=x===xW?shortSouth[0]:shortSouth[1];
  wing((u+x)/2,(z+1493.59)/2,4.64+Math.abs(u-x),1493.59-z,roofY,6,2);
  const s=x===xW?1:-1;
  block(x+s*3.2,0,1484.8,1.8,roofY,3.45,pier);
  block(u-s*3.2,0,1495.3,1.85,roofY,3.65,pier)
 }
 // A sheltered entrance on the north side, opposite B.
 facade(1080.87,1105.14,first,roofY,1485.66,'#93aab3',3,8,5);
 block(1093,0,1484.3,21.38,first,3.12,pier);
 block(1093,roofY-.31,1483.06,24.03,.64,5.61,trim);
 for(const s of [-1,1]){
  tower(1093+s*11.78,1480.99,-1,5,27.1,8.17);
  for(const k of [6.5,9.08])block(1093+s*k,0,1483.07,.42,roofY,.42,trim)
 }
 doors(1093,1485.4,-1);
 steps(1093,1482.75,-1,16.58)
}
export function hallsBC(){
 hallB();hallC();
 for(const {x,start,end} of longBridges)bridge(x,hallEnabled?(x===xW?1439.05:1436.98):start,end)
}
