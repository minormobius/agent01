// Node 24. Independent finite-sheet check. Given JSON, depth, claimed strict
// lower bound on distance between vertex-disjoint faces, optional box cutoff.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [file,depth,lower,range]=process.argv.slice(2)
const {P,T}=JSON.parse(readFileSync(file))
const n=Number(depth), cut=Number(lower), radius=Number(range??1)
assert(cut>0 && radius>cut && n>0)
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2],a[3]-b[3]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]
const face=t=>t.slice().sort((a,b)=>a-b).join('/')
const E=new Set(), val=Array(P.length).fill(0), disk=new Set()
let rim=[1,2,3,4,5,6,7],parents=[0,1,1,1,1,1,1,1]
for(let i=1;i<=7;i++)disk.add(face([0,i,1+i%7]))
for(let l=1;l<n;l++){
 const apex=rim.map(()=>parents.push(2)-1),next=[],k=rim.length
 for(let i=0;i<k;i++){
  const v=rim[i]
  disk.add(face([v,apex[i],rim[(i+1)%k]]))
  let left=apex[(i+k-1)%k];next.push(left)
  for(let j=parents[v];j<3;j++){
   const x=parents.push(1)-1
   disk.add(face([v,left,x]));left=x;next.push(x)
  }
  disk.add(face([v,left,apex[i]]))
 }
 rim=next
}
for(const t of T){
 assert(disk.delete(face(t)))
 for(let j=0;j<3;j++){
  const a=t[j],b=t[(j+1)%3]
  val[a]++
  E.add(Math.min(a,b)*P.length+Math.max(a,b))
 }
}
assert(!disk.size && parents.length===P.length && P.length-E.size+T.length===1)
const boundary=new Set(rim)
assert(val.every((x,i)=>x===(boundary.has(i)?parents[i]+1:7)))
// All input coordinates are ordinary binary64 numbers or zero.
const view=new DataView(new ArrayBuffer(8))
function part(x){
 if(!x)return [0n,0]
 view.setFloat64(0,Math.abs(x))
 const z=view.getBigUint64(0),k=Number(z>>52n)
 assert(k>0&&k<2047&&Math.abs(x)<64)
 return [(x<0?-1n:1n)*((z&((1n<<52n)-1n))+(1n<<52n)),1075-k]
}
let power=0
for(const p of P)for(const x of p)power=Math.max(power,part(x)[1])
const D=1n<<BigInt(power),X=P.map(p=>p.map(x=>{const [a,k]=part(x);return a<<BigInt(power-k)}))
let worst=0n,worstEdge
for(const e of E){
 const b=e%P.length,a=(e-b)/P.length,x=diff(X[a],X[b]),s=dot(x,x)-D*D
 if((s<0n?-s:s)>worst){worst=s<0n?-s:s;worstEdge=[a,b]}
}
function wedge(a,b,c){
 const w=(i,j,k)=>a[i]*(b[j]*c[k]-c[j]*b[k])-a[j]*(b[i]*c[k]-c[i]*b[k])+a[k]*(b[i]*c[j]-c[i]*b[j])
 return [w(1,2,3),-w(0,2,3),w(0,1,3),-w(0,1,2)]
}
function axpy(x,a,y){for(let j=0;j<4;j++)x[j]+=a*y[j]}
// Closest point of an affine span by QR. Only used to propose directions.
function affine(L){
 const Q=[],U=[],v=[]
 for(let i=1;i<L.length;i++){
  const q=diff(L[i],L[0]),row=[]
  for(let j=0;j<Q.length;j++){row.push(dot(q,Q[j]));axpy(q,-row[j],Q[j])}
  const h=Math.sqrt(dot(q,q));if(h<1e-14)return null
  row.push(h);U.push(row)
  for(let j=0;j<4;j++)q[j]/=h
  Q.push(q);v.push(-dot(q,L[0]))
 }
 let sum=0
 for(let i=v.length-1;i>=0;i--){
  for(let j=i+1;j<v.length;j++)v[i]-=U[j][i]*v[j]
  v[i]/=U[i][i];sum+=v[i]
 }
 return [1-sum,...v]
}
// Distance = distance from zero to the convex hull of the nine differences.
// A scalar projection proves a lower bound. A convex combination gives an upper.
const goal=BigInt(Math.ceil(cut*1e13)),target=goal*goal*D*D,scale=10n**26n
let upper=Infinity,witness,boxes=0,tested=0,hinges=0,cones=0
// For ill-conditioned close pairs, enumerate supporting simplices of dimension
// <= 3 in the boundary of the difference body, using integer normal equations.
let fallback=0
function refine(i,j){
 fallback++
 const V=[]
 for(const a of T[i])for(const b of T[j])V.push(diff(X[a],X[b]))
 function det(M){
  if(M.length===0)return 1n
  if(M.length===1)return M[0][0]
  if(M.length===2)return M[0][0]*M[1][1]-M[0][1]*M[1][0]
  return M[0].reduce((s,v,k)=>s+(k%2?-v:v)*det(M.slice(1).map(r=>r.filter((_,a)=>a!==k))),0n)
 }
 for(let mask=1;mask<512;mask++){
  const S=V.filter((_,k)=>(mask>>k)&1)
  if(S.length>4)continue
  const Y=S.slice(1).map(x=>diff(x,S[0]))
  const M=Y.map(x=>Y.map(y=>dot(x,y))),den=det(M)
  if(den===0n)continue
  const W=Y.map((_,l)=>det(M.map((row,k)=>row.map((z,h)=>l===h?-dot(Y[k],S[0]):z))))
  if(W.some(w=>w<0n)||W.reduce((s,w)=>s+w,0n)>den)continue
  const normal=S[0].map(z=>z*den)
  for(let k=0;k<W.length;k++)axpy(normal,W[k],Y[k])
  const m=dot(normal,normal)
  if(V.some(q=>dot(q,normal)*den<m))continue
  assert(m*scale>target*den*den,'below target '+i+','+j+' '+Math.sqrt(Number(m))/Number(D*den))
  const hi=Math.sqrt(Number(m))/Number(D*den)
  if(hi<upper){upper=hi;witness=[i,j]}
  return
 }
 throw Error('no supporting simplex '+i+','+j)
}
function separate(i,j){
 const t=T[i],u=T[j],V=[]
 for(const a of t)for(const b of u)V.push(diff(P[a],P[b]))
 let L=[V[0]],w=[1],proven=false
 for(let it=0;it<28;it++){
  const x=[0,0,0,0]
  for(let k=0;k<L.length;k++)axpy(x,w[k],L[k])
  const h=Math.sqrt(dot(x,x))
  let best=Infinity,next
  for(const a of V){const y=dot(a,x);if(y<best){best=y;next=a}}
  if(best>cut*h && !proven){
   const axis=x.map(y=>BigInt(Math.round(y/h*2**44)))
   let a=dot(axis,X[t[0]]),b=dot(axis,X[u[0]])
   for(let k=1;k<3;k++){
    const c=dot(axis,X[t[k]]),d=dot(axis,X[u[k]])
    if(c<a)a=c
    if(d>b)b=d
   }
   proven=a>b && (a-b)**2n*scale>target*dot(axis,axis)
  }
  if(proven&&h<upper){
   const W=w.map(p=>BigInt(Math.max(0,Math.round(p*2**48)))),den=W.reduce((a,b)=>a+b,0n)
   const v=[0n,0n,0n,0n]
   for(let k=0;k<L.length;k++){
    const index=V.indexOf(L[k])
    axpy(v,W[k],diff(X[t[Math.floor(index/3)]],X[u[index%3]]))
   }
   const hi=Math.sqrt(Number(dot(v,v)))/Number(D*den)
   if(hi<upper){upper=hi;witness=[i,j]}
  }
  if((proven&&best/h>=upper-1e-13)||L.includes(next))break
  L.push(next);w.push(0)
  for(;;){
   const v=affine(L)
   if(!v){if(!proven)refine(i,j);return}
   let f=1,z=-1
   for(let k=0;k<v.length;k++)if(v[k]<0&&w[k]/(w[k]-v[k])<f){f=w[k]/(w[k]-v[k]);z=k}
   if(z<0){w=v;break}
   for(let k=0;k<w.length;k++)w[k]+=f*(v[k]-w[k])
   L.splice(z,1);w.splice(z,1)
  }
 }
 if(!proven)refine(i,j)
}
const B=T.map(t=>[0,1,2,3].flatMap(j=>{
 const a=P[t[0]][j],b=P[t[1]][j],c=P[t[2]][j];return [Math.min(a,b,c),Math.max(a,b,c)]
}))
const order=T.map((_,i)=>i).sort((i,j)=>B[i][0]-B[j][0])
// For |x|<64, the conservative 1e-11 coordinate margin dwarfs binary64
// subtraction error. Radius is used only for comparable candidate counts.
for(let m=0;m<T.length;m++){
 const i=order[m],a=B[i],t=T[i]
 for(let r=m+1;r<T.length;r++){
  const j=order[r],b=B[j]
  if(b[0]>a[1]+radius+1e-11)break
  let g=0,mx=0
  for(let k=0;k<8;k+=2){
   const gap=Math.max(0,a[k]-b[k+1],b[k]-a[k+1])
   g+=gap*gap;mx=Math.max(mx,gap)
  }
  if(g>=(radius+1e-11)**2)continue
  const u=T[j],common=t.filter(z=>u.includes(z))
  if(common.length){
   const o=common[0],vs=[...new Set([...t,...u])].filter(z=>z!==o).map(z=>diff(X[z],X[o]))
   const v=wedge(...vs)
   if(vs.length===4){cones++;assert(dot(v,vs[3])!==0n)}
   else{hinges++;assert(v.some(q=>q!==0n))}
   continue
  }
  if(g<radius*radius)boxes++
  if(mx>cut+1e-11)continue
  tested++
  separate(i,j)
 }
}
assert(hinges===E.size-rim.length && val.reduce((a,k)=>a+k*(k-1)/2,0)===cones+2*hinges)
console.log(JSON.stringify({n,V:P.length,full:P.length-rim.length,E:E.size,F:T.length,
 maxEdgeError:Number(worst)/Number(2n*D*D),worstEdge,hinges,cones,radius,boxes,tested,fallback,lower:cut,upper,witness}))
