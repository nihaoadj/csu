import {roomWalk,start} from './b-plan.js';
export const cOrigin={x:1093,z:1486};
export const cWings=[[-1,87.95,5],[1,94.65,6]].map(([side,end,count])=>({
 side,end,count,width:(end-start)/count,wall:-.01,reverse:true,label:side<0?'西廊':'东廊'
}));
export const bridges=[{x:-18.4,z:-3.4,b:17.12},{x:18,z:-3.89,b:15.05}];
export const stair={center:12.45,up:13.49,down:11.41,front:1.93,turn:5.53,half:6.23,steps:12};
export function cHeight(x,z,y,first,rise){
 const u=Math.abs(x),f=Math.min(4,Math.max(0,Math.round((y-first)/rise))),h=first+rise*f;
 const {center,front,turn}=stair;
 if(z< -2.69){
  if(f===1&&bridges.some(p=>Math.abs(x-p.x)<1.18&&z>=p.b-65.1))return h;
  if(f||z< -19)return null;
  if(z< -11.5)return u<9.6?0:null;
  if(Math.abs(u-6)>(z< -4.97?1.36:1.05))return null;
  return first*Math.min(1,(z+11.5)/6.3);
 }
 if(u>=start){
  const w=cWings[x<0?0:1];
  if(u>w.end-.43)return null;
  return roomWalk(w,u-start,z-.01)?h:null;
 }
 if(z<-.41){
  if(!f&&u>18.1&&u<20.08&&z> -1.84)return null;
  if(!f&&x> -3.35&&x<-.46&&z< -2.04)return null;
  if(u>8.99&&u<11.22&&z> -1.02)return null;
  if(Math.abs(u-3.58)<.42&&(z>-.91||z< -2.66))return null;
  return h;
 }
 if(u>10.15){
  if(u>14.68||z>6.61)return null;
  if(z<.54)return Math.abs(u-center)<.98?h:null;
  if(z<front){
   if(z>front-.3&&(Math.abs(u-center)<.42||(!f&&u<center)||(f===4&&u>center)))return null;
   return h;
  }
  const t=Math.min(1,(z-front)/(turn-front));
  let result=null,delta=.19;
  for(let j=0;j<4;j++)for(const r of [1,-1]){
   if(z<turn+.32&&(u-center)*r<.42)continue;
   const v=first+rise*(j+(r===1?t/2:1-t/2));
   if(Math.abs(v-y)<delta){delta=Math.abs(v-y);result=v}
  }
  return result;
 }
 if(z<4.55)return u>4.17&&u<8.47?h:null;
 if(z<8.03)return u<8.47?h:null;
 if(z<8.92)return u<1.58?h:null;
 if(z<10.68)return u<8?h:null;
 return (x/7.77)**2+((z-10.68)/4.38)**2<1?h:null;
}
// Coordinates stay in the active building's frame. The two measured mesh
// origins differ by 0.2 m along X and 64.4 m along Z.
export function crossing(isC,x,z,y,first,rise){
 if(Math.abs(y-first-rise)>.03)return null;
 for(const p of bridges){
  const u=isC?x:x-.2,d=isC?z+64.4:z;
  if(Math.abs(u-p.x)>1.17)continue;
  if(isC&&d<p.b-.66&&d>p.b-1)return [u+.2,d];
  if(!isC&&d>p.b-.66&&d<p.b)return [u,d-64.4];
 }
 return null;
}
export function cPlace(x,z){
 if(z< -3.6)return Math.abs(x)>16?'B–C 天桥':'北门台阶';
 if(Math.abs(x)>=start)return (x<0?'西廊':'东廊')+(z>0?' · 教室':'');
 if(z>8.45)return '半圆外廊';
 if(z>.02)return Math.abs(x)>10?(x>0?'东楼梯':'西楼梯'):'南侧回廊';
 return Math.abs(x)<4?'中央连廊':Math.abs(x)<9?'北门厅':x>0?'东楼梯厅':'西楼梯厅';
}
