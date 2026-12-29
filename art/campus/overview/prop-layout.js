import {rect,inside,data} from './core.js'
import {portals,local} from './portals.js'

// Same local convention as the buildings. r rotates the horizontal footprint,
// +Z faces the visitor. The renderer applies -r about Three's vertical Y.
const N=Math.PI,W=N/2,E=-W,S=0
export const layout=[],pads=[]
function put(id,x,z,r=S,y=0,extra={}){
 const item={id,x,z,r,y,...extra}
 if(id==='study'||id==='flowers'){
  item.style=layout.filter(p=>p.id===id).length%3
 }
 layout.push(item)
 return item
}
function row(id,x,z,r,count,step,y=0){
 for(let j=0;j<count;j++){
  const u=(j-(count-1)/2)*step
  put(id,x+Math.cos(r)*u,z+Math.sin(r)*u,r,y)
 }
}
function planter(x,z,r=0){
 put('pit',x,z,r);put('tree',x,z,r,.084)
}
function stand(x,z,r,count=2){
 for(let i=0;i<count;i++){
  const pos=u=>local({x,z,r},4.63*(i-(count-1)/2)+u,0)
  const [a,b]=pos(0)
  put('shelter',a,b,r)
  put('rack',a,b,r)
  for(const u of i%2?[-.75,.25,1.25]:[-1.25,-.25,.75])
   put('bike',...local({x:a,z:b,r},u,.535),r+W,0,{color:u===.25||u===-.25?0xc5683b:u===.75?0x456e99:0x19aeb0})
 }
}
const pad=(x,z,w,d,r=0,col='#d5cfc0')=>pads.push([rect(x,z,w,d,r),col])
// Keep separate scooter parking out of the bicycle stands. All rows face
// the clear side of their pad. The empty spaces and colours are reproducible.
const electricLots=[
 [1320,1383,S],[1321,1461,N],[1322,1409,S],
 [1062,1320,N],[1121,1326,N],[1057,1442,S],[1131,1475,N],
 [1297,1732,N],[566,963,S],[597,963,S],[357,782,E],
 [831,1436,S],[951,1435,S],[948,1479,N],[881,1738,N],
 [141,436,S],[1871,1345,N-.19],[1813,1353,N-.19]
]
for(const [n,[x,z,r]] of electricLots.entries()){
 pad(x,z,14.3,4.05,r,'#c7c4b5')
 const place=put('bay',x,z,r)
 const open=[(n*5+3)%13,(n*5+9)%13]
 if(n%3===2)open.push((n*5+1)%13)
 for(let j=0;j<13;j++){
  if(open.includes(j))continue
  const t=n*137+j*39
  const style=(n*3+j*5+(j>7?1:0))%8
  put('scooter',...local(place,(j-6)*1.02+.022*Math.sin(t),-.336+.052*Math.cos(t)),
   r+.052*Math.sin(t*.31),.031,{style})
 }
}
// Library. The new bays occupy the strip between the established cycle
// rows and the main west steps, clear of the central approach at z=1425.
stand(1322.1,1404.35,0,3)
for(const x of [1314.3,1329.9])put('bollard',x,1405.25)
put('notice',1321.15,1415.9,W,0,{place:'图书馆前坪'})
put('bench',1320.54,1418.47,W)
put('flowers',1320.48,1420.45,W)
put('lamp',1319.76,1417.45,W)
put('bins',1320.4,1413.32,W)
planter(1322.7,1418.8);planter(1322.7,1412.65)
row('hedge',1322.6,1415.76,W,2,2.14)
put('sign',1316,1411.68,W,0,{labels:[['综合教学楼','TEACHING BLOCKS',true],['中南讲堂','LECTURE HALL',false],['玉带湖','YUDAI LAKE',false]]})
for(const z of [1416,1418.2,1420.4,1430.7,1432.9])put('sphere',1312.26,z)
for(const [x,z,r] of [[1245,1418,0],[1275,1418,0],[1257.9,1494.9,0],[1256.5,1504.34,N],[1128,1629,0],[1151,1626,-.25],[1176,1614,-.55],[1221.1,1575.1,-1.02],[1222,1547,-1.5]]){
 pad(x,z,5.5,1.67,r)
 put('bench',x,z,r)
 put('lamp',...local({x,z,r},2.06,0),r)
 put('flowers',...local({x,z,r},-1.83,0),r)
}
for(const z of [1379,1384.85,1468]){
 put('bench',1329,z,W);put('bins',1329,z+1.85,W)
}
for(const x of [1254,1270,1286]){
 put('study',x,1434.8,.04)
 pad(x,1434.8,3.86,3.3)
}
// Yudai Lake. Short runs follow the actual sloping bank rather than
// spanning the whole waterline or continuing across a bridge landing.
for(const [x,z,r] of [[1143.86,1653.12,.15],[1164,1657.87,.18],[1190.9,1661.28,.07]]){
 const pt=(u,d)=>local({x,z,r},u,d)
 pad(x,z,13.92,6.48,r,'#d0c7b1')
 row('rail',...pt(0,2.67),r,5,2.45)
 put('ring',...pt(-2.8,2.13),N+r)
 put('bench',...pt(2.17,-1.79),r)
 put('flowers',...pt(4.01,-1.79),r)
 put('lamp',...pt(5.64,-1.88),r)
 put('bins',...pt(-5.64,-2.11),r)
}
put('study',1140.52,1651.07,.12)
put('study',1187.21,1659.57,.15)
planter(1136.48,1649.61);planter(1150.63,1650.53)
// An open-air reading corner just off the entrance path, sheltered by
// the existing A-block court. The long planter faces out onto the lawn.
for(const x of [1079.5,1084.1,1101.65,1106.2]){
 pad(x,1323.9,4.38,3.69)
 put('study',x,1323.9,x>1083?N:0)
}
row('hedge',1081.36,1326.48,0,5,2.14)
row('hedge',1104.1,1326.48,0,5,2.14)
for(const x of [1076.05,1109.69]){planter(x,1324.63);put('bins',x,1322.62,N)}
for(const x of [1086.91,1098.07]){
 put('lamp',x,1325.61);put('flowers',x,1323.95,W)
}
for(const x of [1036.3,1054.2,1134.4,1170.5]){
 put('bench',x,1454.15,N)
 put('flowers',x-1.8,1454.15,N)
 put('bins',x+1.78,1454.15,N)
 put('bench',x,1462.23,S)
}
for(const x of [1080.8,1104.9]){
 put('flowers',x,1436.8,N);put('flowers',x,1478.45)
}
// East gate and boulevard. Leave both carriageways open.
pad(1891.4,1316.68,21,10.7,-.187)
put('notice',1891,1314,-.187,0,{place:'东门步道'})
put('sign',1896.75,1314.27,-.187,0,{labels:[['东门','EAST GATE',false],['校史馆','HISTORY MUSEUM',true],['图书馆','LIBRARY',true]]})
put('lamp',1889.05,1315,-.187)
put('bench',1887.42,1315.42,-.187)
put('flowers',1893.33,1314.19,-.187)
put('bins',1885.38,1315.89,-.187)
planter(1894.9,1311.92);planter(1886.1,1313.1)
row('hedge',1890.48,1312.04,-.187,3,2.14)
for(const s of [-1,1]){
 const at=(u,b)=>local({x:1979,z:1311,r:-.195},u,s*b)
 for(const u of [-22,-24.5,-27])put('cone',...at(u,10.14))
 for(const u of [-3,-7,-11,-15])put('bollard',...at(u,15.54))
 for(const u of [-1,2,5])put('sphere',...at(u,10.79))
}
for(const [x,z] of [[1788,1358],[1833,1349],[1878,1340],[1923,1331]]){
 put('bench',x-2.3,z+.5,N-.195)
 put('flowers',x-4.2,z+.9,N-.195)
}
// Outdoor courts and stadium. Equipment stays on the public side of the fence.
pad(351.67,769.2,7.66,25.6)
put('balls',348.64,768.96,E)
put('bench',348.6,771.03,E)
put('bins',348.6,773.23,E)
put('vending',348.81,766.72,E)
put('lamp',348.74,765.3,E)
put('bench',348.58,762.61,E)
for(const z of [760.1,775.36])planter(349.45,z)
for(const z of [797.6,835.4]){
 const x=z>820?369.2:349.1
 pad(x+1.52,z,5,11.1)
 put('balls',x,z,E);put('bench',x,z+2.07,E);put('bins',x,z-2.05,E)
}
for(const x of [564,596]){
 put('vending',x,957.06)
 put('bins',x+1.58,957.3)
 put('bench',x-2.12,957.44)
 put('flowers',x-4.02,957.47)
}
for(const x of [555,567,590,601]){
 put('lamp',x,966)
 put('flowers',x,968.1,W)
}
for(const z of [999,1015,1043,1058]){
 put('bench',266.55,z,W);put('bins',266.55,z+2.26,W)
 put('lamp',265.65,z-2,W)
}
// Additional bays and service points dispersed around the south and west wings.
pad(1280.2,1731.27,14.6,4.9)
stand(1280.2,1730.77,N)
for(const x of [1274.42,1285.98])put('bollard',x,1729.5)
for(const [x,z,r] of [[807,1434,0],[955.4,1475.1,N],[127.04,443.8,0],[867.2,1734.16,0]]){
 pad(x,z,12,4.93,r)
 stand(x,z,r)
 for(const u of [-5.4,5.4])put('bollard',...local({x,z,r},u,.54))
}
for(const p of portals){
 if(!['stone','shop','glass','arts','arcade','brick'].includes(p.kind)||p.pairs<2)continue
 const half=p.pairs+3.05
 for(const s of [-1,1]){
  if(s>0&&p.kind==='shop')continue
  const [x,z]=local(p,s*half,2.8)
  if(data.buildings.some(([,,,,poly])=>inside(x,z,poly)))continue
  put(s<0?'flowers':'bins',x,z,p.r+W)
 }
}
for(const [x,z,r] of [[922.5,1477.4,N],[825.75,1430.7,S],[956.7,1431,S]]){
 pad(x,z,5.1,2.67,r)
 put('vending',x,z,r);put('bins',x+1.71,z,r)
}
export function reserveProps(avoid){
 for(const {x,z,r,id} of layout){
  if(id==='shelter')avoid(rect(x,z,8.1,6.37,r))
  else avoid(rect(x,z,3.6,2.9,r))
 }
}
export function propFootprints(paving){
 for(const a of pads)paving(...a)
}
// Name, parent orbit, target, distance, elevation, bearing and standing camera.
const shot=(name,zone,x,y,z,d,p,h,portrait=d+2.5,walk=d*.6,bearing=h)=>{
 const a=bearing*Math.PI/180,dist=Math.max(1.55,Math.min(walk,6))
 return [name,zone,x,y,z,d,p,h,[x+dist*Math.sin(a),z+dist*Math.cos(a),-a,Math.atan2(y-2.15,dist)],portrait]
}
export const propViews=[
 shot('图书馆导览栏',3,1320.8,1.89,1416.22,10.6,8,-96,10.6),
 shot('图书馆车棚',3,1322.2,1.24,1404.52,10,11,-22,11,2.58),
 shot('玉带湖观景台',0,1143.5,1.19,1653.16,9.5,9,174,10),
 shot('A 座读书角',4,1081.78,1.12,1323.7,8.45,10,150),
 shot('东门指路牌',2,1892.1,1.27,1314.3,11,7,27),
 shot('篮球场边',11,348.82,1.21,768.78,8.4,9,106),
 shot('体育馆饮料机',6,594.75,1.05,957.5,7.2,9,-20,8.8,3.01),
 shot('信息楼停车点',9,1280.28,1.27,1730.7,11,10,-161),
 shot('桌上的速写本',4,1079.47,.88,1323.69,1.59,39,15,1.84,1.98,177),
 shot('车篮与车灯',3,1323.43,.77,1404.43,2.35,16,52,2.56,2.74,19),
 shot('篮下视角',11,337.75,3.32,755.5,4.6,-2,22,4.75),
 shot('湖畔救生圈',0,1140.78,1.04,1654.9,2.94,7,166,3.1,1.85),
 shot('冷饮橱窗',6,596,1.06,957.48,2.96,9,18,3.18),
 shot('东门花箱',2,1893.33,.45,1314.19,2.05,16,31,2.28,1.85),
 shot('图书馆电动车区',3,1322,.84,1409,9.5,17,66,7.8),
 shot('电动车特写',3,1323.05,.69,1408.79,2.68,13,-32,3.19,2.89),
 shot('教学楼电动车区',4,1062,.84,1320,8.2,12,143,7.5),
 shot('信息楼电动车区',9,1297,.92,1732,8.5,17,-151,8.3)
]
