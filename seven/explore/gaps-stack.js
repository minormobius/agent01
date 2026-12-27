// Same rational lower bound as stack.py. The unrounded counts exceed
// Number's safe integer range after squaring the correction factor.
export function depth(k){
 let a=7n,b=21n,v=1n
 for(let i=1;i<k;i++){
  v+=a
  const next=3n*b-a
  a=b
  b=next
 }
 const f=2n*v+a-2n
 // mu = (314159/100000) V / (9.1 f), radius = 1/64
 const d=64n*314159n*10n*v
 const e=d-3n*91n*100000n*f
 const den=182n*BigInt(k*k)*d*d
 return {faces:f,layers:e<=0n?0n:(10n*v*e*e+den-1n)/den}
}
