import site from '../world/site.json'
import { stops, type Stop } from '../world/stops'

type Position = { x:number, z:number }
let lastX = Infinity, lastZ = Infinity
export function locationLabel({x,z}:Position) {
  if ((x-lastX)**2+(z-lastZ)**2 < 4) return
  lastX = x
  lastZ = z
  let distance = 130**2, label = '校园漫游'
  for (const stop of stops) {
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
  const north = shape('text',{x:580,y:-1220,fill:'#b3ccd4','font-size':62})
  north.textContent = '↑ N'
  svg.append(north)
}

export function campusMap(position:Position, pause:()=>void, travel:(stop:Stop)=>void) {
  const dialog = document.querySelector<HTMLDialogElement>('#atlas')!
  const svg = dialog.querySelector('svg')!
  const list = dialog.querySelector('.stops')!
  drawSite(svg)
  // Separate the four close teaching courtyards with short leader lines.
  const labels:Record<string,number[]> = {
    '教学楼 A 座':[-254,-240], '教学楼 B 座':[-310,-86],
    '教学楼 C 座':[-292,72], '双廊桥':[-150,8], '教学楼 D 座':[-228,199],
    '综合实验楼':[-430,-10], '外语网络楼':[-552,-100],
  }
  stops.forEach((stop,i)=>{
    const [x,z] = labels[stop.name] ?? [-stop.tz,stop.tx]
    const pin = shape('g',{class:'pin'})
    const number = shape('text',{x:x!,y:z!+15})
    number.textContent = String(i+1)
    pin.append(shape('line',{x1:-stop.tz,y1:stop.tx,x2:x!,y2:z!,stroke:'#fff','stroke-width':4}),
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
  dialog.querySelector('button')!.onclick = toggle
  document.getElementById('map')!.onclick = toggle
  return {toggle,get open(){return dialog.open}}
}
