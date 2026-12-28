// OSM indoor polygons are in local [east, station] metres. Keep the plan
// in survey coordinates. Fit a separate oriented room for the walkthrough.
export function extent(poly){
 let area=Infinity,span
 for(let i=0;i<poly.length;i+=2){
  const a=Math.atan2(poly[(i+3)%poly.length]-poly[i+1],poly[(i+2)%poly.length]-poly[i])
  const c=Math.cos(a),s=Math.sin(a)
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
  for(let j=0;j<poly.length;j+=2){
   const x=poly[j]*c+poly[j+1]*s,z=poly[j+1]*c-poly[j]*s
   left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,z);top=Math.max(top,z)
  }
  const w=right-left,h=top-bottom
  if(w*h<area){area=w*h;span=[Math.min(w,h),Math.max(w,h)]}
 }
 return span
}
export function inventory(rows,level){
 const list=[]
 for(const [type,floors,name,p] of rows||[]){
  if(type!=='room'||!(floors||'0').split(';').includes(String(level-1)))continue
  let dims=extent(p)
  if(!dims||dims[0]<.8)continue
  list.push({name:name||'Room '+(list.length+1),dims,p})
 }
 return list
}
export function drawUnits(rows,parent,onSelect){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const all=rows.flatMap(r=>r.p)
 const x=all.filter((_,i)=>!(i%2)),s=all.filter((_,i)=>i%2)
 const a=Math.min(...x)-3,b=Math.max(...s)+3
 svg.setAttribute('viewBox',[a,-b,Math.max(...x)-a+3,b-Math.min(...s)+3].join(' '))
 svg.id='survey'
 parent.append(svg)
 rows.forEach((r,i)=>{
  const v=document.createElementNS(svg.namespaceURI,'polygon')
  v.setAttribute('points',r.p.map((t,j)=>j%2?-t:t).join(' '))
  v.style.fill=['#c88568','#ca675d','#839ea3','#a9819a','#a49c70'][i%5]
  const label=document.createElementNS(svg.namespaceURI,'title')
  label.textContent=r.name;v.append(label);v.onclick=()=>onSelect(r)
  svg.append(v)
 })
}
