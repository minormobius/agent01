import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('template.json',import.meta.url),'utf8'))
const report=console.log
// Only the search for candidate normals uses floating-point geometry.
// Run with node check.mjs. The analytic lifting argument is in README.md.
const check=(ok,message)=>{if(!ok)throw Error(String(message))}
const Q=10n**15n, R=Q/10n**10n
const abs=x=>x<0n?-x:x
const sumAbs=a=>abs(a[0])+abs(a[1])+abs(a[2])
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const sq=a=>dot(a,a)
const unit=a=>mul(a,1/Math.sqrt(sq(a)));

function inv(rows){
 const [a,b,c]=rows
 if(!b)return [[a],dot(a,a)]
 let z=cross(a,b)
 if(!c)return [[cross(b,z),cross(z,a)],dot(z,z)]
 return [[cross(b,c),cross(c,a),z],dot(z,c)]
}

function triples(list){
 check(list.length===24,'24 vertices')
 return list.map(p=>{
   check(p.length===3&&p.every(Number.isSafeInteger),'integer grid')
   return p.map(BigInt)
 })
}
const P=triples(data.points), U=triples(data.rates)
const pp=P.map(a=>a.map(x=>Number(x)/1e15)), uu=U.map(a=>a.map(x=>Number(x)/1e15))

const faces=[[0,1,2]]
for(let i=0;i<3;i++){
 let j=(i+2)%3,k=(i+1)%3,w=3+i,e=6+i,a=9+i,b=12+i,x=15+i,y=18+i,z=21+i
 faces.push([i,j,w],[i,w,e],[i,e,3+k],[e,3+k,a],[e,a,x],[e,x,y],[e,y,b],[e,b,w],[w,b,z],[w,z,9+j])
}
const oriented=[faces[0]],rest=faces.slice(1)
function has(f,a,b){return f.some((v,i)=>v===a && f[(i+1)%3]===b)}
while(rest.length){
  let k=rest.findIndex(t=>oriented.some(f=>f.filter(x=>t.includes(x)).length===2))
  check(k>=0,'disconnected')
  const t=rest.splice(k,1)[0]
  if(oriented.some(f=>t.some((a,i)=>has(f,a,t[(i+1)%3]))))t.reverse()
  oriented.push(t)
}
const before=pp.map((_,i)=>[...new Set(faces.filter(t=>t.includes(i)).flat().filter(v=>v<i))].sort((a,b)=>a-b))
const N=(pts,f)=>cross(minus(pts[f[1]],pts[f[0]]),minus(pts[f[2]],pts[f[0]]))

check(before.reduce((s,t)=>s+t.length,0)===54,'edges')
check(new Set(faces.map(f=>[...f].sort((a,b)=>a-b).join(','))).size===31,'faces')
for(let i=0;i<3;i++){
 check(P[i][2]===0n && U[i][0]===0n && U[i][1]===0n && U[i][2]>0n,'central conditions')
}
check(P[0].every(x=>x===0n)&&P[1][0]===Q&&P[1][1]===0n&&P[2][1]>Q/2n,'center')
check(U.flat().every(u=>abs(u)<=2n*Q),'rate bound')

// Forward substitution on independent rows. Setting the three central
// displacements to zero can only lower the same bound for the outer rows.
const bounds=[0n]
let E=0n,L=0n,B=0n
for(let i=1;i<24;i++){
 const near=before[i]
 check(i<3||near.length===2||near.length===3,'neighbor count')
 const rows=near.map(j=>minus(P[i],P[j]))
 const [cols,d]=inv(rows)
 check(d!==0n,'rank')
 if(i>=3)check(5n*abs(d)>Q**(near.length===2?4n:3n),'local pivot')
 const rhs=near.map((j,h)=>{
   const e=abs(sq(rows[h])-Q*Q),l=abs(dot(rows[h],minus(U[i],U[j])))
   if(e>E)E=e
   if(l>L)L=l
   return Q+sumAbs(rows[h])*bounds[j]
 })
 let b=0n
 for(let k=0;k<3;k++){
   const m=cols.reduce((s,c,h)=>s+abs(c[k])*rhs[h],0n)
   const t=(m+abs(d)-1n)/abs(d)
   if(t>b)b=t
 }
 bounds.push(b)
 if(b>B)B=b
}
check(E*10n**14n<5n*Q*Q && L*10n**10n<Q*Q,'residuals')
check(B<=1000n && B*(E+12n*R*R)<2n*R*Q,'fixed point')
report('Right inverse and errors over Q^2',String(B),String(E),String(L))
for(const f of oriented){
 const n=N(P,f)
 for(const i of f)check(dot(n,U[i])*25n>Q**3n,'normal speed')
}
// Strict projection gaps on padded grid coordinates. The set of tried
// directions can be incomplete. Failure to find a gap stops the proof.
function disjoint(A,B){
 function gap(n){
   let lo=dot(A[0],n),hi=lo,low=dot(B[0],n),high=low
   for(let a of A){const t=dot(n,a);if(t<lo)lo=t;if(t>hi)hi=t}
   for(let b of B){const t=dot(n,b);if(t<low)low=t;if(t>high)high=t}
   const slack=2n*R*sumAbs(n)
   return lo>high+slack || low>hi+slack
 }
 function edges(a){
   let out=[]
   for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)out.push(minus(a[i],a[j]))
   return out
 }
 const e=edges(A),h=edges(B)
 if(e.length===3&&gap(cross(e[0],e[1]))||h.length===3&&gap(cross(h[0],h[1])))return true
 for(const a of e)for(const b of h)if(gap(cross(a,b)))return true
 for(const a of A)for(const b of B){
   let d=minus(a,b)
   if(gap(d))return true
   for(let t of [...e,...h])if(gap(cross(t,cross(d,t))))return true
 }
 return false
}


// Generate possible separating normals by summing extreme rays.
function plane(F,H,U,points){
 const com=F.filter(x=>H.includes(x)),o=points[com[0]]
 let k=com.length,t=k===2?minus(points[com[1]],o):null
 let rows=[...F.filter(x=>!com.includes(x)).map(i=>minus(o,points[i])),...H.filter(x=>!com.includes(x)).map(i=>minus(points[i],o)),...com.map(i=>U[i])]
 let cand=[]
 for(let i=0;i<rows.length;i++){
   if(t)cand.push(cross(t,rows[i]))
   else for(let j=0;j<i;j++)cand.push(cross(rows[i],rows[j]))
 }
 let dir=[0,0,0]
 for(let a of cand)if(sq(a)>1e-17){
   let n=unit(a)
   for(let b of [n,mul(n,-1)])if(rows.every(y=>dot(y,b)>-1e-9))dir=plus(dir,b)
 }
 if(!(sq(dir)>1e-15))return null
 dir=unit(dir)
 let gap=Math.min(...rows.map(y=>dot(y,dir)))
 return gap>1e-9?{dir,gap,k}:null
}

// A rational normal separates the two off-common parts and is positive
// on all shared velocities. With a shared edge force exact orthogonality.
const totals=[0,0,0]
for(const a of oriented)for(const b of oriented){
 if(a===b)continue
 const common=a.filter(v=>b.includes(v)),k=common.length
 totals[k]++
 if(k===0){
   check(disjoint(a.map(i=>P[i]),b.map(i=>P[i])),'disjoint faces')
   continue
 }
 const candidate=plane(a,b,uu,pp)
 check(candidate,'no normal')
 let n=candidate.dir.map(x=>BigInt(Math.round(x*1e9)))
 const o=P[common[0]]
 if(k===2){
   const t=minus(P[common[1]],o)
   n=cross(t,cross(n,t))
   check(dot(n,t)===0n,'orthogonality')
 }
 const norm=n.map(abs).reduce((a,b)=>a>b?a:b)
 check(norm>0n,'nonzero')
 const rows=[...a.filter(i=>!common.includes(i)).map(i=>minus(o,P[i])),
             ...b.filter(i=>!common.includes(i)).map(i=>minus(P[i],o)),
             ...common.map(i=>U[i])]
 for(const r of rows)check(100n*dot(n,r)>norm*Q,'strict order')
}
report('Ordered face pairs by number of common labels',totals)

// Types 0,...,7 denote V,W,E,A,B,X,Y,Z. A code has value 10*type
// plus a relative index in [-2,2]. Add i to all indices to get block i.
const block=[[0,1,2],[0,2,10],[0,10,20],[0,20,8],[20,8,30],
             [20,30,50],[20,50,60],[20,60,40],[20,40,10],[10,40,70],[10,70,32]]
function at(i,f){
 return f.map(c=>{const t=Math.round(c/10);return [t,c-10*t+i]})
}
const label=([t,i])=>3*t+(i%3+3)%3
const key=a=>[...a].sort((x,y)=>x-y).join(',')
const lifted=new Set()
const shifts=new Map()
for(let i=0;i<3;i++)for(let f of block){
 const q=at(i,f),base=q.map(label)
 lifted.add(key(base))
 if(f===block[0])continue
 for(const [t,s] of q)for(const [u,j] of q)if(t>u){
   const edge=label([t,s])+','+label([u,j])
   check(!shifts.has(edge)||shifts.get(edge)===j-s,'incompatible offsets')
   shifts.set(edge,j-s)
 }
}
check(lifted.size===31&&faces.every(f=>lifted.has(key(f))),'base labels')
for(let i=3;i<24;i++)for(let j of before[i]){
 check(shifts.has(i+','+j),'missing parent')
}
// Check the entire incident link of the index-zero representative of
// each type. Index translation is a combinatorial automorphism.
const counts=[]
for(let t=0;t<8;t++){
 const graph=new Map()
 let count=0
 for(let i=-2;i<=2;i++)for(const f of block){
   const q=at(i,f)
   const other=q.filter(([u,j])=>u!==t||j!==0)
   if(other.length!==2)continue
   count++
   const [a,b]=other.map(v=>v.join(','))
   if(!graph.has(a))graph.set(a,new Set())
   if(!graph.has(b))graph.set(b,new Set())
   check(!graph.get(a).has(b),'duplicate link')
   graph.get(a).add(b)
   graph.get(b).add(a)
 }
 const seen=new Set([graph.keys().next().value])
 for(let i of seen)for(let j of graph.get(i))seen.add(j)
 check(seen.size===graph.size,'link connected')
 const degree=[...graph.values()].map(s=>s.size)
 check(degree.every(d=>d===1||d===2),'link degree')
 check(degree.filter(d=>d===1).length===(t<3?0:2),'boundary')
 check(t<3?count===7:count<=3,'valence')
 counts.push(count)
}
report('Incident faces by type',counts)
report('PASS finite hypotheses for the two-ended strip')
