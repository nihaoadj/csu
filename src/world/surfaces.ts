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

function sign() {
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
    c.fillText('中 南 大 学 图 书 馆', 1024, 132)
    c.font = 'bold 30px Arial'
    c.fillText('C E N T R A L   S O U T H   U N I V E R S I T Y     L I B R A R Y', 1024, 183)
  })
  return new T.MeshBasicMaterial({ map })
}

// Facade coordinates remain continuous across separately destructible panels.
function finish(color: number, glass = false) {
  const mat = new T.MeshStandardMaterial({ color, roughness: glass ? 0.19 : 0.8 })
  mat.customProgramCacheKey = () => glass ? 'glass' : 'ashlar'
  mat.onBeforeCompile = s => {
    // The exported boxes are axis aligned. Use both in-plane axes even on roofs and returns.
    const coordinates = 'varying vec3 facade; varying vec2 panelUv;\n'
    s.vertexShader = coordinates + s.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      facade = (instanceMatrix * vec4(position,1.)).xyz;
      panelUv = abs(normal.y) > .5 ? facade.xz : (abs(normal.x) > .5 ? facade.zy : facade.xy);`)
    s.fragmentShader = coordinates + s.fragmentShader.replace('#include <opaque_fragment>', glass ? `
      vec3 dir = normalize(facade - cameraPosition);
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
      #include <opaque_fragment>` : `
      vec2 st = panelUv/vec2(1.38,.72);
      vec2 fw = clamp(fwidth(st),.0001,.5);
      vec2 seam = abs(fract(st-.5)-.5)/fw;
      float line = 1.-min(1.,min(seam.x,seam.y));
      float variation = fract(sin(dot(floor(st),vec2(71.38,91.74)))*137.16);
      outgoingLight *= 1.-line*.28 - variation*.044;
      #include <opaque_fragment>`)
  }
  return mat
}

export function facadeMaterials() {
  const holes = texture(240, 240, c => {
    c.fillStyle = '#edf0e7'
    c.fillRect(0, 0, 240, 240)
    for (let j = 0; j < 14; j++) for (let i = 0; i < 12; i++) {
      c.clearRect(i * 20 + 4, j * 17 + 3, 12, 12)
    }
  })
  return {
    tile: finish(0xe6ddcc), pillar: finish(0xfff8e9), soffit: finish(0xbab7af),
    lining: finish(0x605f5d), glass: finish(0x1c506a, true),
    sash: new T.MeshStandardMaterial({ color: 0x334854, metalness: .38 }),
    aluminium: new T.MeshStandardMaterial({ color: 0x9cafb9 }),
    lattice: new T.MeshStandardMaterial({ map: holes, alphaTest: .5 }),
    nameplate: sign(),
  }
}
