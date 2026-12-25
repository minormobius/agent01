// A sufficient obstruction to a small equal-length separation. The search
// is heuristic, but a hit has to pass every integer inequality afresh.
import {star,around,sub} from './lattice.mjs'
import {V3} from './geometry.mjs'
const {cross,dot}=V3
function rays(r){
 const ns=r.map((d,j)=>cross(d,r[(j+1)%7])),vs=[]
 let spans=false
 for(let a of ns)for(let b of ns){
  const v=cross(a,b)
  if(!v.some(Boolean))continue
  let ds=ns.map(n=>dot(v,n))
  if(ds.some(Boolean))spans=true
  if(ds.every(x=>x>=0)&&!vs.some(w=>String(w)===String(v)))vs.push(v)
 }
 return spans?vs:null
}
const metric=([a,b,c])=>[2*a+b,a+2*b,12*c];
const E=[...Array.from({length:7},(_,i)=>[0,i+1]),...Array.from({length:7},(_,i)=>[i+1,(i+1)%7+1])]
function fit(matrix){
 // Cyclic projections try to put us in the strict interior.
 let w=new Float64Array(14)
 for(let t=0;t<24;t++){
  let pass=true
  for(let {row,norm} of matrix){
   let v=0
   for(let [i,c] of row)v+=c*w[i]
   if(v<.1)pass=false
   if(v<1)for(let [i,c] of row)w[i]+=c*(1-v)/norm
  }
  if(pass){
   const rounded=Array.from(w,x=>Math.round(5000*x))
   if(rounded.some(Boolean)&&rounded.every(x=>Math.abs(x)<1000000)&&matrix.every(({row})=>row.reduce((z,[i,c])=>z+c*rounded[i],0)>0))return rounded
  }
 }
}
export function lock(G,x,root){
 let queue=new Set([root]),seen=new Map()
 for(let idx of queue){
  let p=G.cells[idx].p,c=star(G,x,p),points=[p,...c]
  for(let q of c)queue.add(G.index(q))
  let links=[c,...c.map((q,i)=>around(G,x,q,c[(i+1)%7],p))].map((r,i)=>r.map(q=>sub(q,points[i])))
  let cones=links.map(link=>{
   let k=String(link)
   if(!seen.has(k))seen.set(k,rays(link))
   return seen.get(k)
  })
  if(cones.some(v=>!v))continue
  let rows=cones.map((vs,i)=>vs.map(v=>E.map(([a,b],j)=>[j,i===a||i===b?dot(metric(sub(points[a+b-i],points[i])),v):0]).filter(([j,c])=>c)))
  for(let length of [7,3,2,4,5])for(let start=0;start<(length===7?1:7);start++){
   let ids=[0,...Array.from({length},(_,i)=>(start+i)%7+1)],matrix=[],blocked=false
   for(let i of ids)for(let values of rows[i]){
    let row=values.filter(([j])=>E[j].every(k=>ids.includes(k)))
    if(!row.length){blocked=true;break}
    matrix.push({row,norm:row.reduce((a,[j,c])=>a+c*c,0)})
   }
   if(blocked)continue
   let w=fit(matrix)
   if(w)return {site:idx,points,links,edges:E,weights:w}
  }
 }
 return null
}
