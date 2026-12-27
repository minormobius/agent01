// Indices change when R1403 is added. Resolve all labels against the chosen sheet.
export const near326=[864,865,1401,1402,1404,1405]
export const far326=[764,1241,763,1238,1239]
export function sites326(sheet,mode){
 const labels=mode==='gaps'?Object.keys(sheet.holes).map(Number)
  :mode==='old'?[326,864,865]:[326,764,1403,...near326,...far326.slice(1)]
 return labels.map(v=>sheet.ids.indexOf(v))
}
export function read326(sheet,P,mode){
 const pos=v=>P[sheet.ids.indexOf(v)]
 const chord=Math.hypot(...pos(864).map((x,i)=>x-pos(865)[i])).toFixed(4)
 if(mode==='gaps')return '16 gaps remain. Each needs one new vertex. Choose a parent to inspect its fan.'
 if(mode==='old')return 'R864–R865 measures '+chord+'. Two triangles sharing the new edge require at most √3 ≈ 1.7321.'
 if(mode==='cross')return 'The old pink edge R764–R1241 pierces the new green face. Both endpoints are 11 graph steps from R326.'
 if(mode==='clear')return 'The orange edge now clears the green face on all nine paths. R764 shifts more than 0.70 edge lengths.'
 return 'R864–R865 now measures '+chord+'. Six sites shift near R326 and five across a fold. All changes stay on ring six.'
}
