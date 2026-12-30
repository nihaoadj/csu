import {MathUtils} from 'three'

// Optional 34 × 119 occlusion samples align to the sculpt in centimetres.
// Without local portrait data, shade the same features analytically.
const local=import.meta.glob<string>('../../../art/characters/projected/face-*.txt',{
  eager:true,query:'?raw',import:'default',
})
const samples=local['../../../art/characters/projected/face-occlusion.txt']
const shades=samples?atob(samples):''
const landmarks=[[0,0],[8.5,33],[11.64,48],[15.11,63],[27,118]] as const
export function complexion(x:number,y:number,z:number) {
  if(z>=-4) return 1
  if(shades.length!==34*119) {
    const u=Math.abs(x)
    const shadow=(a:number,b:number,w:number,h:number)=>Math.exp(-(((u-a)/w)**2+((y-b)/h)**2))
    const occlusion=.61*shadow(3.6,15.15,2.35,1.05)+.37*shadow(1.4,11.14,1.51,.61)
      +.46*shadow(0,8.58,4.3,.6)+.25*shadow(0,6.9,3.85,.55)
      +.19*(1+Math.cos(4.19*u))*shadow(2.66,3.76,4.72,2.92)
    return 1-MathUtils.smoothstep(-z,4,9)*occlusion
  }
  let i=1
  while(i<landmarks.length-1 && landmarks[i]![0]<y) i++
  const [y0,start]=landmarks[i-1]!,[y1,end]=landmarks[i]!
  const h=MathUtils.clamp(start+(y-y0)*(end-start)/(y1-y0),0,117.99)
  const w=Math.min(32.99,Math.abs(x)*3.94)
  const k=Math.floor(h)*34+Math.floor(w)
  const row=(j:number)=>MathUtils.lerp(shades.charCodeAt(j),shades.charCodeAt(j+1),w%1)
  const tone=MathUtils.lerp(row(k),row(k+34),h%1)
  const weight=MathUtils.smoothstep(-z,4,9)*(1-MathUtils.smoothstep(w,24,33))
  return MathUtils.lerp(1,MathUtils.clamp((tone/139)**1.4,.095,1.23),weight)
}
