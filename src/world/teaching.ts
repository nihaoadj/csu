import type { Part } from './campus'

type Block = 'A' | 'B' | 'C' | 'D'
type Point = [x: number, z: number]
type Finish = 'tile' | 'pillar' | 'lining' | 'soffit' | 'glass' | 'aluminium' | 'sash'
  | 'lattice' | 'bridgeSteel' | `sign${Block}`

// Metres in the library frame (south, west). Footprints rounded from OpenStreetMap
// contributors, ODbL 1.0. See docs/research/xiaoxiang-campus.md for photo references.
const storey = 4.2
const quarterTurn = Math.PI / 2

export function teachingParts(): Part[] {
  const parts: Part[] = []
  function box(id: string, finish: Finish, x: number, y: number, z: number,
    width: number, height: number, depth: number, yaw = 0, roll = 0) {
    const material = finish === 'glass' ? 'glass'
      : ['tile', 'pillar', 'lining', 'soffit'].includes(finish) ? 'stone' : 'metal'
    parts.push({ id, finish, material, center: [x, y, z], size: [width, height, depth], yaw, roll })
  }

  // The exterior lies to local +Z. Keep the pane free of backing geometry so a
  // broken window exposes the space between the two floor plates.
  function wall(id: string, [x, z]: Point, [x2, z2]: Point, floors: number, bays: number,
    style: 'classroom' | 'arcade' | 'screen' | 'court' | 'auditorium' = 'classroom', entranceBays = 0) {
    const pitch = Math.hypot(x2 - x, z2 - z) / bays
    const yaw = -Math.atan2(z2 - z, x2 - x)
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const top = floors * storey
    const pier = style === 'arcade' ? .94 : .54
    for (let i = 0; i <= bays; i++) {
      const key = `${id}.${i}`
      function panel(name: string, finish: Finish, along: number, y: number, out: number,
        width: number, height: number, depth: number) {
        const u = i * pitch + along
        box(`${key}.${name}`, finish, x + c*u + s*out, y, z - s*u + c*out,
          width, height, depth, yaw)
      }
      const base = Math.abs(i-bays/2) < entranceBays/2 ? 2*storey : 0
      panel('pier', 'pillar', 0, (top+base)/2, -.18, pier, top-base, style === 'arcade' ? 1.65 : .76)
      if (i === bays) break
      const mid = pitch / 2
      const width = pitch - pier
      const recess = style === 'arcade' ? -.86 : -.36
      const first = Math.abs(i+.5-bays/2) < entranceBays/2 ? 2 : 0
      for (let j = first; j < floors; j++) {
        const y = j * storey
        const sill = style === 'auditorium' ? 2.06 : j === 0 ? .48 : 1.05
        const opening = storey - sill - .32
        const edge = j === 0 ? 0 : .32
        panel(`sill.${j}`, 'tile', mid, y + (sill-edge)/2, -.14, width, sill+edge, .55)
        panel(`glass.${j}`, 'glass', mid, y + sill + opening/2, recess, width, opening, .12)
        if (style !== 'court') {
          panel(`rail.${j}`, 'aluminium', mid, y + storey - 1, recess + .1, width, .085, .15)
        }
      }
      if (style !== 'court') {
        for (const u of [.25, .5, .75]) {
          panel(`sash.${u * 4}`, 'sash', pitch*u, (top+first*storey)/2, recess + .085, .116, top-first*storey, .14)
        }
      }
      if (style === 'screen' || style === 'arcade') {
        const bottom = Math.max(1,first)*storey
        panel('screen', 'lattice', mid, (top+bottom)/2, .27, width, top-bottom, .16)
      }
      panel('coping', 'pillar', mid, top + .1, -.05, pitch, .84, .72)
    }
  }

  function slabs(id: string, north: number, south: number, east: number, west: number, floors: number, skew = 0) {
    const rows = Math.ceil((south - north) / 12)
    const cols = Math.ceil((west - east) / 12)
    const dz = (west - east) / cols
    for (let level = 1; level <= floors; level++) {
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const start = north + skew*(j+.5)/cols
          const dx = (south - start) / rows
          box(`${id}.slab.${level}.${i}.${j}`, level === floors ? 'tile' : 'soffit',
            start + (i+.5)*dx, level*storey - .16, east + (j+.5)*dz, dx, .32, dz)
        }
      }
    }
  }

  // A recessed glazed entrance, with an open two-storey portico facing the square.
  function entrance(block: Block, x: number, z: number, outward: -1 | 1, width: number) {
    const id = block + '.porch'
    const back = x - outward * 3.1
    const height = 2*storey
    const bay = width/6
    for (let i = 0; i < 6; i++) {
      const mid = z + (i-2.5)*bay
      box(`${id}.door.${i}`, 'glass', back, height/2, mid, .16, height, bay)
      box(`${id}.jamb.${i}`, 'aluminium', back + outward*.14, height/2, mid - bay/2, .2, height, .14)
      box(`${id}.transom.${i}`, 'sash', back + outward*.12, 3.15, mid, .28, .18, bay)
      box(`${id}.canopy.${i}`, 'pillar', x - outward*1.1, height - .32, mid, 4.8, .64, bay)
    }
    for (const i of [-3, -2, -1, 1, 2, 3]) {
      box(`${id}.column.${i}`, 'pillar', x, height/2, z + i*bay, 1.04, height, .84)
    }
    for (const edge of [-1, 1]) {
      box(`${id}.return.${edge}`, 'lining', (x+back)/2, height/2, z + edge*width/2, 3.1, height, .24)
    }
    box(id + '.sign', `sign${block}`, x + 1.42*outward, height - .4, z, 11, 1.12, .22, outward*quarterTurn)
  }

  // A. The north square is centred on z=254. The two returns around B have
  // different depths. A stepped gallery projects from each return.
  function northBlock() {
    slabs('A.main', -108.5, -87, 188, 315, 4)
    wall('A.north.east', [-108.5,188], [-108.5,232], 4, 8, 'screen')
    wall('A.north.west', [-108.5,276], [-108.5,315], 4, 7, 'screen')
    wall('A.north.hall', [-108.5,232], [-108.5,276], 4, 10, 'arcade', 6)
    wall('A.south', [-87,315], [-87,218], 4, 14)
    entrance('A', -111.7, 254, -1, 26.4)
    for (let i = 0; i <= 10; i++) {
      const z = 232 + i*4.4
      if (i !== 5) box(`A.portico.pier.${i}`, 'pillar', -111.35, 12.4, z, 1.2, 8.8, .89)
      if (i < 2 || i > 8) box(`A.portico.base.${i}`, 'pillar', -111.35, 4, z, 1.2, 8, .89)
      if (i === 10) continue
      box(`A.portico.beam.${i}`, 'tile', -110.3, 16.85, z+2.2, 4.45, .78, 4.4)
      box(`A.portico.ribbon.${i}`, 'glass', -109.3, 18.2, z+2.2, .17, 2, 4.4)
      box(`A.portico.eave.${i}`, 'pillar', -108.2, 19.35, z+2.2, 5, .36, 4.4)
      for (let k = 0; k < 8; k++) {
        box(`A.portico.fin.${i}.${k}`, 'pillar', -111.3, 12.4, z + (k+.5)*.55, .45, 7.9, .12)
      }
    }
    slabs('A.east', -102.8, -69, 166, 188, 4)
    slabs('A.east.end', -89, -69, 158.5, 166, 4)
    slabs('A.east.return', -87, -69, 188, 218, 4)
    wall('A.east.end', [-69,158.5], [-89,158.5], 4, 4, 'screen')
    wall('A.east.step', [-89,166], [-102.8,166], 4, 2)
    wall('A.east.outside', [-102.8,166], [-102.8,188], 4, 4)
    wall('A.east.corner', [-89,158.5], [-89,166], 4, 1)
    wall('A.east.shoulder', [-102.8,188], [-108.5,188], 4, 1)
    wall('A.east.inside', [-69,218], [-69,158.5], 4, 9)
    wall('A.east.court', [-87,218], [-69,218], 4, 3)
    slabs('A.west', -99, -65, 315, 329, 4)
    slabs('A.west.end', -81, -65, 329, 331.5, 4)
    wall('A.west.outside', [-99,315], [-99,329], 4, 3)
    wall('A.west.face', [-99,329], [-81,329], 4, 3)
    wall('A.west.end', [-81,331.5], [-65,331.5], 4, 3, 'screen')
    wall('A.west.shoulder', [-108.5,315], [-99,315], 4, 2)
    wall('A.west.corner', [-81,329], [-81,331.5], 4, 1)
    slabs('A.west.return', -77.5, -65, 308, 315, 4)
    wall('A.west.inside', [-65,331.5], [-65,308], 4, 4)
    wall('A.west.court', [-77.5,315], [-87,315], 4, 2)
    wall('A.west.return', [-65,308], [-77.5,308], 4, 2)
    wall('A.west.reveal', [-77.5,308], [-77.5,315], 4, 1)
    for (const [side, x, z] of [['east',-69,182], ['west',-65,311]] as const) {
      for (let level = 1; level <= 4; level++) {
        box(`A.link.${side}.${level}`, 'soffit', (x-50)/2, level*storey-.2, z, -50-x, .4, 3.8)
        for (const edge of [-1,1]) {
          box(`A.link.${side}.${level}.${edge}`, 'aluminium', (x-50)/2, level*storey-3.25,
            z + edge*1.82, -50-x, 1, .14)
        }
      }
    }
  }

  function middleBlocks() {
    // B has broad classroom wings and two narrow courtyards. Preserve the
    // setbacks at both ends of the long side facing C.
    slabs('B.north', -49.5, -34, 151, 329, 6)
    slabs('B.south', -23, -11, 153, 329, 6)
    slabs('B.east', -11, -5.4, 153, 234, 6)
    slabs('B.west', -11, -3.3, 274, 329, 6)
    slabs('B.east.end', -47, -25, 146.5, 151, 6)
    slabs('B.west.end', -40, -22, 329, 339.5, 6)
    for (const [side, start, end] of [['east',151,170], ['hall',231,274], ['west',310,329]] as const) {
      slabs('B.cross.' + side, -34, -23, start, end, 6)
    }
    wall('B.north', [-49.5,151], [-49.5,329], 6, 19, 'court')
    wall('B.east.end', [-25,146.5], [-47,146.5], 6, 4, 'screen')
    wall('B.east.face', [-5.4,153], [-25,153], 6, 3, 'arcade')
    wall('B.west.end', [-40,339.5], [-22,339.5], 6, 3, 'screen')
    wall('B.west.face', [-22,329], [-3.3,329], 6, 3)
    wall('B.south.east', [-5.4,234], [-5.4,153], 6, 11)
    wall('B.south.hall', [-11,274], [-11,234], 6, 6, 'arcade', 4)
    wall('B.south.west', [-3.3,329], [-3.3,274], 6, 8)
    wall('B.reveal.east', [-11,234], [-5.4,234], 6, 1)
    wall('B.reveal.west', [-3.3,274], [-11,274], 6, 1)
    for (const [side, start, end, bays] of [['east',170,231,6], ['west',274,310,4]] as const) {
      wall(`B.${side}.inner`, [-34,end], [-34,start], 6, bays, 'court')
      wall(`B.${side}.outer`, [-23,start], [-23,end], 6, bays, 'court')
    }
    entrance('B', -10.5, 254, 1, 40*4/6)

    // C is a single thin bar, slightly skewed in plan. Its end stair towers
    // stand beyond the teaching bays, facing the lawn and the dining hall.
    slabs('C.bar', 38.2, 54.2, 155.5, 345, 6, 3.1)
    slabs('C.hall', 54.2, 58, 239, 268, 6)
    wall('C.north.east', [38.2,155.5], [39.5,235.5], 6, 12)
    wall('C.north.hall', [39.5,235.5], [40,271.5], 6, 6, 'screen', 4)
    wall('C.north.west', [40,271.5], [41.3,345], 6, 11)
    wall('C.south.east', [54.2,239], [54.2,155.5], 6, 11, 'arcade')
    wall('C.south.hall', [58,268], [58,239], 6, 4, 'court')
    wall('C.south.west', [54.2,345], [54.2,268], 6, 10, 'arcade')
    wall('C.west', [41.3,345], [54.2,345], 6, 3)
    wall('C.east', [54.2,155.5], [38.2,155.5], 6, 3)
    for (const [side, east, west, width] of [['east',141,155.5,4.6], ['west',345,355.6,7.2]] as const) {
      const x = 47.6
      const depth = west-east
      slabs('C.tower.'+side, x-width/2, x+width/2, east, west, 6)
      wall(`C.${side}.stair`, [x-width/2,east], [x-width/2,west], 6, 2, 'screen')
      wall(`C.${side}.back`, [x+width/2,west], [x+width/2,east], 6, 2, 'court')
      const end = side === 'east' ? east : west
      box(`C.${side}.end`, 'tile', x, storey*3, end, width, storey*6, .5)
      box(`C.${side}.cap`, 'pillar', x, storey*6+1, (east+west)/2, width+.55, 2, depth+.55)
    }
    entrance('C', 39.6, 253.5, -1, 24)
  }

  function bridges() {
    // Two separate spans. Each diagonal joins successive deck levels and
    // leaves a clear sight line through the green steelwork to the courtyard.
    for (const [side, z, width] of [['east',235.4,4], ['west',271.8,3.6]] as const) {
      const pitch = 51/8
      for (let i = 0; i < 8; i++) {
        const x = -11 + (i+.5)*pitch
        for (let j = 1; j <= 4; j++) {
          const key = `BC.${side}.${i}.${j}`
          const y = storey*j
          box(key+'.deck', 'soffit', x, y-.18, z, pitch, .36, width)
          for (const edge of [-1,1]) {
            const at = z + edge*(width/2-.12)
            const id = key + '.' + edge
            box(id+'.girder', 'bridgeSteel', x, y-.16, at, pitch, .52, .34)
            if (j === 4) continue
            box(id+'.guard', 'glass', x, y+.55, at, pitch, 1.1, .08)
            box(id+'.rail', 'bridgeSteel', x, y+1.13, at, pitch, .11, .18)
            box(id+'.brace', 'bridgeSteel', x, y+storey/2, at, Math.hypot(pitch,storey),
              .28, .26, 0, (i%2 ? -1 : 1)*Math.atan2(storey,pitch))
          }
        }
      }
    }
  }

  // The two lecture halls have different radii. Follow the respective grass
  // boundaries from the straight central gallery to the outer stair towers.
  function fan(side: 'east' | 'west', cx: number, cz: number, radius: number, bays: number) {
    const direction = side === 'east' ? -1 : 1
    const step = quarterTurn/bays
    const inner = radius*.35
    const depth = (radius-inner)/6
    const top = 3*storey
    function point(angle: number, r: number): Point {
      return [cx+r*Math.sin(angle), cz+direction*r*Math.cos(angle)]
    }
    for (let i = 0; i < bays; i++) {
      const id = `D.${side}.arc.${i}`
      const angle = (i+.5)*step
      const yaw = direction*angle
      const a = point(i*step, radius), b = point((i+1)*step, radius)
      wall(id, direction > 0 ? a : b, direction > 0 ? b : a, 3, 1, 'auditorium')
      const [x,z] = point(angle, inner)
      box(id+'.court', 'tile', x, top/2, z, 2*inner*Math.tan(step/2), top, .6, yaw)
      for (let j = 0; j < 6; j++) {
        const r = inner + (j+.5)*depth
        const [rx,rz] = point(angle,r)
        const width = 2*(r+depth/2)*Math.tan(step/2)
        // Adjacent rectangular roof tiles overlap at the narrow edge.
        const height = top-.3 - .17*j + (i%2)*.025
        box(id+'.roof.'+j, 'pillar', rx, height, rz, width, .82, depth+.08, yaw)
      }
      const [mx,mz] = point(angle,(inner+radius)/2)
      box(id+'.rib', 'sash', mx, top-.08, mz, .9, .98, radius-inner, yaw)
      const [ex,ez] = point(angle,radius-.4)
      box(id+'.fascia', 'tile', ex, top-.44, ez, radius*step, 1.1, 1.35, yaw)
    }
    const stairAngle = side === 'east' ? .8 : 1.15
    const [x,z] = point(stairAngle, radius+5.5)
    box(`D.${side}.stair`, 'tile', x, top/2, z, 10, top, 12, direction*stairAngle)
    box(`D.${side}.cap`, 'aluminium', x, top+.17, z, 10.4, .35, 12.4, direction*stairAngle)
    const [gx,gz] = point(stairAngle, radius+11.6)
    box(`D.${side}.stair.glass`, 'glass', gx, top/2, gz, 6, top-.8, .22, direction*stairAngle)
  }

  function southBlock() {
    fan('east', 81, 215, 80, 17)
    fan('west', 106.5, 300, 54, 12)
    slabs('D.back', 77, 106.5, 272, 344, 4)
    wall('D.back.north', [77,272], [77,344], 4, 8)
    wall('D.back.west', [77,344], [106.5,344], 4, 4)
    wall('D.back.south', [106.5,344], [106.5,300], 4, 5, 'court')
    wall('D.east.north', [81,135], [81,215], 3, 9, 'court')
    slabs('D.center', 82, 161, 215, 272, 3)
    slabs('D.west', 106.5, 161, 272, 300, 3)
    slabs('D.front', 161, 173.5, 226, 278, 3)
    wall('D.center.north', [82,215], [82,272], 3, 7, 'court')
    wall('D.front.south', [173.5,278], [173.5,226], 3, 8, 'arcade', 4)
    wall('D.front.east', [173.5,226], [161,226], 3, 2, 'court')
    wall('D.front.west', [161,278], [173.5,278], 3, 2, 'court')
    wall('D.side.east', [161,226], [161,215], 3, 2)
    wall('D.side.west', [161,300], [161,278], 3, 3)
    entrance('D', 173.5, 252, 1, 26)
    for (const z of [236.5,270]) {
      for (let j = 1; j <= 3; j++) {
        const id = `D.gallery.${z}.${j}`
        box(id+'.floor', 'soffit', 68, j*storey-.21, z, 28, .42, 4)
        for (const edge of [-1,1]) {
          box(id+'.guard.'+edge, 'tile', 68, j*storey-3.62, z+edge*1.9, 28, 1.16, .2)
        }
      }
    }
  }

  northBlock()
  middleBlocks()
  bridges()
  southBlock()
  return parts
}
