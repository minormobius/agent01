// The first 385 triangles added in a complete ring trace the rim in order.
export function traceRim(partial,complete) {
 const arc=complete.T.slice(847,1232)
 const counts=Array(617).fill(0),base=counts.slice()
 partial.T.forEach((f,j)=>f.forEach(i=>{
  if(i>=617)return
  counts[i]++
  if(j<847)base[i]++
 }))
 return arc.map(([id,,next],i)=>{
  if(next!==arc[(i+1)%385][0])throw new Error('Boundary discontinuity')
  const faces=counts[id]
  return {id,faces,base:base[id],closed:faces===7}
 })
}

export function neighborhood(s,rim,at) {
 const id=rim[at].id
 const near=new Set([-2,-1,0,1,2].map(d=>rim[(at+d+385)%385].id))
 const faces=s.T.filter(t=>t.some(v=>near.has(v)))
 const ids=Array.from(new Set(faces.flat()))
 const map=new Map(ids.map((a,b)=>[a,b]))
 return {P:ids.map(i=>s.P[i]),T:faces.map(t=>t.map(i=>map.get(i))),focus:map.get(id),
  copies:faces.map(t=>t.includes(id)?2:Math.max(...t)>=617?1:3),groups:4,model:'cell'}
}
