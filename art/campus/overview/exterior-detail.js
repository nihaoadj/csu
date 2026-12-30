// Small exterior finish pass for the B/C teaching entrances.
// These are approach details only. The building masses and glazing remain in
// teaching-bc.js, while this pass keeps the public frontage readable from the
// existing exterior cameras.
import {block} from './core.js';

const stone='#c4c0b5',edge='#858984',paver='#d7c989',bollard='#667176',planter='#b9b7b0',soil='#718b4e';
function entry(x,z,side){
 const front=z+side*7.2;
 // A shallow landing and a contrasting paving band continue the stair axis.
 block(x,.01,front,16.8,.06,2.35,stone);
 block(x,.075,front+side*.72,11.8,.018,.16,paver);
 // Low planters sit outside the stair corners without blocking the centreline.
 for(const s of [-1,1]){
  const px=x+s*9.1;
  block(px,.03,front+side*.12,2.05,.42,1.42,planter);
  block(px,.45,front+side*.12,1.72,.08,1.12,soil);
  for(const q of [-.34,.34])block(px+q,.53,front+side*.12,.08,.55,.08,'#526d3e');
  // Short stainless bollards define the pedestrian edge.
  for(const q of [-1.15,0,1.15])block(px+q,.04,front-side*.86,.07,.82,.07,bollard);
 }
 // A fine step-edge line makes the wide stairs legible in low-angle views.
 for(const s of [-1,1])block(x+s*7.85,.10,front-side*.14,.08,.06,2.3,edge);
}
export function exteriorDetails(){
 entry(1092.8,1428.9,1);
 if(typeof __B_HALL__==="undefined"||!__B_HALL__)entry(1093,1485.4,-1);
}
