import * as T from 'three'

export function texture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function sign(block?: string) {
  const map = texture(2048, 208, c => {
    c.fillStyle = '#203342'
    c.fillRect(0, 0, 2048, 208)
    c.fillStyle = '#e2b877'
    c.fillRect(0, 2, 2048, 4)
    c.fillRect(0, 202, 2048, 4)
    c.textAlign = 'center'
    c.shadowBlur = 6
    c.shadowColor = '#070f1a'
    c.shadowOffsetY = 5
    c.font = 'bold 126px "Microsoft YaHei",sans-serif'
    c.fillStyle = '#ffe3a1'
    c.fillText(block ? `中 南 大 学  ·  教 学 楼  ${block} 座` : '中 南 大 学 图 书 馆', 1024, 132)
    c.font = 'bold 30px Arial'
    c.fillText(block ? `C E N T R A L   S O U T H   U N I V E R S I T Y      /      ${block}` :
      'C E N T R A L   S O U T H   U N I V E R S I T Y     L I B R A R Y', 1024, 183)
  })
  return new T.MeshBasicMaterial({ map })
}

// Facade coordinates remain continuous across separately destructible panels.
function finish(color: number, glass = false, framed = false) {
  const mat = new T.MeshStandardMaterial({ color, roughness: glass ? 0.19 : 0.8 })
  mat.customProgramCacheKey = () => framed ? 'framed' : glass ? 'glass' : 'ashlar'
  mat.onBeforeCompile = s => {
    // Project on each panel's own axes, including curved façades and roof returns.
    const coordinates = 'varying vec3 facade; varying vec2 panelUv; varying vec2 pane;\n'
    s.vertexShader = coordinates + s.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      facade = (instanceMatrix * vec4(position,1.)).xyz;
      pane = position.xy + .5;
      vec3 u = normalize(instanceMatrix[0].xyz);
      vec3 v = normalize(instanceMatrix[1].xyz);
      vec3 w = normalize(instanceMatrix[2].xyz);
      panelUv = abs(normal.y) > .5 ? vec2(dot(facade,u),dot(facade,w))
        : vec2(dot(facade,abs(normal.x) > .5 ? w : u),dot(facade,v));`)
    s.fragmentShader = coordinates + s.fragmentShader.replace('#include <opaque_fragment>', glass ? `
      vec3 dir = normalize(facade - cameraPosition);
      vec3 reflected = reflect(normalize(vViewPosition),normal);
      vec3 worldRay = (vec4(reflected,0.) * viewMatrix).xyz;
      float angle = worldRay.x*3.1+worldRay.z*2.3;
      float treeLine = .045 + .023*sin(17.*angle) + .009*sin(52.*angle);
      float shade = smoothstep(treeLine-.018,treeLine+.018,worldRay.y);
      float room = fract(sin(dot(floor(panelUv/vec2(2.55,3.28)),vec2(4.71,12.21)))*4138.);
      float blind = 1.-smoothstep(.01,.035,abs(fract(panelUv.y*6.25)-.5));
      float skyline = dir.y + 0.02*sin(dir.x*23.) + 0.012*sin(dir.x*76.);
      vec3 tint = mix(vec3(.008,.028,.046),vec3(.035,.14,.23),smoothstep(-.03,.52,skyline));
      float sheen = pow(.5+.5*cos(14.*dir.x - 10.*dir.y),18.);
      vec2 st = panelUv / vec2(.85, 1.64);
      vec2 fw = clamp(fwidth(st),.0001,.5);
      vec2 seam = abs(fract(st-.5)-.5);
      vec2 lines = (1.-smoothstep(vec2(.0), fw+.007, seam)) * min(vec2(1.), .012/fw);
      float strip = max(lines.x,lines.y);
      outgoingLight = tint + outgoingLight*.15 + vec3(.024,.05,.07)*sheen
        + strip*.048 + vec3(.033,.067,.099)*smoothstep(.045,.055,skyline);
      outgoingLight *= .83+.3*room;
      outgoingLight += mix(vec3(.045,.096,.16),vec3(.004,.023,.013),shade)
        * (.45+.4*smoothstep(.22,.47,abs(worldRay.y)));
      outgoingLight += vec3(.14,.115,.062)*step(.78,room)*blind*(1.-smoothstep(13.,46.,length(vViewPosition)));
      ${framed ? `
        vec2 span = vec2(pane.x * 5., pane.y + .27);
        vec2 edge = abs(fract(span-.5)-.5);
        vec2 fade = max(fwidth(span),vec2(.002));
        vec2 frame = (1.-smoothstep(vec2(.01),fade+.024,edge))*min(vec2(1.),.045/fade);
        float screen = fract(sin(dot(floor(panelUv/vec2(3.9,3.8)),vec2(17.,56.)))*452.3);
        outgoingLight *= (.67+screen*.42) * (1.-.55*smoothstep(.87,1.,pane.y));
        outgoingLight = mix(outgoingLight,vec3(.38,.43,.45),max(frame.x,frame.y));
      ` : ''}
      #include <opaque_fragment>` : `
      vec2 st = panelUv/vec2(1.38,.72);
      vec2 fw = clamp(fwidth(st),.0001,.5);
      vec2 seam = abs(fract(st-.5)-.5)/fw;
      float line = 1.-min(1.,min(seam.x,seam.y));
      float variation = fract(sin(dot(floor(st),vec2(71.38,91.74)))*137.16);
      vec2 edge = fract(st);
      float groove = min(edge.x,edge.y);
      float grain = fract(sin(dot(floor(panelUv*86.),vec2(3.1,53.1)))*742.93);
      float nearFade=1.-smoothstep(7.,36.,length(vViewPosition));
      outgoingLight *= 1.-line*.31 - variation*.056
        + nearFade*((grain-.5)*.062 + .115*(1.-smoothstep(.003,.024,groove)));
      #include <opaque_fragment>`)
  }
  return mat
}

export function facadeMaterials() {
  function plaque(label:string) {
    const map=texture(1024,192,c=>{
      c.fillStyle='#304453'
      c.fillRect(0,0,1024,192)
      c.textAlign='center'
      c.fillStyle='#fff2cc'
      c.font='bold 117px "Microsoft YaHei",sans-serif'
      c.fillText(label,512,137,980)
    })
    return new T.MeshBasicMaterial({map})
  }
  const rand=randomSequence(57)
  const books=texture(1024,512,c=>{
    c.fillStyle='#654231'
    c.fillRect(0,0,1024,512)
    const colors=['#ae562c','#a6312b','#234969','#d09b59','#e5dabb','#264644','#748c74','#444054']
    for(let row=0;row<5;row++) {
      const base=98+row*101
      c.fillStyle='#251f26'
      c.fillRect(12,base-90,1000,90)
      for(let x=16;x<991;) {
        const width=7+rand()*12, h=56+rand()*32
        c.fillStyle=colors[Math.floor(rand()*colors.length)]!
        c.fillRect(x,base-h,width,h)
        c.fillStyle='#f9e5b5'
        c.fillRect(x+1,base-15,width-2,7)
        c.fillRect(x+2,base-h+9,width-4,2)
        x+=width+1
      }
      c.fillStyle='#e5b881'
      c.fillRect(0,base,1024,6)
    }
    c.fillStyle='#bd8453'
    for(let x=0;x<=1024;x+=256) c.fillRect(x-7,0,14,512)
  })
  const info=texture(1024,192,c=>{
    c.fillStyle='#174541'
    c.fillRect(0,0,1024,192)
    c.fillStyle='#f3e1ae'
    c.textAlign='center'
    c.font='bold 83px "Microsoft YaHei",sans-serif'
    c.fillText('借  还  书  处',512,97)
    c.font='bold 30px Segoe UI,sans-serif'
    c.fillText('C I R C U L A T I O N    D E S K',512,154)
  })
  const holes = texture(240, 240, c => {
    c.fillStyle = '#edf0e7'
    c.fillRect(0, 0, 240, 240)
    for (let j = 0; j < 14; j++) for (let i = 0; i < 12; i++) {
      c.clearRect(i * 20 + 4, j * 17 + 3, 12, 12)
    }
  })
  return {
    deskSign:new T.MeshBasicMaterial({map:info}),
    museumSign:plaque('中 南 大 学 校 史 馆'),jiangwan:plaque('江 湾 楼'),bronze:finish(0x715749),
    books:new T.MeshStandardMaterial({map:books,roughness:.87,emissive:0x211711}),
    lamp:new T.MeshBasicMaterial({color:0xfff3c8}),
    oak:finish(0xbb8052),fabric:finish(0x27605e),wall:finish(0xefe5ce),slab:finish(0xb9b5ac),
    tile: finish(0xe6ddcc), pillar: finish(0xfff8e9), soffit: finish(0xbab7af),
    lining: finish(0x605f5d), glass: finish(0x1c506a, true),
    sash: new T.MeshStandardMaterial({ color: 0x334854, metalness: .38 }),
    aluminium: new T.MeshStandardMaterial({ color: 0x9cafb9 }),
    lattice: new T.MeshStandardMaterial({ map: holes, alphaTest: .5 }),
    nameplate: sign(),
    signA: sign('A'), signB: sign('B'), signC: sign('C'), signD: sign('D'),
    bridgeSteel: new T.MeshStandardMaterial({color:0x11625b,metalness:.32,roughness:.49}),
    roof: finish(0xb5c4c7), brick: finish(0xb77558), porcelain: finish(0xf4f1eb),
    seaGlass: finish(0x438a99,true,true), ribbed: finish(0x9fb9c5),
    framed: finish(0x1c506a,true,true),
    canopy: new T.MeshStandardMaterial({color:0xf3f2ec}),
    blueSeats: new T.MeshStandardMaterial({color:0x2674a4}),
    aquaSeats: new T.MeshStandardMaterial({color:0x64bbbf}),
  }
}
