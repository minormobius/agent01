import {slabs} from './crystal-data.mjs'
import {random,mod} from './lattice.mjs'
import {develop,trial} from './engine.mjs'
import {audit} from './geometry.mjs'
export const families=[[0],[1,2],[3,4,5]]
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i])
const mul=(a,b)=>a.map((v,i)=>v*b[i])
export function recipe(family,N,seed){
 const choices=families[family],rng=random(seed),pick=n=>Math.floor(rng()*n)
 return Array.from({length:N},()=>({
  type:choices[pick(choices.length)],flip:pick(8),shift:pick(slabs[choices[0]].t),slide:pick(101)-50
 }))
}
// Boundary rows on the two sides of a seam are offset by half a step.
// Keep integer translations on lifted edges even when a site label recurs.
export function crystal(word){
 const n=word.length,first=slabs[word[0].type],t=first.t,w=first.rows*Math.sqrt(first.metric[1]/first.den)
 const per=[[t,0,0],[t/2,w,0]],P=[],flags=[],bySlot=[],boundary=[],half=[],cells=[]
 let offset=[0,0,0]
 for(const [a,{type,flip,shift,slide}] of word.entries()){
  const c=slabs[type]
  if(c.family!==first.family||Math.abs(slide)>50||shift<0||shift>=t)throw Error('Incompatible seam')
  const signs=[1,2,4].map(b=>flip&b?-1:1),[x,y,z]=signs
  const scale=mul(c.metric.map(m=>Math.sqrt(m/c.den)),signs)
  const anchor=h=>c.P[c.anc[h*z][0]],base=anchor(-1)
  bySlot[a]={}
  for(const side of [-1,1]){
   bySlot[a][side]=[]
   c.anc[side*z].forEach((i,l)=>{
    const slot=mod(x*l,t)
    bySlot[a][side][slot]=12*a+i
    boundary[12*a+i]={side,slot}
   })
  }
  for(let i=0;i<12;i++){
   const id=12*a+i
   cells.push({p:[id,0,0,0]})
   P.push(add(offset,mul(sub(c.P[i],base),scale)))
   flags.push(i in c.locks)
   half.push(c.V[i].map(([j,d])=>j===null?{dx:x*d[0]/2}:{to:12*a+j,step:mul(d,scale)}))
  }
  const s=slide/100
  offset=add(add(offset,mul(sub(anchor(1),base),scale)),[-shift-.5,s,Math.sqrt(.75-s*s)])
 }
 per.push(offset)
 const coord=([i,u,v,h])=>P[i].map((q,k)=>q+u*per[0][k]+v*per[1][k]+h*per[2][k])
 const links=half.map((ring,i)=>ring.map(({dx,to,step})=>{
  if(dx!==undefined){
   const {side,slot}=boundary[i],a=Math.floor(i/12)
   const {shift,slide}=word[mod(side>0?a:a-1,n)],s=slide/100
   to=bySlot[mod(a+side,n)][-side][mod(slot+dx+side*(shift+.5),t)]
   step=[dx,side*s,side*Math.sqrt(.75-s*s)]
  }
  const target=add(P[i],step),[x,y,z]=sub(target,P[to])
  const h=Math.round(z/offset[2]),v=Math.round((y-h*offset[1])/w),u=Math.round((x-h*offset[0]-v*t/2)/t)
  const key=[to,u,v,h]
  if(Math.hypot(...sub(target,coord(key)))>1e-7)throw Error('Lost the period at a seam')
  return key
 }))
 const neighbors=([i,u,v,h])=>links[i].map(([j,a,b,z])=>[j,u+a,v+b,h+z])
 return {word,cells,neighbors,coord,per,P,links,flags}
}
export function patch(G,root,depth=4){
 const pts=[G.cells[root].p],ids=new Map([[String(pts[0]),0]]),T=[],used=new Set(),dist=[0]
 for(let v=0;v<pts.length&&dist[v]<depth;v++){
  const ring=G.neighbors(pts[v]).map(p=>{
   if(!ids.has(String(p))){ids.set(String(p),pts.length);pts.push(p);dist.push(dist[v]+1)}
   return ids.get(String(p))
  })
  ring.forEach((b,i)=>{
   const t=[v,b,ring[(i+1)%7]],key=t.slice().sort((a,b)=>a-b).join(',')
   if(!used.has(key)){T.push(t);used.add(key)}
  })
 }
 const levels=pts.map(([i,x,y,z])=>Math.floor(i/12)+z*G.word.length)
 const copies=T.map(([a,b,c])=>{
  const l=levels[a]
  return levels[b]===l&&levels[c]===l?(l===levels[0]?0:mod(l-levels[0],2)?1:3):2
 })
 return {P:pts.map(G.coord),T,labels:pts,model:'cell',focus:0,flags:pts.map(([i])=>G.flags[i]),groups:4,copies}
}
export function grow(G,root,seed,spread=75,limit=180,budget=800){
 const D=develop(G,null,root,seed,limit,p=>sub(G.coord(p),G.P[root]))
 const out=trial(D,spread,seed,budget),a=audit(out)
 if(a.badLengths||a.edgesOverfull||a.cuts||a.wrongVertices||a.vertices-a.edges+a.triangles!==1)throw Error('Sheet failed mesh checks')
 return {...out,model:'sheet',stats:a,ends:D.plan.slice(0,out.complete).map(p=>p.to)}
}
