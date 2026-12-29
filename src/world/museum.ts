import type {Part} from './campus'

// Local axes follow the east-gate model (overview/architecture.js, reference 01).
// Keep the two recessed storeys, column arcade and full-width upper gallery.
export function museum() {
  const parts:Part[]=[]
  const angle=Math.PI/2+.37
  const c=Math.cos(angle),s=Math.sin(angle)
  function panel(key:string,finish:string,u:number,y:number,v:number,w:number,h:number,d:number,side=false) {
    const material=finish==='seaGlass'?'glass':finish==='ribbed'||finish==='museumSign'?'metal':'stone'
    parts.push({id:'osm983566665.'+key,finish,material,center:[-127.6+u*c+v*s,y,-320.8-u*s+v*c],
      size:[w,h,d],yaw:angle+(side?Math.PI/2:0)})
  }
  for(let i=0;i<6;i++) for(let j=0;j<5;j++) {
    if(i!==0 && i!==5 && j!==0 && j!==4) continue
    panel('arcade.'+i+'.'+j,'bronze',-31+i*12.4,4.65,-23+j*11.5,1,9.3,1)
  }
  function storey(k:number,base:number,h:number,w:number,d:number) {
    const upper=base>=9
    const nx=Math.ceil(w/6),nz=Math.ceil(d/6)
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) {
      const a=w/nx,b=d/nz,u=-w/2+(i+.5)*a,v=-d/2+(j+.5)*b
      const id=k+'.'+i+'.'+j
      panel(id+'.slab','slab',u,base+h-.16,v,a,.32,b)
      if(i===0 || i===nx-1) panel(id+'.end',upper?'porcelain':'seaGlass',
        Math.sign(u)*w/2,base+h/2,v,b,h,.29,true)
      if(j===0 || j===nz-1) panel(id+'.front',upper?'porcelain':'seaGlass',
        u,base+h/2,Math.sign(v)*d/2,a,h,.29)
      if(i%3===1 && j%2===1) panel(id+'.post','pillar',u,base+h/2,v,.62,h,.62)
      if(i%4===2 && j%3===1) panel(id+'.wall','wall',u,base+h/2,v,a,h,.22)
    }
  }
  storey(0,0,4.5,48,33)
  storey(1,4.5,4.5,48,33)
  storey(2,9,4.5,73,57)
  storey(3,13.5,4.5,73,57)
  storey(4,18,4,73,57)
  for (let i=0;i<8;i++) for(const side of [-1,1]) {
    for(let j=0;j<10;j++) panel('fin.'+i+'.'+j+'.'+side,'ribbed',
      -32.85+j*7.3,9.5+i*1.55,side*28.68,7.3,.16,.42)
    for(let j=0;j<8;j++) panel('rib.'+i+'.'+j+'.'+side,'ribbed',
      side*36.66,9.5+i*1.55,-24.9375+j*7.125,7.125,.16,.42,true)
  }
  for(let i=0;i<5;i++) for(let j=0;j<6;j++) {
    panel('skylight.'+i+'.'+j,'ribbed',-27+i*13.5,23.25,-17.5+7*j,10,2.5,7)
  }
  panel('sign','museumSign',0,6.8,16.85,16,2.5,.24)
  return parts
}
