import {both,ink,steel,chalk} from './prop-kit.js'

// Origin at court level, centred under the ring. Local +Z faces midcourt.
export function basket({box,rod,loop,far}){
 const pine=0x126756,frame=0x184944,orange=0xf5571d
 box(frame,[0,.065,-2.78],[.64,.13,.72],.025)
 box(pine,[0,1.71,-2.78],[.245,3.31,.25],.02)
 box(pine,[0,3.35,-1.59],[.204,.212,2.51],.01)
 box(frame,[0,1.09,-2.78],[.39,2.02,.393],.05)
 rod(pine,[0,2.04,-2.78],[0,3.33,-1.24],.077)
 for(const s of both){
  rod(pine,[0,3.35,-1.61],[s*.676,3.6,-.46],.043)
  rod(frame,[s*.64,3.06,-.46],[s*.64,3.88,-.46],.033)
  box(chalk,[s*.878,3.43,-.383],[.044,1.05,.062])
  box(chalk,[0,3.43+s*.503,-.383],[1.79,.044,.062])
  box(chalk,[s*.278,3.27,-.371],[.041,.45,.033])
  box(chalk,[0,3.27+s*.208,-.371],[.59,.041,.033])
 }
 box(0xb6d6d8,[0,3.43,-.411],[1.746,1.01,.035],0,undefined,'glass')
 box(frame,[0,2.894,-.403],[1.84,.088,.112],.012)
 box(orange,[0,3.034,-.292],[.16,.043,.21])
 box(orange,[0,3.04,-.344],[.16,.15,.021])
 loop(orange,[0,3.05,0],.231,.012,[Math.PI/2,0,0])
 if(far)return
 for(const s of both){
  for(const t of both){
   rod(steel,[s*.058,3.04+t*.046,-.344],[s*.058,3.04+t*.046,-.319],.011,.011,6)
   rod(ink,[s*.23,.125,-2.78+t*.26],[s*.23,.16,-2.78+t*.26],.035,.029,6)
  }
  for(let j=0;j<3;j++)box(chalk,[0,1.65+j*.062,-2.78+s*.2],[.35,.024,.008])
 }
 // Two interlacing families of string meet at each half-step.
 const knot=(i,j)=>{
  const a=i*Math.PI/6,r=[.225,.201,.169,.147,.13,.125,.132][j]
  return [r*Math.sin(a),3.039-.068*j,r*Math.cos(a)]
 }
 for(let i=0;i<12;i++)for(let j=0;j<6;j++)for(const s of both){
  const k=i+(j%2)*.5
  rod(j<2?0xffefe1:j<4?0xfffaf1:0xcbe8ef,knot(k,j),knot(k+s*.5,j+1),.004,.004,4)
 }
}
