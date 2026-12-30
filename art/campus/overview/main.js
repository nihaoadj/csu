import {T,scene,v,dusk,data,inside,finish,mesh} from './core.js';
import {portals,portalView,landingHeight} from './portals.js';
import {capture,dimensions} from './capture.js';
import {nearbyFoliage} from './foliage.js';
import {campusProps} from './props.js';
import {propViews} from './prop-layout.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {westSites,belowRoad} from './west-sites.js';
import {bridgeHeight,bridgework} from './waterside.js';
import {landscape,water,greenery} from './land.js';
import {buildings} from './architecture.js';
import {exteriorDetails} from './exterior-detail.js';
import {eveningLights} from './streets.js';
import {stillRenderer} from './shade.js';
import {sports} from './athletics.js';
import {deckY,longBridges} from './skywalk.js';
import {hallEnabled} from './stair-study/hall-b.js';
import {createHallTour} from './stair-study/tour.js';
const $=s=>document.querySelector(s), canvas=$('#scene'),load=$('#loading');
async function start(){
 let tour=null;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 const cam=new T.PerspectiveCamera(41,innerWidth/innerHeight,.7,14500);
 const refine=stillRenderer(renderer,cam);
 const controls=new OrbitControls(cam,canvas);
 controls.maxPolarAngle=Math.PI*.492;controls.minPolarAngle=.025;controls.minDistance=8;controls.maxDistance=7750;controls.screenSpacePanning=false;controls.zoomToCursor=true;controls.enableDamping=true;controls.dampingFactor=.13;
 const ambient=new T.HemisphereLight('#e4f3ff','#c1beb6',1.39),sun=new T.DirectionalLight('#fff2d9',2.76);
 sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-1450,right:1450,top:1400,bottom:-1400,near:25,far:6100});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00010;sun.shadow.normalBias=.46;sun.shadow.radius=1.45;
 sun.target.position.set(1020,0,995);sun.position.set(-460,2320,2220);
 scene.add(ambient,sun,sun.target);
 // Keep a single shadow texture. At close range fit it to the visible
 // neighbourhood so thin roof bars can cast shadows between the railings.
 const sunVector=sun.position.clone().sub(sun.target.position);
 let shadowRadius=1450;
 function focusShadows(){
  const o=walking||tour?.active?cam.position:controls.target,r=tour?.active?12:walking?32:controls.getDistance();
  const radius=r>385?1450:r>162?630:r>78?315:r>35?172:r>13?90:r>5?38:15;
  const cx=radius===1450?1020:o.x,cz=radius===1450?995:o.z;
  if(radius===shadowRadius&&Math.hypot(cx-sun.target.position.x,cz-sun.target.position.z)<radius*.25)return;
  shadowRadius=radius;
  sun.target.position.set(cx,0,cz);sun.position.copy(sun.target.position).add(sunVector);
  const camera=sun.shadow.camera;
  Object.assign(camera,{left:-radius,right:radius,top:radius,bottom:-radius});
  camera.updateProjectionMatrix();
  sun.shadow.normalBias=.46*radius/1450;
  sun.shadow.bias=-.0001*radius/1450;
  renderer.shadowMap.needsUpdate=true
 }
 scene.fog=new T.FogExp2('#d6e6e8',.000355);
 scene.background=new T.Color('#dae9ef');
 const sky=mesh(new T.SphereGeometry(10000,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:0}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float warm;void main(){vec3 d=normalize(dir);float h=pow(clamp(d.y*1.9,0.,1.),.62);vec3 c=mix(mix(vec3(.76,.86,.89),vec3(.18,.54,.93),h),mix(vec3(1.,.50,.27),vec3(.13,.19,.42),h),warm);vec2 wind=d.xz/max(.13,d.y+.065);
 float billows=sin(wind.x*3.2+sin(wind.y*4.1))*.31+sin(wind.y*6.4+cos(wind.x*1.5))*.21+
 sin(wind.x*9.1+wind.y*11.+sin(wind.y*7.))*.097;
 c=mix(c,mix(vec3(.97,.99,1.),vec3(1.,.67,.41),warm),smoothstep(.012,.46,billows)*smoothstep(.012,.28,d.y)*.38);
 float s=max(dot(d,normalize(vec3(-1.,.26,.34))),0.);c+=.35*pow(s,13.)+warm*(1.8*pow(s,740.)+.25*pow(s,24.));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}),1000,0,950);
landscape();sports();buildings();exteriorDetails();bridgework();westSites();finish();let count=greenery();const lake=water();
 finish();
 const foliage=nearbyFoliage(),updateProps=campusProps();
 const lightStreets=eveningLights();lightStreets();
 // A neutral display surface outside the cut line, excluded from the GLB.
 const backdrop=new T.MeshLambertMaterial({color:'#536f79'});
 backdrop.onBeforeCompile=shader=>{
  shader.uniforms.evening=dusk;
  shader.fragmentShader='uniform float evening;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=smoothstep(200.,1250.,length(vViewPosition))*(1.-smoothstep(45.,455.,cameraPosition.y));
   vec3 horizon=mix(vec3(.76,.86,.89),vec3(1.,.50,.27),evening);
   outgoingLight=mix(outgoingLight,horizon,rim);
   #include <opaque_fragment>
  `);
  shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n groundXZ=position.xy;');
  shader.fragmentShader='varying vec2 groundXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
   #include <color_fragment>
   vec2 u=groundXZ/100.;
   vec2 w=max(fwidth(u),vec2(0.001));
   vec2 g=abs(fract(u+.5)-.5)/w;
   float line=(1.-smoothstep(.15,.82,min(g.x,g.y)))*(1.-smoothstep(.045,.19,max(w.x,w.y)));
   diffuseColor.rgb*=(1.10-.29*smoothstep(400.,2450.,length(groundXZ))+.15*line);
  `);
 };
 // Fade the outer table to the horizon in low-angle views. Keep the
 // survey outline fully legible from above.
 const tabletop=mesh(new T.PlaneGeometry(27000,27000),backdrop,1000,-17.3,940);
 tabletop.rotation.x=-Math.PI/2;tabletop.receiveShadow=true;
 // The overview follows the same OSM ring as the reference map.
 const mask=$('#boundary'),pen=mask.getContext('2d');
 const outline=data.bound.map(([x,z])=>v(x,0,z)),projected=v(0,0,0);
 function boundary(){
  const strength=walking||tour?.active?0:T.MathUtils.smoothstep(controls.getDistance(),1200,2190)*T.MathUtils.smoothstep(cam.position.y,680,1510);
  document.body.classList.toggle('overview',strength>.5);
  if(strength<.01){mask.hidden=true;return}
  mask.hidden=false;pen.clearRect(0,0,innerWidth,innerHeight);
  drawBoundary(pen,innerWidth,innerHeight,strength)
 }
 function drawBoundary(ctx,w,h,strength=1){
  ctx.save();ctx.beginPath();
  for(const p of outline){
   const q=projected.copy(p).project(cam);
   if(q.z>1||q.z<0){ctx.restore();return}
   ctx.lineTo((q.x+1)*w*.5,(1-q.y)*h*.5)
  }
  ctx.closePath();ctx.lineJoin='round';ctx.globalAlpha=strength;
  const size=Math.max(1,Math.min(w,h)/1120)
  ctx.lineWidth=5.5*size;ctx.strokeStyle='#14394280';ctx.stroke();
  ctx.lineWidth=2.5*size;ctx.strokeStyle='#ffe39c';ctx.stroke();
  ctx.rect(-2,-2,w+4,h+4);
  ctx.fillStyle='#153a4755';ctx.fill('evenodd');ctx.restore()
 }
 const spots=[
 ['湖畔全景',1190,7,1480,690,23,14],
 ['全校鸟瞰',838,2,1250,2390,51,-29],
 ['东门',1885,10,1327,399,27,79],
 ['图书馆',1363,18,1444,258,24,-57],
 ['综合教学楼',1094,10,1510,391,37,14],
 ['南侧院楼',1255,9,1717,795,39,12],
 ['体育场馆',437,11,912,731,38,-153],
 ['西北院楼',151,7,324,550,47,66],
 ['教学西区',869,8,1421,438,45,19],
 ['信息楼',1290,9,1765,224,26,-164],
 ['西侧科研区',376,5,1356,487,47,32],
 ['室外球场',306,5,743,535,55,60]
 ];
 // Spot orbit, walk start [x,z,yaw,pitch], maximum framing distance in portrait.
 // Limit dollying out between buildings. A longer orbit can put the camera inside a wall.
 const details=[
  ['图书馆前坪',3,1354,15,1443,165,11,-80,[1251,1447,1.56,.168],219],
  ['中南讲堂',3,1359,7,1497,65,13,-93,[1325,1491,1.74,.2],126],
  ['求真桥',2,1546,4,1403,92,3,71,[1614,1389.6,-1.76,.09],87],
  ['湖畔红亭',0,1281.5,3.8,1570.3,23,11,82,[1260,1564,1.84,.09],40],
  ['湖心双桥',0,1276,1,1571,60,43,94,[1261,1585,1,.14],157],
  ['笃行桥',3,1377,4,1568,82,6,126,[1397,1594,-.64,.11],96],
  ['D 座双弧屋面',4,1094,8,1551,211,22,15,[1095,1651,0,.1],505],
  ['B、C 座连廊',4,1111,8.9,1458,46,4,81,[1137,1468,-1.42,.17],54],
  ['A 座柱廊',4,1092,9.3,1332,63,9,180,[1092,1301,Math.PI,.23],81],
  ['校史馆',2,1667,11,1315,111,12,62,[1715,1350,-.94,.2],144],
  ['图书馆东面',3,1401,16,1439,148,12,98,[1460,1433,-1.57,.21],197],
  ['东门广场',2,1979,7.6,1311,103,10,100,[2020,1307,-1.77,.07],125],
  ['教学楼双桥',4,1093,9,1458,83,37,76,[1043,1449,1.7,.13],158],
  ['东侧天桥内部',4,1111,8.62,1444,15,1.5,0,[1111,1473,0,-.055],15],
  ['B 座门厅',4,1093,13,1430,46,4,-5,[1093,1467,0,.21],47],
  ['C 座南立面',4,1093,13,1498,61,26,24,[1049,1507,1.44,.157],78],
  ['A、B 座庭院',4,1082,8,1374,97,49,-60,[1050,1381,1.54,.18],141],
  ['D 座临湖草坡',4,1093,4,1599,60,19,-18,[1095.2,1647,-.025,.085],88],
  ['图书馆入口',3,1345.2,3.46,1425,19.8,3,-85,[1334,1425,1.57,.058],21.4],
  ['图书馆临湖侧翼',3,1393,11,1491,108,12,43,[1447,1541,-1.06,.12],167],
  ['C、D 座连廊',4,1077,6.9,1507,33,2,-90,[1054,1507,1.56,.13],45],
  ['图书馆北翼',3,1355,12,1394,106,19,-132,[1313,1351,2.33,.143],162],
  ['信息楼临湖面',9,1290,10,1745,108,9,-174,[1300,1728,3,.17],173],
  ['信息楼东路口',9,1338,8,1765,81,14,116,[1354,1755,-1.99,.17],96],
  ['主体育场西看台',6,300,15,1024,114,11,79,[354,1024,-1.57,.16],150],
  ['体育场弧形看台',6,382,4,1048,96,23,-160,[375,1036,2.17,.03],116],
  ['玉带路南侧弧形桥',10,694,1.57,1642,135,7,-9,[622,1639.4,1.70,-.035],210],
  ['玉带路下穿通道',6,435.7,2.05,1206,43,7,164,[442.5,1171,-2.874,.004],61],
  ['体育场南停车场',6,381,1,1181,54,32,25,[384.1,1181,.46,-.167],86],
  ['风华园湖边亭',6,451.25,1.5,715.94,15,14,72,[458,721.1,-.923,-.055],24],
  ['北三门',6,385,3.45,566,43,12,160,[369.6,579.6,.58,.012],88],
  ['问渠晨读长廊',6,400.6,1.6,621.7,17.7,8,5,[402,630.3,-.13,-.032],37],
  ['问渠长廊全景',6,448,1.45,638,132,34,-24,[407.2,625.8,1.42,.014],226],
  ['湖畔至北三门',6,369,1.5,650,194,40,-16,[360.85,750.7,-.303,.004],273]
 ];
 const regular=details.length;
 details.push(...portals.map(portalView));
 const propStart=details.length;
 details.push(...propViews);
 const groupOf=i=>i<regular?0:i<propStart?1:2;
 const starts=[0,regular,propStart],counts=[regular,portals.length,propViews.length];
 let detail=-1,detailLabels=false,selected='',walking=false,active=0,anim=null,show=true,warm=false,dirty=true,hide=false;
 const deg=Math.PI/180,delta=new T.Spherical();
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const caption=()=>{$('#hint').textContent=walking?(onDeck?'东侧天桥　·　W / S 沿桥行走　·　拖动环顾　·　Esc 返回':'WASD 移动　·　拖动环顾　·　Shift 加速　·　Esc 返回'):matchMedia('(pointer:coarse)').matches?'单指旋转　·　双指缩放与平移':'左键旋转　·　右键平移　·　滚轮缩放　·　双击移近　·　V 近景　·　G 大门　·　P 道具　·　E 电动车'};
 const buttons=spots.map(([n],i)=>{const b=document.createElement('button');b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><b>'+n+'</b>';b.onclick=()=>go(i);$('.nav').append(b);return b});
 const anchors=[['图书馆',1380,41,1436,3],['综合教学楼',1090,32,1410,4],['主体育场',357,30,1020,6],['体育馆',578,31,880,6],['东门',1980,13,1310,2],['毓秀楼',144,28,495,7],['信息楼',1290,23,1770,9],['校史馆',1666,25,1316,2],['商学院',1826,36,1398,2],['D 座',1140,15,1571,4],['中南讲堂',1388,17,1498,3],['求真桥',1560,6.5,1400,2],['笃行桥',1376,5,1565,0],['地信楼',123,29,181,7],['金贵楼',105,28,285,7],['北侧田径场',230,2,620,11],['A 座',1095,24,1345,4],['艺术楼',1560,28,1554,5],['B 座',1140,27,1410,4],['C 座',1150,32,1493,4],['外语网络楼',826,26,1378,8],['工程训练中心',848,20,1687,5],['机电楼',969,24,1749,5],['轻合金研究院',301,13,1285,10],['综合实验楼',935,18,1363,8],['餐饮楼',935,16,1540,8],['室外球场',292,3,790,11],['化学化工学院',1608,23,1668,5],['物理学院',1529,23,1713,5],['数学与统计学院',1552,18,1810,5],['有容桥',880,3,1572,8],['致知桥',1095,3,1640,4],['唯美桥',1620,3,1444,2],['玉带湖',1235,1,1640,0],['天鹅湖',1292,1,1521,3]];
 anchors.push(['地信楼东翼',151,15,149,7],['工程训练中心B栋',862,14,1773,5],['西侧厂房',353,16,1390,10],['羽毛球场',316,2,876,11],['网球场',258,2,726,11]);
 // Direct navigation to individual landmarks, independent of label visibility.
 const index=document.querySelector('#index');
 const tabs=[$('#viewsTab'),$('#gatesTab'),$('#propsTab')];
 const lists=[$('#details'),$('#gates'),$('#props')];
 function tab(which){
  tabs.forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(j===which));
   lists[j].hidden=j!==which
  })
 }
 tabs.forEach((b,i)=>b.onclick=()=>tab(i));
 const detailButtons=details.map(([name],j)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>openDetail(j);
  lists[groupOf(j)].append(b);return b
 });
 function selectView(i,j=-1){
  tour?.leave();
  active=i;detail=j;
  controls.minDistance=j>=propStart?.65:j>=0?1.6:8;
  $('#labels').setAttribute('aria-pressed',String(j>=0?detailLabels:show));
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  detailButtons.forEach((b,n)=>b.setAttribute('aria-current',String(n===j)));
  document.body.classList.toggle('detail',j>=0);$('#detailBar').hidden=j<0;
  if(j>=0){
   const group=groupOf(j);
   $('#detailBar span').innerHTML='<small>'+['','门 ','道具 '][group]+(j-starts[group]+1)+' / '+counts[group]+'</small>'+details[j][0]
  }
 }
 function openDetail(j,smooth=true){
  if(walking)walk(false,false);
  if(index.open)index.close();
  selected='';
  const [,i,x,y,z,r,p,h,,portrait]=details[j];
  selectView(i,j);
  const blend=1-T.MathUtils.smoothstep(cam.aspect,.50,1.19);
  const distance=T.MathUtils.lerp(r,portrait,blend);
  // Look along the D wings in portrait, to show both arcs in a narrow frame.
  const turn=j===6?blend:0;
  jump(v(x,y,z),distance,(90-p-turn*22)*deg,(h+turn*58)*deg,smooth);
  buttons[i].scrollIntoView({inline:'center',block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'})
 }
 function nextDetail(d,group=groupOf(detail)){
  const start=starts[group],count=counts[group];
  const j=detail>=start&&detail<start+count?detail-start:(d>0?-1:0);
  openDetail(start+(j+d+count)%count)
 }
 $('#prevDetail').onclick=()=>nextDetail(-1);
 $('#nextDetail').onclick=()=>nextDetail(1);
 $('#leaveDetail').onclick=()=>go(active);
 function focusLandmark([txt,x,y,z,i]){
  if(walking)walk(false,false);
  if(index.open)index.close();selected=txt;
  selectView(i);
  const angle=({'金贵楼':74,'地信楼':22,'毓秀楼':25,'信息楼':-164,'图书馆':-60,'东门':74,'体育馆':-144,'商学院':110,'A 座':174,'西侧厂房':67})[txt]??27;
  const range=(txt.includes('体育')||txt.includes('教学')||txt.includes('田径')?370:txt.includes('桥')?180:245)*Math.max(1,1.07/cam.aspect);
  jump(v(x,Math.max(1,y*.32),z),range,53*deg,angle*deg);
  buttons[i].scrollIntoView({inline:'center',block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'})
 }
 for(const [name,ids] of [['教学与图书馆',[3,4,8]],['东门与湖区',[0,2]],['南侧院楼',[5,9]],['体育区与西侧科研区',[6,10,11]],['西北院楼',[7]]]){
  const row=document.createElement('section'),heading=document.createElement('h3');
  heading.textContent=name;row.append(heading);
  for(const a of anchors.filter(a=>ids.includes(a[4]))){
   const b=document.createElement('button');b.textContent=a[0];b.onclick=()=>focusLandmark(a);row.append(b)
  }
  index.querySelector('article').append(row)
 }
 $('#find').onclick=()=>{keys.clear();tab(groupOf(detail));index.showModal();index.scrollTop=0};
 $('#closeIndex').onclick=()=>index.close();
 const marks=anchors.map(([txt,x,y,z,i])=>{const el=document.createElement('button');el.textContent=txt;el.onclick=()=>focusLandmark([txt,x,y,z,i]);$('#marks').append(el);return {el,p:v(x,y,z),i,txt}});
 function labels(){
  if(tour?.active)return;
  const used=[];
  const dist=controls.getDistance();
  for(let {el,p,txt} of (!selected?marks:[...marks].sort((a,b)=>Number(b.txt===selected)-Number(a.txt===selected)))){
   let q=p.clone().project(cam),x=(q.x+1)*innerWidth/2,y=(1-q.y)*innerHeight/2-21;
   const small=innerWidth<690;
   let off=!(detail>=0?detailLabels:show)||walking||q.z>1||q.z<0||x<(small?40:64)||x>innerWidth-(small?48:72)||y<(small?169:123)||y>innerHeight-167||cam.position.distanceTo(p)>dist*1.72+100||used.some(([a,b])=>Math.abs(a-x)<(small?76:94)&&Math.abs(b-y)<(small?40:52));
   if(txt!==selected&&((txt==='综合教学楼'&&dist<500)||(dist>950&&anchors.findIndex(a=>a[0]===txt)>6&&(innerWidth<1200||!['校史馆','地信楼','北侧田径场','工程训练中心','艺术楼','外语网络楼','轻合金研究院','室外球场'].includes(txt)))))off=true;
   el.hidden=off;
   if(!off){el.style.left=x+'px';el.style.top=y+'px';used.push([x,y])}
  }
  $('#north').style.transform='rotate('+(controls.getAzimuthalAngle())+'rad)'
 }
 function jump(target,r,phi,theta,smooth=true){
  const a=new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target));
  theta=a.theta+Math.atan2(Math.sin(theta-a.theta),Math.cos(theta-a.theta));
  canvas.setAttribute('aria-busy','true');
  anim={a,b:new T.Spherical(r,phi,theta),from:controls.target.clone(),target,start:performance.now(),duration:smooth&&!reducedMotion.matches?940:0};dirty=true
 }
 function go(i,smooth=true){
  selected='';
  if(walking)walk(false,false);
  selectView(i);
  const [,x,y,z,r,p,h]=spots[i];
  const factor=i===1?Math.max(1,1.33/cam.aspect):Math.min(2.7,Math.max(1,1.31/cam.aspect));
  if(i===1&&cam.aspect<1.25)jump(v(996,2,990),Math.min(7700,Math.max(3750,3110/cam.aspect)),19*deg,0,smooth);
  else jump(v(x,y,z),r*factor,(90-p)*deg,h*deg,smooth);
  if(smooth||innerWidth<1000)buttons[i].scrollIntoView({inline:'center',block:'nearest',behavior:reducedMotion.matches?'instant':'smooth'})
 }
 function step(t){
  const {a,b,from,target,start,duration}=anim,f=duration?Math.max(0,Math.min(1,(t-start)/duration)):1,s=f*f*(3-2*f);
  controls.target.lerpVectors(from,target,s);
  delta.set(a.radius*(1-s)+b.radius*s+Math.sin(Math.PI*s)*Math.min(330,from.distanceTo(target)*.22),a.phi*(1-s)+b.phi*s,a.theta*(1-s)+b.theta*s);
  cam.position.setFromSpherical(delta).add(controls.target);cam.lookAt(controls.target);dirty=true;if(f===1)anim=null
 }
 const keys=new Set();let yaw=0,pitch=0,drag=null,prev=performance.now(),onDeck=null;
 function placeWalker(x,z){
  if(onDeck){
   const {x:axis,start,end}=onDeck;
   cam.position.set(T.MathUtils.clamp(x,axis-1.28,axis+1.28),deckY+1.65,T.MathUtils.clamp(z,start-2.4,end+2.4))
  }else if(inside(x,z,data.bound))cam.position.set(x,2.15+(belowRoad(x,z,cam.position.y)??Math.max(bridgeHeight(x,z),landingHeight(x,z))),z)
 }
 function walk(on,restore=true){
  onDeck=on&&details[detail]?.[0]==='东侧天桥内部'?longBridges[1]:null;
  walking=on;anim=null;controls.enabled=!on;document.body.classList.toggle('walk',on);$('#walk').textContent=on?(detail>=0?'返回近景':'返回鸟瞰'):'漫游';caption();keys.clear();
  if(on){
   const [x,z,a,look]=detail>=0?details[detail][8]:[[1251,1447,1.56],[1251,1447,1.56],[2020,1307,-1.77],[1251,1447,1.56],[1095,1651,0],[1292,1692,3.14],[582,1016,.03],[201,572,-.62],[838,1440,-.5],[1307,1717,3.14],[389,1322,-1.18],[391,825,-1.27]][active];
   placeWalker(x,z);yaw=a;pitch=look??[.168,.168,.09,.168,.1,.19,.225,.13,.18,.15,.1,.09][active]
  }else if(restore){if(detail>=0)openDetail(detail,false);else go(active,false)}
  dirty=true
 }
 function move(t){
  const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const d=Math.min(.07,(t-prev)/1000)*(onDeck?(fast?11:3.2):(fast?40:12));
  const a=(+keys.has('KeyW')-keys.has('KeyS'))*d,b=(+keys.has('KeyD')-keys.has('KeyA'))*d;
  yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*d*.12;
  const x=cam.position.x+a*Math.sin(yaw)+b*Math.cos(yaw),z=cam.position.z-a*Math.cos(yaw)+b*Math.sin(yaw);
  if(!(a||b||cam.rotation.y!==-yaw||cam.rotation.x!==pitch))return;
  if(tour && !onDeck && tour.atDoor(x,z,cam.position.z)){
   if(tour.atDoor(x,z,cam.position.z)==='C')tour.showC(x>1093?'gateEast':'gate');else tour.show('gate');
   return
  }
  placeWalker(x,z);
  cam.rotation.set(pitch,-yaw,0,'YXZ');moving()
 }
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyQ'&&!e.repeat){$('#options').click();return}
  if(tour?.active && e.code!=='KeyH'){tour.key(e);return}
  if(tour && e.code==='KeyC'&&!e.repeat){tour.showC();return}
  if(tour && e.code==='KeyB'&&!e.repeat){tour.show('1');return}
  keys.add(e.code);if(e.repeat)return;
  if(e.key==='Escape'){if(walking)walk(false);else if(detail>=0)go(active);return}
  if(e.code==='KeyV'&&!walking)nextDetail(1,0);
  if(e.code==='KeyG'&&!walking)nextDetail(1,1);
  if(e.code==='KeyP'&&!walking)nextDetail(1,2);
  if(e.code==='KeyE'&&!walking){
   const views=propViews.flatMap(([name],j)=>name.includes('电动车')?[propStart+j]:[]);
   openDetail(views[(views.indexOf(detail)+1)%views.length])
  }
  const i='1234567890-='.indexOf(e.key);if(i>=0&&!e.ctrlKey&&!e.metaKey&&!e.altKey)go(i);
  if(e.code==='KeyH'){hide=!hide;document.querySelectorAll('#marks,header,#tools,.nav,.rail,#hint,#detailBar,#veil,footer,#hallMenu,#enterHall,#enterC').forEach(x=>x.classList.toggle('hidden',hide))}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();drag=null});
 canvas.addEventListener('pointerdown',e=>{anim=null;dirty=true;if(walking){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}});
 canvas.addEventListener('pointermove',e=>{if(walking&&drag){yaw+=(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.36,1.36);drag=[e.clientX,e.clientY]}});
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.addEventListener('wheel',()=>{anim=null;dirty=true},{passive:true});
 canvas.ondblclick=e=>{
  if(walking||tour?.active)return;const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  let pt=ray.ray.intersectPlane(new T.Plane(v(0,1,0),0),v(0,0,0));if(pt&&inside(pt.x,pt.z,data.bound))jump(pt,Math.max(35,controls.getDistance()*.48),controls.getPolarAngle(),controls.getAzimuthalAngle())
 };
 $('#plus').onclick=()=>{anim=null;controls.dollyIn(.74);dirty=true};$('#minus').onclick=()=>{anim=null;controls.dollyOut(.74);dirty=true};
 $('#north').onclick=()=>jump(controls.target.clone(),controls.getDistance(),controls.getPolarAngle(),0);
 $('#reset').onclick=()=>go(1);
 $('#walk').onclick=()=>{
  if(!walking&&tour&&(details[detail]?.[0]==='B 座门厅'||portals[detail-regular]?.name==='B 座'))tour.show('outside');
  else if(!walking&&tour&&(details[detail]?.[0]==='C 座南立面'||portals[detail-regular]?.name==='C 座'))tour.showC('outside');
  else walk(!walking)
 };
 $('#labels').onclick=()=>{
  if(detail>=0)detailLabels=!detailLabels;else show=!show;
  $('#labels').setAttribute('aria-pressed',String(detail>=0?detailLabels:show));dirty=true
 };
 $('#sun').onclick=()=>{
  warm=!warm;dusk.value=+warm;lightStreets();$('#sun').textContent=warm?'切换日间':'切换黄昏';
  ambient.color.set(warm?'#acb6ed':'#e4f3ff');ambient.intensity=warm?1.05:1.39;
  sunVector.set(...(warm?[-2240,745,845]:[-1480,2320,1225]));sun.position.copy(sun.target.position).add(sunVector);sun.color.set(warm?'#ffb075':'#fff2d9');sun.intensity=warm?2.50:2.76;
  scene.fog.color.set(warm?'#f7bfa0':'#d6e6e8');sky.material.uniforms.warm.value=lake.material.uniforms.warm.value=+warm;
  renderer.shadowMap.needsUpdate=true;dirty=true
 };
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 $('#info').onclick=()=>{keys.clear();$('#guide').showModal()};$('#close').onclick=()=>$('#guide').close();
 // Keep navigation light. Once the camera stops, supersample fine rails and mullions.
 const gl=renderer.getContext(),viewportLimit=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
 const edgeLimit=Math.min(7680,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE),...viewportLimit);
 const touch=matchMedia('(pointer:coarse)').matches;
 const quality=$('#quality'),buttonsQ=[...document.querySelectorAll('#presets button')];
 let level=touch?0:1,saving=false;
 const options=touch?[[2,3400000,850000],[2.5,5000000,1300000],[3,7800000,1900000]]:
  [[1.5,4608000,1152000],[2.5,5120*3200,2560*1600],[3.25,6144*3840,3072*1920]];
 let motionRatio,stillRatio,refineAt=0,resized=true;
 function moving(){refineAt=performance.now()+180;dirty=true}
 function resize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),dpr=devicePixelRatio||1;
  const [scale,budget,reflection]=options[level];
  const ratio=(requested,pixels)=>Math.min(requested,Math.sqrt(pixels/(w*h)),edgeLimit/Math.max(w,h));
  stillRatio=ratio(touch?Math.min(3,Math.max(scale,dpr)):Math.max(scale,Math.min(3,dpr)),budget);
  motionRatio=ratio(Math.min(1.65,dpr),touch?1800000:3400000);
  mask.width=Math.floor(w*stillRatio);mask.height=Math.floor(h*stillRatio);
  pen.setTransform(mask.width/w,0,0,mask.height/h,0,0);
  // Reflections have their own budget and stay allocated while orbiting.
  const mirror=ratio(stillRatio*.68,reflection);
  lake.getRenderTarget().setSize(Math.max(1,Math.round(w*mirror)),Math.max(1,Math.round(h*mirror)));
  cam.aspect=w/h;cam.updateProjectionMatrix();resized=dirty=true;showResolution()
 }
 function showResolution(){
  const dims=(w,h)=>w+' × '+h
  buttonsQ.forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)))
  $('#resolution').textContent='静止画面　'+dims(Math.floor(innerWidth*stillRatio),Math.floor(innerHeight*stillRatio))+' 像素'
  for(const k of [4,8])$('#save'+k+' small').textContent=dims(...dimensions(cam.aspect,k*960))
 }
 $('#options').onclick=()=>{
  keys.clear();showResolution();$('#exportStatus').textContent='';quality.showModal()
 }
 $('#closeQuality').onclick=()=>quality.close()
 buttonsQ.forEach((button,i)=>button.onclick=()=>{level=i;resize();moving()})
 async function savePhoto(k){
  if(saving)return
  const status=$('#exportStatus')
  saving=true;$('#save4').disabled=$('#save8').disabled=true
  status.textContent='正在渲染 '+k+'K 画面…'
  try{
   const wait=()=>new Promise(r=>requestAnimationFrame(r))
   await wait();await wait()
   // Wait for a full stationary frame. A held navigation gesture must
   // never leave the download pending indefinitely.
   const until=performance.now()+6000
   while((anim||dirty||refineAt)&&performance.now()<until)await wait()
   const name=(tour?.active?(tour.isC?'C座内部-':'B座大厅-')+tour.label:detail>=0?details[detail][0]:selected||spots[active][0])+(warm?'黄昏':'')
   const pending=capture({renderer,cam,scene,lake,refine,outline:!mask.hidden,drawBoundary,edge:k*960,touch})
   resized=dirty=true
   const blob=await pending,url=URL.createObjectURL(blob)
   const link=document.createElement('a');link.href=url;link.download=name+'-'+k+'K.jpg'
   link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
   status.textContent='已生成 '+link.download
  }catch(error){
   console.error(error);status.textContent='导出失败，请降低输出分辨率后重试。'
  }finally{
   resized=dirty=true;saving=false;$('#save4').disabled=$('#save8').disabled=false
  }
 }
 for(const k of [4,8])$('#save'+k).onclick=()=>savePhoto(k)
 controls.addEventListener('change',moving);
 window.addEventListener('resize',()=>{const oldAspect=cam.aspect;resize();if(!walking&&!tour?.active&&((oldAspect<1)!==(cam.aspect<1)||detail>=0&&Math.abs(oldAspect-cam.aspect)>.28)){if(detail>=0)openDetail(detail,false);else go(active,false)}});resize();go(1,false);caption();renderer.shadowMap.needsUpdate=true;
 if(hallEnabled){
  tour=createHallTour({cam,canvas,keys,moving,
   enter(){
    if(walking)walk(false,false);
    if(index.open)index.close();
    anim=null;controls.enabled=false;keys.clear();canvas.setAttribute('aria-busy','true');
    renderer.shadowMap.needsUpdate=true;
   },
   exit(){controls.enabled=true;keys.clear();renderer.shadowMap.needsUpdate=true},
   campus(){openDetail(tour.isC?15:14,false)}
  });
 }
 // Local reference sheets can open the exact camera without a server.
 function followLink(){
  if(tour&&tour.follow(location.hash))return;
  const entry=/^#(detail|spot|gate|prop)-(\d+)(-dusk)?$/.exec(location.hash);
  if(!entry)return;
  const mode=entry[1],j=Number(entry[2])-1;
  if(j<0||j>=({prop:propViews.length,gate:portals.length,detail:regular,spot:spots.length})[mode])return;
  if(warm!==!!entry[3])$('#sun').click();
  if(mode==='spot')go(j,false);else openDetail(j+(mode==='gate'?regular:mode==='prop'?propStart:0),false)
 }
 followLink();window.addEventListener('hashchange',followLink);
 let ready=false;
 function frame(t){
  const wasJumping=!!anim;
  if(anim)step(t);
  if(tour?.active)tour.update(Math.min(.075,(t-prev)/1000));
  else if(!walking){
   controls.target.y=T.MathUtils.clamp(controls.target.y,0,60);controls.target.x=T.MathUtils.clamp(controls.target.x,-200,2240);controls.target.z=T.MathUtils.clamp(controls.target.z,-200,2060);
   controls.update()
  }else move(t);
  prev=t;
  if(wasJumping&&!anim)refineAt=0;
  if(refineAt&&t>=refineAt){refineAt=0;dirty=true}
  if(dirty){
   const still=!anim&&!refineAt,ratio=still?stillRatio:motionRatio;
   if(resized||ratio!==renderer.getPixelRatio()){
    renderer.setDrawingBufferSize(Math.max(1,innerWidth),Math.max(1,innerHeight),ratio);resized=false
   }
   const indoors=!!tour?.active;
   const near=indoors ? .055 : walking ? .14 : T.MathUtils.clamp(controls.getDistance()*.013,detail>=propStart?.042:.18,45);
   // Fit an entrance in portrait without pulling the eye behind a neighbouring wall.
   const fov=tour?.active?tour.fov:detail>=regular&&!walking?T.MathUtils.clamp(2*Math.atan(.46/cam.aspect)/deg,41,94):41;
   if(Math.abs(cam.near-near)>.01||cam.fov!==fov){cam.near=near;cam.fov=fov;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld();sky.position.copy(cam.position);scene.fog.density=(walking||indoors) ? .00046 : Math.min(.00045,.189/Math.max(1,controls.getDistance()));
   // No lake is in sight from the atrium. Avoid rendering a second, reflected
   // copy of the entire campus for every step along the staircase.
   if(tour)lake.visible=!indoors;
   foliage(cam,level);
   if(updateProps(cam))renderer.shadowMap.needsUpdate=true;
   if(!anim)focusShadows();
   const triangles=still&&level>0&&refine?refine(scene):renderer.render(scene,cam);
   boundary();labels();dirty=false;
   const quality=still?'still':'moving';
   if(canvas.dataset.quality!==quality)canvas.dataset.quality=quality;
   if(still&&canvas.getAttribute('aria-busy')==='true')canvas.setAttribute('aria-busy','false');
   if(!ready){ready=true;load.hidden=true;console.info('Campus ready',count,triangles??renderer.info.render.triangles)}
  }
  requestAnimationFrame(frame)
 }
 frame(performance.now())
}
start().catch(e=>{console.error(e);load.innerHTML="三维场景未能启动，请使用支持 WebGL 2 的新版浏览器。<br><a href='湖畔全景.jpg'>查看静态预览</a>"})
