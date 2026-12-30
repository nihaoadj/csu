import {T,scene,data,layer,walls,rect,eachSegment,inside,rand,pick,map,surface,block,mesh,quad,TAU} from './core.js';
import {crownGeometry,courtyardTrees} from './grove.js';
import {leafMaterial} from './canopy.js';
import {propFootprints,reserveProps} from './prop-layout.js';
import {reserveEntries,forecourts} from './portals.js';
import {avenueTrees} from './north-road.js';
import {cuts,keepTree,replacedRoad} from './west-sites.js';
import {streets,crossing} from './streets.js';
import {courts} from './teaching-court.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
const S=typeof navigator!=='undefined'&&navigator.deviceMemory<=4?4096:8192, side=2048,x0=0,z0=0,scale=S/side,ctx=surface(S),occ=surface(side);
ctx.scale(scale,scale);ctx.translate(-x0,-z0);occ.translate(-x0,-z0);
function paint(c,ps,fill,w=0,closed=false){
 c.beginPath();for(const [x,z]of ps)c.lineTo(x,z);if(closed)c.closePath();
 if(w){c.lineWidth=w;c.strokeStyle=fill;c.lineJoin=c.lineCap='round';c.stroke()}else{c.fillStyle=fill;c.fill()}
}
const avoid=(ps,w=0,closed=false)=>paint(occ,ps,'#fff',w,closed);
export function paving(p,c='#cec8b8',edge=0){
 paint(ctx,p,c,edge,!!edge);avoid(p,edge?edge+2:0,!!edge)
}
const ways=data.roads;
const width=(id,t)=>[382809538,382846121,1026539896,983566663].includes(id)?15:({trunk:14,primary:13,secondary:11,tertiary:9,unclassified:7,residential:7,service:5,footway:3,steps:3,path:2.5,cycleway:3,track:4,pedestrian:4})[t]||4;

// A painted lane stripe was only one terrain texel wide. Keep the 4 m / 5 m
// pattern continuous around bends, with the same edges in WebGL and the GLB.
function laneMarkings(){
 for(const [id,t,bridge,p] of ways){
  if(bridge||width(id,t)<=6||t==='footway')continue;
  let travelled=0;
  eachSegment(p,(x,z,X,Z,len,angle)=>{
   const c=Math.cos(angle),s=Math.sin(angle);
   for(let start=-(travelled%9);start<len;start+=9){
    const a=Math.max(0,start),b=Math.min(len,start+4);
    if(b-a<.02)continue;
    const mid=(a+b)/2,mx=x+mid*c,mz=z+mid*s;
    if((id===382863584||id===382863577)&&mx>978&&mx<1228)continue;
    // The separate zebra crossing in front of the library covers both lanes.
    if(Math.abs(mx-1305)<5.3&&Math.abs(mz-1445.75)<9.2)continue;
    if(crossing(mx,mz)||replacedRoad(id,mx,mz))continue;
    const corners=rect(mx,mz,b-a,.215,angle);
    if(corners.every(([u,v])=>inside(u,v,data.bound)))quad(...corners.map(([u,v])=>[u,.045,v]),'#e5e1cb')
   }
   travelled+=len
  })
 }
}

export function landscape(){
 ctx.fillStyle='#88a482';ctx.fillRect(x0,z0,side,side);
 paint(ctx,data.bound,'#86a35b');
 for(let p of data.parks)paint(ctx,p,pick(['#8eb465','#a2bb72','#91b16b','#aabe74']));
 for(let i=0;i<15000;i++){
  ctx.fillStyle=pick(['#546f3410','#e0de9520','#56764b09','#3573580a']);ctx.beginPath();ctx.ellipse(rand()*side+x0,rand()*side+z0,rand()*30+2,rand()*15+1,rand()*3,0,TAU);ctx.fill()
 }
 for(const [id,,,own,p]of data.buildings){
  if(!own || [1304083515,1253896187,1253896188].includes(id))continue;
  if([1029393717,1029393718,1029410057,1029410058].includes(id)){
   paint(ctx,p,'#b2b78d');paint(ctx,p,'#d4cbaa',.75,true);avoid(p);continue
  }
  paint(ctx,p,'#cac5b7',10,true);paint(ctx,p,'#bbbba8');
  avoid(p,6,true);avoid(p);
 }
 for(const [x,z,w,d]of [[1374,1447,91,166],[1082,1456,218,45],[1368,1429,149,36],[1654,1318,103,110],[539,892,231,169],[1745,1330,58,58],[1973,1320,73,201],[1099,1342,180,46],[1096,1538,74,74]])paving(rect(x,z,w,d));
 paving(rect(585,968,70,22),'#d2ccbd');
 // Open grounds and paved approaches traced against the campus overview.
 paving([[218,909],[452,910],[471,958],[472,1073],[437,1152],[224,1152]],'#cfbfae');
 paving([[225,1167],[434,1167],[424,1197],[225,1195]],'#b7b7a4');
 for(let x=236;x<=418;x+=18){
  paint(ctx,rect(x,1181,5,24),'#85a25d');
  if(x<416)for(let z of [1174,1189])paint(ctx,rect(x+9,z,12,5.6),'#dedaca',.22,true);
 }
 paving([[502,1020],[621,1018],[601,1186],[469,1182],[492,1102]],'#83a958');
 for(let x=510;x<595;x+=16)paint(ctx,rect(x,1102,8,152),'#8eb060');
 // West research grounds and open lawns. No speculative buildings.
 for(const p of [[[434,1268],[645,1271],[635,1436],[455,1433]],[[435,1493],[575,1494],[567,1606],[502,1576]],[[1052,1726],[1190,1748],[1190,1806],[1052,1803]],[[109,371],[188,361],[195,425],[111,435]],[[60,23],[185,28],[187,94],[68,102]]]){
  paving(p,'#9db862');paint(ctx,p,'#e0d8b9',2.3,true)
 }
 for(const p of [[[580,1270],[578,1435]],[[571,1495],[567,1605]],[[106,408],[188,392]],[[414,1347],[437,1432]],[[1047,1774],[1201,1775]],[[299,721],[357,721]],[[258,557],[309,570],[346,593]],[[768,1501],[844,1501],[850,1548],[787,1548],[768,1501]]]){
  paint(ctx,p,'#d8cdb3',2.5);avoid(p,3.5)
 }
 paving(rect(1290,1734,91,11));paving(rect(1305,1758,19,12));
 paving(rect(1414,1796,92,35),'#ded4bf');
 paving(rect(943,1460,38,33),'#d4cbb5');
 forecourts(paving);propFootprints(paving);
 for(let i=0;i<2;i++){
  for(const [id,t,,p]of ways){
   const w=width(id,t),trail=w<4||t=='footway',size=i?w:w+(trail?1.8:3.4);
   paint(ctx,p,i?trail?'#dcd3bf':t=='service'?'#969992':'#767f82':'#d0caba',size);
   if(!i)avoid(p,size+1)
  }
 }
 layer('教学楼庭院');
 courts(paving);
 layer('湖岸与景观');
 paving(rect(1092.4,1320,22,18),'#d4cfc4');
 for(let x=1239;x<1297;x+=13)paint(ctx,rect(x,1459,9,10),'#829d4d');
 for(let z=1335;z<=1525;z+=5){
  for(let x of [1316,1324]){paint(ctx,rect(x,z,7,3),'#dcd4c6',.55,true)}
 }
 paint(ctx,[[1094,1611],[1094,1625],[1113,1633],[1142,1634],[1175,1624],[1206,1605],[1224,1581],[1233,1541],[1230,1506]],'#e0d4bd',3);
 for(const [,p]of data.lakes){
  paint(ctx,p,'#d7cfa9',4,true);paint(ctx,p,'#598f8e');avoid(p,5,true);avoid(p);
  eachSegment([...p,p[0]],(x,z,X,Z,len,r)=>{const midX=(x+X)/2,midZ=(z+Z)/2;
   if(rect(midX,midZ,len+.28,.82,r).every(([u,v])=>inside(u,v,data.bound)))
    block(midX,.05,midZ,len+.28,.72,.82,'#c7c4af',r)})
 }

 // Lake promenade and low seating, represented schematically.
 layer('滨水步道与庭院');
 const promenade=[[1108,1626],[1129,1632],[1152,1629],[1177,1617],[1199,1602],[1216,1575],[1225,1548],[1225,1519]];
 paint(ctx,promenade,'#e2d7bf',3.1);avoid(promenade,4);
 function light(x,z){
  block(x,0,z,.32,.51,.32,'#36494b');
  block(x,.5,z,.125,3.85,.125,'#365057');
  block(x,4.35,z,.42,.68,.42,'#fff3cf');
  block(x,5.03,z,.61,.1,.61,'#394e55');
 }
 // Reflect the paved circulation and planting beds in the east gate photograph.
 for(const [x,z]of [[1785,1315],[1830,1306],[1875,1297],[1920,1288]]){
  for(const k of [-1,1]){
   const a=x+3*k,b=z+19*k;
   if(!inside(a,b,data.bound))continue;
   light(a,b);avoid(rect(a,b,1.8,1.8))
  }
 }
 // Landscaped arcs, forecourt and paths between the two ends of the teaching complex.
 paint(ctx,[[1232,1382],[1269,1373],[1296,1381]],'#dfd9c3',2.3);
 for(let x=1238;x<=1299;x+=16)for(let z of [1330,1432,1480])block(x,.02,z,11,.72,2.35,'#6e923d');
 for(let i=0;i<47000;i++){
  ctx.fillStyle=i%2?'#ffffff09':'#11281009';ctx.beginPath();
  ctx.ellipse(rand()*side+x0,rand()*side+z0,1.4,.75,i*.53,0,TAU);ctx.fill()
 }
}
export function water(){
 const geo=new T.ShapeGeometry(data.lakes.map(([,p])=>new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))));
 const w=new Reflector(geo,{textureWidth:1024,textureHeight:768,multisample:0,clipBias:.00002});
 w.rotation.x=-Math.PI/2;w.position.y=.32;w.material.uniforms.warm={value:0};
 w.material.vertexShader='uniform mat4 textureMatrix; varying vec4 proj; varying vec3 loc; void main(){proj=textureMatrix*vec4(position,1.);loc=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 w.material.fragmentShader=`
 uniform sampler2D tDiffuse; uniform float warm; varying vec4 proj; varying vec3 loc;
 void main(){
 vec2 p=loc.xz;
 vec2 uv=proj.xy/proj.w;
 float s=sin(p.x*1.7+sin(p.y*.45)*2.)*sin(p.y*3.3)+.38*sin(p.x*3.+p.y*7.);
 uv+=vec2(.0007,.0019)*s;
 vec3 ref=texture2D(tDiffuse,uv).rgb;
 float f=pow(1.-abs(normalize(cameraPosition-loc).y),2.);
 float pools=.5+.5*sin(.045*p.x+sin(p.y*.12))*sin(.063*p.y+.7*cos(p.x*.09));
 vec3 dep=mix(mix(vec3(.016,.163,.165),vec3(.024,.245,.184),pools),vec3(.026,.085,.134),warm);
 float breeze=sin(.17*p.y+.25*p.x+sin(.31*p.x))*sin(2.3*p.y+.8*sin(1.1*p.x));
 float ripple=1.-smoothstep(.15,1.6,max(fwidth(p.x),fwidth(p.y)));
 dep+=vec3(.004,.014,.013)*breeze*ripple;
 float wind=sin(p.y*22.+sin(p.x*2.4+p.y*.8)*1.2+sin(p.x*.19)*2.);
 float glint=pow(max(0.,wind*s),6.)*.013*(1.-smoothstep(80.,270.,length(cameraPosition-loc)));
 gl_FragColor=vec4(mix(dep,ref,.145+.67*f)+vec3(.005,.012,.014)*s*ripple+glint,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
 w.frustumCulled=false;scene.add(w);return w
}
export function greenery(){
 reserveEntries(avoid);reserveProps(avoid);streets(width,avoid);
 // The occupancy raster prevents trees growing through roofs, pitches and water.
 const grid=occ.getImageData(0,0,side,side).data, trees=[];
 const fits=(x,z,r)=>{
  if(x<5||x>2042||z<5||z>1900||!inside(x,z,data.bound))return false;
  for(let j=0;j<8;j++)if(!inside(x+4*r*Math.cos(j*TAU/8),z+4*r*Math.sin(j*TAU/8),data.bound))return false;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(grid[((Math.floor(z-z0+a*r))*side+Math.floor(x-x0+b*r))*4+3])return false;
  return true
 };
 // Compare only adjacent cells when avoiding overlapping procedural trees.
 const bins=new Map();
 function crowded(x,z,w){
  const key=Math.floor(x/10)+Math.floor(z/10)*256;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const bin=bins.get(key+i+256*j);
   if(bin&&bin.some(([tx,tz,tw])=>(tx-x)**2+(tz-z)**2<.32*(w+tw)**2))return true
  }
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push([x,z,w]);return false
 }
 const add=(x,z,h,ordered=false)=>{
  if((x>1073&&x<1111&&z>1290&&z<1332)||(x>98&&x<145&&z>213&&z<236)||(x>124&&x<149&&z>272&&z<316)||!fits(x,z,h*.18)||x>553&&x<616&&z>950&&z<1027||x>1272&&x<1312&&z>1678&&z<1748||x>190&&x<215&&z>536&&z<579)return;
  const wide=h*(ordered?.399:.321+rand()*.18);
  if(crowded(x,z,wide))return;
  if(x>1980&&z>1280&&z<1340||x>1262&&x<1304&&z>1545&&z<1599)return;
  trees.push([x,z,h,wide,ordered]);
  if(!keepTree(x,z))return;
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.fillStyle=['#2539251f','#1732222a','#0f301a4a'][j];ctx.arc(x,z,wide*(1.42-.28*j),0,TAU);ctx.fill()
  }
 };
 for (const [id,t,br,p]of ways){
  if(br||width(id,t)<5)continue;
  eachSegment(p,(x,z,X,Z,len,r)=>{
   let step=10.5;
   for(let i=step/2;i<len;i+=step)for(let sign of [-1,1]){
    let d=sign*(width(id,t)*.5+5.1);
    if(rand()>.13)add(x+i*Math.cos(r)-d*Math.sin(r),z+i*Math.sin(r)+d*Math.cos(r),7+rand()*4,true)
   }
  })
 }
 for(let z=1324;z<=1510;z+=9)for(let x of [1236,1292,1330])add(x,z,8+rand()*2,true);
 for(let x=1413;x<=1932;x+=9)for(let s of [-1,1])add(x,1461-(x-1200)*.194+s*13,8+rand()*2,true);
 for (const [,p]of data.lakes)eachSegment(p,(x,z,X,Z,len,r)=>{
  for(let i=0;i<len;i+=11)for(let sign of [-1,1])if(rand()>.52)add(x+i*Math.cos(r)-7*sign*Math.sin(r),z+i*Math.sin(r)+7*sign*Math.cos(r),6+rand()*6)
 });
 for(const [x,z] of [[1183,1606],[1223,1543],[1133,1616],[1031,1613],[1004,1606],[1001,1600],[1232,1562],[1266,1571],[1212,1602],[1257,1591],[1175,1622],[1163,1627],[1176,1632],[1076,1620],[1115,1626],[1250,1610],[1226,1632],[1221,1629],[1242,1603]])add(x,z,8+rand()*4);
 for(let i=0;i<3200;i++){
  let x=rand()*2030,z=rand()*1850;
  if(x>950&&x<1350&&z>1310&&z<1670||x>1680&&x<2010&&z>1230&&z<1400)continue;
  if(!inside(x,z,data.bound))continue;
  const n=3;
  for(let j=0;j<n;j++)add(x+rand()*37-18,z+rand()*36-18,6+rand()*11)
 }
 // Low canopy clusters along planted banks. Keep the lawn in front of D open.
 for(const [id,p] of data.lakes)if(id===382863603){
  eachSegment(p,(x,z,X,Z,len,r)=>{
   if(x>1020&&x<1210&&z<1665||x>1259&&x<1312&&z<1604)return;
   for(let u=1.8;u<len;u+=5)for(const side of [-1,1]){
    const d=side*(3.8+.89*Math.cos(x+u));
    const a=x+u*Math.cos(r)-d*Math.sin(r),b=z+u*Math.sin(r)+d*Math.cos(r);
    if(!(a>1245&&a<1330&&b>1680&&b<1700))add(a,b,2.15+rand()*2.79)
   }
  })
 }
 layer('庭院树池与垂柳');
 courtyardTrees(trees);
 // The tree rows sit on the planted dividers between parking bays in 05-02.
 for(let x=236;x<=416;x+=18)for(const z of [1172,1181,1190]){
  const h=4.4+1.14*Math.sin(x*.31+z*.52);
  trees.push([x,z,h,h*.39,true]);
  ctx.beginPath();ctx.fillStyle='#23362139';ctx.arc(x,z,h*.43,0,TAU);ctx.fill()
 }
 layer('地面与道路');
 laneMarkings();
 const originalCount=trees.length;
 trees.push(...avenueTrees);
 const g=crownGeometry();
 const checkHall=typeof __B_HALL__!=='undefined'&&__B_HALL__;

 const crown=new T.InstancedMesh(g,leafMaterial(),trees.length);
 const stem=new T.InstancedMesh(new T.CylinderGeometry(.16,.29,1,5),new T.MeshLambertMaterial({color:'#745d46'}),trees.length);
 const m=new T.Object3D();
 const palette=['#527f40','#759e46','#4d7847','#7ea144','#316849','#337457','#778d31','#809e36','#3d7345','#527e40','#a4b55b','#64924a','#4e8258','#82a744','#799939','#6d9542','#688b41','#4c7951','#c4ac49'];
 let visible=0;
 trees.forEach(([x,z,h,w,order],i)=>{
  // Preserve the random sequence, including the colour draw, outside the edits.
  if(i<originalCount&&!keepTree(x,z)){for(let k=0;k<5;k++)rand();return}
  const slot=visible++;
  m.position.set(x,h*.27,z);m.scale.set(1,h*.54,1);m.rotation.set(0,0,0);m.updateMatrix();stem.setMatrixAt(slot,m.matrix);
  m.position.y=h*.638;m.scale.set(w*1.046,h*(.392+.047*Math.sin(i*3.3)),w*(.784+rand()*.36));m.rotation.set(rand()*.28,rand()*TAU,rand()*.22);m.updateMatrix();if(checkHall&&x>1018&&x<1190&&z>1397&&z<1443){
   const bounds=new T.Box3(),pt=new T.Vector3();
   for(let j=0;j<g.attributes.position.count;j++)
    bounds.expandByPoint(pt.fromBufferAttribute(g.attributes.position,j).applyMatrix4(m.matrix));
   // Test foliage as well as trunks, independently of the building layer.
   for(const [l,r,a,b] of [[1022.8,1072.16,1401.72,1415.22],[1113.44,1185.8,1401.72,1415.22],
    [1022.8,1072.16,1425.05,1438.6],[1113.44,1182.4,1423.08,1436.65],[1072.16,1076.8,1411.9,1438.6],
    [1076.8,1108.8,1411.9,1432],[1108.8,1113.44,1411.9,1436.65]]){
    if(bounds.max.x>l&&bounds.min.x<r&&bounds.max.z>a&&bounds.min.z<b&&bounds.min.y<5.4&&bounds.max.y>3.05)
     throw Error('Crown overlaps B interior '+[x,z]+JSON.stringify(bounds));
   }
  }
  crown.setMatrixAt(slot,m.matrix);crown.setColorAt(slot,new T.Color(order?pick(palette.slice(0,6)):pick(palette)))
 });
 crown.count=stem.count=visible;
 crown.castShadow=crown.receiveShadow=true;scene.add(crown,stem);
 // Soft edges under buildings, baked into the texture for both outputs.
 for(const [id,,lv,,p] of data.buildings){
  if(!lv||[1253896187,1253896188,1304083515,381902395].includes(id))continue;
  for(const width of [7,4,2])paint(ctx,p,'#3427130b',width,true)
 }
 const mat=new T.MeshStandardMaterial({map:map(ctx,false),roughness:1});
 // The main terrain raster covers 2048 m at 25 cm per texel. Draw the fine
 // pavement joints and lawn grain in world units, faded before aliasing.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*2048.;
   // Reconstruct close verge edges within the range of the neighbouring
   // colours. Keep the mip-filtered sample when viewing the campus from afar.
   vec2 pixel=fwidth(p);
   float closeUp=1.-smoothstep(.14,.6,max(pixel.x,pixel.y));
   if(closeUp>0.){
    vec2 dx=vec2(1./float(textureSize(map,0).x),0.);
    vec3 l=textureLod(map,vMapUv-dx,0.).rgb,r=textureLod(map,vMapUv+dx,0.).rgb;
    vec3 u=textureLod(map,vMapUv-dx.yx,0.).rgb,d=textureLod(map,vMapUv+dx.yx,0.).rgb;
    vec3 lo=min(min(l,r),min(u,d)),hi=max(max(l,r),max(u,d));
    vec3 center=diffuseColor.rgb;
    vec3 sharp=clamp(center+1.4*(center-.25*(l+r+u+d)),min(lo,center),max(hi,center));
    diffuseColor.rgb=mix(center,sharp,closeUp*smoothstep(.04,.19,length(hi-lo)));
   }
   float grass=smoothstep(.018,.075,diffuseColor.g-diffuseColor.r);
   // Two mowing scales and a subtle variation across the individual paving stones.
   vec2 field=mat2(.905,.425,-.425,.905)*p;
   float grassMix=sin(field.x*.065+sin(field.y*.085))*sin(field.y*.061+cos(p.x*.13));
   float mowing=sin(field.x*.66+.46*cos(field.y*.09));
   diffuseColor.rgb*=1.+grass*(.108*grassMix+.047*mowing)*(1.-smoothstep(1.,5.,max(pixel.x,pixel.y)));
   vec2 uv=p/vec2(.96,.64);
   vec2 span=max(fwidth(uv),vec2(.001));
   vec2 edge=abs(fract(uv+.5)-.5);
   vec2 joint=1.-smoothstep(vec2(0.),span+.009,edge);
   float lines=max(joint.x,joint.y);
   float strength=1.-smoothstep(.12,.76,max(span.x,span.y));
   // Fine grain fades when a pixel spans more than one grain cell.
   vec3 m=fract(floor(p.xyx*35.)*vec3(.1031,.1099,.0973));
   m+=dot(m,m.yzx+33.33);
   float noise=fract((m.x+m.y)*m.z)-.5;
   float stone=smoothstep(.26,.45,diffuseColor.r)*(1.-grass);
   float grain=1.-smoothstep(.018,.055,max(pixel.x,pixel.y));
   vec2 cell=floor(uv);
   float shade=fract(52.982*fract(dot(cell,vec2(.06711,.00584))))-.5;
   // Two separate length scales for road aggregate and grass, softened in the distance.
   vec2 gravel=floor(field*vec2(118.,131.));
   vec3 seed=fract(gravel.xyx*vec3(.1031,.1099,.0973));
   seed+=dot(seed,seed.yzx+33.33);
   float fine=(fract((seed.x+seed.y)*seed.z)-.5)*(1.-smoothstep(.003,.012,max(pixel.x,pixel.y)));
   float turf=fract(52.982*fract(dot(floor(field*vec2(79.,19.)),vec2(.06711,.00584))))-.5;
   float road=max(0.,1.-grass-stone);
   diffuseColor.rgb*=1.+grain*(noise*(.115+.245*grass)+grass*turf*.26)+fine*(.19+.32*road+.22*grass)
      +strength*stone*(.097*shade-.28*lines);
  `)
 };
 // The exported ground itself follows the campus polygon, including its narrow notches.
 const outline=data.bound.slice(0,-1);
 paint(ctx,outline,'#ede2bd',3,true);
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
 const bottom=new T.ShapeGeometry(shape);
 for(const path of cuts)shape.holes.push(new T.Path(path.map(([x,z])=>new T.Vector2(x,-z))));
 const top=new T.ShapeGeometry(shape);
 const groundPos=top.attributes.position;
 for(let i=0;i<groundPos.count;i++)top.attributes.uv.setXY(i,groundPos.getX(i)/side,1+groundPos.getY(i)/side);
 const lawn=mesh(top,mat,0,0,0);lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;
 walls(outline,2,-2,'#ebdabb');walls(outline,12,-14,'#51736c');walls(outline,3,-17,'#25495a');
 bottom.rotateX(-Math.PI/2);
 mesh(bottom,new T.MeshLambertMaterial({color:'#25495a',side:T.BackSide}),0,-17,0);
 return visible
}
