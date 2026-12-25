// Paper 22, §9. Coordinates are rounded for display. Keep the cubic separate
// so the correction is identically zero at the four common marked positions.
export function patternScene(data,index){
 const {base,ids,active,T,common,paths}=data
 const {extra,C}=paths[index]
 const returning=new Set([...common,...extra])
 const free=new Set([...active,...returning])
 const fixed=ids.map((_,i)=>i).filter(i=>!free.has(i))
 const P=Array.from({length:121},(_,frame)=>{
  const s=(frame-60)/60
  const factor=frame%40===0?0:(1-s*s)*(1-9*s*s)
  let j=-1
  return base[0].map((p,i)=>{
   const moves=free.has(i)
   if(moves)j++
   return p.map((v,k)=>{
    const cubic=v+s*(base[1][i][k]+s*(base[2][i][k]+s*base[3][i][k]))
    let correction=0
    if(factor&&moves)for(let m=C.length-1;m>=0;m--)correction=correction*s+C[m][j][k]
    return (cubic+factor*correction)/1e15
   })
  })
 })
 return {P,ids,active,T,fixed,extra,returning}
}
