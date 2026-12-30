import {hallC} from './hall-c.js';
import {cOrigin,cHeight,cPlace,crossing} from './c-plan.js';
import {cPlan,cStops} from './c-views.js';
import {inEscape,escapeHeight} from './b-escape.js';
import {makePlan} from './b-map.js';
import {wings,start,wingLocation,wingWalk,returns,endLocation,levels} from './b-plan.js';
import {hall,origin} from './hall-b.js';
import {MathUtils} from 'three';

// Positions are relative to the actual B entrance, not to a second scene.
// [caption, floor, x, z, target x, target z, pitch (deg), vertical FOV]
const bStops={
  outside:['楼外',0,0,23,0,0,14,67],
  gate:['正门',0,0,9.98,0,-2,3,78],
  1:['一楼大厅',0,0,5.85,0,-8,2,66],
  cases:['展柜',0,-1.23,.92,2.52,-1.45,-7,65],
  atrium:['中庭',0,-1.1,.6,4,-.6,55,86],
  lifts:['电梯厅',0,0,-4.76,0,-11.5,0,76],
  safety:['安全通道',0,-11.5,4.23,-11.5,8.6,-3,82],
  flight:['安全梯上行',0,-11.69,7.24,-14.26,11.8,-10,77],
  landing:['安全梯平台',0,-11.62,11.99,-14.8,11.05,-11,81],
  wallrun:['上行至转角',0,-11.32,12.05,-11.36,7.77,3,75],
  returnrun:['折返至窗边',0,-14.02,7.42,-14.14,11.91,3,74],
  left:['左楼梯',0,-5.75,-5.1,-5.75,-14,5,64],
  right:['右楼梯',0,5.75,-5.1,5.75,-14,5,64],
  gallery:['回廊',0,7.72,4.85,7.12,-7.19,0,70],
  court:['临院',0,12.26,-5.18,10.99,-.32,-26,77],
  passage:['转角',0,14.53,-6.58,17.29,-4.55,-3,78],
  arcade:['东南廊',0,18.15,13.40,38,13.7,0,69],
  room:['教室',0,30.62,10.72,21,5.94,-6,75],
  fork:['分岔口',0,5.18,-5.49,18.43,-8.04,0,74],
  facing:['隔院',0,18.18,-2.16,26.3,-7.18,-7,77],
  front:['门侧横廊',0,-7.64,4.54,-17.99,3.27,-5,74]
};
for(const w of wings)bStops[w.id]=[w.label,0,w.side*18.42,w.aisle,w.side*40,w.aisle,0,68];
for(const e of returns){
 bStops[e.id]=[e.name+'环廊',0,e.side*e.center,e.north+.4,e.side*(e.center+.54),3.1,-3,70];
 bStops[e.id+'WC']=[e.name+'卫生间',0,e.side*(e.end+.82),1.47,e.side*(e.end+7),1.47,-4,72];
}
const {clamp,degToRad}=MathUtils;
const $=s=>document.querySelector(s);

// Horizontal clearance follows the railings, furniture, lift shafts and
// paired stairs. The stacked outer runs share X/Z but have distinct heights.
export function walkHeight(x,z,y,first,rise){
 const a=Math.abs(x),level=clamp(Math.round((y-first)/rise),0,4),base=first+level*rise;
 if(inEscape(x,z))return escapeHeight(x,z,y,first,rise);
 if(a>9.02&&(z> -9.7||a>=start)){
  return Math.abs(y-base)<.2&&wingWalk(x,z,level)?base:null;
 }
 if(z>24||z< -15.32||a>9.44)return null;
 if(z>6.48){
  if(level||z<9.44&&a>1.29 || a>7.35 || z<10.2&&a>5.83)return null;
  return first*clamp((16.44-z)/6.3,0,1);
 }
 if(z< -9.7){
  if(a<1.68&&z> -11.12)return base;
  if(a<4.83||a>9.02&&z> -13.95)return null;
  const t=clamp((-9.7-z)/3.9,0,1);
  // Select the height of the run nearest the previous step. This disambiguates
  // stacked landings in both directions, including the short basement flight.
  let nearest=null,delta=.195;
  const consider=h=>{if(Math.abs(h-y)<delta){nearest=h;delta=Math.abs(h-y)}};
  if(a>7.63||z< -13.95)consider(first-1.525*t);
  for(let i=0;i<4;i++){
   if(a<6.67||z< -13.95)consider(first+rise*(i+t/2));
   if(a>7.63||z< -13.95)consider(first+rise*(i+1-t/2));
  }
  return nearest;
 }
 if(level===4&&a>=4.4&&a<7.64&&z< -9.24)return null;
 if(z < -9.23 && a>=1.68 && a<4.83)return null;
 if(z < -9.24 && a>=6.67 && a<=7.63)return null;
 if(level){
  if(z> -4.68&&z<4.28&&(a<6.82||a>8.76))return null;
  return a<=9.02?base:null;
 }
 if(a>9.02)return null;
 if(a<1.46 && z> -9.06 && z< -7.4)return null;
 if(z> -4.75 && z<4.42 && a>2.75 && a<6.79)return null;
 if(z> -3.7 && z<3.60 && a>1.75 && a<3.35)return null;
 if(a>8.82&&z> -4.53&&z<4.08)return null;
 return first;
}

export function createHallTour({cam,canvas,keys,moving,enter,exit,campus}){
 const {first,rise,lights,route}=hall;
 let isC=false,stops=bStops,locate;
 const height=(x,z,y)=>isC?cHeight(x,z,y,first,rise):walkHeight(x,z,y,first,rise);
 if(window!==window.top && new URLSearchParams(location.search).has('compare'))
  document.body.classList.add('compare');
 let floorIndex=0,active=false,drag=null,yaw=0,pitch=0,zoom=0,current='1',x,y,z;
 const root=document.createElement('div');root.id='hallMenu';
 root.innerHTML='<div class="hall-title"><small>中南大学　/　潇湘校区</small><b>综合教学楼 B 座 · 一楼</b><span>实拍参考　·　尺寸为估测</span></div>'+
  '<div class="hall-tools"><button id="otherHall" title="按 B 或 C 切换楼座">去 C 座</button><button id="hallPlan" aria-controls="hallMap">平面图</button><button id="hallRoute" aria-pressed="false">找楼梯</button><button id="hallReset" title="恢复当前机位">复位</button><button id="hallCampus">查看校园 ↗</button></div>'+
  '<div id="levels" aria-label="楼层"></div><nav aria-label="B 座视角"></nav><div class="hall-help">拖动环顾　·　WASD 移动　·　PgUp / PgDn 换层　·　B 回大厅　·　Esc 查看校园</div>';
 const button=document.createElement('button');
 button.id='enterHall';button.textContent='进入 B 座一楼　›';button.title='B 座 1–5 楼 (B)';
 const cButton=document.createElement('button');cButton.id='enterC';cButton.textContent='进入 C 座　›';
 cButton.onclick=()=>showC('1');
 document.body.append(root,button,cButton);
 const floorBar=root.querySelector('#levels');
 for(const f of levels){
  const b=document.createElement('button');b.textContent=(f+1)+'F';b.dataset.floor=f+1;
  b.onclick=()=>changeFloor(f);floorBar.append(b);
 }

 const nav=root.querySelector('nav');
 const walk=document.createElement('div');walk.className='hall-touch';root.append(walk);
 for(const [code,text] of [['KeyW','前进'],['KeyS','后退']]){
  const b=document.createElement('button');b.textContent=text;walk.append(b);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(code)};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(code);
  b.oncontextmenu=e=>e.preventDefault();
 }
 function selectBuilding(next){
  if(locate&&isC===next)return;
  isC=next;stops=isC?cStops:bStops;
  canvas.dataset.building=isC?'C':'B';delete canvas.dataset.floor;
  lights.visible=active&&!isC;hallC.lights.visible=active&&isC;route.visible=false;
  $('#hallRoute').setAttribute('aria-pressed','false');
  $('#otherHall').textContent=isC?'去 B 座':'去 C 座';
  root.querySelector('.hall-help').textContent='拖动环顾　·　WASD 移动　·　PgUp / PgDn 换层　·　B / C 换楼　·　Esc 查看校园';
  root.querySelector('#hallMap')?.remove();nav.replaceChildren();
  locate=(isC?cPlan:makePlan)(root,show);
  for(const id of isC?Object.keys(cStops):['outside','gate','1','cases','atrium','lifts','left','right','safety','gallery','court','fork','nw','ne','sw','arcade','room','west','east']){
  const el=document.createElement('button');el.textContent=stops[id][0];
  el.dataset.hall=id;el.onclick=()=>show(id);nav.append(el);
 }
 }
 selectBuilding(false);
 function aim(){
  cam.rotation.set(pitch,-yaw,0,'YXZ');
  const o=isC?cOrigin:origin;
  cam.position.set(o.x+x,y+1.62,o.z+z);
  floorIndex=clamp(Math.round((y-first)/rise),0,4);
  locate(x,z,yaw,floorIndex);
  if(canvas.dataset.floor!==String(floorIndex+1)){
   canvas.dataset.floor=String(floorIndex+1);
   for(const b of floorBar.children)b.setAttribute('aria-pressed',String(+b.dataset.floor===floorIndex+1));
   root.querySelector('.hall-title b').textContent='综合教学楼 '+(isC?'C':'B')+' 座 · '+(floorIndex+1)+'F';
   if(isC){
    $('#hallRoute').hidden=true;
    root.querySelector('[data-hall="1"]').textContent=floorIndex?'中央连廊':'北门厅';
   }else{
   root.querySelector('[data-hall="1"]').textContent=floorIndex?'中庭南侧':'一楼大厅';
   root.querySelector('[data-hall="cases"]').textContent=floorIndex?'1F 展柜':'展柜';
   root.querySelector('#hallRoute').hidden=!!floorIndex;
   route.visible=!floorIndex&&$('#hallRoute').getAttribute('aria-pressed')==='true';
  }
  }
  const w=wingLocation(x,z);
  const end=endLocation(x),h=first+rise*floorIndex;
  const place=isC?cPlace(x,z):inEscape(x,z)?'西南安全梯':end?end.name+(Math.abs(x)>end.end+3.4?'卫生间':'环廊'):
   w?w.label+(z<w.wall?' · 教室':''):Math.abs(x)>9.02?'临院转角':z>7.3?'南门外':
   y<first-.1?'下行平台':Math.abs(y-h)>.1?'上行梯段':floorIndex?'中庭回廊':'一楼';
  const label=place+'　·　'+(isC?(floorIndex?'楼层布局为推定':place.includes('教室')||place.includes('南侧')||place.includes('半圆')?'布局为示意':'实拍参考 · 尺寸为估测'):inEscape(x,z)?(floorIndex===4&&Math.abs(y-h)<.1?'五楼顶层 · 下楼或前往西南廊':floorIndex?'通往西南廊':'通往核心区'):floorIndex?'按一楼布局推定':end?'卫生间布局为示意':'平面与尺寸为估测');
  if(canvas.dataset.hall!==place||root.querySelector('.hall-title span').textContent!==label){
    canvas.dataset.hall=place;
    root.querySelector('.hall-title span').textContent=label;
    canvas.setAttribute('aria-label','综合教学楼 '+(isC?'C':'B')+' 座 · '+(floorIndex+1)+'F '+place);
  }
  moving();
 }
 function changeFloor(f){
  const h=first+f*rise;
  if(isC){
   if(Math.abs(x)>16&&z< -2.69||z< -3||Math.abs(x)>10&&Math.abs(x)<15&&z>0||height(x,z,h)!==h){show('1',f);return}
   keys.clear();y=h;aim();return;
  }
  if(current==='safety'||inEscape(x,z)){show('safety',f);return}
  if(walkHeight(x,z,h,first,rise)!==h||(Math.abs(x)<9.02&&(z< -9.7||z>6.48))){show('1',f);return}
  keys.clear();y=h;aim();
 }
 function showC(id='1',f=0){selectBuilding(true);show(id,f)}
 function showB(id='1',f=0){selectBuilding(false);show(id,f)}
 $('#otherHall').onclick=()=>isC?showB():showC();
 function show(id,requested=floorIndex){
  enter();active=true;drag=null;current=id;zoom=0;
  document.body.classList.add('hall');lights.visible=!isC;hallC.lights.visible=isC;
  const floor=isC&&id==='bridge'?1:['outside','gate','gateEast','cases','drink','guide'].includes(id)?0:requested;
  const [,,u,d,tx,tz,p]=!isC&&floor===4&&id==='wallrun'?['',0,-11.26,11.95,-13.66,7.42,12]:
   floor&&id==='safety'?['',0,-19.93,11.07,-16.02,11.91,0]:
   floor&&id==='atrium'?['',0,7.72,.6,-4,-.6,24]:stops[id];x=u;z=d;
  // Stair views have a fixed orientation and may start between storeys.
  let targetY=first+floor*rise;
  if(!isC){
   if(id==='flight')targetY=first;
   if(id==='landing'||id==='wallrun')targetY=Math.max(first+rise/3,targetY);
   if(id==='returnrun')targetY=first+rise*(floor>1?floor-.5:2/3);
  }
  y=height(x,z,targetY);
  if(y===null||Math.abs(y-(id==='outside'?0:targetY))>.02)throw Error('Invalid '+(isC?'C':'B')+' hall camera '+id+' '+[x,z,y,floor]);
  yaw=Math.atan2(tx-x,z-tz);pitch=degToRad(p);aim();canvas.dataset.view=id;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.hall===(id==='se'?'arcade':id)));
  const target=nav.querySelector('[aria-pressed=true]');
  if(target)nav.scrollLeft=target.offsetLeft-(nav.clientWidth-target.offsetWidth)/2;
 }
 function leave(){
  if(!active)return;
  active=lights.visible=hallC.lights.visible=route.visible=false;drag=null;exit();
  delete canvas.dataset.hall;delete canvas.dataset.floor;delete canvas.dataset.view;floorIndex=0;
  canvas.setAttribute('aria-label','潇湘校区三维场景');
  document.body.classList.remove('hall');
  $('#hallRoute').setAttribute('aria-pressed','false');
 }
 function advance(u,d){
  const swap=crossing(isC,u,d,y,first,rise);
  if(swap){
   selectBuilding(!isC);[x,z]=swap;current=isC?'bridge':x<0?'sw':'arcade';
   canvas.dataset.view=current;return;
  }
  const h=height(u,d,y);
  if(h===null||Math.abs(h-y)>.19)return;
  x=u;z=d;y=h;
 }
 function update(dt){
  const held=key=>Number(keys.has(key));
  const a=held('KeyW')-held('KeyS'), b=held('KeyD')-held('KeyA');
  const turn=held('ArrowRight')-held('ArrowLeft');
  if(!a&&!b&&!turn)return;
  yaw+=turn*dt*1.55;
  const dist=dt*(held('ShiftLeft')||held('ShiftRight')?4.4:2.25)/Math.max(1,Math.hypot(a,b));
  const steps=Math.max(1,Math.ceil(dist/.064));
  for(let i=0;i<steps;i++){
   advance(x+(a*Math.sin(yaw)+b*Math.cos(yaw))*dist/steps,z);
   advance(x,z+(-a*Math.cos(yaw)+b*Math.sin(yaw))*dist/steps);
  }
  aim();
 }
 function key(e){
  if(e.key==='Escape'){campus();return}
  if(e.code==='KeyC'&&!e.repeat){showC();return}
  if(e.code==='KeyT'&&isC&&!e.repeat){show('stair');return}
  if(e.code==='KeyT'&&!e.repeat){show('safety');return}
  if(e.code==='KeyM'&&!e.repeat){$('#hallPlan').click();return}
  if(e.code==='KeyB'){showB();return}
  if(['PageUp','PageDown'].includes(e.code)){e.preventDefault();changeFloor(clamp(floorIndex+(e.code==='PageUp'?1:-1),0,4));return}
  if(/^[1-9]$/.test(e.key)&&!e.repeat){show((isC?['1','guide','weststair','stair','west','east','court','south','room']:['1','cases','left','right','nw','ne','sw','arcade','room'])[Number(e.key)-1]);return}
  keys.add(e.code);
 }
 button.onclick=()=>showB();$('#hallCampus').onclick=campus;
 $('#hallReset').onclick=()=>show(current);
 $('#hallRoute').onclick=e=>{
  route.visible=!route.visible;
  e.currentTarget.setAttribute('aria-pressed',String(route.visible));moving();
 };
 canvas.addEventListener('pointerdown',e=>{
  if(!active)return;drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!active)return;
  yaw+=(e.clientX-drag[0])*.004;
  pitch=clamp(pitch-(e.clientY-drag[1])*.004,-1.48,1.48);
  drag=[e.clientX,e.clientY];aim();
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
 canvas.addEventListener('wheel',e=>{
  if(!active)return;
  zoom=clamp(zoom+Math.sign(e.deltaY)*4,-36,16);moving();
 },{passive:true});
 return {get active(){return active},get label(){return stops[current][0]},
  get fov(){return clamp(stops[current][7]+zoom+Math.max(0,1-cam.aspect)*26,32,98)},
  show:showB,showC,leave,update,key,get isC(){return isC},
  atDoor(u,d,prevZ){
   if(Math.abs(Math.abs(u-cOrigin.x)-6)<1.2&&d>prevZ&&d>cOrigin.z-5.2&&d<cOrigin.z-3.65)return 'C';
   return Math.abs(u-origin.x)<1.28 && d<prevZ && d<=origin.z+9.98 && d>origin.z+7.15;
  },
  follow(hash){
   const c=hash.match(/^#hall-c-(\w+)(?:-([1-5]))?$/);
   if(c&&Object.hasOwn(cStops,c[1])){showC(c[1],Number(c[2]||1)-1);return true}
   const [,id,n]=hash.match(/^#hall-(\w+)(?:-([1-5]))?$/)||[];
   if(!Object.hasOwn(bStops,id))return false;showB(id,Number(n||1)-1);return true;
  }};
}
