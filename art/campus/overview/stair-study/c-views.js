import {start} from './b-plan.js';
import {cWings} from './c-plan.js';
// [caption, default level, x, z, look x, look z, pitch, vertical fov]
export const cStops={
 outside:['楼外',0,-3,-18.4,-1,-4,19,69],
 gateEast:['东入口',0,6,-5.16,6,4,1,77],
 gate:['西入口',0,-6,-5.16,-6,4,1,77],
 1:['北门厅',0,-4.54,-1.87,7,-1.81,-3,65],
 west:['西廊',0,-8.26,-1.87,-25,-1.92,0,65],
 guide:['导览台',0,-3.91,-1.42,1.04,-3.43,-13,70],
 east:['东廊',0,9.32,-2.13,29,-1.96,0,64],
 stair:['东楼梯',0,11.56,-2.66,12.02,2,1,74],
 weststair:['西楼梯',0,-12.32,-2.46,-12.55,1.9,1,74],
 court:['中庭',0,5.91,3.08,-3.43,.67,14,77],
 south:['半圆外廊',0,0,9.39,1.2,16,-3,82],
 rotunda:['南侧回廊',0,-6.6,6.52,3.7,6.89,0,77],
 aisle:['教室走廊',0,23.21,-1.86,44,-1.61,0,63],
 room:['教室',0,30.36,1.26,21.68,5.56,-7,76],
 bridge:['往 B 座',1,18,-2.31,18,-35,-3,69],
 drink:['饮料柜',0,15.7,-2.26,19.2,-.94,-4,68]
};
export function cPlan(root,show){
 const map=document.createElement('div');map.id='hallMap';root.append(map);
 const X=x=>159+x*1.56,Z=z=>68+z*3.1;
 let rooms='';
 for(const w of cWings)for(let j=0;j<w.count;j++){
  const x=X(w.side*(start+w.width*(j+.5)));
  rooms+='<rect x="'+(x-w.width*.78+.75)+'" y="69" width="'+(w.width*1.56-1.5)+'" height="27" rx="1.5"/>';
 }
 map.innerHTML='<svg viewBox="0 0 332 140" aria-hidden="true"><g fill="#9ec6c6">'+rooms+'</g>'+
 '<g fill="none" stroke-width="5" stroke="#fff0bf"><path d="M22 62H306 M150 62V89H168V62 M159 89V109"/><path id="cAccess"/></g>'+
 '<path d="M146 103Q159 128 172 103Z" fill="#9ec6c6"/><path d="M136 69h7v19h-7zM175 69h7v19h-7z" fill="#83bea0"/>'+
 '<g id="hallPin"><circle r="5" fill="#ff844b" stroke="white" stroke-width="1.6"/><path d="M0 -14L-4 -7H4Z" fill="#ff9455"/></g></svg>';
 for(const [id,x,y] of [['west',22,30],['east',76,30],['gate',48,15],['south',48,90]]){
  const b=document.createElement('button');b.dataset.wing=id;b.textContent=cStops[id][0];
  b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>show(id);map.append(b);
 }
 const pin=map.querySelector('#hallPin'),door=map.querySelector('#cAccess'),gate=map.querySelector('[data-wing="gate"]');
 const toggle=root.querySelector('#hallPlan');
 function set(open){map.hidden=!open;toggle.setAttribute('aria-pressed',String(open))}
 toggle.onclick=()=>set(map.hidden);set(innerWidth>990&&innerHeight>680);
 return (x,z,yaw,f)=>{
  gate.textContent=f===1?'往 B 座':f?'回北门':'北门';
  gate.onclick=()=>show(f===1?'bridge':'gate');
  door.setAttribute('d',!f?'M150 62V33 M168 62V33':f===1?'M130 62V8 M187 62V8':'');
  const onBridge=f===1&&z< -3.4;
  pin.setAttribute('transform','translate('+X(x)+' '+(onBridge?Math.max(8,58+(z+3.4)*1.07):Math.max(12,Z(z)))+') rotate('+yaw*180/Math.PI+')');
 };
}
