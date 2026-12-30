import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Local metres, lobby floor at zero and walking into the hall along -Z.
// Build a single bay in positive X. Its twin shares the same meshes.
export function addStairs(group){
  const bay=new T.Group(), parts=new Map();
  const front=-9.7, turn=-13.6, rear=-15.9, low=-3.05, high=21.34;
  const v=(...p)=>new T.Vector3(...p);
  const opaque=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  const alloy=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.25});
  const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,transparent:true,
    opacity:.17,depthWrite:false,side:T.DoubleSide});
  const frame='#36434b', silver='#c0cbcc', stone='#57595b', plaster='#e5e4dd';
  function add(g,tint,mat=opaque){
    if(g.index) g=g.toNonIndexed();
    const c=new T.Color(tint), a=new Float32Array(g.attributes.position.count*3);
    for(let j=0;j<a.length;j+=3)c.toArray(a,j);
    g.setAttribute('color',new T.BufferAttribute(a,3));
    if(!parts.has(mat))parts.set(mat,[]);
    parts.get(mat).push(g);
  }
  function box(x0,x1,y0,y1,z0,z1,tint,mat){
    const g=new T.BoxGeometry(x1-x0,y1-y0,Math.abs(z1-z0));
    add(g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),tint,mat);
  }
  function tube(a,b,r,tint=silver){
    const mid=a.clone().lerp(b,.5), dir=b.clone().sub(a);
    const g=new T.CylinderGeometry(r,r,dir.length(),12);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()));
    add(g.translate(mid.x,mid.y,mid.z),tint,alloy);
  }
  function sheet(x,z0,z1,y0,y1,h){
    const g=new T.PlaneGeometry(1,1), p=g.attributes.position;
    p.setXYZ(0,x,y0+h,z0);p.setXYZ(1,x,y1+h,z1);
    p.setXYZ(2,x,y0,z0);p.setXYZ(3,x,y1,z1);
    g.computeVertexNormals();add(g,'#87b1b8',glass);
  }
  // Bottom shoes and individual glass panels follow the handrail pitch.
  // Posts are planted on horizontal tread centres, not in the air above them.
  function rail(x,z0,z1,y0,y1){
    const dz=(z1-z0)/13, rise=(y1-y0)/14;
    const nodes=[0,3,6,9,12].map(i=>v(x,y0+(i+1)*rise,z0+(i+.5)*dz));
    for(const p of nodes){
      box(x-.052,x+.052,p.y,p.y+.032,p.z-.056,p.z+.056,'#586269',alloy);
      tube(p,p.clone().add(v(0,.99,0)),.023,'#839194');
      for(const h of [.18,.82])box(x-.025,x+.025,p.y+h,p.y+h+.038,p.z-.06,p.z+.06,silver,alloy);
    }
    for(let j=1;j<nodes.length;j++){
      const a=nodes[j-1], b=nodes[j],p=a.clone().lerp(b,.032),q=b.clone().lerp(a,.032);
      sheet(x,p.z,q.z,p.y+.136,q.y+.136,.71);
    }
    const a=nodes[0], b=nodes.at(-1);
    for(const [h,r,tint] of [[.116,.014,'#96a5aa'],[.862,.013,'#9babad'],[.986,.036,'#cbd5d6']]){
      const p=a.clone().add(v(0,h,0)), q=b.clone().add(v(0,h,0));
      tube(p,q,r,tint);
      if(h>.95){
        tube(p,v(x,p.y,z0+dz*.14),r,tint);
        tube(q,v(x,q.y+rise*.33,z1-dz*.14),r,tint);
      }
    }
  }
  function flight(a,z0,z1,y0,y1){
    const b=a+2.6, dz=(z1-z0)/13,r=(y1-y0)/14,sgn=Math.sign(dz);
    const profile=new T.Shape();
    profile.moveTo(z0+sgn*.008,y0-.18);
    for(let j=0;j<14;j++){
      const z=z0+j*dz, y=y0+j*r, end=z+dz;
      const face=j===13?z1-sgn*.014:z+sgn*.002, lip=j===13?z1:z+sgn*.036;
      if(j<13){
        profile.lineTo(z+sgn*.008,y+r-.035);profile.lineTo(j===12?z1:end+sgn*.008,y+r-.035);
      }
      // Warm central stone, charcoal borders and a pale narrow leading edge.
      for(const [l,u,edge] of [[a,a+.23,true],[a+.23,b-.23,false],[b-.23,b,true]]){
        box(l,u,y,y+r-.035,face,face+sgn*.008,edge?'#535356':'#aa8059');
        if(j<13)box(l,u,y+r-.035,y+r,lip,end,edge?'#66676a':j%3?'#d0ac80':'#cba578');
        box(l,u,y+r-.035,y+r,face,lip,edge?'#89898a':'#ebd9b6');
      }
      for(let k=1;k<7;k++){
        const x=a+.23+k*2.14/7;
        box(x-.002,x+.002,y,y+r-.035,face-sgn*.001,face+sgn*.003,'#806248');
      }
      if(j<13)for(const t of [.045,.058])
        box(a+.23,b-.23,y+r,y+r+.001,z+sgn*t,z+sgn*(t+.005),'#947756');
    }
    profile.lineTo(z1,y1-r-.18);profile.closePath();
    const g=new T.ExtrudeGeometry(profile,{bevelEnabled:false,depth:b-a});
    add(g.rotateY(-Math.PI/2).translate(b,0,0),plaster);
    box(a,b,y1-r-.18,y1-.035,z1,z1-sgn*.007,plaster);
    rail(a+.066,z0,z1,y0,y1);rail(b-.066,z0,z1,y0,y1);
  }
  flight(7.25,turn,front,-1.525,0);
  const landings=[-1.525];
  for(let f=0;f<4;f++){
    const y=f*4.3;
    flight(4.45,front,turn,y,y+2.15);
    flight(7.25,turn,front,y+2.15,y+4.3);
    landings.push(y+2.15);
  }
  // Guard the top of the last ascending run.
  for(const h of [17.31,18.22])tube(v(4.45,h,front),v(7.15,h,front),.038);
  for(const u of [4.54,5.8,7.06])tube(v(u,17.2,front),v(u,18.22,front),.031);
  // Half-landings. Each runs uninterrupted across both flights.
  for(const y of landings){
    box(4.45,9.85,y-.26,y-.033,rear,turn,plaster);
    box(4.45,9.85,y-.033,y,rear,turn,'#d0c0a4');
    for(let j=1;j<6;j++)box(4.45+j*.9-.003,4.45+j*.9+.003,y,y+.001,rear,turn,'#a59c8a');
    for(let j=1;j<4;j++)box(4.45,9.85,y,y+.001,rear+j*.575,rear+j*.575+.005,'#a59c8a');
    for(let j=0;j<=5;j++){
      const x=4.64+j;
      tube(v(x,y,rear+.18),v(x,y+1.04,rear+.18),.022);
    }
    for(const h of [.14,.86,1.04])tube(v(4.58,y+h,rear+.18),v(9.73,y+h,rear+.18),h>1?.034:.013);
  }
  // White outer return, closed plinth and a graphite skirting to the down flight.
  box(9.85,10.04,low,high,rear,front,plaster);
  box(4.45,9.85,low,-1.785,rear,front,'#acaaa1');
  box(4.45,7.25,-1.785,-1.525,turn,front,'#b8b4a9');
  box(9.82,9.85,-1.525,-1.4,rear,turn,stone);
  box(9.82,9.85,2.15,2.28,rear,turn,stone);

  // Back glazing, deep frame and offset lighter glazing beads.
  add(new T.PlaneGeometry(5.4,high-low).translate(7.15,(low+high)/2,rear),'#93b7cd',glass);
  for(let j=0;j<=6;j++){
    const x=4.45+.9*j;
    box(x-.024,x+.024,low,high,rear-.042,rear+.042,frame);
    box(x-.012,x+.012,low,high,rear+.042,rear+.049,'#697983',alloy);
  }
  for(let j=-4;j<=18;j++){
    const h=2.15+j*1.06;
    box(4.45,9.85,h-.021,h+.021,rear-.039,rear+.04,frame);
  }
  // The inboard edge is flush with a brick pier and a glazed court wall.
  // Leave the full 2.6 m width available for the flight.
  for(const z of [front,rear+.42]){
    box(4.11,4.45,low,high,z-.42,z,'#93928c');
    for(let j=0;j<135;j++){
      const h=low+j*.18;
      box(4.109,4.45,h,h+.006,z-.421,z,'#777974');
    }
    for(const h of [-1.525,0,2.15,4.3])box(4.1,4.45,h,h+.125,z-.426,z,frame);
  }
  sheet(4.425,rear+.42,front-.42,low,low,high-low);
  for(let j=0;j<=4;j++){
    const z=rear+.42+j*1.34;
    box(4.345,4.45,low,high,z-.029,z+.029,frame);
  }
  for(const h of [-1.525,...Array.from({length:10},(_,i)=>i*2.15)])
    box(4.36,4.45,h-.034,h+.034,rear+.42,front-.42,frame);
  for(const [mat,geos] of parts){
    const mesh=new T.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat===glass?'梯间玻璃':mat===alloy?'不锈钢扶手':'梯段与平台';
    mesh.castShadow=mesh.receiveShadow=mat!==glass;
    bay.add(mesh);
    geos.forEach(g=>g.dispose());
  }
  const twin=bay.clone();twin.scale.x=-1;
  bay.name='右侧楼梯';twin.name='左侧楼梯';
  group.add(bay,twin);
}
