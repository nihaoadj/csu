import { crossings } from '../world/landmarks'
import site from '../world/site.json'
import { extent } from '../world/aerial'
import { stops, type Stop } from '../world/stops'

type Position = { x:number, z:number }
let lastX = Infinity, lastZ = Infinity, lastY=Infinity
export function locationLabel({x,z,y}:Position & {y:number}) {
  if ((x-lastX)**2+(z-lastZ)**2+(y-lastY)**2 < 4) return
  lastX = x
  lastZ = z
  lastY = y
  let distance = 130**2, label = '校园漫游'
  for (const stop of stops) {
    if(stop.floor) {
      if(y>stop.floor && y<stop.floor+4 && Math.abs(z-stop.z)<2.4 && x>=stop.x-3 && x<=stop.tx+1) {
        label=stop.name
        break
      }
      continue
    }
    if (stop.name==='图书馆大厅' && (z>0 || x<-37 || x>27 || z< -60)) continue
    if (stop.name==='A 座教室' && (x< -106 || x> -94 || z<194 || z>206)) continue
    const d = (x-stop.x)**2+(z-stop.z)**2
    if (d < distance) {
      distance = d
      label = stop.name
    }
  }
  document.getElementById('location')!.textContent = label
}

function shape(tag:string, attributes:Record<string,string|number>) {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag)
  for (const [key,value] of Object.entries(attributes)) el.setAttribute(key,String(value))
  return el
}

function drawSite(svg:SVGSVGElement) {
  const palette = {
    boundary:'#25475a', park:'#356953', water:'#218cad', plaza:'#567080',
    street:'#98aebb', service:'#718a97', walk:'#7ca3a6', bridge:'#d9e8ef',
    'stadium-outer':'#aec5d1', 'stadium-inner':'#356953',
    running:'#d77e58', soccer:'#619659', tennis:'#62ad85', basketball:'#c98b6c',
    badminton:'#81ab77', building:'#aec5d1', teaching:'#ffe1a6', library:'#ffae48',
  }
  const widths:Record<string,number> = {street:10,service:6,walk:4,bridge:9}
  for (const [kind,color] of Object.entries(palette)) {
    for (const f of site.features) {
      if (kind !== f.kind) continue
      const points = f.points.map(([x,z])=>[-z!,x].join(',')).join(' ')
      const width = widths[kind]
      svg.append(width ? shape('polyline',{points,fill:'none',stroke:color,'stroke-width':width})
        : shape('polygon',{points,fill:color,stroke:'#172f40','stroke-width':1.5}))
    }
  }
  for(const {a,b} of crossings) {
    svg.append(shape('line',{x1:-a.z,y1:a.x,x2:-b.z,y2:b.x,stroke:'#ffcf78','stroke-width':6}))
  }
  const north = shape('text',{x:580,y:-1220,fill:'#b3ccd4','font-size':62})
  north.textContent = '↑ N'
  svg.append(north)
}

export function campusMap(position:Position, aerial:()=>string, pause:()=>void, travel:(stop:Stop)=>void) {
  const dialog = document.querySelector<HTMLDialogElement>('#atlas')!
  const svg = dialog.querySelector('svg')!
  const list = dialog.querySelector('.stops')!
  const {left,top,width,height}=extent
  svg.setAttribute('viewBox',[left,top,width,height].join(' '))
  drawSite(svg)
  const photo=shape('image',{x:left,y:top,width,height})
  svg.insertBefore(photo,svg.lastChild)
  const switcher=document.getElementById('aerial')!
  function view(enabled:boolean) {
    switcher.setAttribute('aria-pressed',String(enabled))
    switcher.textContent=enabled?'返回平面图':'三维鸟瞰'
    if(enabled) photo.setAttribute('href',aerial())
    else photo.removeAttribute('href')
  }
  switcher.onclick=()=>view(!photo.hasAttribute('href'))
  // Separate the four close teaching courtyards with short leader lines.
  const labels:Record<string,number[]> = {
    '图书馆大厅':[100,-136], '图书馆':[5,27], '校史馆':[319,-164], 'A 座教室':[-116,-232],
    '教学楼 A 座':[-254,-240], '教学楼 B 座':[-310,-86],
    '教学楼 C 座':[-292,72], '双廊桥':[-150,8], '教学楼 D 座':[-228,199],
    'A-B 西天桥':[-528,-215], 'A-B 东天桥':[-16,-235],
    'B-C 西天桥':[-535,-108], 'B-C 东天桥':[7,-102],
    'C-D 西天桥':[-553,26], 'C-D 东天桥':[89,98],
    '综合实验楼':[-430,-10], '外语网络楼':[-678,-119],
  }
  stops.forEach((stop,i)=>{
    const [x,z] = labels[stop.name] ?? [-stop.tz,stop.tx]
    const pin = shape('g',{class:'pin'})
    const number = shape('text',{x:x!,y:z!+15})
    number.textContent = String(i+1)
    const px=stop.floor?-(stop.z+stop.tz)/2:-stop.tz
    const py=stop.floor?(stop.x+stop.tx)/2:stop.tx
    pin.append(shape('line',{x1:px,y1:py,x2:x!,y2:z!,stroke:'#fff','stroke-width':4}),
      shape('circle',{cx:x!,cy:z!,r:46}),number)
    const button = document.createElement('button')
    button.setAttribute('aria-label',stop.name)
    const index = document.createElement('b')
    index.textContent = String(i+1).padStart(2,'0')
    button.append(index,stop.name)
    const go = () => {
      dialog.close()
      travel(stop)
    }
    pin.addEventListener('click',go)
    button.onclick = go
    for (const el of [button,pin]) {
      for (const event of ['mouseenter','mouseleave','focus','blur']) {
        el.addEventListener(event,()=>{
          const on = event === 'mouseenter' || event === 'focus'
          for (const item of [button,pin]) item.classList.toggle('active',on)
        })
      }
    }
    svg.append(pin)
    list.append(button)
  })
  const marker = shape('circle',{r:19,fill:'#ff861b',stroke:'white','stroke-width':6,'pointer-events':'none'})
  svg.append(marker)
  function toggle() {
    if (dialog.open) return dialog.close()
    pause()
    marker.setAttribute('cx',String(-position.z))
    marker.setAttribute('cy',String(position.x))
    dialog.showModal()
  }
  dialog.onclose=()=>view(false)
  document.getElementById('close-map')!.onclick=toggle
  document.getElementById('map')!.onclick = toggle
  return {toggle,get open(){return dialog.open}}
}
