// Generate the true-scale viewer data. A finite floating point test only.
import {readFileSync} from 'node:fs'
const source=JSON.parse(readFileSync(new URL('template.json',import.meta.url),'utf8'))
const diagnostic=console.error,emit=console.log
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const sq=a=>dot(a,a)
const unit=a=>mul(a,1/Math.sqrt(sq(a)));
function both(a,b,c){
  let x=minus(b,a),y=minus(c,a),z=cross(x,y)
  let m=mul(plus(mul(cross(y,z),sq(x)),mul(cross(z,x),sq(y))),.5/sq(z)),s=1-sq(m)
  if(!(s>1e-12))return []
  let u=mul(unit(z),Math.sqrt(s)),o=plus(a,m)
  return [plus(o,u),minus(o,u)]
}
// Types 0,...,7 denote V,W,E,A,B,X,Y,Z. A code has value 10*type
// plus a relative index in [-2,2]. Add i to all indices to get block i.
const block=[[0,1,2],[0,2,10],[0,10,20],[0,20,8],[20,8,30],
             [20,30,50],[20,50,60],[20,60,40],[20,40,10],[10,40,70],[10,70,32]]
function at(i,f){
 return f.map(c=>{const t=Math.round(c/10);return [t,c-10*t+i]})
}

function section(M=1000,length=5){
 const input=source
 const pp=input.points.map(a=>a.map(x=>x/1e15)),uu=input.rates.map(a=>a.map(x=>x/1e15))
 const pos=new Map(),times=new Map(),s=i=>1/(M+Math.abs(i))**2
 const key=(t,i)=>1000*t+i, label=(t,i)=>t*3+(i%3+3)%3
 const locate=(t,i)=>pos.get(key(t,i))
 const radius=Math.sqrt(.75)
 for(let i=0;i<3;i++){pos.set(i,pp[i]);times.set(i,0)}
 const rotate=(p,a,b,t)=>{
    const c=mul(plus(a,b),.5),u=minus(p,c),w=unit(minus(b,a))
    return plus(c,plus(mul(u,Math.cos(t)),mul(cross(w,u),Math.sin(t))))
 }
 for(let i=0;i<=50;i++){
    pos.set(i+3,rotate(locate(0,i),locate(0,i+1),locate(0,i+2),s(i)*uu[label(0,i)][2]/radius))
    times.set(i+3,times.get(i)+s(i))
 }
 for(let i=-1;i>=-50;i--){
    pos.set(i,rotate(locate(0,i+3),locate(0,i+1),locate(0,i+2),-s(i)*uu[label(0,i)][2]/radius))
    times.set(i,times.get(i+3)-s(i))
 }
 const parents=[[],[[0,0],[0,2]],[[0,0],[1,0],[1,-2]],[[2,0],[1,-2]],[[2,0],[1,0]],[[2,0],[3,0]],[[2,0],[4,0],[5,0]],[[1,0],[4,0],[3,2]]]
 for(let t=1;t<8;t++)for(let i=-50+2*t;i<=50-2*t;i++){
   const v=label(t,i),o=pp[v],js=parents[t],a=js.map(([u,k])=>locate(u,i+k))
   let x
   if(a.length===2){
     let r=js.map(([u,k])=>minus(o,pp[label(u,i+k)])),w=unit(cross(...r))
     let c=mul(plus(...a),.5),d=unit(minus(...a)),e=unit(minus(w,mul(d,dot(d,w)))),m=cross(d,e)
     let b=dot(w,minus(plus(o,mul(uu[v],times.get(i))),c))/dot(w,e)
     let k=Math.sign(dot(minus(o,c),m))*Math.sqrt(.75-b*b)
     x=plus(c,plus(mul(e,b),mul(m,k)))
   }else{
     x=both(...a).sort((x,y)=>sq(minus(x,o))-sq(minus(y,o)))[0]
   }
   pos.set(key(t,i),x)
 }
 const index=new Map(),verts=[],faces=[],group=[],type=[]
 for(let i=-length*3;i<3*(length+1);i++)for(let j=0;j<block.length;j++){
   let f=at(i,block[j])
   let ids=f.map(([t,a])=>{
     if(!index.has(key(t,a))){
       index.set(key(t,a),verts.length)
       verts.push(locate(t,a))
     }
     return index.get(key(t,a))
   })
   faces.push(ids);group.push(Math.floor(i/3));type.push(j===0?0:j<4?1:2)
 }
 return {verts,faces,group,type}
}

// Vectors, incidence lists and the original neighbor order come from the full record.
const sep = (A,B)=>{
  function gap(n){
    let x=Infinity,y=-Infinity,u=Infinity,v=-Infinity;
    for(let a of A){let t=dot(n,a);x=Math.min(x,t);y=Math.max(y,t)}
    for(let a of B){let t=dot(n,a);u=Math.min(u,t);v=Math.max(v,t)}
    return Math.max(u-y,x-v)>1e-9*(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2]))
  }
  function edges(a){let out=[];for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)out.push(minus(a[i],a[j]));return out}
  let e=edges(A),h=edges(B);
  if(e.length===3&&gap(cross(e[0],e[1]))||h.length===3&&gap(cross(h[0],h[1])))return true
  for(let a of e)for(let b of h)if(gap(cross(a,b)))return true
  for(let a of A)for(let b of B){
    let d=minus(a,b);if(gap(d))return true
    for(let t of [...e,...h])if(gap(cross(t,cross(d,t))))return true
  }
  return false
}
function tri(ids){
  let p=ids.map(P),lo=[],hi=[];
  for(let i=0;i<3;i++){lo[i]=Math.min(p[0][i],p[1][i],p[2][i]);hi[i]=Math.max(p[0][i],p[1][i],p[2][i])}
  return {ids,p,lo,hi}
}
function conflict(a,b){
  for(let i=0;i<3;i++)if(a.lo[i]>b.hi[i]+1e-9||b.lo[i]>a.hi[i]+1e-9)return false
  let com=a.ids.filter(i=>b.ids.includes(i));
  if(!com.length)return !sep(a.p,b.p)
  for(let m=0;m<1<<com.length;m++){
    let l=a.p.filter((p,i)=>!com.includes(a.ids[i])||m>>com.indexOf(a.ids[i])&1)
    let r=b.p.filter((p,i)=>!com.includes(b.ids[i])||!(m>>com.indexOf(b.ids[i])&1))
    if(!sep(l,r))return true
  }
  return false
}

const sectionData=section()
const {verts,faces}=sectionData
const P=i=>verts[i]
let err=0
const ts=faces.map(tri)
for(let i=0;i<ts.length;i++){
 const a=ts[i]
 for(let j=0;j<3;j++)err=Math.max(err,Math.abs(1-sq(minus(a.p[j],a.p[(j+1)%3]))))
 for(let k=0;k<i;k++)if(conflict(a,ts[k]))throw Error('Contact '+i+' versus '+k)
}
if(!(err<1e-10))throw Error('length error')
diagnostic(verts.length,'vertices,',faces.length,'faces, max squared length error',err)
emit(JSON.stringify(sectionData))
