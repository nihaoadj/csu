import type { Part, Vec3 } from './campus'

// Inferred room layouts. Keep the entrance aisle open and the indoor components
// in the parent building's namespace so restoration also repairs the interior.
export function libraryInterior() {
  const parts:Part[]=[]
  function box(id:string,finish:string,center:Vec3,size:Vec3,support?:string) {
    const name='library.inside.'+id
    parts.push({id:name,finish,center,size,support,
      material:finish==='lamp'||finish==='sash'||finish==='deskSign'?'metal':'stone'})
    return name
  }
  function wing(id:string,x0:number,x1:number,z0:number,z1:number,levels:number[]) {
    const nx=Math.ceil((x1-x0)/9),nz=Math.ceil((z1-z0)/9)
    const dx=(x1-x0)/nx,dz=(z1-z0)/nz
    for(let l=0;l<levels.length-1;l++) {
      const base=levels[l]!,top=levels[l+1]!,h=top-base
      for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) {
        const x=x0+(i+.5)*dx,z=z0+(j+.5)*dz
        const key=`${id}.${l}.${i}.${j}`
        const floor=l ? box(key+'.floor','slab',[x,base-.15,z],[dx,.3,dz]) : undefined
        const foyer = id==='main' && l===0 && i>=1 && i<=4 && j>=3
        if(i && j && !foyer) box(key+'.pier','pillar',[x-dx/2,base+h/2,z-dz/2],[.58,h,.58])
        if(l===0 || (i+j)%2===0) {
          box(key+'.lamp','lamp',[x,top-.39,z],[3,.11,.33],
            l+2<levels.length ? `library.inside.${id}.${l+1}.${i}.${j}.floor` : undefined)
        }
        if(id==='main' && l===0 && i>=1 && i<=4 && j>=3) continue
        if(i===nx-1 || (i===2 && j%3===0)) {
          box(key+'.wall','wall',[x,base+(h-.3)/2,z-dz/2+.12],[dx-2.1,h-.3,.21],floor)
        }
        if((l===4 || i===1 || i===4) && j%2===1) {
          const desk=box(key+'.table','oak',[x,base+.81,z],[3.5,.15,1.2],floor)
          for(const side of [-1,1]) {
            box(key+'.leg'+side,'sash',[x+side*1.48,base+.38,z],[.14,.76,1],desk)
            box(key+'.seat'+side,'fabric',[x+.73*side,base+.32,z+1],[.62,.64,.58],floor)
          }
        } else if(l!==4 && i!==3) {
          for(const s of [-1,1]) box(key+'.stack'+s,'books',[x,base+1.03,z+s*1.58],[dx*.62,2.06,.58],floor)
        }
      }
    }
  }
  wing('main',-39,3,-57.6,-9.25,[0,4.5,9,13.5,18,22.5,27,29])
  wing('atrium',3.7,21.9,-54.4,-12.9,[0,4.5,9,13.5,18,22.5,27,29])
  wing('return',22.7,30,-57.6,-9.25,[0,4.5,9,13.5,18,22.5,27,29])
  wing('north',-77.9,-50.3,-30.3,5,[0,4.1,8.2,12.3,16.4,21])
  wing('south',32,75.8,-58.5,-11,[0,3.7,7.4,11.1,14.8])
  for(let l=1;l<7;l++) {
    // Step back above the taller west entrance and the glazed atrium.
    for(let i=0;i<4;i++) {
      const y=l===1?5.35:l*4.5
      box('foyer.'+l+'.'+i,'slab',[-33+8*i,y-.15,-5.3],[8,.3,7.9])
    }
  }
  for(const x of [-26,-6]) {
    box('hall.pier'+x,'pillar',[x,2.6,-5],[.7,5.2,.7])
    box('hall.lamp'+x,'lamp',[x+2,4.95,-5],[2.8,.1,.35],'library.inside.foyer.1.'+(x===-26?1:3))
  }
  for(let i=-1;i<=1;i++) {
    const x=-15+3*i
    const desk=box('service.'+i,'oak',[x,.55,-18.7],[2.97,1.1,1.2])
    box('service.top.'+i,'slab',[x,1.14,-18.7],[3,.1,1.44],desk)
    box('service.screen.'+i,'sash',[x,1.42,-18.86],[.87,.56,.17],desk)
    box('service.wall.'+i,'fabric',[x,2.07,-21.5],[3,4.14,.34])
  }
  for(const side of [-1,1]) {
    for(let i=0;i<12;i++) {
      const x=-15+side*(4.64+i*.17)
      box('hall.batten.'+side+'.'+i,'oak',[x,2.07,-21.5],[.092,4.14,.33])
    }
    for(const z of [-13,-23,-33]) {
      const x=-15+side*8.2
      const column=box('hall.column.'+side+'.'+z,'pillar',[x,2.1,z],[.84,4.2,.84])
      box('hall.base.'+side+'.'+z,'fabric',[x,.37,z],[.93,.74,.93],column)
      box('hall.trim.'+side+'.'+z,'oak',[x,3.87,z],[1.12,.21,1.12],column)
    }
  }
  for(const z of [-13,-18,-23,-28,-33]) {
    const support=parts.find(p=>p.finish==='slab' && p.id.startsWith('library.inside.main.1.')
      && Math.abs(p.center[0]+15)<=p.size[0]/2 && Math.abs(p.center[2]-z)<=p.size[2]/2)
    box('hall.beam.'+z,'slab',[-15,3.97,z],[17.6,.46,.81],support?.id)
    for (const side of [-1,1]) box('hall.strip.'+side+'.'+z,'lamp',[-15+side*4,3.69,z],
      [6.6,.1,.19],'library.inside.hall.beam.'+z)
  }
  box('service.sign','deskSign',[-15,2.87,-21.28],[5.8,1.09,.15],'library.inside.service.wall.0')
  return parts
}

// Room strips fit inside the v0.3.2 wings. Leave bridge landings, open
// galleries and the fan-shaped lecture hall perimeter free of invented walls.
export function classrooms() {
  const parts:Part[]=[]
  const gallery=[0,3.05,7.35,11.65,15.95,20.25,24.55]
  for(const [block,x0,x1,start,end,levels] of [
    ['A',-105.7,-95,194,314,[0,2.71,7.35,11.99,16.01]],
    ['B',-46,-35.25,155,328,gallery],
    ['B',-21.3,-10.1,156,231,gallery],
    ['B',-19.3,-7.9,276,326,gallery],
    ['C',44.2,54,157,230,gallery],
    ['C',44.2,54,276,344,gallery],
    ['D',75.3,88.5,239,267,[0,3.6,7.35,11.55]],
  ] as const) {
    const pitch=(end-start)/Math.ceil((end-start)/12)
    for(let floor=0;floor<levels.length-1;floor++) {
      const y=levels[floor]!,h=levels[floor+1]!-y-.25
      for(let row=0;row<Math.round((end-start)/pitch);row++) {
        const z=start+(row+.5)*pitch
        const id=`${block}.classroom.${x0}.${start}.${floor}.${row}`
        const slice=(level:number)=>`${block}.classroom.${x0}.${start}.${level}.${row}.slab`
        const box=(tag:string,finish:string,center:Vec3,size:Vec3,support?:string)=>{
          const key=id+'.'+tag
          parts.push({id:key,center,size,finish,support,material:finish==='lamp'||finish==='sash'?'metal':'stone'})
          return key
        }
        const w=Math.min(14,x1-x0-3.2),x=x0+w/2
        const base=floor ? slice(floor) : undefined
        if(floor) box('slab','slab',[(x0+x1)/2,y-.125,z],[x1-x0,.25,pitch])
        if(Math.abs(z-254)<15 && floor<2 && block!=='D') continue
        const wall=box('division','wall',[x,y+h/2,z-pitch/2],[w,h,.2],base)
        box('blackboard','fabric',[x,y+1.82,z-pitch/2+.15],[5.2,1.36,.09],wall)
        box('corridor','wall',[x+w/2,y+h/2,z],[.18,h,pitch-2.6],base)
        box('light','lamp',[x,y+h-.12,z],[3.5,.12,.36],floor+2<levels.length?slice(floor+1):undefined)
        for(const side of [-1,1]) {
          const at=z+side*1.7
          const desk=box('desk'+side,'oak',[x,y+.81,at],[w*.68,.1,.7],base)
          const seat=box('seat'+side,'fabric',[x,y+.45,at+.91],[w*.64,.1,.46],base)
          box('apron'+side,'oak',[x,y+.626,at-.24],[w*.67,.28,.056],desk)
          for(const col of [-1,0,1]) {
            const u=x+col*w*.297
            box('foot'+side+'.'+col,'sash',[u,y+.38,at],[.078,.76,.49],desk)
            box('support'+side+'.'+col,'sash',[u,y+.2,at+.91],[.078,.4,.33],seat)
          }
          for(let i=-3;i<=3;i++) box('back'+side+'.'+i,'fabric',
            [x+i*w*.09,y+.745,at+1.11],[w*.082,.49,.062],seat)
        }
      }
    }
  }
  return parts
}
