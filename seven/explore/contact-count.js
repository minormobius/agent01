import {bounds} from './layers-scene.js'

// Exact cover from hinges.md §7. A layer's marked face is matched
// exactly. Remaining vertices must be within 1/2000 of the placement.
export const capacity=50n*4n*2048n*65536n*5000n**2n

export function stackShare(k){
 const {peak}=bounds(k)
 const scale=1000000n
 const upper=peak<=capacity?100n*scale:(100n*capacity*scale+peak-1n)/peak
 return {peak,upper:Number(upper)/Number(scale)}
}
