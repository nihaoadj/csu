import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const $=s=>document.querySelector(s)
const {catalog,embedded}=window.assets
const byId=new Map(catalog.map(a=>[a.id,a]))
const cache=new Map(), loader=new GLTFLoader()
const canvas=$('canvas')
let current='walk',lod='near',collisions=false
function data(name) {
  return Uint8Array.from(atob(embedded[name]), c=>c.charCodeAt(0))
}
function load(name){
  if(!cache.has(name)) cache.set(name,loader.parseAsync(data(name).buffer,'').then(g=>g.scene))
  return cache.get(name)
}
function pressed(item,value) { item.setAttribute('aria-pressed',String(value)) }
function issue(e) {
  $('#status').hidden=false
  $('#status').textContent='无法显示模型，请检查 WebGL 2 支持并重试。'+e.message
  console.error(e)
}

async function start(){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.02,140)
  const controls=new OrbitControls(camera,canvas)
  controls.minZoom=.48
  controls.maxZoom=8
  controls.maxPolarAngle=Math.PI*.494
  const sky=new T.HemisphereLight(0xfffbf3,0xe2eff7,1.81)
  const sun=new T.DirectionalLight(0xfff2d3,2.12)
  sun.position.set(-7,12,4)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.00036
  sun.shadow.radius=3
  const rim=new T.DirectionalLight(0xd5efff,.81)
  rim.position.set(4,3,-6)
  const ground=new T.Mesh(new T.PlaneGeometry(180,180),new T.ShadowMaterial({opacity:.204,color:0x183b36}))
  ground.rotation.x=-Math.PI/2
  ground.receiveShadow=true
  scene.add(ground,sky,sun,rim)
  const layer=new T.Group()
  const wire=new T.EdgesGeometry(new T.BoxGeometry())
  const green=new T.LineBasicMaterial({color:0x0066ff,depthTest:false,transparent:true,opacity:.97})
  const frame=new T.Group()
  scene.add(layer,frame)
  function showBounds(){
    frame.clear()
    if(!collisions) return
    const model=layer.children[0]
    if(!model) return
    model.updateMatrixWorld()
    model.traverse(part=>{
      const id=part.userData.assetId?.split('.').pop()
      if(!id) return
      for(const c of byId.get(id).colliders){
        const line=new T.LineSegments(wire,green)
        line.scale.fromArray(c.size)
        line.position.fromArray(c.center)
        line.applyMatrix4(part.matrixWorld)
        line.renderOrder=100
        frame.add(line)
      }
    })
  }
  const draw=()=>renderer.render(scene,camera)
  function projection(width,height,thumb=false) {
    const ratio=width/height
    const sample=current==='walk'
    const [w,h,d]=byId.get(current).size
    const span=sample?Math.max(18.98/ratio,14.75):
      Math.max((w*.93+d*.44)*1.21/ratio,(h*.91+(.42*w+.88*d)*.42)*(thumb?1.15:1.63))
    camera.left=-span*ratio/2
    camera.right=span*ratio/2
    camera.top=span/2
    camera.bottom=-span/2
    camera.updateProjectionMatrix()
    const range=sample?10.5:Math.max(w,h,d)*1.17
    Object.assign(sun.shadow.camera,{top:range,bottom:-range,left:-range,right:range})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias=.002*range
    ground.position.y=sample?-.65:-.004
  }
  function pose(){
    const sample=current==='walk'
    const h=byId.get(current).size[1]
    const target=sample?1.325:h*.51
    camera.zoom=1
    camera.position.set(...(sample?[11,14.1+target,22]:[10,10.4+target,22]))
    camera.lookAt(0,target,0)
    controls.target.set(0,target,0)
    controls.update()
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(w,h,false)
    projection(w,h)
    draw()
  }
  function place(model){
    layer.clear()
    layer.add(model)
    model.traverse(o=>{
      if(o.isMesh) {o.castShadow=true;o.receiveShadow=true}
    })
    showBounds()
  }
  let serial=0
  async function choose(id,reset=true) {
    const ticket=++serial
    const entry=byId.get(id)
    $('#save').disabled=true
    const model=await load(entry[lod].filename)
    if(ticket!==serial) return
    current=id
    place(model)
    if(reset) pose()
    resize()
    $('#tag').textContent=entry.category
    $('h2').textContent=entry.name
    $('#description').textContent=entry.description
    const stats=[id==='walk'?'16 种道具':entry.size.map(n=>Number(n.toFixed(2))).join(' × ')+' m（宽高深）',
      entry[lod].triangles.toLocaleString('en-US')+' 三角面',
      (entry[lod].bytes/1024).toFixed(0)+' KB']
    if(collisions) stats.push(frame.children.length+' 个碰撞框')
    $('#metrics').innerHTML=stats.map(value=>'<span>'+value+'</span>').join('<b></b>')
    pressed($('#overview'),id==='walk')
    pressed($('#near'),lod==='near')
    pressed($('#far'),lod==='far')
    pressed($('#hit'),collisions)
    for(const button of document.querySelectorAll('.tile')) pressed(button,id===button.dataset.id)
    $('.hint').lastChild.textContent = id==='walk' ? '拖动旋转　滚轮缩放　单击查看道具' : '拖动旋转　滚轮缩放　右键平移'
    $('#save').disabled=false
    $('#status').hidden=true
  }

  const assets=catalog.filter(e=>e.id!=='walk')
  await Promise.all(catalog.map(e=>load(e.near.filename)))
  renderer.setSize(360,250,false)
  renderer.shadowMap.enabled=false
  for(const item of assets) {
    current=item.id
    place(await load(item.near.filename))
    pose()
    projection(360,250,true)
    draw()
    const tile=document.createElement('button'), image=new Image()
    image.alt=''
    image.src=canvas.toDataURL()
    tile.className='tile'
    tile.dataset.id=item.id
    tile.append(image,document.createTextNode(item.name))
    tile.onclick=()=>choose(item.id).catch(issue)
    $('#list').append(tile)
  }
  renderer.shadowMap.enabled=true
  ground.material.needsUpdate=true
  for(const c of new Set(assets.map(e=>e.category))) $('#category').add(new Option(c,c))
  function filter(){
    const q=$('#query').value.trim().toLowerCase(),category=$('#category').value
    let count=0
    for(const tile of document.querySelectorAll('.tile')){
      const e=byId.get(tile.dataset.id)
      tile.hidden=!!category && category!==e.category || !(e.id+e.name+e.category+e.description).includes(q)
      if(!tile.hidden) count++
    }
    $('#list').scrollTo(0,0)
    $('#count').textContent=count
    $('#empty').hidden=count>0
  }
  $('#category').onchange=filter
  $('#query').oninput=filter
  $('#clear').onclick=()=>{ $('#query').value=''; $('#category').value=''; filter() }
  $('#save').onclick=()=>{
    const file=byId.get(current)[lod].filename
    const a=document.createElement('a')
    a.download=file
    a.href=URL.createObjectURL(new Blob([data(file)],{type:'model/gltf-binary'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  $('#overview').onclick=()=>choose('walk').catch(issue)
  for(const l of ['near','far']) $('#'+l).onclick=()=>{lod=l; choose(current,false).catch(issue)}
  $('#hit').onclick=()=>{collisions=!collisions; choose(current,false).catch(issue)}
  function zoom(amount){
    camera.zoom=T.MathUtils.clamp(camera.zoom*amount,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix()
    draw()
  }
  $('#plus').onclick=()=>zoom(1.25)
  $('#minus').onclick=()=>zoom(.8)
  $('#reset').onclick=()=>{pose();draw()}
  // Picking uses baked asset IDs, independent of GLB node name suffixes and LOD.
  let press
  canvas.addEventListener('pointerdown',e=>{
    press=e.button===0 && e.isPrimary ? [e.clientX,e.clientY] : null
  })
  canvas.addEventListener('pointerup',e=>{
    if(current!=='walk'||!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>4) return
    press=null
    const rect=canvas.getBoundingClientRect()
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
    let node=ray.intersectObject(layer,true)[0]?.object
    while(node && !node.userData.assetId) node=node.parent
    if(!node) return
    const id=node.userData.assetId.split('.').pop()
    $('#clear').click()
    document.querySelector('[data-id="'+id+'"]').scrollIntoView({block:'nearest',inline:'nearest'})
    choose(id).catch(issue)
  })
  await choose('walk')
  controls.addEventListener('change',draw)
  new ResizeObserver(resize).observe(canvas.parentElement)
}

start().catch(issue)
