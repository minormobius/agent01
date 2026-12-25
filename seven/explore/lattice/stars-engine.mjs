import {V3} from './geometry.mjs'
const {add,sub,dot,cross,len,mul,unit}=V3
const weights=[0,21,29,22,35,28,42,43,63,73]
export const xyz=([x,y,z])=>[(x+y/2)/27,Math.sqrt(3)*y/54,Math.sqrt(2/3)*z/9]
export function edge(a,b,c){
 const d=dot(cross(a,b),c),q=dot(a,c)
 const z=Math.min(9,Math.max(0,3+6*q)),j=Math.min(8,Math.floor(z))
 const angle=Math.atan2(d,.25-q)*180/Math.PI
 const weight=-Math.sign(d)*(weights[j]+(weights[j+1]-weights[j])*(z-j))
 return {angle,weight}
}
export function build(P,T,original=null){
 const links=P.map(()=>new Map())
 for(let [a,b,c] of T){
  links[a].set(b,c);links[b].set(c,a);links[c].set(a,b)
 }
 const stars=new Map()
 links.forEach((L,i)=>{
  if(L.size!==7)return
  let q=[Math.min(...L.keys())]
  while(q.length<7)q.push(L.get(q.at(-1)))
  if(new Set(q).size!==7||L.get(q[6])!==q[0])throw Error('Open link at '+i)
  const D=q.map(j=>sub(P[j],P[i]))
  const edges=D.map((d,k)=>({to:q[k],...edge(D[(k+6)%7],d,D[(k+1)%7]),flow:original?original.stars[i].flow[k]/648:null}))
  const tag=original?.stars[i].tag
  stars.set(i,{i,q,D,tag,edges,sum:original?edges.reduce((s,e)=>s+e.flow,0):null})
 })
 return {P,T,stars,ids:[...stars.keys()]}
}
export function compareRows(rows,star,to,mode){
 const hasPair=r=>r.pairs.some(([a,b])=>(a===star.i&&b===to)||(b===star.i&&a===to))
 return rows.filter(r=>mode==='all'||(mode==='families'&&!r.extra)||(mode==='wheel'&&r.score[star.i]>=0)||
  (mode==='pair'&&hasPair(r))||(mode==='shape'&&r.tagCounts[star.tag]))
 .sort((a,b)=>(b.score[star.i]??-1)-(a.score[star.i]??-1)||b.pairs.length-a.pairs.length||a.sites-b.sites||a.seed-b.seed)
}
export function patch(model,star,mode,example=null){
 const {q,i}=star,local=new Set(q)
 const indices=mode==='disk'?model.T:model.T.filter(t=>t.includes(i)||(mode==='patch'&&t.some(x=>local.has(x))))
 const ids=Array.from(new Set(indices.flat())),index=new Map(ids.map((v,k)=>[v,k]))
 const trial=example?.best[i]
 const P=ids.map(v=>trial?.[2][v]?xyz(trial[2][v]):model.P[v])
 const T=indices.map(t=>t.map(v=>index.get(v)))
 const copies=indices.map(t=>{
  if(t.includes(i))return 0
  if(trial)return t.some(v=>trial[1].includes(v))?5:1
  if(mode==='disk')return t.some(v=>local.has(v))?1:3
  return t.some(v=>!model.stars.has(v))?3:1
 })
 return {P,T,copies,groups:6,model:'cell',ids,index,focus:index.get(i)}
}
// Choose a direction with well-separated projected spokes and a readable face.
export function faceView({D}){
 let normal=unit(D.map((d,i)=>cross(d,D[(i+1)%7])).reduce(add))
 let best=-Infinity,theta=0,phi=0
 for(let k=0;k<350;k++){
  const z=2*(k+.5)/350-1,u=Math.sqrt(1-z*z),t=k*2.39996323
  const v=[u*Math.sin(t),u*Math.cos(t),z]
  if(dot(v,normal)<.45)continue
  let score=.17*dot(v,normal)
  let min=1
  for(let j=0;j<7;j++){
   min=Math.min(min,len(cross(v,D[j])),.86*Math.abs(dot(v,cross(D[j],D[(j+1)%7])))+.11)
   for(let l=0;l<j;l++)min=Math.min(min,len(cross(v,sub(D[j],D[l]))))
  }
  score+=min
  if(score>best){best=score;theta=t;phi=Math.asin(z)}
 }
 return {theta,phi,x:0,y:0,zoom:.91}
}
// The growth records use a different numbering on the second and third rings.
export function correspondence(T,grownT){
 const next=new Map()
 for(const [i,j,k] of T)for(const [a,b,c] of [[i,j,k],[j,k,i],[k,i,j]])next.set(a+','+b,c)
 const toOriginal=new Map([[0,0],[1,1]])
 for(let t=0;t<85&&toOriginal.size<85;t++){
  for(const [i,j,k] of grownT.slice(0,112))for(const [a,b,c] of [[i,j,k],[j,k,i],[k,i,j]]){
   if(!toOriginal.has(a)||!toOriginal.has(b))continue
   const v=next.get(toOriginal.get(a)+','+toOriginal.get(b))
   if(v===undefined||(toOriginal.has(c)&&toOriginal.get(c)!==v))throw Error('Inconsistent core')
   toOriginal.set(c,v)
  }
 }
 const toGrown=new Map([...toOriginal].map(([i,j])=>[j,i]))
 if(toGrown.size!==85)throw Error('Incomplete core')
 return {toGrown,toOriginal}
}
