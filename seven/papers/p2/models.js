// Geometries from the Seven lab and Section 6 of this paper.
import {balance,patch,fold,scalar} from './balance.js'
import {disk} from '../../lattice.js'
import {GROWN,GROWN_LAYERS} from '../../grown.js'
import {icosaOcta,V3} from '../../fold.js'
const {add,sub,dot,cross,unit,mul}=V3

export const modes={
 sheet:{label:'Rings',min:1,max:GROWN_LAYERS,start:4,theta:-.44,phi:.69},
 disk:{label:'Stars',min:1,max:29,start:29,theta:-.42,phi:.88},
 repeat:{label:'Cell width',min:1,max:5,start:3,theta:.54,phi:.28,step:2},
 star:{label:'Motion',min:0,max:100,start:80,theta:.65,phi:.68}
}
export const steps=[[-4,-1,-1],[-3,0,3],[-3,-3,0],[0,-3,-3],[1,1,-4],[-3,0,-3],[-3,3,0]]
export function localTest(level){
 const D=steps.map(unit)
 // A segment inside the cone, from (2,2,2) towards its ray (4,1,1).
 // At 80% this is proportional to (3,1,1), the direction of the worked example.
 const u=unit([2+.02*level,2-.01*level,2-.01*level])
 const weights=[0,21,29,22,35,28,42,43,63,73]
 const terms=D.map((b,i)=>{
  const a=D[(i+6)%7],c=D[(i+1)%7],N=cross(b,c)
  const theta=fold(a,b,c),h=dot(b,u)
  return {
   theta,side:dot(unit(N),u),
   old:-Math.sign(theta)*weights[Math.round(3+6*dot(a,c))]*h,
   current:scalar(theta,h)
  }
 })
 const sum=key=>terms.reduce((s,t)=>s+t[key],0)
 return {u,terms,old:sum('old'),current:sum('current')}
}
export function describe(mode,n){
 if(mode==='disk'){
  const {pairs,exposed,sum,rim}=balance(n)
  return '<strong>Disk 1094.</strong> The '+n+' selected '+(n===1?'star contributes':'stars contribute')+' <b>'+sum.toFixed(5)+'</b>. The terms on '+pairs+' shared edges cancel. The '+exposed+' unpaired spokes carry <b>'+rim.toFixed(5)+'</b> to the rim. Copper faces touch just one selected center. Select an edge to see its terms.'
 }
 if(mode==='star'){
  const v=localTest(n)
  const old=Math.abs(v.old)<.00005?'0':v.old.toFixed(4).replace('-','−')
  return '<strong>One vertex.</strong> The red segment is a unit motion. The old sum is <b>'+old+'</b> and the new sum is <b>'+v.current.toFixed(4)+'</b>. At 80% the direction is (3, 1, 1), normalized as in Section 6. At 100% it is tangent to two faces.'
 }
 if(mode==='repeat')return '<strong>Periodic base.</strong> A block of '+(n**3===1?'one cell':n**3+' cells')+' from a repeating surface of icosahedra and octahedral tunnels. The surface rejoins itself. Theorem 1 concerns what happens when one tries to unfold it into a sheet that never rejoins.'
 return '<strong>Finite sheet.</strong> '+(n===1?'One ring':n+' rings')+' of the 3D example from Paper 1. Each interior vertex meets seven triangles. The free boundary lets the sheet avoid the cancellation argument for a closed repeat.'
}
export function model(mode,n){
 let mesh
 if(mode==='sheet'){
  const {V,tris,ring}=disk(n)
  mesh={P:GROWN.slice(0,V),T:tris,ring}
 }else if(mode==='disk'){
  mesh=patch(n)
 }else if(mode==='repeat'){
  mesh=icosaOcta((n-1)/2)
 }else{
  const T=steps.map((d,i)=>[0,i+1,(i+1)%7+1])
  mesh={P:[[0,0,0],...steps.map(unit)],T,...localTest(n)}
 }
 const {P,T}=mesh
 // For each edge record its incident faces, orienting each pair consistently
 // for the unsigned angle even where the input triangles have arbitrary order.
 const edges=new Map()
 const joins=T.map((t,f)=>t.map((a,k)=>{
  const b=t[(k+1)%3],c=t[(k+2)%3]
  const key=Math.min(a,b)*P.length+Math.max(a,b)
  if(!edges.has(key))edges.set(key,{a,b,faces:[],tips:[]})
  const e=edges.get(key);e.faces.push(f);e.tips.push(c)
  return e
 }))
 for(const e of edges.values()){
  if(e.faces.length!==2)continue
  const d=sub(P[e.b],P[e.a])
  const [a,b]=e.tips.map(c=>unit(cross(d,sub(P[c],P[e.a]))))
  e.angle=Math.acos(Math.max(-1,Math.min(1,-dot(a,b))))*180/Math.PI
 }
 const center=mul(P.reduce(add),1/P.length)
 return {...mesh,joins,center,mode,n}
}
