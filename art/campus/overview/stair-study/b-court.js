import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Local metres, floor at zero. The corridor and parapet details follow
// VID20261230110749 at 25–31, 35–40 and 45–62 s. The planting and parked
// vehicles suggest the lower courtyard seen at 83–93 s. Positions estimated.
export function addCourt(group){
  const court=new T.Group();
  court.name='B 座一层 · 临院横廊与下层树池';
  group.add(court);
  const solid=[],glass=[],lit=[],foliage=[];
  function add(g,c,list=solid){
    const rgb=new T.Color(c), colors=new Float32Array(3*g.attributes.position.count);
    for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));list.push(g);
  }
  function finish(name,geos,options={}){
    const geom=mergeGeometries(geos),mat=new T.MeshStandardMaterial({
      roughness:.7,vertexColors:true,...options
    });
    const mesh=new T.Mesh(geom,mat);
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=geos!==glass&&geos!==lit;
    court.add(mesh);
    for(const g of geos)g.dispose();
  }
  const wall='#eeede6',frame='#40494c',metal='#a6b0b3',base='#414343',steel='#747e82';
  let seed=89;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const axis=new T.Vector3(0,1,0);
  for(const s of [-1,1]){
    // Coordinates below use distance away from the centreline on either side.
    const v=(u,y,z)=>new T.Vector3(s*u,y,z);
    const box=(u,y,z,w,h,d,c,list)=>add(new T.BoxGeometry(w,h,d).translate(s*u,y,z),c,list);
    function rod(a,b,r,c,r2=r){
      const p=v(...a),q=v(...b),offset=q.clone().sub(p),center=p.lerp(q,.5);
      const g=new T.CylinderGeometry(r2,r,offset.length(),10);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,offset.normalize()));
      add(g.translate(...center.toArray()),c);
    }
    // Exact butt joint against the existing lobby slab at |x|=9.4.
    box(11.375,-.127,-6.85,3.95,.21,5.7,'#adaea6');
    box(11.375,-.016,-6.85,3.95,.012,5.7,'#989893');
    box(11.375,4.155,-6.85,3.95,.066,5.7,'#c2c2bb');
    box(11.375,4.116,-6.85,3.95,.012,5.7,'#a4a6a2');
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){
      const tile=j===0||j===5?'#c3bfb1':i===2&&j===2?'#a6a7a2':(i+j)%2?'#dbd5c6':'#d9d2c3';
      box(9.4+(i+.5)*.9875,-.005,-4-(j+.5)*.95,.984,.01,.947,tile);
    }
    for(let i=0;i<7;i++)for(let j=0;j<10;j++)
      box(9.4+(i+.5)*3.95/7,4.105,-4-(j+.5)*.57,3.95/7-.005,.01,.565,wall);
    for(const z of [-5.47,-8.04]){
      rod([11.38,4.1,z],[11.38,4.045,z],.184,steel);
      add(new T.CylinderGeometry(.16,.15,.03,24).translate(s*11.38,4.031,z),'#fff7dd',lit);
    }
    box(11.375,2.05,-9.62,3.95,4.10,.16,wall);
    box(11.30,.069,-9.525,3.8,.138,.03,base);

    // Service doors beside the stairs, with narrow inset vision
    // panels, closers and lever handles.
    function door(){
      const part=(u,h,d,w,t,l,c,list)=>box(11.36+u,h,-9.54+d,w,t,l,c,list);
      part(0,1.22,.035,1.65,2.44,.07,frame);
      for(const side of [-1,1]){
        part(side*.383,1.184,.077,.753,2.35,.035,'#989f9f');
        part(side*.38,1.584,.1,.25,1.105,.021,frame);
        part(side*.38,1.584,.113,.197,1.045,.009,'#425969');
        part(side*.38,1.975,.12,.19,.085,.006,'#687f87');
        part(side*.063,1.05,.117,.056,.22,.045,metal);
        part(side*.12,1.08,.147,.185,.026,.045,steel);
        part(side*.47,2.29,.124,.27,.081,.058,steel);
      }
      // Blue wayfinding sign with a stair pictogram and arrow. No invented
      // room numbers, floor names or institutional text.
      part(0,2.711,.024,.73,.28,.048,'#235475');
      for(let i=0;i<4;i++)part(-.256+i*.055,2.653+i*.035,.052,.059,.037,.008,wall);
      part(.162,2.704,.053,.225,.027,.01,wall);
      for(let i=0;i<3;i++)for(const k of [-1,1])
        part(.255-i*.024,2.704+k*i*.023,.054,.031,.031,.008,wall);
      part(1.29,.384,.028,.385,.17,.056,frame);
      part(1.29,.384,.06,.35,.133,.011,'#08714c');
      for(const u of [1.18,1.4])part(u,.384,.07,.026,.086,.009,'#72ffaf',lit);
      part(1.29,.384,.07,.12,.02,.009,'#72ffaf',lit);
    }
    door();
    if(s<0){
      // At 37–40 s the cooler is on the left when looking towards the
      // planted court. Face it into the entrance-side cross passage.
      const offsets=[solid.length,lit.length,glass.length];
      // Recessed cooler against the back wall. Bottles and front glass
      // are separate meshes so the contents remain visible from the side.
      box(11.5,1.018,-9.198,1.16,2.036,.654,'#eaebea');
      box(11.5,1.103,-8.833,1.065,1.553,.081,'#293944');
      box(11.392,1.11,-8.784,.775,1.455,.021,'#79929b');
      for(let i=0;i<5;i++){
        const y=.417+i*.28;
        box(11.392,y,-8.736,.763,.026,.095,'#e8ecdf');
        for(let j=0;j<7;j++){
          const x=11.071+j*.107;
          rod([x,y+.015,-8.738],[x,y+.195,-8.738],.034,['#c75636','#e9be51','#cbecf1','#579b89','#779ecf'][(i+Math.floor(j/4))%5]);
          rod([x,y+.195,-8.738],[x,y+.221,-8.738],.018,wall);
          rod([x,y+.074,-8.738],[x,y+.127,-8.738],.035,'#e0e5dc');
        }
      }
      for(const x of [10.998,11.79])box(x,1.11,-8.705,.018,1.438,.012,'#b3f5ff',lit);
      box(11.89,1.365,-8.767,.126,.25,.069,'#60859b');
      box(11.89,1.365,-8.728,.094,.175,.016,'#6bb6db',lit);
      box(11.43,.19,-8.842,.79,.133,.075,frame);
      box(11.5,1.96,-8.854,1.068,.103,.045,'#4284a2');
      add(new T.PlaneGeometry(.78,1.436).translate(-11.39,1.109,-8.695),'#b7d7e5',glass);
      for(const x of [12.64,13.57]){
        box(x,.591,-9.224,.82,1.182,.514,'#e8e8e2');
        box(x,1.134,-8.936,.73,.219,.13,frame);
        box(x,1.391,-9.264,.684,.313,.204,'#a3b6b9');
        box(x,.789,-8.949,.354,.093,.077,'#54676f');
        box(x,1.16,-8.86,.286,.11,.04,'#70b9c6',lit);
      }
      [solid,lit,glass].forEach((list,i)=>{
        for(const g of list.slice(offsets[i]))g.rotateY(Math.PI).scale(.49,1,1).translate(-21.29,0,-2.87);
      });
    }
    // The corner posts are outside the clear walking line.
    for(const [u,z] of [[9.56,-3.84],[13.31,-3.84],[9.56,.26],[9.56,3.41]]){
      box(u,.594,z,.36,7.288,.36,'#aeada6');
      box(u,.089,z,.385,.178,.385,base);
      for(let i=0;i<47;i++){
        const y=.191+i*.084;
        box(u-.182,y,z,.006,.005,.36,'#898b88');
        box(u,y,z-.182,.36,.005,.006,'#898b88');
      }
    }
    function guard(across){
      const length=across?3.76:7.49;
      const point=(t,y)=>across?[9.4+t,y,-4.1]:[9.30,y,-3.9+t];
      const railBox=(t,y,w,h,d,c)=>box(...point(t,y),across?w:d,h,across?d:w,c);
      railBox(length/2,.054,length,.108,.125,base);
      for(const [h,r] of [[.21,.013],[.9,.018],[1.085,.033]])rod(point(0,h),point(length,h),r,metal);
      for(let j=0;j<=4;j++){
        const t=j*length/4;
        railBox(t,.577,.033,1,.051,steel);
        railBox(t,.127,.08,.037,.095,metal);
        if(j===4)continue;
        const g=new T.PlaneGeometry(length/4-.05,.75);
        if(!across)g.rotateY(Math.PI/2);
        add(g.translate(...v(...point(t+length/8,.545)).toArray()),'#a5c7ca',glass);
      }
    }
    guard(true);guard(false);
    box(11.37,3.92,-4.08,3.93,.36,.21,'#cdcdc5');
    box(9.44,3.92,-1.73,.18,.36,4.45,'#cdcdc5');

    // Raised tree beds and a small sheltered parking strip at ground level.
    const ground=-3.05;
    function crown(x,y,z,w,h,d,color){
      add(new T.DodecahedronGeometry(1,0).scale(w,h,d)
        .rotateY(rand()*Math.PI).translate(s*x,y,z),color,foliage);
    }
    // Low planting between the crossing paths. Stay well below the rail.
    for(const u of (s>0?[26.3,40,51,64,76,89]:[28.7,35.7,49.9,64.1])){
      box(u,ground+.18,-2.3,5.62,.36,1.94,'#aca797');
      box(u,ground+.378,-2.3,5.35,.055,1.69,'#6d6850');
      for(let i=0;i<38;i++){
        const x=u+(rand()-.5)*4.98,z=-2.3+(rand()-.5)*1.36;
        crown(x,ground+.54+rand()*.26,z,.45,.24+rand()*.36,.42,
          ['#567046','#77924e','#84995b','#496745'][i%4]);
      }
    }
    for(const [u,z,r] of [[s>0?13.23:11.91,-2.05,s>0?1.45:1.07],[11.57,-12.44,1.07]]){
      box(u,ground+.152,z,1.26,.304,1.31,'#968a76');
      box(u,ground+.307,z,1.15,.026,1.2,'#615548');
      rod([u,ground+.28,z],[u,.92,z],.114,'#705f4b',.075);
      for(let j=0;j<9;j++){
        const a=j*2.4,x=u+Math.cos(a)*r*.51,d=z+Math.sin(a)*r*.51,y=.29+rand()*1.72;
        rod([u,-.53+rand()*.63,z],[x,y,d],.057,'#6e634f',.024);
        crown(x,y,d,r*.43,.57+rand()*.27,r*.45,['#3c6047','#4f774f','#325844','#58704a'][j%4]);
        for(let k=0;k<16;k++){
          const phi=2.4*k,v=(k+.5)/8-1,h=Math.sqrt(1-v*v),len=.33+.18*rand();
          const t=.14+rand()*.16;
          crown(x+r*len*h*Math.cos(phi),y+v*.61,d+r*len*h*Math.sin(phi),r*t,t*.95,r*t,
            ['#325443','#426947','#517457','#5c8152','#789155'][Math.floor(1.45*(v+1)+rand()*2)]);
        }
      }
      for(let j=0;j<7;j++)
        crown(u+.47*Math.cos(j*.89),ground+.44,z+.47*Math.sin(j*.89),.29,.22,.24,'#83965a');
    }
    for(let i=0;i<(s>0?8:5);i++)for(let j=0;j<6;j++){
      box(9.93+.799*i,ground+.045,-3.55+j*.794,.793,.09,.788,(i+j)%2?'#b4b4ab':'#bdbeb3');
    }
    const parked=[[10.31,'#546d7c'],[11.1,'#e7e5da']];
    if(s>0)parked.push([11.97,'#557067'],[14.64,'#ccc3b5'],[15.37,'#815f57']);
    for(const [u,color] of parked){
      const y=ground+.09;
      for(const z of [-1.68,-.649]){
        add(new T.TorusGeometry(.178,.048,6,16).rotateY(Math.PI/2).translate(s*u,y+.226,z),'#363937');
        rod([u-.068,y+.226,z],[u+.068,y+.226,z],.125,steel);
      }
      box(u,y+.286,-1.174,.318,.08,1.006,frame);
      box(u,y+.497,-1.614,.482,.295,.607,color);
      box(u,y+.695,-1.602,.441,.098,.694,'#323738');
      rod([u,y+.24,-.649],[u,y+.959,-.789],.044,frame);
      rod([u-.297,y+.959,-.789],[u+.297,y+.959,-.789],.022,frame);
      box(u,y+.675,-.756,.368,.334,.143,color);
      box(u,y+.767,-.675,.181,.101,.037,'#e0dfcd');
      box(u,y+.51,-1.923,.213,.067,.018,'#972d2c');
      box(u,y+.422,-1.926,.167,.063,.022,'#dce0c7');
      for(const side of [-1,1]){
        rod([u+side*.15,y+.945,-.78],[u+side*.25,y+1.144,-.788],.009,steel);
        box(u+side*.25,y+1.153,-.788,.111,.073,.038,'#495455');
        box(u+side*.25,y+1.154,-.809,.09,.056,.012,'#a3b8bb');
      }
    }
  }
  finish('砖面、走廊、门窗和庭院小件',solid);
  finish('树冠与地被',foliage,{flatShading:true});
  finish('临院玻璃栏板',glass,{transparent:true,opacity:.19,roughness:.22,depthWrite:false,side:T.DoubleSide});
  finish('廊灯和指示灯',lit,{emissive:'#e8e6d9',emissiveIntensity:.52});
  return court;
}
