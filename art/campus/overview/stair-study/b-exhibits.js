import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Surface graphics for the entrance furniture. Only the observed public
// displays are drawn on the key plan. No room directory is inferred here.
function artwork(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  function text(s,x,y,size,color){
    c.font='bold '+size+'px "Microsoft YaHei", sans-serif';
    c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=color; c.fillText(s,x,y);
  }
  c.fillStyle='#e6e2d8';c.fillRect(0,0,1024,512);
  c.fillStyle='#354c51';c.fillRect(0,0,1024,88);
  text('综合教学楼  B 座',189,44,33,'#fff7df');
  text('一层展陈示意',862,44,27,'#e2e4df');
  c.strokeStyle='#9a9e98';c.lineWidth=4;c.strokeRect(83,127,858,300);
  for(const x of [309,595])for(const y of [174,272]){
    c.fillStyle='#ab8257';c.fillRect(x,y,120,85);
    text('展 柜',x+60,y+42,22,'#fff9f0');
  }
  c.fillStyle='#526b71';c.fillRect(451,155,122,12);
  text('导览',512,196,20,'#485d60');
  c.strokeStyle='#99604c';c.lineWidth=7;c.beginPath();c.moveTo(512,413);c.lineTo(512,263);
  c.moveTo(496,284);c.lineTo(512,263);c.lineTo(528,284);c.stroke();
  text('入  口',512,466,24,'#524a43');
  // A round relief and light lettering on the darker centre panel.
  c.fillStyle='#876039';c.fillRect(0,512,512,384);
  c.fillStyle='#e4dfce';c.beginPath();c.arc(256,648,101,0,Math.PI*2);c.fill();
  c.strokeStyle='#857969';c.lineWidth=6;c.beginPath();c.arc(256,648,91,0,Math.PI*2);c.stroke();
  c.save();c.translate(256,648);c.rotate(Math.PI/4);c.lineWidth=12;
  for(const x of [-49,8])for(const y of [-49,8]) c.strokeRect(x,y,41,41);
  c.restore();
  text('中 南 大 学',256,812,53,'#f2e9d7');
  for(const [i,label] of ['打字机','计算器','微型计算机','磁带机'].entries()){
    const x=512+256*(i%2),y=512+192*Math.floor(i/2);
    c.fillStyle='#efe7cd';c.fillRect(x,y,256,192);
    c.fillStyle='#845439';c.fillRect(x+20,y+18,216,5);
    text(label,x+128,y+76,31,'#49483e');
    c.fillStyle='#b2a78c';c.fillRect(x+29,y+122,198,3);
    text('实 物 展 示',x+128,y+149,15,'#67634d');
  }
  c.fillStyle='#f6ead5';c.fillRect(0,896,1024,128);
  let state=822;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  c.lineWidth=.75;
  for(let i=0;i<410;i++){
    const y=900+rand()*120,x=rand()*1000;
    c.strokeStyle='rgba(89,45,13,'+rand()*.15+')';
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+124,y+rand()*7-3,x+300,y);c.stroke();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return map;
}

export function addExhibits(group){
  const root=new T.Group();root.name='B座一层展陈';group.add(root);
  const solids=[],prints=[];
  const metal='#a0aaab', black='#22292a', ivory='#d1cbb7', wood='#aa7844';
  const glass=new T.MeshStandardMaterial({color:'#a6cecd',roughness:.15,opacity:.15,
    transparent:true,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  let frame=new T.Matrix4(),panes=[];
  function add(geometry,color,x,y,z,rx=0,rz=0,region=null){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    g.rotateX(rx).rotateZ(rz).translate(x,y,z).applyMatrix4(frame);
    if(!color){panes.push(g);return}
    const rgb=new T.Color(color),attr=new Float32Array(3*g.attributes.position.count);
    for(let i=0;i<attr.length;i+=3)rgb.toArray(attr,i);
    g.setAttribute('color',new T.BufferAttribute(attr,3));
    if(region){
      const [u,v,w,h]=region,uv=g.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,(u+2+(w-4)*uv.getX(j))/1024,1-(v+2+(h-4)*(1-uv.getY(j)))/1024);
    }
    (region?prints:solids).push(g);
  }
  function box(x,y,z,w,h,d,color,r=0,angle=0,grain=false){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
    add(g,color,x,y,z,angle,0,grain?[0,897,1024,126]:null);
  }
  function drum(x,y,z,r,len,color,alongX=false){
    add(new T.CylinderGeometry(r,r,len,24),color,x,y,z,alongX?0:Math.PI/2,alongX?Math.PI/2:0);
  }
  const decal=(x,y,z,w,h,angle,region)=>add(new T.PlaneGeometry(w,h),'#ffffff',x,y,z,angle,0,region);
  function finish(name,parts,mat,shadow=true){
    const mesh=new T.Mesh(mergeGeometries(parts),mat);
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=shadow;root.add(mesh);
    for(const g of parts)g.dispose();
  }
  // Device coordinates are referenced to the velvet deck, facing local +Z.
  function machine(i,color){
    const keys=(cols,rows,w,h,z,step,dy)=>{
      for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
        const paint=i===1&&k===cols-1?'#a6593d':(i===0?ivory:black);
        box((k-(cols-1)*.5)*w,h+j*dy,z-j*step,w*.76,.013,step*.71,paint);
      }
    };
    box(0,.015,-.05,.58,.025,.51,'#625e55',.006);
    if(i===0){
      box(0,.068,-.05,.44,.076,.38,black,.015);
      box(0,.146,-.129,.425,.17,.216,color,.024);
      box(0,.112,.058,.404,.052,.15,color,.014,.23);
      box(0,.142,.052,.365,.019,.135,black,0,.23);
      keys(11,4,.031,.142,.103,.031,.007);
      box(0,.126,.133,.22,.016,.024,ivory,.005);
      drum(0,.253,-.16,.032,.448,black,true);
      for(const s of [-1,1])drum(.235*s,.253,-.16,.035,.032,metal,true);
      box(0,.304,-.195,.286,.15,.004,'#ede9d9',0,-.13);
      for(let j=0;j<4;j++)box(-.022,.32+j*.012,-.192-j*.00156,.174,.002,.002,'#929284');
      box(0,.267,-.125,.47,.014,.016,metal);
    }else if(i===1){
      box(0,.087,-.04,.306,.12,.379,color,.023);
      box(0,.162,-.167,.293,.118,.13,color,.012);
      box(0,.194,-.096,.262,.045,.012,'#192b2a');
      for(let k=-4;k<=4;k++)box(k*.022,.195,-.088,.011,.019,.004,'#8cb798');
      keys(6,5,.042,.157,.12,.043,0);
      drum(0,.251,-.208,.046,.119,ivory,true);
      box(0,.256,-.156,.102,.083,.004,'#eee6ce',0,-.3);
    }else if(i===2){
      box(0,.077,-.1,.476,.094,.358,ivory,.01);
      box(0,.146,-.115,.21,.045,.17,black);
      box(0,.304,-.113,.372,.284,.321,color,.021);
      box(0,.31,.051,.314,.233,.018,'#615f50',.008);
      box(0,.31,.063,.281,.205,.021,'#203436',.01);
      for(let j=0;j<4;j++)box(-.052,.366-.017*j,.074,.123-.012*j,.004,.002,'#72978a');
      box(.115,.089,.081,.16,.013,.01,black);
      box(0,.053,.14,.44,.035,.124,ivory,.005,.12);
      keys(12,4,.034,.069,.183,.026,.003);
    }else{
      box(0,.229,-.07,.409,.395,.224,color,.018);
      box(0,.238,.049,.376,.336,.014,'#858b88');
      for(const s of [-1,1]){
        drum(.089*s,.321,.07,.079,.023,'#c5c9bb');
        drum(.089*s,.321,.088,.016,.021,black);
        for(let n=0;n<3;n++){
          const a=n*2*Math.PI/3;
          drum(.089*s+.046*Math.sin(a),.321+.046*Math.cos(a),.083,.019,.005,'#4b504e');
        }
        drum(s*.124,.112,.074,.024,.028,black);
      }
      box(0,.195,.067,.231,.059,.04,black);
      for(let j=-2;j<=2;j++)box(.028*j,.121,.071,.022,.025,.028,j===2?'#9a4635':ivory);
    }
  }
  for(const side of [-1,1])for(const row of [0,1]){
    frame=new T.Matrix4().makeRotationY(-side*Math.PI/2).setPosition(side*2.58,0,row?-1.86:1.75);
    const cabinet=frame.clone(),w=row?2.95:2.92,h=side<0?.313:.631,top=side<0?1:1.20;
    box(0,.05,0,w-.14,.1,.797,side<0?'#694d32':'#211d1b');
    box(0,h/2+.012,0,w-.082,h-.117,.846,wood,0,0,true);
    box(0,h-.076,0,w-.02,.061,.91,'#a77742',0,0,true);
    box(0,h-.033,0,w,.034,.93,'#bd8e58',0,0,true);
    box(0,h-.008,0,w-.048,.016,.884,'#868278');
    box(0,h*.48,.417,.594,h*.79,.062,'#895e35',0,0,true);
    decal(0,h*.48,.449,h*.99,h*.743,0,[0,512,512,384]);
    const a=w/2-.046,b=.417;
    panes=[];
    for(const s of [-1,1]){
      add(new T.PlaneGeometry(2*a,top-h),null,0,(h+top)/2,s*b);
      add(new T.PlaneGeometry(2*b,top-h).rotateY(Math.PI/2),null,s*a,(h+top)/2,0);
      for(const t of [-1,1])box(s*a,(h+top)/2,t*b,.008,top-h,.008,'#49686a');
      box(s*a,top,0,.012,.012,2*b,'#39565a');
      box(0,top,s*b,2*a,.012,.012,'#496568');
    }
    add(new T.PlaneGeometry(2*a,2*b),null,0,top,0,-Math.PI/2);
    finish('玻璃罩 '+(side<0?'左':'右')+(row+1),panes,glass,false);
    const selection=side<0?[[2,0,3],[0,3,1]]:[[0,1,2],[3,0,1]];
    selection[row].forEach((id,j)=>{
      frame=cabinet.clone().multiply(new T.Matrix4().makeTranslation((j-1)*.88,h,-.036));
      machine(id,['#8e9e9b','#464c48','#c1c0ac','#41615d'][id]);
      box(0,.068,.331,.174,.126,.008,'#9f8664',0,-.47);
      decal(0,.071,.337,.168,.12,-.47,[512+256*(id%2),512+192*Math.floor(id/2),256,192]);
      box(0,.008,.30,.175,.016,.107,'#8e846e');
    });
  }
  frame=new T.Matrix4().makeTranslation(0,0,-8.25);
  box(0,.044,0,1.64,.088,.69,'#282324');
  box(0,.122,0,1.83,.095,.82,'#62412d',.015,0,true);
  box(0,.468,0,1.392,.612,.51,'#342d2c',.014);
  box(0,.678,0,2.15,.088,.90,'#683f29',.01,0,true);
  const angle=-.58;
  box(0,1.107,0,2.15,1.056,.113,'#794b31',.021,angle,true);
  box(0,1.142,.052,2.057,.981,.02,'#271e1b',.006,angle);
  decal(0,1.15,.064,2,.928,angle,[0,0,1024,512]);
  finish('展柜、计算设备与导览台',solids,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}));
  finish('木饰面、展签与导览图',prints,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,map:artwork()}));
  return root;
}
