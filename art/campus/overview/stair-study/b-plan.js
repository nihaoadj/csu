// Local metres from the atrium. Camera-facing left/right on entry = west/east.
// The four junctions follow the video. Room counts and dimensions are estimates.
export const start=20.64, junction=18.2;
export const wings=[
 ['nw','西北廊',-1,-9.52,70,4],
 ['ne','东北廊', 1,-9.52,93,6],
 ['sw','西南廊',-1,13.91,70,4],
 ['se','东南廊', 1,11.84,93,6]
].map(([id,label,side,wall,end,count])=>({
 id,label,side,wall,end,count,width:(end-start)/count,aisle:wall+1.62
}));
export const depth=10.36;
export const doors=width=>[1.92,width-1.6];
export const desks=width=>Array.from({length:6},(_,i)=>3.34+i*(width-5.98)/5);
export const banks=[2.45,5.18,7.91];

export function wingLocation(x,z){
 const a=Math.abs(x);
 if(a<start)return null;
 return wings.find(w=>x*w.side>0&&a<w.end&&z>w.wall-depth&&z<w.wall+3.24);
}
export const levels=[0,1,2,3,4];
export const returns=wings.filter(w=>w.wall>0).map(w=>({
 side:w.side, end:w.end, north:-7.9, south:w.aisle, center:w.end+1.7,
 id:w.side<0?'west':'east', name:w.side<0?'西端':'东端'
}));
// Each end has a clear through aisle, two independent washrooms to the
// outside and a parapet facing the court. All distances in local metres.
export const wcDoors=[-3.25,1.45];
export function endLocation(x){
 const end=returns[x<0?0:1];
 return Math.abs(x)>=end.end?end:null;
}
function endWalk(a,z,e){
 const d=a-e.end;
 if(z<e.north-1.16||z>e.south+.96)return false;
 if(d<.47)return Math.abs(z-e.north)<.96||Math.abs(z-e.south)<.96;
 if(d<2.96)return true;
 const door=wcDoors.find(t=>Math.abs(t-z)<1.96);
 if(door===undefined||d>8.24)return false;
 if(d<3.88)return Math.abs(z-door)<.54;
 // Washbasins against the outer wall, cubicles along the north partition.
 if(z<door-.21&&d>4.54)return false;
 if(z>door-.26&&d>7.56)return false;
 return true;
}
export function wingWalk(x,z,level=0){
 const a=Math.abs(x),south=x>0?11.84:13.91;
 if(a<start){
  if(level===0&&x< -14.12&&x> -16.12&&z>5.49&&z<6.8)return false;
  if(a>20.08 && z> -6.81 && z<south+.5)return false;
  if(z> -8.32 && z< -4.53 || z>4.08 && z<6.39)return true;
  if(a<16.6 || z< -9.04 || z>south+2.59)return false;
  return true;
 }
 const end=endLocation(x);
 if(end)return endWalk(a,z,end);
 const w=wingLocation(x,z);
 if(!w)return false;
 return roomWalk(w,a-start,w.wall-z);
}
export function roomWalk(w,distance,v){
 const u=distance%w.width;
 if(v< -2.58 || v>depth-.5)return false;
 if(v< -.47)return true;
 if(distance+start>w.end-.45)return false;
 if(v<.59)return doors(w.width).some(d=>Math.abs(u-d)<.46);
 if(u<.44||u>w.width-.44)return false;
 // Keep clear of the teaching station, open doors and seating banks.
 if(v<1.94&&doors(w.width).some((d,i)=>Math.abs(u-d+(i?-.74:.74))<.33))return false;
 if(Math.abs(u-1.38)<.8&&Math.abs(v-5.18)<1.18)return false;
 if(banks.some(b=>Math.abs(v-b)<1.12)&&desks(w.width).some(d=>Math.abs(u-d-.18)<.76))return false;
 return true;
}
