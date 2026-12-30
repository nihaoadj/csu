import {addEscape} from './b-escape.js';
import {levels} from './b-plan.js';
import {addEnds,floorSigns} from './b-ends.js';
import {T,scene,block,quad,sign} from '../core.js';
import {reader,matting} from '../entrance-detail.js';
import {addLobby} from './b-lobby.js';
import {addExhibits} from './b-exhibits.js';
import {addCourt} from './b-court.js';
import {addArcade} from './b-arcade.js';
import {addStairs} from './b-stairs.js';

// Only the integrated preview changes the shell. The normal campus and its
// GLB keep the original exterior, even when no bundle defines are supplied.
export const hallEnabled=typeof __B_HALL__!=='undefined' && __B_HALL__;
export const origin={x:1092.8,z:1421.6};
export let hall;

export function buildHallB(first,rise,roofY){
 const {x,z}=origin, ceiling=roofY-.15;
 const model=new T.Group();
 model.name='03 综合教学楼 B 座 · 一至五层';
 model.position.set(x,first,z);
 const route=addLobby(model);
 addExhibits(model);addStairs(model);addCourt(model);addEscape(model,rise);
 const level=new T.Group();
 addArcade(level);addEnds(level);
 for(const f of levels){
  const wing=f===0?level:level.clone();
  wing.name='B座'+(f+1)+'F教室与两端回廊';wing.position.y=f*rise;
  model.add(wing);
 }
 floorSigns(model,rise);
 model.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});
 scene.add(model);
 hall={model,route,first,rise};

 const trim='#eeeae0',concrete='#d1cec2',metal='#435963',rail='#a9babb';
 const pane=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.19,
   side:T.DoubleSide,roughness:.18,depthWrite:false});
 const box=(u,y,d,w,h,l,c)=>block(x+u,y,z+d,w,h,l,c);
 const glass=(a,b,lo,hi,d)=>{
  quad([x+a,lo,z+d],[x+b,lo,z+d],[x+b,hi,z+d],[x+a,hi,z+d],'#86b4c0',pane);
 };
 // No fill below the display bridge. Both light wells reach the lower court.
 box(0,ceiling,-4.65,20.24,roofY-ceiling,22.9,concrete);
 box(.35,0,8.4775,19.9,first,3.355,concrete);
 for(let i=0;i<5;i++){
  const y=first+rise*i;
  glass(-8.98,8.98,i===0?y+2.85:y,y+rise-.24,6.89);
  box(0,y+rise-.275,6.9,18.15,.32,.4,concrete);
  box(0,y+rise-.355,6.96,18.15,.056,.37,metal);
 }
 for(let j=-3;j<=3;j++){
  const y=first+(Math.abs(j)<2?2.85:0);
  box(j*2.96,y,6.92,.15,roofY-y-.32,.29,metal);
 }
 for(const s of [-1,1]){
  glass(s*5.34,s*8.98,first,first+2.86,6.89);
  box(s*7.38,first,6.92,.092,5*rise,.14,metal);
  box(s*5.34,first,7.08,.14,2.94,.52,metal);
 }
 // Transparent fixed side panels and two actual glass leaves, hinged
 // outwards. Nothing is drawn across the middle 3.4 m below the lintel.
 box(0,first+2.62,7.12,10.86,.24,.68,metal);
 box(0,first+2.86,7.11,10.86,.084,.66,rail);
 for(const s of [-1,1]){
  for(const p of [1.78,3.56,5.34]) box(s*p,first,7.3,.078,2.65,.114,metal);
  for(const p of [2.67,4.45]){
   glass(s*p-.86,s*p+.86,first+.1,first+2.62,7.3);
   box(s*p,first,7.3,1.74,.11,.08,metal);
   for(const h of [1.08,1.16])box(s*p,first+h,7.3,1.71,.034,.024,rail);
   box(s*p,first+.78,7.385,.034,.8,.048,metal);
  }
  const a=x+s*1.775;
  quad([a,first+.11,z+7.35],[a,first+.11,z+9.03],[a,first+2.57,z+9.03],[a,first+2.57,z+7.35],'#99c5ce',pane);
  for(const h of [.04,2.56])box(s*1.775,first+h,8.19,.07,.065,1.74,metal);
  box(s*1.775,first+.06,9.03,.05,2.55,.05,metal);
  box(s*1.775,first+1.11,8.19,.016,.058,1.68,rail);
  for(const t of [-1,1])box(s*1.775+t*.104,first+.79,8.85,.042,.88,.055,metal);
  for(const h of [.85,1.59])box(s*1.775,first+h,8.85,.247,.044,.058,rail);
 }
 matting(box,first,7.97,10.57); reader(box,5.4,first,7.41);
 box(0,first+2.92,7.05,1.08,.78,.3,'#4e4845');
 sign('B座',x,first+3.31,z+7.206,.94,.57,0,'#f5f4ef');

 // Low-intensity local lights keep the indoor landing legible without
 // raising the exposure of the campus beyond the doors.
 const lights=new T.Group();
 for(const [u,h,d,p] of [[0,6.9,.3,58],[-5.8,2.86,-7.6,5],[5.8,2.86,-7.6,5],[0,2.75,-6.2,3.7]]){
  const light=new T.PointLight('#fff7e9',p,13,2);
  light.position.set(x+u,first+h,z+d); lights.add(light);
 }
 lights.add(new T.HemisphereLight('#fafcff','#efe8db',.73));
 lights.visible=false;scene.add(lights);hall.lights=lights;
}
