// Use the periodic motif only to read the prescribed labels behind the
// first change. The new variables are distinct in the infinite lattice.
import {lattice,add,sub} from './lattice.mjs'
export function breakTest(r,site,radius,G=lattice(r.word,r.a,r.b,r.skew,r.tx,r.ty)){
 const O=G.cells[site].p,ball=[O],dist=[0],ids=new Map([[O.join(),0]])
 for(let j=0;j<ball.length;j++){
  if(dist[j]===radius)continue
  const p=ball[j]
  for(let d of G.cells[G.index(p)].S.D){
   const q=add(p,d),k=q.join()
   if(!ids.has(k)){ids.set(k,ball.length);ball.push(q);dist.push(dist[j]+1)}
  }
 }
 const queue=[0],dom=[]
 let fixed=0
 for(let i=0;i<ball.length;i++){
  const p=ball[i],slot=G.index(p),[x,y,z]=sub(p,O)
  if(x+2*y+4*z<0){
   fixed++;dom.push([r.x[slot]]);queue.push(i)
  }else dom.push(G.cells[slot].S.rings.map((_,j)=>j).filter(j=>i!==0||j!==r.x[slot]))
 }
 let changes=0
 for(let k=0;k<queue.length;k++){
  const i=queue[k],p=ball[i],cell=G.cells[G.index(p)]
  for(let h=0;h<12;h++){
   const j=ids.get(add(p,cell.S.D[h]).join())
   if(j===undefined)continue
   const {src,dest}=cell.arcs[h]
   let mask=0
   for(let v of dom[i])mask|=1<<src[v]
   const remain=dom[j].filter(v=>mask&(1<<dest[v]))
   if(remain.length===dom[j].length)continue
   changes+=dom[j].length-remain.length
   dom[j]=remain
   if(!remain.length)return {radius,fixed,volume:ball.length,options:0,conflict:sub(ball[j],O),changes}
   queue.push(j)
  }
 }
 return {radius,fixed,volume:ball.length,options:dom[0].length,changes}
}
export function testSite(r,i,G=lattice(r.word,r.a,r.b,r.skew,r.tx,r.ty)){
 return [1,2,3].map(d=>breakTest(r,i,d,G))
}
