// Indices change when R1403 is added. Resolve all labels against the chosen sheet.
export const near326=[864,865,1401,1402,1404,1405]
export const far326=[764,1241,763,1238,1239]
const throughCenter=[326,120,71,23,5,0,3,19,36,175,470,764]
export function sites326(sheet,mode){
 const labels=mode==='route'?throughCenter:mode==='gaps'?Object.keys(sheet.holes).map(Number)
  :mode==='old'?[326,864,865]:[326,764,1403,...near326,...far326.slice(1)]
 return labels.map(v=>sheet.ids.indexOf(v))
}
export function read326(sheet,P,mode){
 const pos=v=>P[sheet.ids.indexOf(v)]
 const chord=Math.hypot(...pos(864).map((x,i)=>x-pos(865)[i])).toFixed(4)
 if(mode==='route'){
  const d=Math.hypot(...pos(326).map((x,i)=>x-pos(764)[i]))
  return 'R326 to R764 spans '+d.toFixed(3)+' in space. This shortest route takes 5 edges to R0 and 6 back out. Only R764 on this route changes between fits.'
 }
 if(mode==='gaps')return '16 gaps remain. Each needs one new vertex. Choose a parent to inspect its fan.'
 if(mode==='old')return 'R864–R865 measures '+chord+'. Two triangles sharing the new edge require at most √3 ≈ 1.7321.'
 if(mode==='cross')return 'The old pink edge R764–R1241 pierces the new green face. Both endpoints are 11 graph steps from R326.'
 if(mode==='clear')return 'The orange edge now clears the green face on all nine paths. R764 shifts more than 0.70 edge lengths.'
 return 'R864–R865 now measures '+chord+'. Six sites shift near R326 and five across a fold. All changes stay on ring six.'
}

// Keep both incident faces of every edge along the route.
export function corridor326(model,route){
 const step=new Map(route.map((v,i)=>[v,i]))
 const T=model.T.filter(t=>t.some(i=>step.has(i)&&t.some(j=>step.get(j)===step.get(i)+1)))
 const stable=[...new Set(T.flat())].map(i=>model.stable[i])
 const colors=T.map(t=>t.includes(route.at(-1))?[204,106,140]:t.includes(route[0])?[48,191,172]:[112,147,178])
 return {...model,T,stable,colors}
}

export function line326(ctx,projection,route){
 ctx.save()
 ctx.beginPath()
 for(const i of route)ctx.lineTo(...projection[i].slice(0,2))
 ctx.lineJoin='round'
 ctx.lineWidth=6;ctx.strokeStyle='#102335';ctx.stroke()
 ctx.lineWidth=3;ctx.strokeStyle='#ffbd54';ctx.stroke()
 ctx.restore()
}
