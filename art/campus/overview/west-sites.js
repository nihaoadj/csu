import {block,bar,layer,white,slab,steel} from './core.js'
import {stadiumCars} from './west-cars.js'
import {onBank,jinjiang,crossingLevel,yudaiZone} from './jinjiang.js'
import {northRoad,newRoadZone} from './north-road.js'
import {readingGarden,readingClear} from './reading.js'
import {southCuts,houhuHeight} from './south-road.js'

const road='#778084',sand='#dad5c7',stone='#bcb7aa',metal='#7a8c90',cream='#f3eddc'
export const cuts=southCuts
export const belowRoad=(x,z,lastY)=>crossingLevel(x,z,lastY)??houhuHeight(x,z,lastY)
const houhu=new Set([153147647,1026755233,785842359,785842361,1026755244,1026755247])
export function replacedRoad(id,x,z){
 return houhu.has(id)||onBank(x,z)||readingClear(x,z)
  ||[1024671590,1025796087,1025796088,1025796090].includes(id)&&(yudaiZone(x,z)||newRoadZone(x,z))
  ||x>559&&x<778&&Math.abs(z-(1645.3-(x-665)**2*.0016))<13
}
export function keepTree(x,z){
 return !(yudaiZone(x,z)||onBank(x,z)||newRoadZone(x,z)||readingClear(x,z)
  ||(x>408&&x<482&&Math.abs(z-716-(x-450)*.69)<7.4)
  ||(x>554&&x<780&&Math.abs(z-(1645.3-(x-665)**2*.0016))<15)
  ||(x>648&&x<687&&z>1476&&z<1656))
}
// u runs along the front. d measures the distance back into the campus.
function frame(x,z,r){
 const c=Math.cos(r),s=Math.sin(r),pt=(a,h,d)=>[x+a*c-d*s,h,z+a*s+d*c]
 const box=(a,h,d,w,H,l,col)=>block(...pt(a,h,d),w,H,l,col,r)
 const rod=(a,b,w,col)=>bar(pt(...a),pt(...b),w,col)
 return {pt,box,rod}
}
function northGate(){
 layer('北三门 · 清水路')
 const {pt,box,rod}=frame(388.65,557.25,.554)
 const pale='#d5c9b3',warm='#eee0c7',glass='#48636c'
 // The two side roofs and the middle island are visible in 05-32/34.
 // Stop inside the reference boundary. Do not mirror the opposite campus.
 const apron=[[-16.5,.57],[15.9,.57],[15.9,14.3],[12.3,18.7],[9.3,23.6],[7.8,34],[-6,34],[-9,24],[-12.8,20],[-16.5,18]]
 slab(apron.map(([a,d])=>{const [x,,z]=pt(a,0,d);return [x,z]}),.064,road,0)
 for(const s of [-1,1]){
  // The long, open sides follow the road. The western canopy extends
  // further into the site in the oblique view from 05-34.
  const a=13.06*s,len=s<0?19.7:14.92,d0=1.55,mid=d0+len/2
  box(a,.058,mid,7.54,.148,len,'#b7b1a7')
  box(a,3.91,mid,7.9,.285,len+.44,pale)
  box(a,4.195,mid,7.99,.118,len+.54,cream)
  box(a,4.313,mid,7.56,.045,len+.18,'#8f9086')
  box(a,3.81,mid,7.75,.1,len+.32,'#ccc2ae')
  for(let j=0;j<5;j++){
   const d=d0+.52+j*(len-1.04)/4
   for(const u of [-3.33,3.33]){
    box(a+u,.204,d,.352,3.79,.418,warm)
    box(a+u,.204,d,.431,.415,.498,metal)
    box(a+u,3.57,d,.505,.288,.54,pale)
   }
   box(a,3.56,d,7.07,.31,.395,pale)
  }
  box(15.16*s,.2,mid,.14,.52,len-.72,stone)
  box(15.16*s,.72,mid,.202,.073,len-.67,cream)
  box(7.77*s,.06,8.14,.29,.17,11.75,pale)
  box(1.52*s,.072,10.03,.123,.025,6.42,'#d6b34f')
  for(let k=0;k<6;k++)box(s*7.77,.18,3.08+k*1.87,.071,1.015,.074,metal)
  rod([s*7.77,1.18,3.08],[s*7.77,1.18,12.45],.068,metal)
 }
 box(0,.071,6.5,2.66,.228,8.21,sand)
 box(0,.296,6.1,2.29,2.74,4.63,'#556264')
 for(const s of [-1,1]){
  box(0,1.12,6.1+2.338*s,2.187,1.59,.06,glass)
  box(1.163*s,1.12,6.1,.073,1.59,4.44,glass)
  for(const u of [-.54,.54])box(u,1.08,6.1+2.38*s,.051,1.69,.055,metal)
  for(const d of [4.63,6.12,7.59])box(1.2*s,1.08,d,.056,1.66,.05,metal)
  for(const y of [.92,2.71])box(0,y,6.1,2.44,.066,4.86,metal)
  box(s*1.53,.072,7.4,.305,1.16,.39,'#4775a5')
  box(s*1.53,1.22,7.4,.341,.11,.4,white)
  // The photo from Qingshui Road shows a taller rectangular portal
  // at the east side of the street and white railings along the lanes.
  box(12.88+s*2.85,.14,2.36,.79,4.93,.79,'#bfb298')
  for(let k=0;k<9;k++)box(7.63*s,.076,1.15+k*1.69,.071,.914,.073,white)
  for(const h of [.24,.948])rod([s*7.63,h,1.15],[s*7.63,h,14.67],.051,white)
 }
 box(12.88,4.98,2.36,6.48,.721,.79,'#c5b9a1')
 box(0,3.035,6.1,2.55,.295,4.92,'#3b5057')
 box(0,3.33,6.1,2.71,.091,5.06,metal)
 for(let k=0;k<9;k++)box(0,.073,10.7+k*1.86,.064,.934,.061,white)
 for(const h of [.24,.948])rod([0,h,10.7],[0,h,25.58],.054,white)
}
// Small flat-roofed rest shelter just west of the footbridge. 05-02
// fixes the bank and alignment. 05-36 shows the timber ends and seats.
function lakeside(){
 layer('风华园 · 临水休憩亭')
 const {box:pad}=frame(451.25,715.94,.648)
 const {box}=frame(451.25,715.94,.648+Math.PI/2)
 const ochre='#c78045',wood='#a46135',rim='#e6e4d9',slate='#798690'
 pad(0,.023,0,11.72,.136,6.23,'#bcb7aa')
 pad(0,.159,0,11.52,.058,6.06,'#c8c5bc')
 for(let j=-11;j<=11;j++)pad(j*.493,.217,0,.013,.005,6.05,'#a5a397')
 // Narrow canopy across the path. Each short end has an inward-facing seat.
 for(const s of [-1,1]){
  const a=s*2.56
  box(a-s*.25,.216,0,.917,.11,1.983,'#9d9b91')
  for(const d of [-.743,.743]){
   box(a,.326,d,.216,2.68,.193,rim);box(a,.326,d,.253,.137,.244,metal)
  }
  for(let k=-5;k<=5;k++)box(a,.36,k*.125,.12,2.49,.095,k%3?ochre:wood)
  box(a,.36,0,.162,.12,1.53,wood)
  box(a,2.783,0,.162,.132,1.53,wood)
  for(const d of [-.59,.59])box(a-s*.33,.326,d,.545,.343,.108,steel)
  for(let j=0;j<5;j++)box(a-s*(.136+.104*j),.669,0,.092,.083,1.54,j%2?wood:ochre)
  for(let j=0;j<3;j++)box(a-s*.111,.824+j*.136,0,.09,.115,1.39,wood)
  box(0,2.877,s*.743,5.408,.121,.137,rim)
 }
 box(0,2.967,0,5.83,.189,1.969,rim)
 box(0,3.155,0,5.65,.046,1.8,slate)
 for(let j=-5;j<=5;j++)box(.509*j,3.201,0,.037,.024,1.795,'#abb4b4')
 // Path to the bridge landing and two shallow steps, following the bank.
 const path=[[-19,702.7],[-11,705.38],[-5,711.7],[4,718.4],[13,725.4],[21,731.51],[23.25,729.9]]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],d=Math.hypot(X-x,Z-z)
  block(451+(X+x)*.5,.008,(z+Z)*.5,d+.57,.088,3.11,'#c7c2b5',Math.atan2(Z-z,X-x))
 }
 for(const s of [-1,1])pad(0,.058,3.35*s,11.57,.083,.591,'#bcbab0')
}
export function westSites(){
 jinjiang();stadiumCars();lakeside();northGate();northRoad();readingGarden()
}
