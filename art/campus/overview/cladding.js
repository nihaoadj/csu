import {dusk,T,block,bar,quad,surface,map,stone,steel,white,rect} from './core.js';
import {doorReflection,fittings,reader} from './entrance-detail.js';
import {bicycle} from './bicycle.js';

// Use metre-based facade panels. A tile contains two rows, four columns.
function skin(){
 const g=surface(512,256,2);
 g.fillStyle='#f3efe6';g.fillRect(0,0,512,256);
 for(let i=0;i<8;i++){
  const x=(i%4)*128,y=Math.floor(i/4)*128;
  g.fillStyle=['#8878690b','#64595103','#fdfcfa25','#9a938907','#ecf0ed26'][i%5];g.fillRect(x,y,128,128);
  g.fillStyle='#bfb9af';g.fillRect(x,y,1.5,128);g.fillRect(x,y,128,1.5);
  g.fillStyle='white';g.fillRect(x+1.5,y+1.5,1,126)
 }
 return new T.MeshStandardMaterial({map:map(g),vertexColors:true,roughness:.87,side:T.DoubleSide})
}
const facing=skin();
const glass=(()=>{
 const g=surface(256,512,2);
 const gradient=g.createLinearGradient(0,0,0,512);
 ['#293c49','#547389','#3e5362','#1a2e36'].forEach((c,i)=>gradient.addColorStop(i/3,c));
 g.fillStyle=gradient;g.fillRect(0,0,256,512);
 g.fillStyle='#c7d5cf33';g.fillRect(9,3,100,494);
 g.fillStyle='#40515c';g.fillRect(0,0,256,19);g.fillRect(2,333,252,10);g.fillRect(142,0,9,512);
 g.fillStyle='#ced6d8';g.fillRect(0,0,3,512);g.fillRect(144,0,2,512);
 const mat=new T.MeshStandardMaterial({map:map(g),vertexColors:true,roughness:.38,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
  s.uniforms.dusk=dusk;
  s.vertexShader='varying vec3 facadePoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadePoint=position;');
  s.fragmentShader='varying vec3 facadePoint;uniform float dusk;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 cell=floor(vec2((facadePoint.x+facadePoint.z)*.213,(facadePoint.y-.35)/4.08));
   float a=fract(52.982*fract(dot(cell,vec2(.03711,.00584))));
   float edge=min(fract(vMapUv.x),1.-fract(vMapUv.x));
   totalEmissiveRadiance+=vec3(.023,.044,.059)*(1.-dusk);
   totalEmissiveRadiance+=vec3(1.,.615,.243)*smoothstep(.62,.955,a)*dusk*smoothstep(.01,.09,edge)*(.13+2.1*sampledDiffuseColor.g);
  `)
 };
 return mat
})();
function face(x,z,w,h,y,r,m=facing,u=w/3.6,v=h/1.5){
 const p=(s,t)=>[x+Math.sin(r)*s*w,y+t*h,z-Math.cos(r)*s*w];
 quad(p(-.5,0),p(.5,0),p(.5,1),p(-.5,1),white,m,u,v)
}
// Information building. 04-01, 04-02 and 04-03 show narrow punched windows,
// a glazed top strip, a deep entry and a taller stone blade with two titles.
export function informationDetails(paving){
 const north=-Math.PI*.5;
 face(1266,1742.482,46.95,20.46,.16,north);
 face(1292,1738.681,6.99,22.15,.05,north);
 face(1326,1746.231,23.94,20.34,.04,north);
 face(1305,1737.977,19.92,5.56,15,north);
 face(1339.421,1775,52.95,20.94,.03,0);
 face(1340.67,1775,11.95,7.66,.04,0);
 const pane=(x,z,w,h,y,r,n=1,v=1)=>face(x,z,w,h,y,r,glass,n,v);
 for(let j=0;j<4;j++)for(let i=0;i<13;i++){
  const x=1245+i*3.28,y=.7+4.08*j;
  pane(x,1742.251,1.58,2.98,y,north);
  block(x,y-.095,1742.213,1.82,.117,.32,'#b9bbb3');
  block(x,y+2.97,1742.216,1.82,.11,.3,'#d8d7d0')
 }
 pane(1265,1742.077,43.97,3.59,16.6,north,22);
 for(let i of [1316,1319,1322,1330.65]){
  const w=i>1325?4.55:1.33;
  pane(i,1745.772,w,11.9,7,north,i>1325?3:1,3);
  for(let j=1;j<3;j++)block(i,7+3.96*j,1745.725,w,.098,.17,steel)
 }
 pane(1326,1745.796,21.98,5.94,0,north,12,2);
 pane(1306.5,1759.185,15.52,15.1,.18,north,8,4);
 for(const x of [1302.2,1306.5,1310.8]){
  block(x,.89,1758.87,3.66,3.11,.32,'#31464f');
  const point=(a,y,d)=>[x+a,y,1758.692-d];
  const box=(a,y,d,w,h,l,c)=>block(...point(a,y,d),w,h,l,c)
  doorReflection(point,-1.77,3.54,.93,3.39,.004,(x-1302.2)/8.6)
  pane(x,1758.692,3.54,.56,3.42,north,2);
  box(0,3.375,.05,3.58,.085,.109,steel)
  fittings(box,0,.89,.004,3.55,2.52,false)
  reader(box,1.81,.89,.144)
  for(const s of [-1,1])for(const y of [1.82,2.49])box(s*.116,y,.081,.044,.046,.16,steel)
  box(0,2.314,.077,3.64,.025,.097,'#c9a369')
  for(const d of [-1.81,0,1.81])block(x+d,.91,1758.627,.085,3.13,.09,'#bdc7c7');
  block(x,2.18,1758.613,3.64,.12,.108,'#b5c2c7');
  for(const d of [-.116,.116])block(x+d,1.77,1758.544,.048,.82,.084,white)
 }
 for(let x=1296.8;x<1314;x+=1.29)block(x,14.91,1748.8,.063,.128,21.6,'#9da29e');
 for(const x of [1299.56,1313.16]){
  bar([x,1.12,1756.19],[x,1.81,1758.78],.086,steel);
  for(const d of [0,1.3,2.59])bar([x,.16+d*.25,1756.19+d],[x,1.12+d*.266,1756.19+d],.058,steel)
 }
 for(let z of [1754,1758,1762,1788,1792,1796]){
  pane(1339.676,z,1.5,14.96,1,0,1,4);
  for(let j=0;j<3;j++)block(1339.69,j*3.74+4.74,z,.164,.15,1.56,steel)
 }
 for(let z=1756;z<1800;z+=4)pane(1339.68,z,1.58,1.98,17,0);
 pane(1339.697,1775,16.96,11.93,4,0,8,3);
 pane(1340.92,1775,10.18,3.94,0,0,6);
 for(let j=-3;j<=3;j++)block(1340.98,.03,1775+j*1.68,.13,3.94,.092,steel);
 for(const z of [1772.48,1777.52]){
  block(1341.2,3.92,z,.77,.18,4.87,stone);
  for(let i=0;i<3;i++)block(1341.36+i*.42,0,z,.43,.44-i*.14,4.75,stone)
 }
 // The footprint behind the covered entry is paved. Avoid trees in the
 // east door approach and give the bike stands their own strip.
 paving(rect(1345.3,1775,10.7,15.7),'#cfc9bb');
 paving([[1292,1723.5],[1308,1718.4],[1313.2,1739],[1295,1744]],'#d3ccbd');
 paving(rect(1266,1737.69,44.45,5.65),'#b5b2a8');
 for(let i=0;i<32;i++)if(i%7!==1)bicycle(1246.5+i*1.19,1738.09+.12*Math.sin(i),i,1.48);
 for(const x of [1252,1271,1284,1319,1330]){
  block(x,0,1734,8,.36,2.04,'#a6a699');
  block(x,.36,1734,7.83,.48,1.86,'#53794a');
  for(let j=-3;j<=3;j++)block(x+j,.84,1734,.995,.1+.062*Math.cos(j*2+x),1.81,'#7e9c4a')
 }
 for(const x of [1297.4,1312.6])for(let j=0;j<4;j++){
  const z=1738.4+j*3.7;
  block(x,0,z,.28,.74,.28,steel);block(x,.59,z,.29,.085,.29,'#e9cd68')
 }
}
export function roofPlant(x,h,z,w,d){
 const cover='#ced2cb',dark='#5d6d6e';
 block(x,h,z,w,1.4,d,'#919a97');block(x,h+1.4,z,w+.35,.21,d+.35,cover);
 for(let i=0;i<4;i++){
  for(let s of [-1,1]){
   block(x,h+.26+i*.243,z+s*d*.5,w*.89,.114,.13,dark);
   block(x+s*w*.5,h+.26+i*.243,z,.13,.114,d*.87,dark)
  }
 }
 for(let i=-1;i<=1;i+=2){
  block(x+i*w*.227,h+1.61,z,w*.346,.09,d*.73,'#8a9a9a');
  for(let j=-2;j<=2;j++)block(x+i*w*.227,h+1.7,z+j*d*.126,w*.344,.062,.12,cover)
 }
}
