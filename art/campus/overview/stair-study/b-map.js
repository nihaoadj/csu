import {wings,start,junction,depth,returns} from './b-plan.js';

// Plan shares the room pitches, landings and aisle coordinates with the mesh.
// North points up. A click in a wing takes the visitor to its first doorway.
export function makePlan(root,show){
 const toggle=root.querySelector('#hallPlan');
 const map=document.createElement('div');map.id='hallMap';
 const X=x=>147+1.67*x,Z=z=>63+2.08*z;
 let lines='',rooms='',names='';
 for(const w of wings){
  const a=X(w.side*start),b=X(w.side*w.end),y=Z(w.aisle);
  const turn=X(w.side*junction);
  lines+='<path d="M147 '+Z(w.wall<0?-6.4:5.2)+' H'+turn+' V'+y+' H'+b+'"/>';
  if(w.wall<0)lines+='<path d="M'+turn+' '+y+' V'+Z(5.2)+'"/>';
  for(let i=0;i<w.count;i++){
   const x=a+(i+(w.side<0?1:0))*(b-a)/w.count;
   rooms+='<rect x="'+(x+.8)+'" y="'+Z(w.wall-depth)+'" width="'+(1.67*w.width-1.6)+'" height="19" rx="1.6"/>';
  }
  names+='<button data-wing="'+w.id+'" style="left:'+((a+b)/6.64)+'%;top:'+(w.wall<0?8:87)+'%">'+w.label+'</button>';
 }
 for(const e of returns){
  const u=X(e.center*e.side),north=Z(e.north),south=Z(e.south);
  lines+='<path d="M'+X(e.side*e.end)+' '+north+' H'+u+' V'+south+' H'+X(e.side*e.end)+'"/>';
  names+='<button class="wc" aria-label="'+e.name+'卫生间" data-wing="'+e.id+'WC" style="left:'+((u-e.side*18)/3.32)+'%;top:46%">WC</button>';
 }
 map.innerHTML='<svg viewBox="0 0 332 140" aria-hidden="true"><g fill="#9ec6c6">'+rooms+
 '</g><g stroke="#fff0bf" fill="none" stroke-width="5" stroke-linejoin="round"><path d="M134 49 V74 M160 49 V74"/>'+lines+'<path id="entryBridge" d="M147 49 V89"/>'+
 '</g><g id="hallEscape"><rect x="121" y="77" width="10" height="13" rx="1" fill="#83bea0"/><path d="M122 87h2v-3h3v-3h3" fill="none" stroke="#143d35" stroke-width="1.1"/><path id="stairDoor" stroke="#fff0bf" stroke-width="2.7"/></g><g id="hallPin"><circle r="5.3" fill="#ff844b" stroke="white" stroke-width="1.6"/><path d="M0 -14 L4 -7 H-4Z" fill="#ff9455"/></g></svg>'+names+
 '<button data-wing="gate" style="left:45%;top:80%">南门</button>';
 root.append(map);
 const pin=map.querySelector('#hallPin'),bridge=map.querySelector('#entryBridge');
 for(const b of map.querySelectorAll('button'))b.onclick=()=>show(b.dataset.wing);
 function set(open){
  map.hidden=!open;toggle.setAttribute('aria-pressed',String(open));
 }
 toggle.onclick=()=>set(map.hidden);set(innerWidth>990&&innerHeight>680);
 const door=map.querySelector('#stairDoor');
 const gate=map.querySelector('[data-wing="gate"]');
 return (x,z,yaw,f)=>{
  door.setAttribute('d',f?'M116.6 87.6 H122':'M128 74 V79');
  bridge.style.display=f?'none':'';
  gate.textContent=f?'回一楼':'南门';
  pin.setAttribute('transform','translate('+X(x)+' '+Z(z)+') rotate('+yaw*180/Math.PI+')');};
}
