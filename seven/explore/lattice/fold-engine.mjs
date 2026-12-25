import {V3} from './geometry.mjs'
import {edge,xyz} from './stars-engine.mjs'
const {add,sub,mul,unit,cross,dot,len}=V3
export const special=[[-4,-1,-1],[-3,0,3],[-3,-3,0],[0,-3,-3],[1,1,-4],[-3,0,-3],[-3,3,0]]
export const power=x=>Math.sign(x)*Math.abs(x)**(19/12)
export function evaluate(star,u){
 const h=star.D.map(a=>dot(a,u))
 const old=h.map((a,i)=>a*star.w[i]),current=h.map((a,i)=>-power(a)*star.angles[i])
 const sum=l=>l.reduce((s,t)=>s+t,0)
 const signs=star.N.map(n=>dot(n,u))
 return {old,current,h,signs,first:sum(old),second:sum(current)}
}
export function fromDisk(data,i){
 if(i===-1)return makeStar(special.map(unit),[3,1,1])
 const D=data.stars[i].neighbors.map(j=>xyz(sub(data.P[j],data.P[i])))
 return makeStar(D,xyz(data.velocity[i]))
}
export function makeStar(D,initial){
 const N=D.map((d,i)=>unit(cross(d,D[(i+1)%7])))
 const arc=D.map((d,i)=>edge(D[(i+6)%7],d,D[(i+1)%7]))
 const w=arc.map(e=>Math.round(e.weight)),angles=arc.map(e=>e.angle*Math.PI/180)
 const Z=unit(N.reduce(add))
 const X=unit(cross(Z,Math.abs(Z[2])<.9?[0,0,1]:[0,1,0])),Y=cross(Z,X)
 const project=u=>[dot(u,X)/dot(u,Z),dot(u,Y)/dot(u,Z)]
 const unproject=([a,b])=>unit(add(Z,add(mul(X,a),mul(Y,b))))
 let corners=[]
 for(let n of N)for(let m of N){
  const c=cross(n,m)
  if(len(c)<1e-10||N.some(t=>dot(c,t)<-1e-10))continue
  const p=project(c)
  if(!corners.some(q=>dist2(p,q)<1e-16))corners.push(p)
 }
 const mid=[0,1].map(k=>corners.reduce((s,p)=>s+p[k],0)/corners.length)
 const phase=p=>Math.atan2(p[1]-mid[1],p[0]-mid[0])
 corners.sort((a,b)=>phase(a)-phase(b))
 const zero=p=>D.reduce((s,d,i)=>s+w[i]*(dot(d,Z)+dot(d,X)*p[0]+dot(d,Y)*p[1]),0)
 const negative=[]
 for(let [a,b]of pairs(corners)){
  if(zero(a)<0)negative.push(a)
  if((zero(a)<0)!==(zero(b)<0))negative.push(lerp(a,b,zero(a)/(zero(a)-zero(b))))
 }
 return {D,N,w,angles,initial:unit(initial),project,unproject,mid,corners,negative}
}
const pairs=L=>L.map((a,i)=>[a,L[(i+1)%L.length]])
const dist2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export function closest(star,p){
 let best,err=Infinity
 if(star.N.every(n=>dot(n,star.unproject(p))>=0))return p
 for(let [a,b] of pairs(star.corners)){
  const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/dist2(a,b)
  const q=lerp(a,b,Math.max(0,Math.min(1,t))),d=dist2(p,q)
  if(d<err){best=q;err=d}
 }
 return best
}
