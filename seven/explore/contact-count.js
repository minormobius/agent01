import {bounds} from './layers-scene.js'

// Exact cover from hinges.md §7. A layer's marked face is matched
// exactly. Remaining vertices must be within 1/2000 of the placement.
export const capacity=50n*4n*2048n*65536n*5000n**2n

// hinge_family.md permits both angle parameters to vary by layer.
export const familyCapacity=50n*2n*1000n**2n*(70000n*320000n)**3n

export function stackShare(k,variable=false){
 const cap=variable?familyCapacity:capacity
 const {peak}=bounds(k)
 const scale=1000000n
 const upper=peak<=cap?100n*scale:(100n*cap*scale+peak-1n)/peak
 return {peak,cap,upper:Number(upper)/Number(scale)}
}
