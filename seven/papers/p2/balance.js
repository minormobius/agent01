// Disk 1094. Apply the same linear change of coordinates to positions and
// velocities, then scale the whole velocity field by a single constant.
import {disk1094 as data} from './disk1094.js'
import {V3} from '../../fold.js'
const {dot,mul,cross,sub,len}=V3
const toEuclidean=([x,y,z])=>[(x+y/2)/3,y*Math.sqrt(3)/6,z*Math.sqrt(2/3)]
const P=data.P.map(p=>mul(toEuclidean(p),1/data.unit))
const velocities=data.v.map(toEuclidean)
const scale=Math.max(...velocities.map(len))
const D=velocities.map(v=>mul(v,1/scale))
const next=D.map(()=>new Map())
for(const t of data.T)for(let k=0;k<3;k++)next[t[k]]?.set(t[(k+1)%3],t[(k+2)%3])
export function fold(a,b,c){
 return Math.atan2(dot(a,cross(b,c)),.25-dot(a,c))
}
export function scalar(theta,h){
 return -theta*Math.sign(h)*Math.abs(h)**(19/12)
}
export const stars=next.map((cycle,i)=>{
 const neighbors=[...cycle.keys()]
 const ray=j=>sub(P[j],P[i])
 const spokes=new Map()
 for(const j of neighbors){
  const a=ray(neighbors.find(k=>cycle.get(k)===j)),b=ray(j),c=ray(cycle.get(j))
  const theta=fold(a,b,c),h=dot(b,D[i])
  spokes.set(j,{theta,h,term:scalar(theta,h),side:dot(cross(b,c),D[i])})
 }
 return {spokes,speed:len(D[i]),sum:[...spokes.values()].reduce((s,x)=>s+x.term,0)}
})
export function balance(n){
 let sum=0,rim=0,pairs=0,exposed=0
 for(let i=0;i<n;i++){
  sum+=stars[i].sum
  for(const [j,s] of stars[i].spokes){
   if(j>=n){rim+=s.term;exposed++}
   else if(i<j)pairs++
  }
 }
 return {sum,rim,pairs,exposed}
}
export function patch(n){
 const faces=data.T.filter(t=>t.some(v=>v<n))
 const ids=[...new Set(faces.flat())].sort((a,b)=>a-b)
 const T=faces.map(t=>t.map(v=>ids.indexOf(v)))
 const interior=faces.map(t=>t.filter(v=>v<n).length>=2)
 return {T,P:ids.map(i=>P[i]),ids,interior}
}
export function edgeTerms(scene,edge){
 const [i,j]=[scene.ids[edge.a],scene.ids[edge.b]].sort((a,b)=>a-b)
 if(i>=scene.n)return 'No selected center on this edge'
 const term=v=>(v<0?'−':'+')+Math.abs(v).toFixed(4)
 const first='J('+i+', '+j+') = '+term(stars[i].spokes.get(j).term)
 return first+(j<scene.n?'   ·   J('+j+', '+i+') = '+term(stars[j].spokes.get(i).term):'   ·   Unpaired spoke')
}
