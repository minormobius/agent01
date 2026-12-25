import {paired} from './pairs-data.mjs'
import {data} from './flex-data.mjs'
import {site,locate} from './flex-engine.mjs'
import {lattice,add,star,mod} from './lattice.mjs'
import {develop,trial} from './engine.mjs'
import {audit} from './geometry.mjs'

const grid=lattice('ABABAB',3,3)
export const origin=Array.from({length:24},(_,i)=>add(data.origin[i%12],[i<12?0:9,0,0]))
export function label(p){
 const t=site(p),q=data.origin[t],m=(p[0]-q[0]-3*(p[2]-q[2]))/9
 if(!Number.isInteger(m))throw Error('Invalid paired coordinate')
 return t+12*mod(m,2)
}
const crossing=data.frames.find(f=>!f.i&&!f.j)
export const tracks=[1,2,3].map(i=>[...paired.samples.filter(f=>f.i===i),{i,j:0,locks:[...crossing.locks,...crossing.locks.map(x=>x+12)]}].sort((a,b)=>a.j-b.j))
export function mapper(frame){
 if(!frame.j)return locate(crossing)
 const T=paired.map[frame.i].map(row=>[0,1,2].map(k=>row.reduce((a,v,j)=>a+v*frame.z[j][k],0)/36/[Math.sqrt(12),6,Math.sqrt(1.5)][k]))
 return p=>[0,1,2].map(k=>p[0]*T[0][k]+p[1]*T[1][k]+p[2]*T[2][k]+T[label(p)+3][k]-T[3][k])
}
export function patch(frame,root,rings=3){
 const pts=[origin[root]],ids=new Map([[String(pts[0]),0]]),T=[],used=new Set(),depth=[0]
 for(let v=0;v<pts.length&&depth[v]<rings;v++){
  const ring=star(grid,data.x,pts[v]).map(p=>{
   if(!ids.has(String(p))){ids.set(String(p),pts.length);pts.push(p);depth.push(depth[v]+1)}
   return ids.get(String(p))
  })
  ring.forEach((b,i)=>{
   const t=[v,b,ring[(i+1)%7]],key=t.slice().sort((a,b)=>a-b).join(',')
   if(!used.has(key)){T.push(t);used.add(key)}
  })
 }
 const labels=pts.map(label)
 return {P:pts.map(mapper(frame)),T,labels,model:'cell',focus:0,flags:labels.map(i=>frame.locks.includes(i)),groups:2,copies:T.map(t=>Number(t.filter(v=>labels[v]>=12).length>=2))}
}
export function grow(frame,root,spread=75,seed=31301,limit=99,budget=540){
 const start=origin[root],id=grid.index(start),map=mapper(frame)
 const delta=start.map((v,k)=>v-grid.cells[id].p[k])
 const D=develop(grid,data.x,id,seed,limit,p=>map(add(p,delta)))
 const out=trial(D,spread,seed,budget)
 const a=audit(out)
 if(a.badLengths||a.edgesOverfull||a.cuts||a.wrongVertices||a.vertices-a.edges+a.triangles!==1)throw Error('Sheet failed mesh checks')
 return {...out,model:'sheet',stats:a,ends:D.plan.slice(0,out.complete).map(p=>p.to)}
}
export function disagreement(f){
 return Array.from({length:12},(_,i)=>i).filter(i=>f.locks.includes(i)!==f.locks.includes(i+12))
}
