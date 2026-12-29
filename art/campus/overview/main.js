import {T,scene,v,rand,TAU,data,inside,finish,mesh} from './core.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {landscape,bridgework,water,greenery} from './land.js';
import {buildings} from './architecture.js';
import {sports} from './athletics.js';
const $=s=>document.querySelector(s), canvas=$('#scene'),load=$('#loading');
async function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 const cam=new T.PerspectiveCamera(41,innerWidth/innerHeight,.7,14500);
 const controls=new OrbitControls(cam,canvas);
 controls.maxPolarAngle=Math.PI*.492;controls.minPolarAngle=.025;controls.minDistance=8;controls.maxDistance=7750;controls.screenSpacePanning=false;controls.zoomToCursor=true;controls.enableDamping=true;controls.dampingFactor=.13;
 const ambient=new T.HemisphereLight('#e5f3ff','#bdb9a1',1.50),sun=new T.DirectionalLight('#fff4dd',2.55);
 sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-1450,right:1450,top:1400,bottom:-1400,near:25,far:6100});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00010;sun.shadow.normalBias=.46;sun.shadow.radius=1.45;
 sun.target.position.set(1020,0,995);sun.position.set(-460,2320,2220);
 scene.add(ambient,sun,sun.target);
 scene.fog=new T.FogExp2('#d6e6e8',.000355);
 scene.background=new T.Color('#dae9ef');
 const sky=mesh(new T.SphereGeometry(10000,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:0}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float warm;void main(){vec3 d=normalize(dir);float h=pow(clamp(d.y*1.9,0.,1.),.62);vec3 c=mix(mix(vec3(.76,.86,.89),vec3(.18,.54,.93),h),mix(vec3(1.,.54,.28),vec3(.22,.27,.5),h),warm);float s=max(dot(d,normalize(vec3(-1.,.26,.34))),0.);c+=.35*pow(s,13.)+warm*(1.8*pow(s,740.)+.25*pow(s,24.));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}),1000,0,950);
 landscape();sports();buildings();bridgework();finish();let count=greenery();const lake=water();
 finish();
 // A neutral display surface outside the cut line, excluded from the GLB.
 const backdrop=new T.MeshLambertMaterial({color:'#536f79'});
 backdrop.onBeforeCompile=shader=>{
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
 const tabletop=mesh(new T.PlaneGeometry(27000,27000),backdrop,1000,-17.3,940);
 tabletop.rotation.x=-Math.PI/2;tabletop.receiveShadow=true;
 // The overview follows the same OSM ring as the reference map.
 const mask=$('#boundary'),pen=mask.getContext('2d');
 const outline=data.bound.map(([x,z])=>v(x,0,z)),projected=v(0,0,0);
 function boundary(){
  const strength=walking?0:T.MathUtils.smoothstep(controls.getDistance(),1200,2190)*T.MathUtils.smoothstep(cam.position.y,680,1510);
  document.body.classList.toggle('overview',strength>.5);
  if(strength<.01){mask.hidden=true;return}
  mask.hidden=false;pen.clearRect(0,0,innerWidth,innerHeight);
  pen.beginPath();
  for(const p of outline){
   const q=projected.copy(p).project(cam);
   if(q.z>1||q.z<0){mask.hidden=true;return}
   pen.lineTo((q.x+1)*innerWidth*.5,(1-q.y)*innerHeight*.5)
  }
  pen.closePath();
  pen.lineJoin='round';pen.globalAlpha=strength;
  pen.lineWidth=5.5;pen.strokeStyle='#14394280';pen.stroke();
  pen.lineWidth=2.5;pen.strokeStyle='#ffe39c';pen.stroke();
  pen.rect(-2,-2,innerWidth+4,innerHeight+4);
  pen.fillStyle='#153a4755';pen.fill('evenodd')
 }
 const spots=[
 ['湖畔全景',1190,7,1480,690,23,14],
 ['全校鸟瞰',838,2,1250,2540,51,-29],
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
 let selected='',walking=false,active=0,anim=null,show=true,warm=false,dirty=true,hide=false;
 const deg=Math.PI/180,delta=new T.Spherical();
 const caption=()=>{$('#hint').textContent=walking?'WASD 移动　·　拖动环顾　·　Shift 加速　·　Esc 返回':matchMedia('(pointer:coarse)').matches?'单指旋转　·　双指缩放与平移':'左键旋转　·　右键平移　·　滚轮缩放　·　双击移近'};
 const buttons=spots.map(([n],i)=>{const b=document.createElement('button');b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><b>'+n+'</b>';b.onclick=()=>go(i);$('.nav').append(b);return b});
 const anchors=[['图书馆',1380,41,1436,3],['综合教学楼',1090,32,1410,4],['主体育场',357,30,1020,6],['体育馆',578,31,880,6],['东门',1980,13,1310,2],['毓秀楼',144,28,495,7],['信息楼',1290,23,1770,9],['校史馆',1666,25,1316,2],['商学院',1826,36,1398,2],['D 座',1140,15,1571,4],['中南讲堂',1388,17,1498,3],['求真桥',1560,3,1400,2],['笃行桥',1376,3,1565,0],['地信楼',123,29,181,7],['金贵楼',105,28,285,7],['北侧田径场',230,2,620,11],['A 座',1095,24,1345,4],['艺术楼',1560,28,1554,5],['B 座',1140,27,1410,4],['C 座',1150,32,1493,4],['外语网络楼',826,26,1378,8],['工程训练中心',848,20,1687,5],['机电楼',969,24,1749,5],['轻合金研究院',301,13,1285,10],['综合实验楼',935,18,1363,8],['餐饮楼',935,16,1540,8],['室外球场',292,3,790,11],['化学化工学院',1608,23,1668,5],['物理学院',1529,23,1713,5],['数学与统计学院',1552,18,1810,5],['有容桥',880,3,1572,8],['致知桥',1095,3,1640,4],['唯美桥',1620,3,1444,2],['玉带湖',1235,1,1640,0],['天鹅湖',1292,1,1521,3]];
 anchors.push(['地信楼东翼',151,15,149,7],['工程训练中心B栋',862,14,1773,5],['西侧厂房',353,16,1390,10],['羽毛球场',316,2,876,11],['网球场',258,2,726,11]);
 // Direct navigation to individual landmarks, independent of label visibility.
 const index=document.querySelector('#index');
 function focusLandmark([txt,x,y,z,i]){
  if(walking)walk(false,false);
  if(index.open)index.close();selected=txt;
  active=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const angle=({'金贵楼':74,'地信楼':22,'毓秀楼':25,'信息楼':-164,'图书馆':-60,'东门':74,'体育馆':-144,'商学院':110,'A 座':174,'西侧厂房':67})[txt]??27;
  const range=(txt.includes('体育')||txt.includes('教学')||txt.includes('田径')?370:txt.includes('桥')?180:245)*Math.max(1,1.07/cam.aspect);
  jump(v(x,Math.max(1,y*.32),z),range,53*deg,angle*deg);
  buttons[i].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})
 }
 for(const [name,ids] of [['教学与图书馆',[3,4,8]],['东门与湖区',[0,2]],['南侧院楼',[5,9]],['体育区与西侧科研区',[6,10,11]],['西北院楼',[7]]]){
  const row=document.createElement('section'),heading=document.createElement('h3');
  heading.textContent=name;row.append(heading);
  for(const a of anchors.filter(a=>ids.includes(a[4]))){
   const b=document.createElement('button');b.textContent=a[0];b.onclick=()=>focusLandmark(a);row.append(b)
  }
  index.querySelector('article').append(row)
 }
 $('#find').onclick=()=>{keys.clear();index.showModal();index.scrollTop=0};
 $('#closeIndex').onclick=()=>index.close();
 const marks=anchors.map(([txt,x,y,z,i])=>{const el=document.createElement('button');el.textContent=txt;el.onclick=()=>focusLandmark([txt,x,y,z,i]);$('#marks').append(el);return {el,p:v(x,y,z),i,txt}});
 function labels(){
  const used=[];
  const dist=controls.getDistance();
  for(let {el,p,txt,i} of (!selected?marks:[...marks].sort((a,b)=>Number(b.txt===selected)-Number(a.txt===selected)))){
   let q=p.clone().project(cam),x=(q.x+1)*innerWidth/2,y=(1-q.y)*innerHeight/2-21;
   const small=innerWidth<690;
   let off=!show||walking||q.z>1||q.z<0||x<(small?40:64)||x>innerWidth-(small?48:72)||y<(small?169:123)||y>innerHeight-167||cam.position.distanceTo(p)>dist*1.72+100||used.some(([a,b])=>Math.abs(a-x)<(small?76:94)&&Math.abs(b-y)<(small?40:52));
   if(txt!==selected&&((txt==='综合教学楼'&&dist<500)||(dist>950&&anchors.findIndex(a=>a[0]===txt)>6&&(innerWidth<1200||!['校史馆','地信楼','北侧田径场','工程训练中心','艺术楼','外语网络楼','轻合金研究院','室外球场'].includes(txt)))))off=true;
   el.hidden=off;
   if(!off){el.style.left=x+'px';el.style.top=y+'px';used.push([x,y])}
  }
  $('#north').style.transform='rotate('+(controls.getAzimuthalAngle())+'rad)'
 }
 function jump(target,r,phi,theta,smooth=true){
  const a=new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target));
  theta=a.theta+Math.atan2(Math.sin(theta-a.theta),Math.cos(theta-a.theta));
  anim={a,b:new T.Spherical(r,phi,theta),from:controls.target.clone(),target,start:performance.now(),duration:smooth?940:0};dirty=true
 }
 function go(i,smooth=true){
  selected='';
  if(walking)walk(false,false);
  active=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const [n,x,y,z,r,p,h]=spots[i];
  const factor=i===1?Math.max(1,1.33/cam.aspect):Math.min(2.7,Math.max(1,1.31/cam.aspect));
  if(i===1&&cam.aspect<1.25)jump(v(996,2,990),Math.min(7700,Math.max(3750,3110/cam.aspect)),19*deg,0,smooth);
  else jump(v(x,y,z),r*factor,(90-p)*deg,h*deg,smooth);
  if(smooth||innerWidth<1000)buttons[i].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})
 }
 function step(t){
  const {a,b,from,target,start,duration}=anim,f=duration?Math.max(0,Math.min(1,(t-start)/duration)):1,s=f*f*(3-2*f);
  controls.target.lerpVectors(from,target,s);
  delta.set(a.radius*(1-s)+b.radius*s+Math.sin(Math.PI*s)*Math.min(330,from.distanceTo(target)*.22),a.phi*(1-s)+b.phi*s,a.theta*(1-s)+b.theta*s);
  cam.position.setFromSpherical(delta).add(controls.target);cam.lookAt(controls.target);dirty=true;if(f===1)anim=null
 }
 const keys=new Set();let yaw=0,pitch=0,drag=null,prev=performance.now();
 function walk(on,restore=true){
  walking=on;anim=null;controls.enabled=!on;document.body.classList.toggle('walk',on);$('#walk').textContent=on?'返回鸟瞰':'漫游';caption();keys.clear();
  if(on){
   const [x,z,a]=[[1251,1447,1.56],[1251,1447,1.56],[2021,1312,-1.57],[1251,1447,1.56],[1095,1651,0],[1292,1692,3.14],[582,1016,.03],[201,572,-.62],[838,1440,-.5],[1307,1717,3.14],[389,1322,-1.18],[391,825,-1.27]][active];
   cam.position.set(x,2.15,z);yaw=a;pitch=[.168,.168,.09,.168,.1,.19,.225,.13,.18,.15,.1,.09][active]
  }else if(restore)go(active,false);
  dirty=true
 }
 function move(t){
  const d=Math.min(.07,(t-prev)/1000)*(keys.has('ShiftLeft')?40:12);
  const a=(+keys.has('KeyW')-keys.has('KeyS'))*d,b=(+keys.has('KeyD')-keys.has('KeyA'))*d;
  yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*d*.12;
  const x=cam.position.x+a*Math.sin(yaw)+b*Math.cos(yaw),z=cam.position.z-a*Math.cos(yaw)+b*Math.sin(yaw);
  if(inside(x,z,data.bound)){cam.position.x=x;cam.position.z=z}
  cam.rotation.order='YXZ';cam.rotation.set(pitch,-yaw,0);dirty=true
 }
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
  keys.add(e.code);if(e.repeat)return;
  if(e.key==='Escape'&&walking)walk(false);
  const i='1234567890-='.indexOf(e.key);if(i>=0&&!e.ctrlKey&&!e.metaKey&&!e.altKey)go(i);
  if(e.code==='KeyH'){hide=!hide;document.querySelectorAll('#marks,header,#tools,.nav,.rail,#hint,#veil,footer').forEach(x=>x.classList.toggle('hidden',hide))}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();drag=null});
 canvas.addEventListener('pointerdown',e=>{anim=null;if(walking){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}});
 canvas.addEventListener('pointermove',e=>{if(walking&&drag){yaw+=(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.36,1.36);drag=[e.clientX,e.clientY]}});
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.addEventListener('wheel',()=>{anim=null},{passive:true});
 canvas.ondblclick=e=>{
  if(walking)return;const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  let pt=ray.ray.intersectPlane(new T.Plane(v(0,1,0),0),v(0,0,0));if(pt&&inside(pt.x,pt.z,data.bound))jump(pt,Math.max(35,controls.getDistance()*.48),controls.getPolarAngle(),controls.getAzimuthalAngle())
 };
 $('#plus').onclick=()=>{controls.dollyIn(.74);dirty=true};$('#minus').onclick=()=>{controls.dollyOut(.74);dirty=true};
 $('#north').onclick=()=>jump(controls.target.clone(),controls.getDistance(),controls.getPolarAngle(),0);
 $('#reset').onclick=()=>go(1);$('#walk').onclick=()=>walk(!walking);
 $('#labels').onclick=()=>{show=!show;$('#labels').setAttribute('aria-pressed',String(show));dirty=true};
 $('#sun').onclick=()=>{
  warm=!warm;$('#sun').textContent=warm?'切换日间':'切换黄昏';
  ambient.color.set(warm?'#ffd6bb':'#e5f3ff');ambient.intensity=warm?1.12:1.50;
  sun.position.set(...(warm?[-1220,950,1840]:[-460,2320,2220]));sun.color.set(warm?'#ffc087':'#fff4dd');sun.intensity=warm?2.95:2.55;
  scene.fog.color.set(warm?'#ffccab':'#d6e6e8');sky.material.uniforms.warm.value=lake.material.uniforms.warm.value=+warm;
  renderer.shadowMap.needsUpdate=true;dirty=true
 };
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 $('#info').onclick=()=>{keys.clear();$('#guide').showModal()};$('#close').onclick=()=>$('#guide').close();
 function resize(){const px=Math.min(2,devicePixelRatio); mask.width=innerWidth*px;mask.height=innerHeight*px;pen.setTransform(px,0,0,px,0,0);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(3400000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);dirty=true}
 controls.addEventListener('change',()=>dirty=true);
 window.addEventListener('resize',()=>{const wasPortrait=cam.aspect<1;resize();if(!walking&&wasPortrait!==(cam.aspect<1))go(active,false)});resize();go(1,false);caption();renderer.shadowMap.needsUpdate=true;
 let ready=false;
 function frame(t){
  if(anim)step(t);
  if(!walking){
   controls.target.y=T.MathUtils.clamp(controls.target.y,0,60);controls.target.x=T.MathUtils.clamp(controls.target.x,-200,2240);controls.target.z=T.MathUtils.clamp(controls.target.z,-200,2060);
   controls.update()
  }else move(t);
  prev=t;
  if(dirty){
   const near=walking?.14:T.MathUtils.clamp(controls.getDistance()*.013,.18,45);
   if(Math.abs(cam.near-near)>.01){cam.near=near;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld();sky.position.copy(cam.position);scene.fog.density=walking?.00052:Math.min(.00053, .375/Math.max(1,controls.getDistance()));
   renderer.render(scene,cam);boundary();labels();dirty=false;
   if(!ready){ready=true;load.hidden=true;console.info('Campus ready',count,renderer.info.render.triangles)}
  }
  requestAnimationFrame(frame)
 }
 frame(performance.now())
}
start().catch(e=>{console.error(e);load.innerHTML="三维场景未能启动，请使用支持 WebGL 2 的新版浏览器。<br><a href='湖畔全景.jpg'>查看静态预览</a>"})
