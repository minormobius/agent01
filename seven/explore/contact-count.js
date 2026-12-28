import {bounds} from './layers-scene.js'

// free_flaps.md §5 counts only the 36 triangles of the smaller core.
export const capacity=36n*4n*2048n*65536n*5000n**2n
export const familyCapacity=36n*2n*1000n**2n*(70000n*320000n)**3n
export const flapCapacity=36n*2n*20000000n**4n*(10000000n*32000000n)**3n
// Three boxes with eight times ten million bins per parameter.
export const combinedCapacity=3n*36n*2n*80000000n**4n*(10000000n*32000000n)**3n
// Bins in radians cover the entire interval across both charts.
export const mixedCapacity=36n*2n*1200000000n**4n*(100000000n*320000000n)**3n
export const shiftedCapacity=3n*36n*2n*(10000000n*32000000n)**3n
export function stackShare(k,fit='fixed'){
 const cap={fixed:capacity,family:familyCapacity,free:flapCapacity,combined:combinedCapacity,mixed:mixedCapacity,shifted:shiftedCapacity}[fit]
 const {peak}=bounds(k)
 const scale=1000000n
 const upper=peak<=cap?100n*scale:(100n*cap*scale+peak-1n)/peak
 return {peak,cap,upper:Number(upper)/Number(scale)}
}
