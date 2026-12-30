import {T} from './core.js'
import {ink,steel,chalk,both} from './prop-kit.js'

const black=0x222934,rubber=0x24252c,chrome=0xc4d2d4,amber=0xffa222,red=0xc92f27
const colours=[0xe6e1d3,0x489699,0x273748,0xe99a35,0xc44943,0xa6c9b8,0x91b7d1,0xf1d3c6]
// Each section is [height, half-width, half-length, centre Z]. The front
// apron, saddle and tail fairing have distinct profiles along the wheelbase.
function shell(rings,n){
 const p=[],ix=[],signed=x=>Math.sign(x)*Math.abs(x)**.66
 for(const [j,[y,w,d,z]] of rings.entries())for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n
  p.push(signed(Math.cos(a))*w,y,z+signed(Math.sin(a))*d)
  const t=j*n+i,u=j*n+(i+1)%n
  if(j)ix.push(t-n,t,u,u,u-n,t-n)
 }
 const end=(rings.length-1)*n
 for(let i=1;i<n-1;i++)ix.push(0,i,i+1,end,end+i+1,end+i)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
export function scooter({far,put,box,rod,curve,loop},style){
 const paint=colours[style],trunk=[0,2,6].includes(style),basket=[1,4,5].includes(style)
 const seat=[0,1,5,7].includes(style)?0x694237:rubber
 const body=(color,rings)=>put(color,shell(rings,far?8:32),[0,0,0])
 for(const z of [-.555,.555]){
  const hub=[0,.236,z],axis=[0,Math.PI/2,0]
  loop(rubber,hub,.191,.045,axis)
  rod(steel,[-.029,.236,z],[.029,.236,z],.153,.153,far?8:20)
  if(far)continue
  loop(chrome,hub,.154,.009,axis)
  // Two offset rows of chevron tread on the near tyre.
  for(let j=0;j<44;j++){
   const a=j*Math.PI/22
   for(const s of both)box(0x33343a,[.016*s,.236+.232*Math.cos(a),z+.232*Math.sin(a)],[.033,.007,.009],0,[a,.41*s,0])
  }
  for(const s of both){
   rod(ink,[.028*s,.236,z],[.035*s,.236,z],.142,.142,18)
   rod(steel,[.034*s,.236,z],[.06*s,.236,z],z<0?.108:.067,z<0?.108:.067,18)
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    rod(steel,[s*.036,.236,z],[s*.036,.236+.145*Math.cos(a),z+.145*Math.sin(a)],.014,.009,5)
   }
   if(z>0){
    loop(0x9ba5a4,[.049*s,.236,z],.105,.012,axis)
    box(0xaf4833,[s*.053,.272,z-.096],[.025,.091,.041],.008,[.3,0,0])
   }
   rod(black,[.059*s,.236,z],[.082*s,.236,z],.036,.027,8)
  }
  // Curved mudguard following the upper edge of the tyre.
  for(let j=-5;j<=5;j++){
   const a=j*.21
   box(z>0?paint:ink,[0,.236+.266*Math.cos(a),z+.266*Math.sin(a)],[.137,.015,.061],0,[a,0,0])
  }
 }
 box(black,[0,.203,.045],[.358,.137,.63],.045)
 box(paint,[0,.211,.057],[.37,.077,.627],.025)
 box(black,[0,.281,.055],[.358,.03,.62],.01)
 body(paint,[[.18,.125,.122,-.206],[.32,.173,.158,-.212],[.495,.189,.308,-.364],
  [.572,.207,.353,-.401],[.66,.186,.349,-.394],[.685,.141,.29,-.369]])
 body(seat,[[.668,.158,.32,-.37],[.701,.183,.334,-.37],[.76,.169,.333,-.37],[.791,.133,.287,-.391]])
 body(paint,[[.191,.17,.059,.336],[.32,.181,.069,.369],[.477,.201,.077,.418],
  [.584,.192,.102,.455],[.782,.179,.082,.413],[.907,.082,.069,.389]])
 for(const s of both){
  rod(ink,[s*.069,.236,.555],[s*.069,.636,.438],.028,.023)
  rod(ink,[s*.075,.236,-.555],[s*.1,.28,-.221],.037,.041)
 }
 rod(black,[0,.852,.399],[0,1.016,.346],.035)
 rod(ink,[-.32,1.022,.339],[.32,1.022,.339],.018)
 box(paint,[0,1.013,.387],[.329,.168,.216],.074)
 const beam=0xd6e2de
 if(style===2||style===4||style===6){
  box(black,[0,1.023,.492],[.232,.109,.053],.021)
  box(chrome,[0,1.023,.521],[.222,.093,.021],.015)
  box(beam,[0,1.023,.535],[.203,.076,.012],.006)
  if(!far)for(const s of both)box(chalk,[0,1.023+s*.019,.542],[.173,.012,.004])
 }else{
 rod(black,[0,1.025,.477],[0,1.025,.528],.094,.088,24)
 rod(chrome,[0,1.025,.525],[0,1.025,.538],.082,.081,24)
 rod(beam,[0,1.025,.535],[0,1.025,.547],.071,.069,24)
 if(!far){
  loop(chalk,[0,1.025,.548],.06,.006)
  box(chalk,[0,1.025,.548],[.089,.014,.005])
 }
 }
 box(red,[0,.593,-.755],[.235,.059,.024],.011)
 if(trunk){
  box(ink,[0,.776,-.819],[.294,.042,.25],.015)
  box(black,[0,.873,-.818],[.385,.193,.291],.061)
  box(paint,[0,.97,-.818],[.395,.079,.303],.036)
  box(red,[0,.931,-.966],[.259,.037,.014],.006)
 }else{
  for(const s of both)rod(chrome,[.101*s,.576,-.649],[.101*s,.878,-.746],.014)
  box(seat,[0,.866,-.735],[.275,.135,.074],.036)
 }
 if(basket){
  box(black,[0,.644,.684],[.348,.028,.232])
  if(far)box(ink,[0,.749,.684],[.343,.191,.229])
  else for(const s of both){
   rod(ink,[s*.112,.628,.47],[s*.112,.63,.777],.014)
   for(const h of [.719,.826]){
    box(black,[0,h,.684+s*.133],[.38,.016,.015])
    box(black,[s*.19,h,.684],[.016,.016,.278])
   }
   for(let i=-4;i<=4;i++){
    rod(ink,[i*.042,.64,.684+s*.112],[i*.047,.822,.684+s*.133],.004,.004,4)
    if(Math.abs(i)<4)rod(ink,[s*.172,.64,.684+i*.036],[s*.19,.822,.684+i*.044],.004,.004,4)
   }
  }
 }
 if(far)return
 if(style===7||style===3||style===2){
  // Half helmet with a contrasting rim, raised visor and two hinge caps.
  const dome=(col,w,h,d)=>put(col,new T.SphereGeometry(1,22,10,0,2*Math.PI,0,1.61).scale(w,h,d),[0,.813,-.448])
  dome(black,.148,.166,.172)
  dome(style===3?chalk:0xe2ab3c,.145,.182,.166)
  box(black,[0,.81,-.45],[.286,.043,.305],.016)
  put(0x3c6973,new T.SphereGeometry(1,16,5,-.99,1.98,.47,1.01).scale(.158,.202,.189),[0,.808,-.448])
  for(const s of both)rod(chrome,[s*.137,.871,-.43],[s*.149,.871,-.43],.019)
 }
 for(const s of both){
  if(trunk)rod(black,[s*.128,.577,-.57],[s*.128,.766,-.862],.022)
  for(let j=0;j<3;j++)box(ink,[s*.206,.556,-.252-j*.048],[.012,.018,.033],.003)
  rod(chrome,[s*.188,.528,-.421],[s*.168,.58,-.685],.01)
  rod(black,[s*.209,1.022,.339],[s*.338,1.022,.339],.022,.024)
  for(let k=0;k<7;k++)rod(0x3b4349,[s*(.236+k*.013),1.022,.339],[s*(.241+k*.013),1.022,.339],.025,.025,10)
  rod(chrome,[s*.331,1.022,.339],[s*.341,1.022,.339],.025,.022,12)
  curve(black,[[s*.184,1.02,.341],[s*.221,.955,.382],[s*.194,.886,.417],[s*.066,.799,.4]],.005)
  rod(steel,[s*.196,1.017,.362],[s*.299,1.009,.398],.009)
  rod(amber,[s*.119,1.012,.47],[s*.119,1.012,.503],.025)
  rod(amber,[s*.144,.596,-.716],[s*.144,.596,-.749],.021)
  curve(ink,[[s*.157,1.034,.36],[s*.217,1.168,.405],[s*.295,1.207,.392]],.009)
  const mirror=(col,z,r)=>put(col,new T.SphereGeometry(1,12,8).scale(.076,.045,r),[s*.307,1.214,z],[0,.25*s,.19*s])
  mirror(black,.39,.032);mirror(0xbcdce0,.371,.02)
  rod(steel,[s*.09,.161,-.166],[s*.158,.015,-.242],.012)
  box(rubber,[s*.158,.009,-.247],[.06,.018,.088])
  rod(chrome,[s*.072,.249,-.555],[s*.116,.56,-.448],.02)
  for(let j=0;j<6;j++)rod(ink,[s*(.08+j*.005),.318+j*.033,-.532+j*.011],[s*(.083+j*.005),.335+j*.033,-.526+j*.011],.028,.03,8)
  curve(steel,[[s*.157,.699,-.65],[s*.184,.699,-.418],[s*.181,.699,-.205],[s*.13,.699,-.063]],.005)
 }
 if(trunk){
  box(chrome,[0,.874,-.966],[.081,.055,.012],.005)
  box(black,[0,.88,-.975],[.039,.014,.008])
 }
 for(let i=-3;i<=3;i++)box(0x464b50,[.04*i,.297,.125],[.016,.008,.356])
 box(ink,[0,1.074,.308],[.159,.056,.099],.018,[-.37,0,0])
 box(0x52858b,[0,1.092,.295],[.133,.031,.063],.007,[-.37,0,0])
 box(black,[0,.486,-.752],[.197,.117,.027],.008,[.24,0,0])
 box(0x479c79,[0,.485,-.766],[.18,.097,.004],0,[.24,0,0])
 for(let i=-2;i<=2;i++)box(chalk,[i*.027,.48,-.772],[.017,.031,.003],0,[.24,0,0])
 for(let i=0;i<3;i++)box(chrome,[0,.727-.031*i,.506+i*.009],[.12-i*.028,.011,.019])
}
export function bay({box,print,far}){
 // Inlaid border and an open entrance to each of thirteen parking spaces.
 box(0x737e7c,[0,.016,0],[13.48,.03,3.45])
 for(const s of both)box(0xeadfbf,[0,.033,s*1.666],[13.39,.004,.046])
 for(let j=0;j<=13;j++){
  const x=j*1.02-6.63
  box(chalk,[x,.034,-.459],[.04,.004,2.25])
  if(j===13)continue
  box(ink,[x+.51,.086,-1.22],[.57,.105,.144],.016)
  for(const s of both)box(0xf8ba43,[x+.51+s*.183,.094,-1.22],[.079,.109,.149])
 }
 box(0x2a7872,[0,.036,1.129],[13.24,.006,.848])
 if(!far)print([0,.041,1.132],3.94,.641,(c,w,h)=>{
  c.fillStyle='#2a7872';c.fillRect(0,0,w,h);c.fillStyle='#f6f3de'
  c.font='bold 102px Arial';c.fillText('P',13,h/2)
  c.beginPath();for(const p of [[122,10],[79,69],[109,69],[95,113],[149,49],[120,49]])c.lineTo(...p);c.fill()
  c.font='bold 75px Microsoft YaHei';c.fillText('电 动 车 停 放 区',183,h/2,560)
 },0,true)
}
