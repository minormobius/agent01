// Independent seven-around construction and disjoint-face checks. Node 24.
import assert from 'node:assert/strict'

function trial(d,depth,seed,testAt=depth) {
  let r=seed|0,draws=0
  const R=()=>{r^=r<<13;r^=r>>>17;r^=r<<5;return ((r>>>0)+0.5)/4294967296}
  const dot=(p,q)=>{let z=0;for(let i=0;i<d;i++)z+=p[i]*q[i];return z}
  const sub=(a,b)=>a.map((v,i)=>v-b[i])
  const shift=(a,b,h)=>a.map((v,i)=>v+h*b[i])
  const norm=v=>Math.sqrt(dot(v,v))
  const unit=u=>{const n=norm(u);assert(n>1e-13);return u.map(x=>x/n)}
  const orth=(vec,base)=>{
    let w=vec
    for(let k=0;k<2;k++)for(const q of base)w=shift(w,q,-dot(w,q))
    return w
  }
  function rnd(base){
    draws++
    return unit(orth(Array.from({length:d},()=>Math.sqrt(-2*Math.log(R()))*Math.sin(2*Math.PI*R())),base))
  }
  // Unit sphere intersections for two parents and for a final fan closure.
  function next(a,b,accept=()=>true){
    const u=sub(b,a),q=unit(u),p=shift(a,u,.5),h=Math.sqrt(1-dot(u,u)/4)
    for(let t=0;t<1000000;t++){
      const x=shift(p,rnd([q]),h)
      if(accept(x))return x
    }
    throw Error('no choice')
  }
  const canClose=(a,b)=>{const x=sub(a,b),s=dot(x,x);return s>1e-13&&s<3-1e-12}
  function close(a,b,c){
    const l=sub(b,a),m=sub(c,a),e=unit(l),f=unit(orth(m,[e]))
    const x=norm(l)*.5,y=(.5*dot(m,m)-x*dot(m,e))/dot(m,f)
    const h=Math.sqrt(1-x*x-y*y)
    assert(h>0)
    return shift(shift(shift(a,e,x),f,y),rnd([e,f]),h)
  }
  const origin=Array(d).fill(0)
  const P=[origin,rnd([])],T=[],p=[0,1]
  function add(x,t=1){p.push(t);return P.push(x)-1}
  for(let i=2;i<=6;i++)add(next(origin,P[i-1],x=>i<6||canClose(x,P[1])))
  add(close(origin,P[6],P[1]))
  let rim=[1,2,3,4,5,6,7]
  for(let j=0;j<7;j++)T.push([0,rim.at(j-1),rim[j]])
  let ntest=7
  for(let layer=2;layer<=depth;layer++){
    const N=rim.length,S=[],outer=[]
    function permitted(x,v,c){
      const t=dot(sub(x,P[c]),sub(x,P[c]))
      return t>1e-13&&t<(p[v]===2?3:4)-1e-12
    }
    for(let j=0;j<N;j++){
      const a=rim[j],b=rim[(j+1)%N]
      const w=next(P[a],P[b],x=>
         (j===0||permitted(x,a,S[j-1]))&&(j<N-1||permitted(x,b,S[0])))
      S.push(add(w,2));T.push([a,b,S[j]])
    }
    for(let i=0;i<N;i++){
      let a=rim[i],b=S.at(i-1),c=S[i]
      outer.push(b)
      if(p[a]===1){
        const w=add(next(P[a],P[b],x=>canClose(x,P[c])))
        outer.push(w);T.push([a,b,w]);b=w
      }
      const s=add(close(P[a],P[b],P[c]))
      outer.push(s);T.push([a,b,s],[a,s,c])
    }
    rim=outer
    if(layer===testAt)ntest=T.length
  }
  let maxErr=0
  for(const f of T)for(let j=0;j<3;j++)
    maxErr=Math.max(maxErr,Math.abs(1-norm(sub(P[f[j]],P[f[(j+1)%3]]))))
  assert(maxErr<1e-10)
  const box=T.slice(0,ntest).map(f=>{
    const a=f.map(i=>P[i])
    return [origin.map((_,k)=>Math.min(a[0][k],a[1][k],a[2][k])),
            origin.map((_,k)=>Math.max(a[0][k],a[1][k],a[2][k]))]
  })
  const sides=T.slice(0,ntest).map(f=>[sub(P[f[1]],P[f[0]]),sub(P[f[2]],P[f[0]])])
  const tol=1e-9
  let hits=0,near=0,unresolved=0,minMargin=Infinity,pairs=0
  // Check the actual support gap along every proposed separating direction.
  function separates(v,A,B){
    const h=norm(v)
    if(h<1e-13)return false
    const a=dot(v,P[A[0]]),b=dot(v,P[A[1]]),c=dot(v,P[A[2]])
    const x=dot(v,P[B[0]]),y=dot(v,P[B[1]]),z=dot(v,P[B[2]])
    const dist=Math.max(Math.min(a,b,c)-Math.max(x,y,z),Math.min(x,y,z)-Math.max(a,b,c))/h
    if(dist<tol+1e-12)return false
    minMargin=Math.min(minMargin,dist)
    return true
  }
  // A transverse intersection has a point with positive barycentric coordinates
  // in 4D. In 3D one coordinate can be dropped at a segment endpoint.
  function intersects(A,B){
    const cols=[...A,...B]
    const full=Array.from({length:d+2},(_,j)=>cols.map((k,i)=>
      j<d?(i<3?1:-1)*P[k][j]:Number((i<3)===(j===d))).concat(Number(j>=d)))
    for(let omit=0;omit<(d===3?6:1);omit++){
      const n=d+2,m=full.map(row=>row.filter((_,i)=>n===6||i!==omit))
      let ok=true
      for(let j=0;j<n;j++){
        let k=j
        for(let i=j+1;i<n;i++)if(Math.abs(m[i][j])>Math.abs(m[k][j]))k=i
        if(Math.abs(m[k][j])<1e-13){ok=false;break}
        ;[m[k],m[j]]=[m[j],m[k]]
        const x=m[j][j]
        for(let l=j;l<=n;l++)m[j][l]/=x
        for(let i=0;i<n;i++)if(i!==j){
          const b=m[i][j]
          for(let l=j;l<=n;l++)m[i][l]-=b*m[j][l]
        }
      }
      if(ok&&m.every(row=>row[n]>0)){
        const wt=m.map(x=>x[n]);if(d===3)wt.splice(omit,0,0)
        if(full.every(row=>Math.abs(wt.reduce((s,x,i)=>s+x*row[i],0)-row[6])<1e-12))return true
      }
    }
    return false
  }
  function reject(i,j){
    const A=T[i],B=T[j],L=sides[i],M=sides[j]
    function normal(vs){
      const base=[]
      for(const v of vs){
        const w=orth(v,base)
        if(norm(w)<1e-12)return false
        base.push(unit(w))
      }
      return separates(orth(sub(P[A[0]],P[B[0]]),base),A,B)
    }
    if(d>=5)return normal([...L,...M])
    const a=[...L,sub(L[1],L[0])],b=[...M,sub(M[1],M[0])]
    return d===4?a.some(x=>normal([x,...M]))||b.some(y=>normal([...L,y])):
      normal(L)||normal(M)||a.some(x=>b.some(y=>normal([x,y])))
  }
  for(let i=0;i<ntest;i++){
    outer:for(let j=0;j<i;j++){
      const A=T[i],B=T[j]
      if(B.includes(A[0])||B.includes(A[1])||B.includes(A[2]))continue
      pairs++
      for(let k=0;k<d;k++)if(box[i][0][k]>box[j][1][k]+tol+1e-12||box[j][0][k]>box[i][1][k]+tol+1e-12)continue outer
      near++
      if(!reject(i,j)){
        if(d<=4&&intersects(A,B))hits++
        else unresolved++
      }
    }
  }
  return {d,seed,depth,V:P.length,F:T.length,draws,maxErr,testAt,ntest,pairs,near,minMargin,hits,unresolved}
}

const cases=[[3,7,1,4],[3,7,2,4],[3,7,3,4],[3,8,4,4],[4,4,1],[4,4,2],[4,4,3],[4,4,4],[4,3,2],[4,3,3],[4,3,4],[5,6,1],[6,6,1],[7,6,1],[8,6,1],[5,7,1],[6,7,1],[7,7,1],[8,7,1],[5,8,1]]
const tests=cases.map(c=>trial(...c))
assert(tests.every(t=>!t.unresolved&&t.maxErr<1e-10&&(t.d>=5)===(t.hits===0)))
console.log(JSON.stringify(tests,null,2))
