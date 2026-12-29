import {crossings,deckHeight} from './landmarks'

// Metres in the same local frame as site.json. Targets are viewing aids, not survey points.
function stop(name:string, x:number, z:number, tx:number, ty:number, tz:number, floor=0) {
  return {name,x,z,tx,ty,tz,floor}
}
export type Stop = ReturnType<typeof stop>
export const stops = [
  stop('图书馆', -29.6,58.1,-10,10,0),
  stop('教学楼 A 座', -145,254,-111,8,254),
  stop('教学楼 B 座', 19,253,-10,10,253),
  stop('教学楼 C 座', 8,253,40,10,253),
  stop('双廊桥', 24,204,16,9,234),
  stop('教学楼 D 座', 214,251,158,4.8,252),
  stop('综合实验楼', -34,363,-34,6,382),
  stop('外语网络楼', -56,463,-56,6,483),
  stop('建筑与艺术学院', 117,-146,110,11,-205),
  stop('理学楼群', 318,-109,310,9,-169),
  stop('机电工程学院', 274,307,280,10,349),
  stop('体育场主场', -415,974,-415,7,1048),
  stop('体育场副场', -815,1101,-760,4,1080),
  stop('毓秀楼', -950,1133,-950,9,1187),
  stop('体育馆', -430,772,-550,16,771),
  stop('东门', -131,-674,-131,5,-632),
  stop('校史馆', -64,-346,-128,9,-321),
  stop('商学院', -7,-355,-42,16,-416),
  stop('室外球场', -636,1034,-660,3,1090),
  stop('图书馆大厅', -15,-11.3,-15,1.78,-21),
  stop('A 座教室', -102,203.6,-102,1.8,194.2),
  ...crossings.map(({name,a,b})=>stop(name,a.x+2.5,a.z,b.x-.5,deckHeight+1.56,b.z,deckHeight)),
]
