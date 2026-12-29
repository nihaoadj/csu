import {T,layer,block,bar,tri,quad,slab,rect,wing,walls,sign,surface,map,TAU} from './core.js';
import {paving} from './land.js';

// The paired lanes run slightly north of east. Lay out the gate in their frame.
const axis=-.195;
function local(x,z,r){
 const c=Math.cos(r),s=Math.sin(r);
 return (u,v)=>[x+c*u-s*v,z+s*u+c*v]
}
function gate(){
 layer('01 东门');
 const ground=local(1979,1311,axis);
 const at=(u,v,h)=>{const [x,z]=ground(u,v);return [x,h,z]};
 const box=(u,v,y,w,d,h,col,a=0)=>block(...at(u,v,y),w,h,d,col,axis+a);
 const buff='#ddbd8c',edging='#f4ddae',bronze='#877453',leaf='#6d883c',ink='#583745';
 const arc=v=>.0019*v*v;
 // Stone piers, raised coping, openwork panels and garden beds in 01-01 to 01-03.
 for(const side of [-1,1]){
  const post=i=>side*(15.4+14.4*i);
  for(let i=0;i<6;i++){
   const v=post(i),u=arc(v),a=-Math.atan(.0038*v),h=10.2-.26*i;
   box(u,v,0,3.85,5.2,.56,'#b29e85',a);
   box(u,v,.56,3.46,4.65,h-.56,buff,a);
   box(u,v,2.1,3.68,4.86,.25,bronze,a);
   box(u,v,h,3.7,4.88,.29,'#ceba9a',a);
   const front=local(...ground(u,v),axis+a);
   const stonePoint=(x,z,y)=>{const [X,Z]=front(x,z);return [X,y,Z]};
   // 01-02: the cap has a dark centre and a pale rim. Keep the vertical
   // joints on the broad faces in the existing stone batch.
   quad(...rect(0,0,3.26,4.51).map(([x,z])=>stonePoint(x,z,h+.303)),'#635e53');
   for(const x of [-1.754,1.754])for(const z of [-1.395,-.465,.465,1.395]){
    quad(stonePoint(x,z-.022,.57),stonePoint(x,z+.022,.57),
     stonePoint(x,z+.022,h),stonePoint(x,z-.022,h),'#bba17e')
   }
   for(let j=1;j<9;j++)box(u,v,.55+j*(h-.55)/9,3.48,4.67,.042,'#b59a78',a);
   if(i===0&&side===-1){
    const [bx,bz]=front(1.752,0);
    block(bx,4.02,bz,.11,5.7,1.84,'#947f62',axis+a);
    const [x,z]=front(1.77,0);
    block(x,4.12,z,.12,5.5,1.65,'#fff8ed',axis+a);
    const [tx,tz]=front(1.85,0);
    [...'中南大学'].forEach((ch,j)=>sign(ch,tx,8.85-1.31*j,tz,1.48,1.48,Math.PI/2-axis-a,'#382e2d'))
   }
   if(i===5)continue;
   const m=(post(i)+post(i+1))/2,r=-Math.atan(.0038*m);
   const pt=(v,y)=>at(arc(v),v,y);
   const edge=(p,q,w,col,depth=w)=>bar(pt(...p),pt(...q),w,col,depth);
   const V=t=>v+side*t;
   edge([v,1.8],[post(i+1),1.8],1.12,buff,.45);
   edge([v,2.1],[post(i+1),2.1],1.25,edging,.18);
   // The alternating slanted fins leave a clear silhouette through the gaps.
   for(const k of [2.6,6.1,9.5])edge([V(k),2.14],[V(k+1.38),5.58],.75,buff,.72);
   for(const k of [2.6,9.5])edge([V(k+1.3),5.55],[V(k+4.25),5.55],.77,edging,.46);
   edge([V(5.65),2.35],[V(7.02),3.83],.81,buff,1.16);
   box(arc(m)+2.25,m,.01,5.9,9.4,.31,'#dfd3b9',r);
   box(arc(m)+2.25,m,.32,5.45,9,.16,i===0?ink:'#98a95f',r);
   for(const j of [-3,0,3])box(arc(m)+2.45-j*Math.sin(r),m+j*Math.cos(r),.48,1.36,1.43,.81,j?leaf:'#92a548',r+.16)
  }
  // Keep the edging clear of both the carriageway and the campus cut line.
  const outline=[];
  for(let j=0;j<=9;j++){
   const v=side*(12+j*6.85);
   outline.push(ground(arc(v)+10.3,v));
   if(j===9)continue;
   const m=v+side*3.425,u=arc(m)+14.1,r=-Math.atan(.0038*m);
   box(u,m,.08,7.85,7,.35,'#c2b294',r);
   box(u,m,.43,7.56,6.99,.12,leaf,r);
   for(let k of [-1,1]){
    const [x,z]=ground(u+k*1.48+.56*Math.cos(j*1.3),m+k*.72);
    const ps=Array.from({length:10},(_,n)=>[x+1.58*Math.cos(TAU*n/10),z+3.02*Math.sin(TAU*n/10)]);
    slab(ps,.8+.15*Math.sin(j),k<0?ink:'#714554',.55)
   }
  }
  for(let j=1;j<outline.length;j++){
   const [x,z]=outline[j-1],[X,Z]=outline[j];bar([x,.46,z],[X,.46,Z],.24,'#efdfbb',.32)
  }
  box(-9,side*12.8,.04,19,3.2,.36,'#cac2ad');
  box(-9,side*12.8,.4,18.65,2.88,.66,ink);
  for(let i=0;i<5;i++)box(-16+i*3.55,side*12.8,1,1.8,2,.55,leaf,.12);
  // Lane arrows and stop lines, aligned with the original paired roads.
  box(18.2*side,side*5.88,.039,.27,8.35,.023,'#f0eada');
  for(let i=0;i<2;i++){
   const v=side*(3.75+4.2*i);
   const start=side>0?26:-13;
   const mark=(u,b)=>at(start-u*side,v+b,.057);
   quad(mark(-1.6,-.15),mark(.83,-.15),mark(.83,.15),mark(-1.6,.15),'#f6f3e7');
   tri(mark(.79,-.63),mark(.79,.63),mark(2,0),'#f6f3e7');
   box(15.1,v,.1,.17,3.85,.72,'#efefde');
   for(let j=-3;j<=3;j++)box(15.1,v+j*.52,.13,.21,.19,.64,'#efae46');
   box(15.1,v,.82,.23,4,.16,'#e6e2ce');
   box(15.2,v+side*1.85,0,.62,.6,1.32,'#475763')
  }
  for(const u of [-20,19]){
   const v=side*11.05;
   box(u,v,0,.2,.2,6.5,'#61777b');
   bar(at(u,v,6.36),at(u,v-1.7*side,7.18),.13,'#c6cdd1');
   box(u,v-2.1*side,7.1,.37,1,.21,'#fff9df')
  }
 }
 box(5,0,.04,33,2.53,.27,'#dad1bd');
 box(-3,0,.31,16,2.15,.84,ink);
 box(12.9,0,.31,4.1,2.46,1.16,'#ded4c2');
 box(12.9,0,1.47,4,2.4,1.65,'#44677a');
 // The booth faces the approach road. Fit the end windows between the
 // corner piers and carry the transom around the service windows.
 for(const s of [-1,1]){
  for(const j of [-1,1])box(12.9+s*1.96,j*.915,1.46,.22,.56,1.65,'#e2d9c7');
  box(12.9+s*2,0,1.47,.11,.07,1.63,'#c7d6dc');
  box(12.9+s*2.02,0,2.68,.1,1.32,.09,'#d9e4e4');
  box(12.9,s*1.215,2.68,3.94,.08,.09,'#d9e4e4')
 }
 box(12.9,0,1.41,4.26,2.63,.11,'#eee4cd');
 box(12.9,0,3,4.48,2.88,.11,'#e1daca');
 box(15.78,0,.31,.23,2.42,.14,'#e5a635');
 for(let j of [-1,1])for(let i of [-1,0,1])box(12.9+i*1.98,j*1.21,1.44,.14,.13,1.7,'#d7e0e0');
 box(12.9,0,3.1,4.7,3.1,.24,'#536f8d');
 for(let i=-5;i<=5;i++)box(12.9,i*.27,3.34,4.7,.055,.055,'#89a8bf')
}

function screenMaterial(){
 const c=surface(256,256,2);
 c.fillStyle='#c6d1da';c.fillRect(0,0,256,256);
 // 01-05: staggered folded plates with a narrow shadow under each lip.
 for(let row=0;row<8;row++)for(let j=-1;j<8;j++){
  const x=j*32+16*(row&1),y=row*32;
  for(const [dy,h,col] of [[0,32,'#758896'],[4,26,'#abbcc6'],[4,23,'#f4f6f6'],[4,2,'#ffffff']]){
   c.fillStyle=col;c.fillRect(x,y+dy,31,h)
  }
 }
 return new T.MeshStandardMaterial({map:map(c),vertexColors:true,roughness:.72,side:T.DoubleSide})
}
function museum(){
 layer('01 校史馆');
 const r=-.385,ground=local(1667,1315.2,r);
 const at=(u,v,y)=>{const [x,z]=ground(u,v);return [x,y,z]};
 const box=(u,v,y,w,d,h,col)=>block(...at(u,v,y),w,h,d,col,r);
 const milk='#f0f2f1',shadow='#50575a',clay='#623f35';
 paving(rect(1667,1315,86,66,r),'#d2cec2');
 for(let i=0;i<6;i++)box(0,0,.055+i*.19,78-i*.92,62-i*.91,.2,i===5?'#cec9ba':'#e8e5da');
 wing(...ground(-6,-4),47,31,7.7,2,3,'#93b6bb',1.18,r);
 for(let x=-31;x<=31.01;x+=12.4)for(let z=-23;z<=23;z+=11.5){
  if(Math.abs(x)<28&&Math.abs(z)<20)continue;
  box(x,z,1.19,1.42,1.42,.35,shadow);
  // Round columns in 01-05. Both ends terminate inside the plinth and soffit.
  const rim=(i,y)=>at(x+.47*Math.cos(i*TAU/12),z+.47*Math.sin(i*TAU/12),y);
  for(let i=0;i<12;i++)quad(rim(i,1.51),rim(i,9.04),rim(i+1,9.04),rim(i+1,1.51),clay)
 }
 for(const x of [-24,-8,8,24]){
  box(x,26,1.21,12,2.9,.41,'#e1ded4');
  box(x,26,1.62,11.55,2.55,.54,'#718745')
 }
 box(0,0,9,72.8,56.3,.62,shadow);
 // Leave the dark perimeter exposed around the lighter recessed ceiling.
 box(0,0,8.87,62,46,.16,'#e4e4df');
 for(let i=-5;i<=5;i++)box(i*6.2,0,8.53,.31,46,.36,milk);
 for(let j=-4;j<=4;j++)box(0,j*5.75,8.55,62,.32,.34,milk);
 for(const s of [-1,1])for(const t of [-1,1])box(s*36.48,t*28.28,9.57,.24,.24,11.72,'#dce4e6');
 box(0,0,9.4,73.08,56.68,.19,'#c9d2da');
 walls(rect(1667,1315.2,73,56.6,r),11.7,9.58,'#ffffff',screenMaterial(),4,.87);
 box(0,0,21.28,73.15,56.72,.45,milk);
 box(0,0,21.73,71,54,.27,'#a4b0b3');
 for(let side of [-1,1]){
  box(side*35.55,0,21.7,.36,54.5,1,milk);
  box(0,side*27.1,21.7,71,.36,1,milk)
 }
 // A shallow pitched roof with alternating ridges, as seen in 01-04 and 01-06.
 for(let i=0;i<6;i++){
  const x=-24.5+i*9.8;
  box(x,0,21.93,9.78,41,2.65,milk);
  for(const z of [-20.48,20.48])tri(at(x-4.9,z,24.56),at(x,z,26.37),at(x+4.9,z,24.56),milk);
  for(const s of [-1,1]){
   const end=x+s*4.9;
   quad(at(x,-20.65,26.38),at(end,-20.65,24.58),at(end,20.65,24.58),at(x,20.65,26.38),'#505e70');
   for(let n=1;n<=6;n++){
    const u=x+s*n*.7,h=26.4-n*.257;
    bar(at(u,-20.62,h),at(u,20.62,h),.07,'#8795a2')
   }
  }
 }
 wing(...ground(-25,-19),6.4,7,6.1,1,3,'#718e9a',22,r);
 box(17,31.4,.16,16,1.8,.75,'#4d6267');
 box(17,31.4,.91,15.6,1.55,.47,'#516938');
 box(17,31.87,1.36,14.6,.54,.18,'#9aabb4');
 sign('中南大学校史馆',...at(17,32.19,1.99),14,1.64,-r,'#ffffff')
}
export function entrance(){
 gate();museum()
}
