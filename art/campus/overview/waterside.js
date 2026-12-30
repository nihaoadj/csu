import {data,eachSegment,layer,TAU,slab,block,bar,quad,tri} from './core.js';
import {southBridge,southHeight} from './south-road.js';
import {paving} from './land.js';

const chalk='#f1eee5',concrete='#c4bdad',iron='#747d7d',tile='#3e4c56',red='#c53c27';
const deckSurfaces=[];
const pavilion=[1281.5,1570.3];

// Coordinates along a crossing, perpendicular to it and above the ground plane.
function crossing([x,z],[X,Z],width,grade){
 const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
 const pt=(a,b,h)=>[x+c*a-s*b,h,z+s*a+c*b],height=a=>grade(a/L);
 deckSurfaces.push({x,z,c,s,L,width,height});
 // Solid ribbon between two transverse sections. Adjacent segments share end edges.
 function strip(a,b,y0,y1,w,d0,d1=d0,col=concrete,under=col,top=col,offset=0){
  const left=offset-w/2,right=offset+w/2;
  const A=pt(a,left,y0),B=pt(a,right,y0),C=pt(b,right,y1),D=pt(b,left,y1);
  const E=pt(a,left,y0-d0),F=pt(a,right,y0-d0),G=pt(b,right,y1-d1),H=pt(b,left,y1-d1);
  quad(A,B,C,D,top);quad(E,H,G,F,under);quad(A,D,H,E,col);quad(C,B,F,G,col)
 }
 const post=(a,b,y0,y1,w,color)=>{const [u,,v]=pt(a,b,y0);block(u,y0,v,w,y1-y0,w,color,Math.atan2(s,c))};
 return {L,pt,height,strip,post}
}
export function bridgeHeight(x,z){
 for(const d of deckSurfaces){
  const a=(x-d.x)*d.c+(z-d.z)*d.s,b=(z-d.z)*d.c-(x-d.x)*d.s;
  if(a>=0&&a<=d.L&&Math.abs(b)<=d.width/2)return d.height(a)
 }
 const y=southHeight(x,z);if(y>0)return y;
 const dx=x-pavilion[0],dz=z-pavilion[1];
 if(dx>2.95&&dx<4.22&&Math.abs(dz)<.96)return .16*Math.ceil((4.22-dx)/.32);
 return Math.hypot(dx,dz)<3.35 ? .79 : 0
}
function ring(x,z,r,n=12,phase=0){
 return Array.from({length:n},(_,i)=>[x+r*Math.cos(phase+i*TAU/n),z+r*Math.sin(phase+i*TAU/n)])
}
function cylinder([x,y,z],r,h,col,n=16){slab(ring(x,z,r,n),h,col,y)}

// 02-11/12: open spandrels, pale dressed edges and a darker soffit.
function arches({pt,strip,height,post},start,span,n){
 for(let j=0;j<=n;j++){
  const a=start+j*span;
  bar(pt(a,-7.94,.45),pt(a,7.94,.45),1.55,'#a99f8e',.81);
  bar(pt(a,-8,.88),pt(a,8,.88),1.27,concrete,.18);
  for(const k of [-7.63,0,7.63])post(a,k,.93,height(a)-.3,.52,'#968e81')
 }
 for(let j=0;j<n;j++){
  const a=start+j*span;
  const crown=t=>1+4*t*(1-t)*(height(a+t*span)-1.34);
  for(let i=0;i<30;i++){
   const t=i/30,u=(i+1)/30,x=a+t*span,X=a+u*span;
   strip(x,X,crown(t),crown(u),15.55,.52,.52,'#e4ded0','#867f71','#bfb6a5');
   if([3,6,24,27].includes(i)){
    bar(pt(x,-7.7,height(x)-.45),pt(x,7.7,height(x)-.45),.26,'#aca593',.23);
    for(const k of [-7.52,-3.8,0,3.8,7.52])post(x,k,crown(t)-.09,height(x)-.29,.29,concrete)
   }
  }
 }
}

function lakeBridge(p,main){
 const w=main?16:13,n=main?8:5,apron=main?9.5:8;
 const d=crossing(...p,w,t=>.06+(main?5.04:3.24)*(1-(2*t-1)**4));
 const {L,pt,height,strip,post}=d,span=(L-2*apron)/n;
 if(main)arches(d,apron,span,n);
 else for(let j=1;j<n;j++){
  const a=apron+j*span;
  bar(pt(a,-5.96,height(a)-.85),pt(a,5.96,height(a)-.85),1.27,'#aca99e',.51);
  for(const k of [-4.85,0,4.85]){
   cylinder(pt(a,k,.03),.64,height(a)-1.07,concrete);
   cylinder(pt(a,k,.08),.68,.64,'#aa997b')
  }
 }
 const points=[0,apron*.5,...Array.from({length:n*10+1},(_,i)=>apron+i*span/10),L-apron*.5,L];
 const at=(a,b,y)=>pt(a,b,height(a)+y);
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],ramp=b<=apron||a>=L-apron-.001;
  const depth=x=>ramp ? height(x)-.01 : main ? .37 : .69;
  strip(a,b,height(a),height(b),w,depth(a),depth(b),concrete,'#8f8e82',main?'#e2dcca':'#878989');
  if(main)bar(at(a,-7.4,.008),at(a,7.4,.008),.049,'#b8ad9e',.017);
  else if(i%3===1)bar(at(a,0,.025),at(b,0,.025),.14,chalk,.025);
  for(const sign of [-1,1]){
   const k=sign*(w/2-.23);
   if(main)bar(at(a,5.75*sign,.014),at(b,5.75*sign,.014),.29,'#ae9981',.024);
   else bar(at(a,5.69*sign,.017),at(b,5.69*sign,.017),1.6,concrete,.11);
   // Level cross sections meet flush on slopes. The posts conceal open rail ends.
   const rail=(y,w,h,c)=>strip(a,b,height(a)+y+h/2,height(b)+y+h/2,w,h,h,c,c,c,k);
   rail(.095,.46,.2,chalk);
   if(i===1||i===points.length-1){
    const end=i===1?a:b;
    quad(at(end,k-.23,-.005),at(end,k+.23,-.005),at(end,k+.23,.195),at(end,k-.23,.195),chalk)
   }
   if(i===1)post(a,k,height(a),height(a)+1.34,.25,chalk);
   post(b,k,height(b),height(b)+1.29,main ? .21 : .11,chalk);
   if(main && (i%3===0 || i%3===2))post(b,k,height(b)+1.29,height(b)+1.36,.26,chalk);
   if(main&&i%3===0){
    bar(at(a,k,.77),at(b,k,.77),.17,chalk,.93);
    bar(at(a,k+sign*.09,.78),at(b,k+sign*.09,.78),.04,'#d4d0c5',.57);
    bar(at(a+.24,k+sign*.13,.78),at(b-.24,k+sign*.13,.78),.055,chalk,.4)
   }else{
    rail(1.21,.105,.105,chalk);
    if(main)for(const h of [.35,.56,.77,.98])rail(h,.042,.042,'#b8b9b3');
    else{
     rail(.36,.075,.075,chalk);
     for(let m=1;m<6;m++){const x=a+(b-a)*m/6;post(x,k,height(x)+.36,height(x)+1.21,.044,chalk)}
    }
   }
   if(!ramp&&i%10===2){
    const h=main?2.4:6.45;
    post(b,k,height(b)+1.24,height(b)+h,.115,iron);
    if(main)post(b,k,height(b)+1.45,height(b)+h+.05,.145,'#ede7d7');
    else{
     bar(at(b,k,h-.27),at(b,k-sign*1.21,h),.092,iron);
     bar(at(b,k-sign*.93,h),at(b,k-sign*1.61,h),.21,chalk,.14)
    }
   }
  }
 }
 for(const a of [apron,L-apron])bar(pt(a,-w/2,.5*height(a)),pt(a,w/2,.5*height(a)),.36,concrete,height(a))
}

function moonBridge(start,end){
 const {L,pt,strip,height,post}=crossing(start,end,3.2,t=>.08+2.04*Math.sin(Math.PI*t)**2);
 const intrados=t=>.025+1.5*Math.sqrt(Math.max(0,1-((t-.5)/.238)**2));
 const count=32;
 for(let i=0;i<count;i++){
  const a=L*i/count,b=L*(i+1)/count;
  const y=height(a),Y=height(b);
  // Sample the steep arch feet more densely, without changing the stair spacing.
  const cuts=[i/count];
  if(i===8)cuts.push(.262);
  if(i>=8&&i<24)cuts.push((i+.5)/count);
  if(i===23)cuts.push(.738);
  cuts.push((i+1)/count);
  for(let j=1;j<cuts.length;j++){
   const t=cuts[j-1],u=cuts[j],lo=height(L*t),hi=height(L*u);
   strip(L*t,L*u,lo,hi,3.2,lo-intrados(t),hi-intrados(u),chalk,'#ada697','#ccc9bb')
  }
  const h=Math.max(y,Y)+.014;
  bar(pt((a+b)/2,-1.34,h-.105),pt((a+b)/2,1.34,h-.105),L/count+.004,i%2?'#e7e2d6':'#d7d2c7',.21);
  for(const k of [-1.46,1.46]){
   for(const offset of [-.09,.09]){
    const e=k+offset;
    quad(pt(a,e,y-.035),pt(b,e,Y-.035),pt(b,e,Y+.835),pt(a,e,y+.835),chalk)
   }
   bar(pt(a,k,y+.02),pt(b,k,Y+.02),.32,'#d6d3c9',.105);
   bar(pt(a,k,y+.86),pt(b,k,Y+.86),.24,'#c4c4bb',.1);
   bar(pt(a,k,y+1.11),pt(b,k,Y+1.11),.155,chalk);
   if(i%4===0||i===31){
    const x=i===31?L:a;post(x,k,height(x),height(x)+1.25,.23,chalk);
    post(x,k,height(x)+1.25,height(x)+1.34,.31,chalk)
   }
  }
 }
}

// Six curved roof facets. Tile rolls run from the ridge to the lifted drip edge.
function redPavilion(){
 const [x,z]=pavilion,hex=r=>ring(x,z,r,6,-Math.PI/6),blue='#1a675e',gold='#e9ba62';
 paving(hex(5.05),'#d0ba9d');
 for(const [r,y,h,c] of [[3.68,.01,.22,'#aea594'],[3.44,.23,.38,'#c9bda9'],[3.56,.61,.18,chalk]])slab(hex(r),h,c,y);
 for(let i=0;i<4;i++)block(x+4.04-i*.32,.02,z,.35,.16*(i+1),1.92,concrete);
 const pts=hex(2.95);
 for(let i=0;i<6;i++){
  const [u,v]=pts[i],[U,V]=pts[(i+1)%6];
  const edge=(t,y,f=1)=>[x+(u+(U-u)*t-x)*f,y,z+(v+(V-v)*t-z)*f];
  cylinder(edge(0,.79),.275,.24,'#908b7f');cylinder(edge(0,1),.195,3.88,red);
  for(const y of [1.04,4.07,4.78])cylinder(edge(0,y),.21,.055,gold);
  const beam=(y,w,h,c,f=1)=>bar(edge(0,y,f),edge(1,y,f),w,c,h);
  if(i!==0){
   beam(1.31,.48,.13,'#89301c');beam(1.95,.14,.105,red,1.095);
   for(let j=1;j<11;j++)bar(edge(j/11,1.3),edge(j/11,1.95,1.095),.07,red)
  }
  beam(4.15,.3,.25,blue);beam(4.58,.22,.63,'#263d56');beam(4.89,.31,.095,red);
  for(const y of [4.19,4.32,4.8])beam(y,.04,.034,gold,1.058);
  for(let j=0;j<6;j++){
   const a=j/6,m=(j+.5)/6,b=(j+1)/6;
   bar(edge(a,4.76,1.05),edge(m,4.4,1.05),.045,gold);
   bar(edge(m,4.4,1.05),edge(b,4.76,1.05),.045,blue);
   bar(edge(m,3.88),edge(m,4.08),.056,blue)
  }
  beam(3.88,.082,.07,blue);
  bar(edge(0,4.15),edge(0,5.1,1.45),.24,red);
  const roof=(t,q,off=0)=>{
   const h=4.95+2.99*(1-t)**2+1.16*t**3*(2*q-1)**4;
   return edge(q,h+off,t*1.665)
  };
  const N=14,rows=10;
  for(let j=0;j<N;j++){
   const q=j/N,Q=(j+1)/N;
   for(let k=0;k<rows;k++){
    const t=k/rows,T=(k+1)/rows;
    const A=roof(t,q),B=roof(t,Q),C=roof(T,Q),D=roof(T,q);
    if(k)quad(A,B,C,D,j%2?'#53606a':'#485864');
    else tri(A,C,D,tile);
    if(j===0)bar(roof(t,0,.07),roof(T,0,.07),.185,tile,.22);
    else if(k){
     // Both adjoining rows use exactly the same tile width at their seam.
     const w=Math.min(.011/t,.45/N),W=Math.min(.011/T,.45/N);
     quad(roof(t,q-w),roof(t,q,.068),roof(T,q,.068),roof(T,q-W),'#71818a');
     quad(roof(t,q,.068),roof(t,q+w),roof(T,q+W),roof(T,q,.068),'#354952')
    }
   }
   // Mitred fascias follow the hip at all six corners, including the underside.
   const eave=(s,r,h)=>edge(s,roof(1,s)[1]+h,1.665*r);
   const profile=[[.975,-.255],[1.025,-.255],[1.025,-.048],[1.03,-.048],[1.03,.048],[.975,.048]];
   for(let d=0;d<profile.length;d++){
    const lo=profile[d],hi=profile[(d+1)%profile.length];
    quad(eave(q,...lo),eave(Q,...lo),eave(Q,...hi),eave(q,...hi),[red,red,tile,tile,tile,red][d])
   }
  }
  bar(roof(1,0),roof(1.046,0,.32),.16,tile);
  bar(roof(1.046,0,.32),roof(1.035,0,.54),.105,tile)
 }
 for(const [y,r,h]of [[7.78,.31,.17],[7.94,.145,.24],[8.17,.21,.17],[8.34,.105,.105]])cylinder([x,y,z],r,h,tile);
}

function island(){
 // 02-17 to 02-20. Bridge positions inferred from the narrow channel and footway 382884737.
 const trail=data.roads.find(([id])=>id===382884737)[3].slice(0,24);
 paving([[1283,1565],[1294,1568],[1299,1579],[1283,1575]],'transparent');
 // paving() closes contours. Draw individual line segments to follow the winding bank.
 function path(points,w,c){eachSegment(points,(x,z,X,Z)=>paving([[x,z],[X,Z]],c,w))}
 path(trail,3.72,'#eee6cf');
 // A mitred ribbon keeps the narrow red path crisp at eye level.
 const section=trail.map(([x,z],i)=>{
  const [a,b]=trail[Math.max(0,i-1)],[A,B]=trail[Math.min(trail.length-1,i+1)];
  const r=Math.atan2(B-b,A-a);
  return k=>[x-k*Math.sin(r),.033,z+k*Math.cos(r)]
 });
 for(let i=1;i<section.length;i++){
  const a=section[i-1],b=section[i];
  for(const [l,r,c]of [[-1.66,-1.5,chalk],[-1.5,1.5,'#ae5147'],[1.5,1.66,chalk]])quad(a(l),a(r),b(r),b(l),c)
 }
 const north=[1273.65,1548.14],south=[1265.35,1593.37];
 const paths=[[1283.7,1556.35],[1285.9,1562.42],[1286.23,1568.65],[1285.35,1574.25],[1282.4,1580.2],[1278.04,1587.87]];
 path([[1272.73,1542.39],north],2.75,'#dfdccf');
 path(paths,2.6,'#dcd5c8');
 // Split each bend on its angle bisector. The 36 mm joint continues across
 // both edges, even where the next slab turns towards the pavilion stairs.
 const angles=paths.slice(1).map(([x,z],i)=>Math.atan2(z-paths[i][1],x-paths[i][0]));
 let index=0;
 for(let j=0;j<angles.length;j++){
  const [x,z]=paths[j],[X,Z]=paths[j+1],len=Math.hypot(X-x,Z-z),r=angles[j];
  const start=Math.tan(((angles[j-1]??r)-r)/2),end=Math.tan(((angles[j+1]??r)-r)/2);
  const n=Math.round(len/.81);
  const corner=(i,k,inset)=>{
   const a=len*i/n-k*(i===0?start:i===n?end:0)+inset;
   return [x+a*Math.cos(r)-k*Math.sin(r),z+a*Math.sin(r)+k*Math.cos(r)]
  };
  for(let i=0;i<n;i++){
   slab([corner(i,-1.25,.018),corner(i,1.25,.018),corner(i+1,1.25,-.018),corner(i+1,-1.25,-.018)],
    .045,index++%2?'#e7e2d6':'#d3d1c6',.009)
  }
 }
 redPavilion();
 moonBridge(north,paths[0]);moonBridge(south,paths.at(-1))
}

// View from the lake towards D (Yang, image 16). Warm paving and open
// rectangular rail panels. No centreline. The approach rises off the ring road.
function zhizhi(p){
 const {pt,post,L,height,strip}=crossing(...p,9,t=>.05+1.28*Math.min(1,Math.max(0,(t-.085)/.178),(1-t)/.177));
 const start=L*.085,n=16,step=(L-start-.35)/n;
 const joints=[0,start,L*.263,L*.823,L];
 for(let i=1;i<joints.length;i++){
  const a=joints[i-1],b=joints[i],u=height(a),v=height(b);
  strip(a,b,u,v,9,.57,.57,'#b89975','#7c715e','#d3af87');
  for(const s of [-1,1])strip(a,b,u+.065,v+.065,.42,.08,.08,'#ad8760','#b29673','#c59f78',4.18*s);
  for(let j=1;j<(b-a)/.84;j++){
   const k=a+j*.84;
   bar(pt(k,-3.97,height(k)+.004),pt(k,3.97,height(k)+.004),.023,'#b39372',.009)
  }
 }
 for(const s of [-1,1]){
  const o=s*4.18;
  for(let i=0;i<=n;i++){
   const a=start+step*i,h=height(a);
   post(a,o,h+.04,h+1.18,.23,'#a77c4c');
   post(a,o,h+1.18,h+1.26,.31,'#d4b17b');
   if(i===n)break;
   const b=a+step;
   for(const y of [.2,.85,1.07])bar(pt(a,o,h+y),pt(b,o,height(b)+y),y===1.07?.14:.094,'#90673e');
   for(const t of [.19,.81]){
    const k=a+t*step,m=h+t*(height(b)-h);
    post(k,o,m+.21,m+.85,.075,'#a37848')
   }
  }
 }
}
export function bridgework(){
 deckSurfaces.length=0;
 layer('求真桥');
 lakeBridge(data.roads.find(([id])=>id===382809538)[3],true);
 layer('笃行桥');
 lakeBridge(data.roads.find(([id])=>id===382807524)[3],false);
 layer('玉带湖红亭与双拱桥');
 island();
 southBridge();
 layer('桥梁');
 for(const [id,t,br,p] of data.roads){
  if(id===382813681){zhizhi(p);continue}
  if(!br||![382809373,382813619,382796826,382796827,835206202,835206205].includes(id))continue;
  const deck=t=='footway'?5:9;
  eachSegment(p,(x,z,X,Z,len,r)=>{
   let ct=Math.cos(r),st=Math.sin(r);
   if(id===382796826&&X>528){len-=.45;X=x+len*ct;Z=z+len*st}
   const {pt}=crossing([x,z],[X,Z],deck,()=>1.33);
   block((x+X)/2,.07,(z+Z)/2,len+.22,1.18,deck,'#dbd6c7',r);
   block((x+X)/2,1.249,(z+Z)/2,len,.08,deck-2.2,'#92938d',r);
   if(len>15)for(let i=3;i<len-3;i+=6)bar(pt(i-1.4,0,1.34),pt(i+1.4,0,1.34),.18,'#e6e0c5',.03);
   for(let sign of [-1,1]){
    let k=sign*(deck*.5-.25);bar(pt(0,k,2.35),pt(len,k,2.35),.21,'#e9e7df');bar(pt(0,k,1.73),pt(len,k,1.73),.12,'#8f9b9a');
    for(let i=0;i<len;i+=2.45)bar(pt(i,k,1.18),pt(i,k,2.39),.17,'#eeede5');
   }
  })
 }
}
