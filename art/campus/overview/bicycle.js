// Older parking rows use the same wheelbase as the new sheltered stands.
// Record their transforms as the buildings are drawn, before making batches.
export const parked=[]
export function bicycle(x,z,i,rotation=0){
 const color=[0xe2a337,0x19aeb0,0x456e99,0xc5683b][i%4]
 parked.push({id:'bike',x,z,y:0,r:rotation+Math.PI+.19*Math.sin(i*3.71),color,row:true})
}
