import {T,map,surface,tri,white,dusk} from './core.js'

// One continuous outdoor reflection across a bank of closed doors. No room
// geometry behind it. Use a separate seed to preserve the landscape layout.
function vestibuleGlass(){
 const c=surface(2048,512);
 const grad=c.createLinearGradient(0,0,0,512)
 for(const [t,col] of [[0,'#243b4a'],[.28,'#62899e'],[.57,'#99bdc3'],[.7,'#475b60'],[1,'#253d49']])grad.addColorStop(t,col)
 c.fillStyle=grad;c.fillRect(0,0,2048,512)
 let state=82
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 for(let i=0;i<34;i++){
  const x=rand()*2048,y=254+rand()*53
  c.fillStyle='#1a3b5547';c.fillRect(x,y,100,346-y)
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   c.fillStyle='#cef4f62b';c.fillRect(x+5+18*j,y+8+14*k,10,6)
  }
 }
 for(let j=0;j<25;j++){
  const x=rand()*2048,y=165+rand()*116
  c.fillStyle='#182e3547';c.fillRect(x-3,y,6,365-y)
  for(let i=0;i<75;i++){
   const a=rand()*6.28,r=rand()*92
   c.fillStyle=['#0e343529','#182e392d','#27494322'][i%3]
   c.beginPath();c.ellipse(x+r*Math.cos(a),y+r*Math.sin(a)*.71,rand()*36+3,rand()*27+4,a,0,Math.PI*2);c.fill()
  }
 }
 for(let x=0;x<2048;x+=128){
  c.fillStyle='#c3dee512';c.fillRect(x+6,0,10+rand()*38,512)
  c.fillStyle='#1b334540';c.fillRect(x,0,6,512)
 }
 const m=new T.MeshStandardMaterial({map:map(c,false),roughness:.26,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.uniforms.dusk=dusk
  s.fragmentShader='uniform float dusk;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float grazing=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
   totalEmissiveRadiance+=mix(vec3(.021,.048,.065)*(1.+grazing),vec3(.43,.219,.071)*(.28+.72*vMapUv.y),dusk);
  `)
 }
 return m
}
const glazing=vestibuleGlass()
export function doorReflection(point,start,width,bottom,top,depth,offset=0){
 const end=start+width
 const a=point(start,bottom,depth),b=point(end,bottom,depth)
 const c=point(end,top,depth),d=point(start,top,depth)
 const span=Math.min(1,.25*width/(top-bottom)),u=offset*(1-span)
 tri(a,b,c,white,glazing,[u,0],[u+span,0],[u+span,1])
 tri(a,c,d,white,glazing,[u,0],[u+span,1],[u,1])
}

// Coordinates follow the local horizontal axis and the outward normal.
export function fittings(box,mid,y,d,w,h,band=true){
 const frame='#566970',bright='#ccdadb',copper='#cb9c59',dark='#2f444e'
 for(const s of [-1,1]){
  const center=mid+s*w*.25,edge=mid+s*(w/2-.086)
  box(center,y+.06,d+.021,w/2-.08,.094,.032,frame)
  box(center,y+.145,d+.034,w/2-.09,.018,.024,bright)
  box(edge,y+.16,d+.021,.032,h-.18,.051,frame)
  for(const k of [.26,h*.52,h-.28])box(edge,y+k,d+.05,.065,.135,.068,bright)
  const arm=mid+s*(w/2-.245)
  box(arm,y+h-.123,d+.073,.255,.076,.088,frame)
  box(arm,y+h-.118,d+.119,.212,.044,.012,bright)
  box(arm-s*.104,y+h-.048,d+.098,.312,.023,.051,bright)
  if(band){
   box(center,y+1.156,d+.013,w/2-.08,.078,.019,'#dce5dc')
   box(center,y+1.239,d+.014,w/2-.08,.022,.022,copper)
   for(let k=-1;k<=1;k++)box(center+k*.051,y+1.179,d+.026,.027,.028,.009,frame)
   for(const b of [.89,1.51])box(mid+s*.14,y+b,d+.066,.052,.054,.135,frame)
  }
 }
}
export function reader(box,x,y,d){
 box(x,y+1.04,d,.153,.302,.075,'#45575f')
 box(x,y+1.058,d+.044,.122,.255,.018,'#1b292e')
 box(x,y+1.26,d+.055,.084,.014,.006,'#7ce0c1')
 box(x,y+1.109,d+.055,.08,.063,.008,'#769a9e')
}
export function matting(box,y,d,width){
 box(0,y+.003,d,width,.015,1.12,'#334448')
 for(let k=-9;k<=9;k++)box(0,y+.018,d+.054*k,width-.065,.005,.012,k%2?'#859195':'#63727a')
 for(const s of [-1,1])box(s*(width/2-.02),y+.018,d,.037,.006,1.12,'#acb6b3')
}
