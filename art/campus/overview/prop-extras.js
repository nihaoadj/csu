import {T,data} from './core.js'
import {ink,iron,steel,wood,chalk,both} from './prop-kit.js'

// Keep the OSM footprint and the local marker together in each kiosk texture.
export function guide(ctx,w,h,{x,z,place}){
 ctx.fillStyle='#f9f4de';ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#13514d';ctx.fillRect(0,0,w,69)
 ctx.fillStyle='#fffef1';ctx.font='bold 34px Microsoft YaHei';ctx.fillText('潇湘校区   /   导览图',25,37)
 ctx.font='16px Arial';ctx.fillText('CAMPUS GUIDE',607,38)
 ctx.save()
 ctx.fillStyle='#cfe2b9';ctx.fillRect(20,86,462,h-104)
 ctx.beginPath();ctx.rect(20,86,462,h-104);ctx.clip()
 const k=.201,coord=(u,v)=>[45+k*u,251+k*(v-950)]
 function draw(ps,col,width){
  ctx.beginPath(); for(const p of ps)ctx.lineTo(...coord(...p))
  if(width){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
  else{ctx.fillStyle=col;ctx.fill()}
 }
 draw(data.bound,'#f7efd4')
 for(const [,p] of data.lakes)draw(p,'#569fad')
 for(const [,type,,path] of data.roads)if(!['path','footway','steps'].includes(type))draw(path,'#c2af89',2.3)
 for(const [,,,,p] of data.buildings)draw(p,'#486c65')
 draw(data.bound,'#405e55',1.4)
 for(const [i,[a,b]] of [[1364,1424],[1091,1399],[340,1005],[1953,1295]].entries()){
  const [u,v]=coord(a,b)
  if(Math.hypot(a-x,b-z)<130)continue
  ctx.fillStyle='#195658';ctx.beginPath();ctx.arc(u,v,11,0,7);ctx.fill()
  ctx.fillStyle='white';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillText(i+1,u,v+.5)
 }
 for(const [r,col] of [[12,'white'],[9,'#e3522d'],[3,'#fffce7']]){
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(...coord(x,z),r,0,7);ctx.fill()
 }
 ctx.restore()
 ctx.font='bold 24px Microsoft YaHei';ctx.fillStyle='#c5522e';ctx.fillText('●  '+place,500,114,243)
 ctx.fillStyle='#244c47';ctx.font='bold 23px Microsoft YaHei'
 ;['1   图书馆','2   综合教学楼','3   主体育场','4   东门'].forEach((s,i)=>ctx.fillText(s,502,176+i*43))
 ctx.font='15px Arial';ctx.fillText('© OpenStreetMap contributors',500,h-30,251)
 ctx.font='bold 19px Microsoft YaHei';ctx.fillText('↑ 北',417,118)
}
export function vending({box,rod,print,far}){
 const red=0xb74438
 box(ink,[0,.085,0],[1.04,.17,.72],.03)
 box(red,[0,1.03,0],[1.18,1.91,.8],.062)
 box(ink,[-.123,1.162,.408],[.83,1.187,.052],.024)
 box(0x4c7375,[-.123,1.176,.437],[.77,1.112,.01])
 box(0xdef4e9,[-.123,1.704,.473],[.782,.063,.068],0,undefined,'glow')
 if(!far){
  // One atlas wraps all 24 cans and their price strips. The stock, screen
  // and housing use separate surfaces so the clear pane stays in front.
  const label=print([0,0,0],1,1,(c,w,h)=>{
   const names=['橙汁','薄荷','牛乳','苏打','红茶','青柠']
   const palette=['#ef9031','#1cad94','#f0d39f','#3385ba','#b73535','#85af4b']
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const n=(i+(j%2)*3+j)%6
    c.save();c.translate(128*i,192*j)
    c.fillStyle=palette[n];c.fillRect(0,0,128,159)
    c.fillStyle='#fff6da';c.beginPath();c.arc(64,45,25,0,7);c.fill()
    c.fillStyle=palette[(n+1)%6];c.beginPath();c.arc(64,45,14,0,7);c.fill()
    c.fillStyle=n===2?'#765035':'white';c.textAlign='center'
    c.font='bold 32px Microsoft YaHei';c.fillText(names[n],64,98)
    c.font='bold 13px Arial';c.fillText('F R E S H',64,130)
    c.fillStyle='#fff3ce';c.fillRect(0,159,128,33)
    c.font='bold 26px Arial';c.fillStyle='#253c43';c.fillText('¥ '+[4,3,5,3,4,4][n]+'.00',64,176)
    c.restore()
   }
  })
  const p=[],uv=[],ix=[]
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=-.44+i*.126,y=.672+j*.253
   function pair(a,b,u,v1,v2,first){
    const k=p.length/3
    p.push(...a,...b);uv.push((i+u)/6,1-(j+v1)/4,(i+u)/6,1-(j+v2)/4)
    if(!first)ix.push(k-2,k,k+1,k-2,k+1,k-1)
   }
   for(let t=0;t<=12;t++){
    const a=t*.23-1.38,x0=x+.051*Math.sin(a),z=.478+.051*Math.cos(a)
    pair([x0,y+.009,z],[x0,y+.162,z],.02+.96*t/12,.817,.016,!t)
   }
   for(const s of both)pair([x+s*.053,y-.041,.537],[x+s*.053,y-.011,.537],.5+s*.474,.989,.84,s<0)
  }
  label.geometry.dispose()
  label.geometry=new T.BufferGeometry()
  label.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
  label.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  label.geometry.setIndex(ix);label.geometry.computeVertexNormals()
  const screen=print([.42,1.33,.467],.15,.173,(c,w,h)=>{
   c.fillStyle='#153642';c.fillRect(0,0,w,h)
   c.fillStyle='#9ce5cd';c.font='bold 122px Microsoft YaHei';c.textAlign='center'
   c.fillText('请选择',384,200);c.font='bold 177px Arial';c.fillText('¥ 0.00',384,447)
   c.fillStyle='#eaf2eb';c.font='bold 73px Microsoft YaHei';c.fillText('校园卡  /  扫码',384,689)
  },0,false,256)
  screen.material.emissiveMap=screen.material.map;screen.material.emissive.set(0xffffff)
  screen.material.name+='-glow'
  box(0xcfe7e9,[-.122,1.15,.55],[.818,1.13,.006],0,undefined,'glass')
  for(const s of both)box(ink,[-.122+s*.421,1.15,.494],[.034,1.166,.13])
  for(let i=0;i<10;i++)box(ink,[.424,.178+i*.025,.404],[.222,.009,.009])
  box(ink,[.419,.927,.416],[.184,.101,.052],.009)
  box(steel,[.419,.932,.445],[.155,.011,.011])
  print([-.122,.386,.461],.246,.066,(c,w,h)=>{
   c.fillStyle='#374d53';c.fillRect(0,0,w,h);c.fillStyle='white';c.font='bold 142px Microsoft YaHei'
   c.fillText('取 饮 口',95,h*.5)
  },0,false,256)
 }
 const cans=[0xf5ab40,0x5dd5bf,0xffedd2,0x529ad7,0xcc4945,0x77a96e]
 for(let j=0;j<4;j++){
  const y=.672+j*.253
  box(steel,[-.122,y-.026,.474],[.81,.047,.107])
  for(let i=0;i<6;i++){
   const x=-.44+i*.126
   rod(cans[(i+(j%2)*3+j)%6],[x,y,.478],[x,y+.167,.478],.049,.049,10)
   if(!far){
    rod(chalk,[x,y+.166,.478],[x,y+.18,.478],.048,.047,10)
    rod(steel,[x,y,.478],[x,y+.008,.478],.05,.05,12)
   }
  }
 }
 box(ink,[.42,1.23,.423],[.203,.47,.06],.02)
 box(0x70dacf,[.42,1.33,.458],[.155,.18,.013],0,undefined,'glow')
 for(let i=0;i<3;i++)box(steel,[.42,1.174-.048*i,.458],[.136,.022,.015])
 box(ink,[-.122,.356,.412],[.716,.235,.068],.02)
 box(iron,[-.122,.394,.444],[.66,.132,.028])
 print([0,1.868,.405],1.06,.164,(c,w,h)=>{
  c.fillStyle='#a12b2a';c.fillRect(0,0,w,h);c.fillStyle='#fff8da';c.font='bold 77px Microsoft YaHei'
  c.fillText('冷 饮',40,h*.5);c.font='bold 39px Arial';c.fillText('COLD DRINKS',380,h*.53)
 })
}
export function ring({rod,box,loop,curve,put,far,print}){
 const orange=0xf06026
 box(ink,[0,.052,0],[.53,.104,.41],.02)
 rod(iron,[0,.06,0],[0,1.532,0],.062)
 const center=[0,1.014,.114]
 loop(orange,center,.343,.079,[0,0,0])
 for(let j=0;j<4;j++){
  const start=Math.PI*.5*j
  put(chalk,new T.TorusGeometry(.343,.082,far?6:14,6,.34),center,[0,0,start-.17])
  if(far)continue
  const rope=[]
  for(let i=0;i<=8;i++){
   const a=start+Math.PI*i/16,r=.393+.078*Math.sin(Math.PI*i/8)
   rope.push([Math.cos(a)*r,1.014+Math.sin(a)*r,.147])
  }
  curve(0xffdf96,rope,.013)
  if(j<2)for(const s of both)rod(steel,[s*.194,.094,j%2?.14:-.14],[s*.194,.121,j%2?.14:-.14],.02,.016,6)
 }
 for(const s of both){
  rod(ink,[s*.117,1.35,0],[s*.117,1.35,.213],.016)
  rod(ink,[s*.117,1.343,.213],[s*.117,1.417,.213],.016)
 }
 box(orange,[0,1.622,.024],[.79,.23,.099],.017)
 print([0,1.622,.077],.761,.205,(c,w,h)=>{
  c.fillStyle='#db5224';c.fillRect(0,0,w,h);c.fillStyle='white';c.textAlign='center'
  c.font='bold 108px Microsoft YaHei';c.fillText('救 生 圈',384,73)
  c.font='bold 38px Arial';c.fillText('L I F E B U O Y',384,161)
 })
 box(ink,[0,.389,.065],[.636,.194,.086],.012)
 if(!far)print([0,.389,.11],.61,.171,(c,w,h)=>{
  c.fillStyle='#10454f';c.fillRect(0,0,w,h);c.fillStyle='#ffe8ad';c.textAlign='center'
  c.font='bold 71px Microsoft YaHei';c.fillText('水 深 危 险',384,62)
  c.fillStyle='white';c.font='51px Microsoft YaHei';c.fillText('请勿翻越护栏',384,151)
 },0,false,512)
}
// A sketch of the twin arches and a ruled notebook spread, laid flat in
// table coordinates. The fold, paper edges and the elastic are geometry.
function sketch(c,w,h){
 c.fillStyle='#fff9e8';c.fillRect(0,0,w,h)
 c.lineWidth=1;c.strokeStyle='#b6cbd5';c.beginPath()
 for(let y=88;y<h-15;y+=23){c.moveTo(409,y);c.lineTo(749,y)}
 c.stroke()
 c.fillStyle='#145462';c.font='bold 28px Microsoft YaHei'
 c.fillText('玉带湖畔',27,42);c.fillText('桥梁速写',410,42)
 c.font='bold 16px Arial';c.fillText('XIAOXIANG    /    01',202,45)
 c.fillStyle='#d8ebe1';c.fillRect(25,97,332,211)
 c.fillStyle='#88bdc2';c.fillRect(25,227,332,81)
 c.lineWidth=3;c.strokeStyle='#254858'
 for(const [x,r] of [[50,24],[92,30],[153,25],[296,34],[330,23]]){
  c.fillStyle='#769579';c.beginPath();c.arc(x,185-r,r,0,7);c.fill()
  c.fillStyle='#5c6650';c.fillRect(x-1,180,3,28)
 }
 c.beginPath();c.moveTo(25,197);c.lineTo(67,182);c.lineTo(317,182);c.lineTo(357,197);c.lineTo(357,241)
 for(const x of [268,113]){c.lineTo(x+70,241);c.bezierCurveTo(x+48,183,x-48,183,x-70,241)}
 c.lineTo(25,241);c.closePath();c.fillStyle='#dcc294';c.fill();c.stroke()
 c.beginPath()
 for(let x=68;x<320;x+=18){c.moveTo(x,182);c.lineTo(x,168)}
 c.moveTo(68,168);c.lineTo(317,168);c.stroke()
 c.lineWidth=2;c.strokeStyle='#fff6d2';c.beginPath()
 for(let j=0;j<21;j++){const x=34+(j*67)%272,y=248+(j*43)%53;c.moveTo(x,y);c.lineTo(x+39,y)}
 c.stroke()
 c.font='italic 20px Georgia';c.fillStyle='#476673';c.fillText('Yudai Lake    /    field notes',27,350)
 c.font='23px KaiTi,serif'
 ;['拱桥立面 · 观察记录','01    石拱与桥面高差','02    水面倒影','03    栏杆与岸线'].forEach((s,i)=>c.fillText(s,414,77+46*i))
 c.strokeStyle='#aa5139';c.beginPath()
 c.moveTo(434,348);c.quadraticCurveTo(574,194,716,348);c.lineTo(434,348)
 c.moveTo(574,267);c.lineTo(574,359);c.stroke()
 c.fillStyle='#a44134';c.font='italic 21px Georgia';c.fillText('h',583,303);c.fillText('L',565,373)
 c.fillStyle='#ae835631';c.fillRect(379,0,10,h)
}
export function study({box,rod,curve,far,print,loop},style){
 for(const s of both){
  for(const t of both){
   rod(iron,[s*.66,.026,t*.55],[s*.66,.774,-t*.23],.046)
   box(ink,[s*.66,.019,t*.55],[.147,.038,.148],.009)
   if(!far)for(const y of [.385,.631])
    rod(steel,[s*.68,y,t*(.55-(y-.026)*1.043)],[s*.716,y,t*(.55-(y-.026)*1.043)],.017,.013,6)
  }
  box(iron,[s*.66,.382,0],[.076,.071,1.83])
  for(let j=0;j<3;j++)box(wood[j],[0,.459,s*(.627+j*.105)],[1.94,.083,.097],.009)
 }
 for(let i=-3;i<=3;i++){
  box(wood[(i+3)&3],[0,.787,i*.113],[1.94,.078,.105],.01)
  if(!far)for(const s of both)rod(steel,[s*.66,.824,i*.113],[s*.66,.829,i*.113],.009,.008,8)
 }
 const a=style===0?-.57:.51
 for(let i=0;i<(style===2?3:2);i++){
  const x=a+i*.016,y=.842+i*.034,z=-.104+i*.033,r=.18-i*.29
  box([0x2d666f,0xd69840,0x89382f][i],[x,y,z],[.242,.032,.301],.004,[0,r,0])
  box(chalk,[x,y,z],[.243,.023,.302],0,[0,r,0])
  if(!far&&i===(style===2?2:1))print([x,y+.0166,z],.222,.284,(c,w,h)=>{
   c.fillStyle=i===2?'#843431':'#d69439';c.fillRect(0,0,w,h)
   c.strokeStyle='#ffebae';c.lineWidth=5;c.strokeRect(39,46,690,h-92)
   c.fillStyle='#fff8da';c.textAlign='center';c.font='bold 99px Microsoft YaHei'
   c.fillText(i===2?'建筑手记':'校园笔记',384,302)
   c.font='38px Arial';c.fillText('N O T E B O O K',384,412)
   c.fillRect(237,679,294,5)
  },r,true,256)
 }
 if(style!==1){
  const x=style===2?-.15:.002
  box(ink,[x,.832,.084],[.478,.011,.285],.003)
  box(chalk,[x,.849,.084],[.467,.023,.276],.003)
  if(!far){
   print([x,.861,.084],.466,.272,sketch,0,true)
   for(let i=0;i<12;i++)loop(ink,[x,.856,-.037+i*.022],.011,.0016)
   box(0xb23d2c,[x+.07,.841,.241],[.013,.001,.05])
   rod(0xf7ab36,[x+.259,.832,.211],[x+.329,.832,.041],.006,.006,6)
   rod(0xeac798,[x+.329,.832,.041],[x+.336,.832,.023],.006,.001,6)
   rod(0x363c4a,[x+.334,.832,.027],[x+.337,.832,.021],.002,.0005,6)
   box(0x285d64,[x-.076,.854,-.19],[.289,.058,.087],.022)
   box(0xe9ba68,[x-.076,.883,-.19],[.252,.004,.005])
  }
 }
 const x=[.443,-.47,-.597][style],z=style===0?-.126:.03
 rod([0xae4230,0x154a68,0x588671][style],[x,.826,z],[x,1.045,z],.05,.047,24)
 rod(steel,[x,1.045,z],[x,1.104,z],.049,.047,24)
 if(!far){
  for(const h of [.837,1.038,1.061])rod(ink,[x,h,z],[x,h+.006,z],.05,.05,24)
  curve(ink,[[x+.04,1.039,z],[x+.106,1.01,z],[x+.105,.937,z],[x+.043,.925,z]],.009)
  if(style!==2){
   const dx=style===0?.75:-.15
   box(0x244654,[dx,1.024,-.136],[.319,.395,.186],.08)
   box(0x315868,[dx,1.013,-.081],[.303,.346,.148],.067)
   box(0xa26736,[dx,.924,.006],[.271,.158,.069],.032)
   box(0xe3a75c,[dx,.96,.043],[.237,.008,.006])
   for(const s of both)curve(0x172b35,[[dx+s*.117,.861,-.19],[dx+s*.123,1.11,-.316],[dx+s*.078,1.166,-.193]],.023)
   curve(ink,[[dx-.054,1.184,-.147],[dx,1.263,-.144],[dx+.054,1.184,-.147]],.011)
   box(0xecc391,[dx,1.1,-.003],[.076,.035,.006],.003)
  }
 }
}
export function balls({box,rod,rock,loop,far}){
 for(const a of both)for(const b of both){
  rod(iron,[.66*a,.084,.263*b],[.66*a,1.01,.263*b],.026)
  loop(ink,[.66*a,.071,.263*b],.05,.021,[0,0,0])
 }
 if(!far){
  for(const s of both){
   rod(steel,[s*.66,.071,-.28],[s*.66,.071,.28],.013)
   rod(iron,[s*.66,1.012,-.262],[s*.66,1.012,.262],.022)
   rod(ink,[s*.66,1.012,-.136],[s*.66,1.012,.136],.032)
  }
 }
 for(let j=0;j<3;j++){
  const y=.18+.321*j
  for(const s of both){
   rod(steel,[-.66,y,.09*s],[.66,y,.09*s],.018)
   rod(iron,[s*.66,y,-.261],[s*.66,y,.261],.023)
   rod(iron,[-.66,y+.16,.259*s],[.66,y+.16,.259*s],.02)
  }
  for(let i=-2;i<=2;i++){
   if(j===2&&i===2)continue
   const p=[i*.249,y+.106,0]
   rock((i+j)%3?0xd96a2e:0xb75025,p,[.121,.121,.121],far?0:2)
   if(!far)for(const a of [0,1.57])loop(0x47271b,p,.119,.004,[a,i*.39+j,0])
  }
 }
}
