import {bar,block,quad,TAU} from './core.js';
const dark='#283e4d';
// Thin two-sided wheels and frame profiles keep the bicycle racks inexpensive.
export function bicycle(x,z,i,rotation=0){
 const a=rotation+.23*Math.sin(i*3.71),c=Math.cos(a),s=Math.sin(a);
 const at=(u,y,d=0)=>[x+u*c-d*s,y,z+u*s+d*c];
 const col=['#eab735','#318c94','#5795c3','#b66755'][i%4];
 for(let u of [-.54,.54]){
  const rim=(j,r)=>at(u+r*Math.cos(j*TAU/10),.326+r*Math.sin(j*TAU/10));
  for(let j=0;j<10;j++)quad(rim(j,.33),rim(j,.268),rim(j+1,.268),rim(j+1,.33),dark)
 }
 for(let [u,h,v,k] of [[-.54,.326,-.19,.79],[-.54,.326,0,.31],[0,.31,-.25,.94],[0,.31,.4,.78],[-.19,.79,.4,.78],[.54,.326,.34,1.04]]){
  const d=Math.atan2(k-h,v-u),p=.035*Math.sin(d),q=.035*Math.cos(d);
  quad(at(u+p,h-q),at(u-p,h+q),at(v-p,k+q),at(v+p,k-q),col)
 }
 bar(at(.34,1.04,-.28),at(.34,1.04,.28),.056,dark);
 block(x-.26*c,.922,z-.26*s,.28,.09,.21,dark,a)
}
