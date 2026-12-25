import {data} from './flex-data.mjs'
import {lattice,add,mod} from './lattice.mjs'
import {develop,trial} from './engine.mjs'
import {audit} from './geometry.mjs'
const grid=lattice('ABABAB',3,3)
const key=([x,y,z])=>{
 const shift=6*Math.floor(z/2)
 return [mod(x-shift,9),mod(y-shift,9),mod(z,2)].join(',')
}
const reps=new Map(data.origin.map((p,i)=>[key(p),i]))
export const site=p=>reps.get(key(p))
export function stack(a,b){
 if(![a,b].every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('Outside hinge range')
 return {angles:[a,b].map(x=>x*Math.acos(1/3)),locks:[1,4,7,10]}
}
const bias=[-13,-7,-13,-1,-7,-13,0,-6,-12,0,-6,0]
export function level(p){
 const v=(2*p[0]+3*p[2]+bias[site(p)]+13)/18
 if(!Number.isInteger(v))throw Error('Invalid hinge height')
 return v
}
function stackMap(angles){
 const delta=angles.map(t=>[Math.cos(t)+2*Math.SQRT2*Math.sin(t)-1,0,Math.cos(t)-Math.sin(t)/(2*Math.SQRT2)-1])
 return p=>{
   const h=level(p),n=Math.floor(h/2),odd=h-2*n
   return [p[0],p[0]+2*p[1],p[2]].map((v,k)=>(v+(n+odd)*delta[0][k]+n*delta[1][k])/[Math.sqrt(12),6,Math.sqrt(1.5)][k])
 }
}
export function locate(frame){
 if(frame.angles)return stackMap(frame.angles)
 const b=data.B18.map(row=>[0,1,2].map((k)=>row.reduce((s,v,i)=>s+v*frame.z[i][k],0)/18/[Math.sqrt(12),6,Math.sqrt(1.5)][k]))
 return p=>{
  const i=site(p)
  if(i===undefined)throw Error('Unrecognized site')
  return [0,1,2].map(k=>p[0]*b[0][k]+p[1]*b[1][k]+p[2]*b[2][k]+(i===11?0:b[3+i][k])-b[3][k])
 }
}
export function patch(frame,center=0,rings=3){
 const q=[data.origin[center]],ids=new Map([[String(q[0]),0]]),T=[],used=new Set(),dist=[0]
 for(let i=0;i<q.length&&dist[i]<rings;i++){
  const p=q[i]
  const neighbors=data.G[site(p)][0].map(d=>{
   const w=add(p,d),key=String(w)
   if(!ids.has(key)){ids.set(key,q.length);q.push(w);dist.push(dist[i]+1)}
   return ids.get(key)
  })
  neighbors.forEach((j,k)=>{
   const t=[i,j,neighbors[(k+1)%7]],key=t.slice().sort((a,b)=>a-b).join(',')
   if(!used.has(key)){used.add(key);T.push(t)}
  })
 }
 return {P:q.map(locate(frame)),T,model:'cell',labels:q.map(site),flags:q.map(p=>frame.locks.includes(site(p)))}
}
export function grow(frame,center=0,spread=32,seed=31296,cap=540){
 const root=grid.index(data.origin[center])
 const D=develop(grid,data.x,root,seed,99,locate(frame))
 const out=trial(D,spread,seed,cap)
 const a=audit(out)
 if(a.badLengths||a.edgesOverfull||a.cuts||a.wrongVertices||a.vertices-a.edges+a.triangles!==1)throw Error('Growth failed the mesh audit')
 const ends=D.plan.slice(0,out.complete).map(p=>p.to)
 return {...out,ends,stats:a,repeat:D.repeat,model:'sheet'}
}
export const frames=data.frames
export const paths=[0,1,2,3].map(i=>frames.filter(f=>f.i===i||f.i===0&&f.j===0).sort((a,b)=>a.j-b.j))
