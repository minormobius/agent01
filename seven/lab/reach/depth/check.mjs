import {V,F,T,D,P,face,incident,follow,old,ends,minus,dot,cross,read,report,check,get,seed,left,right,apex,layer,nb,xyz} from './sheet.mjs'

const Q=10n**100n, G=10n**14n
function floorDiv(a,b){
  if(b<0n)return floorDiv(-a,-b)
  return a/b-((a<0n&&a%b!==0n)?1n:0n)
}
const bin=new DataView(new ArrayBuffer(8))
function exact(x){
  bin.setFloat64(0,x)
  const a=bin.getBigUint64(0),e=Number(a>>52n&2047n)
  check(e!==2047,'nonfinite')
  const m=(e?1n<<52n:0n)+(a&((1n<<52n)-1n))
  return ((a>>63n?-m:m)*Q) >> BigInt(1075-(e||1))
}
function dec(x){
 const [num,exp]=x.toLowerCase().split('e')
 const n=100+Number(exp||0)-(num.split('.')[1]||'').length
 check(n>=0,'seed decimal too long')
 return BigInt(num.replace('.',''))*10n**BigInt(n)
}
function inv(rows){
 const [a,b,c]=rows
 if(!b)return [[a],dot(a,a)]
 let z=cross(a,b)
 if(!c)return [[cross(b,z),cross(z,a)],dot(z,z)]
 return [[cross(b,c),cross(c,a),z],dot(z,c)]
}
const abs=x=>x<0n?-x:x
const sumAbs=a=>abs(a[0])+abs(a[1])+abs(a[2])
function polish(x,prev){
 if(!prev.length)return x
 for(let it=0;it<8;it++){
   let rows=prev.map(y=>minus(x,y)),[cols,det]=inv(rows)
   check(det!==0n,'singular')
   let err=rows.map(a=>Q*Q-dot(a,a))
   if(err.every(e=>e===0n))break
   for(let k=0;k<3;k++){
     let num=0n
     for(let t=0;t<err.length;t++)num+=err[t]*cols[t][k]
     x[k]+=floorDiv(num,2n*det)
   }
 }
 return x
}
const grid=x=>x.map(a=>Number(floorDiv(a,Q/G)))
function allCenters(upto=V){
 const source=get('seed'),decimal=source.slice(0,source.indexOf('"T"')).match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g)
 check(decimal.length===3*seed.P.length,'seed data')
 let lower=new Int32Array(3*V).fill(-1),last=new Uint32Array(V)
 for(let i=0;i<3*F;i++){
   let a=T[i],b=T[i%3===2?i-2:i+1]
   if(a<b){let j=b;b=a;a=j}
   last[b]=Math.max(a,last[b])
   let j=3*a
   while(j<3*a+3 && lower[j]>=0 && lower[j]!==b)j++
   check(j<3*a+3,a)
   lower[j]=b
 }
 let live=new Array(V),out=new Float64Array(3*upto),max=0
 for(let i=0;i<upto;i++){
   let neighbors=[]
   for(let k=0;k<3;k++){
     let j=lower[3*i+k];if(j<0)break
     neighbors.push(live[j]);if(last[j]===i)live[j]=null
   }
   let x=i<seed.P.length?decimal.slice(3*i,3*i+3).map(dec):P(i).map(exact)
   x=polish(x,neighbors)
   if(last[i]>i)live[i]=x
   let a=grid(x)
   out.set(a,3*i)
   for(let k=0;k<3;k++)max=Math.max(max,Math.abs(xyz[3*i+k]-a[k]/1e14))
   check(a.every(t=>Number.isSafeInteger(t)&&Math.abs(t)<8e15),'grid bounds')
 }
 report('Max coordinate correction including grid rounding',max)
 return out
}

// Attach whole missing fans between two existing outer tips.
function topology(patch){
  const moved=new Map(patch.points)
  check(moved.size===patch.points.length,'duplicate point')
  const additions=[], closed=new Set()
  let i=0, next=V
  while(i<patch.faces.length){
    const v=patch.faces[i][0],k=7-D[v]
    check(layer[v]>=7 && left[v] && right[v] && (k===2||k===3) && !closed.has(v),'fan')
    let [a,b]=ends(v)
    check(a && b && a===apex[left[v]] && b===apex[v],'tips')
    closed.add(v)
    for(let j=1;j<=k;j++){
      const c=j===k?b:next++
      const t=patch.faces[i++]
      check(t.length===3 && t[0]===v && t[1]===a && t[2]===c,'wrong link')
      additions.push(t)
      a=c
    }
  }
  for(let j=V;j<next;j++)check(moved.has(j),'missing position')
  const changed=new Set()
  for(let [v,x] of moved){
    check(Number.isInteger(v)&&v>=0&&v<next&&x.length===3&&x.every(Number.isFinite),'vertex')
    if(v<V)for(let j of incident(v))changed.add(j)
  }
  const touched=[...changed].map(face).concat(additions)
  const adj=new Map([...moved.keys()].map(v=>[v,new Set()]))
  for(let t of touched)for(let a of t)for(let b of t)
    if(a!==b && moved.has(a) && (!moved.has(b)||b<a))adj.get(a).add(b)
  const edges=[...adj.values()].reduce((s,e)=>s+e.size,0)
  for(let [v,near] of adj)check(near.size>=1&&near.size<=3,'predecessors '+v)
  report('Refit',moved.size-(next-V),'old points, add',next-V,'vertices,',additions.length,'triangles,',closed.size,'stars,',edges,'local equations')
  return {changed,touched,adj,moved,next,additions}
}

// Recompute original rational centers just for the predecessors of fixed anchors.
function anchors({adj,moved},original){
  const ids=new Set()
  for(const row of adj.values())for(const j of row)if(!moved.has(j))ids.add(j)
  const source=get('seed'),decimal=source.slice(0,source.indexOf('"T"')).match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g)
  const result=new Map()
  for(let j of follow(ids,old)){
    const x=j<seed.P.length?decimal.slice(3*j,3*j+3).map(dec):P(j).map(exact)
    const q=polish(x,old(j).map(i=>result.get(i)))
    check(grid(q).every((a,k)=>a===original[3*j+k]),'stale grid')
    result.set(j,q)
  }
  return result
}

// Solve the equations incident to moved vertices in any one exact solution
// inside the original certificate cube. Keep all its other positions fixed.
function lengths(data,original){
  const {adj,moved}=data
  const points=anchors(data,original),bounds=new Map()
  let B=0n,E=0n
  const R=Q/(10n**28n),delta=Q/(10n**50n)
  for(const v of [...moved.keys()].sort((a,b)=>a-b)){
    const near=[...adj.get(v)]
    const p=polish(moved.get(v).map(exact),near.map(j=>points.get(j)))
    const rows=near.map(j=>minus(p,points.get(j)))
    const [cols,det]=inv(rows)
    check(det!==0n,'singular center')
    const rhs=rows.map((a,i)=>{
      const e=abs(dot(a,a)-Q*Q)
      if(e>E)E=e
      check(sumAbs(a)<2n*Q,'row norm')
      return Q+sumAbs(a)*(bounds.get(near[i])||0n)
    })
    let bound=0n
    for(let k=0;k<3;k++){
      const b=cols.reduce((s,c,i)=>s+abs(c[k])*rhs[i],0n)
      const d=(b+abs(det)-1n)/abs(det)
      if(d>bound)bound=d
    }
    points.set(v,p)
    bounds.set(v,bound)
    if(bound>B)B=bound
  }
  check(delta<=R && B*(E+4n*Q*delta+12n*R*R)<2n*R*Q,'fixed point')
  report('Local right inverse bound',String(B),'squared error numerator',String(E))
  const cs=new Float64Array(3*data.next)
  cs.set(original)
  for(const v of moved.keys())cs.set(grid(points.get(v)),3*v)
  return cs
}

// Strict projection gaps on padded grid coordinates. The set of tried
// directions can be incomplete. Failure to find a gap stops the proof.
function disjoint(A,B){
 function gap(n){
   let lo=dot(A[0],n),hi=lo,low=dot(B[0],n),high=low
   for(let a of A){const t=dot(n,a);if(t<lo)lo=t;if(t>hi)hi=t}
   for(let b of B){const t=dot(n,b);if(t<low)low=t;if(t>high)high=t}
   const slack=4n*sumAbs(n)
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

function pairs({touched,changed},cs){
 check(cs.every(a=>Number.isSafeInteger(a)&&Math.abs(a)<8e15),'grid range')
 const pt=i=>[0,1,2].map(k=>BigInt(cs[3*i+k]))
 let count=0,shared=[0,0,0],assignments=0
 for(let i=0;i<touched.length;i++){
   const a=touched[i],lo=[],hi=[]
   for(let k=0;k<3;k++){
     const x=a.map(j=>cs[3*j+k])
     lo.push(Math.min(...x)-4)
     hi.push(Math.max(...x)+4)
   }
   function test(u,v,w){
     count++
     for(let k=0;k<3;k++){
       const x=cs[3*u+k],y=cs[3*v+k],z=cs[3*w+k]
       if(Math.max(x,y,z)<lo[k]||Math.min(x,y,z)>hi[k])return
     }
     const b=[u,v,w]
     const com=a.filter(x=>b.includes(x))
     check(com.length<=2,'duplicate triangle')
     shared[com.length]++
     for(let m=0;m<1<<com.length;m++){
       let l=a.filter(x=>!com.includes(x)||m>>com.indexOf(x)&1)
       let r=b.filter(x=>!com.includes(x)||!(m>>com.indexOf(x)&1))
       assignments++
       if(!disjoint(l.map(pt),r.map(pt)))throw Error('contact '+a+' vs '+b)
     }
   }
   for(let j=0;j<F;j++)if(!changed.has(j))test(T[3*j],T[3*j+1],T[3*j+2])
   for(let j=0;j<i;j++)test(...touched[j])
 }
 const n=touched.length
 check(count===n*(F-changed.size)+n*(n-1)/2,'pair count')
 report('Touched faces',n,'pairs',count,'overlapping boxes',shared,'assignments',assignments)
}

function census({additions,next}){
 let final=new Uint32Array(T.length+3*additions.length)
 final.set(T)
 final.set(additions.flat(),T.length)
 let degree=new Uint8Array(next)
 for(const v of final)degree[v]++
 check(degree.every(x=>x>0 && x<=7),'degree range')
 const dist=new Uint8Array(next)
 for(let i=0;i<next;i++)if(degree[i]===7)dist[i]=1
 let sizes=[next],r=1
 for(;;r++){
   let n=0
   for(let i=0;i<next;i++)if(dist[i]===r){dist[i]++;n++}
   if(!n)break
   sizes.push(n)
   for(let i=0;i<final.length;i+=3){
     const a=final[i],b=final[i+1],c=final[i+2]
     if(dist[a]<r||dist[b]<r||dist[c]<r){
       if(dist[a]>r)dist[a]=r
       if(dist[b]>r)dist[b]=r
       if(dist[c]>r)dist[c]=r
     }
   }
 }
 report('Centers by minimum depth',sizes)
 return dist
}


function profile(data,dist){
 const extra=new Map()
 for(let t of data.additions)for(let v of t){
  if(!extra.has(v))extra.set(v,[])
  extra.get(v).push(t)
 }
 function nei(v){
  return new Set([...(v<V?nb(v):[]),...(extra.get(v)||[]).flat()].filter(x=>x!==v))
 }
 function gaps(v){
   let visited=new Set([v]),q=new Set([v])
   for(let d=0;d<dist[v];d++){
     let nn=new Set()
     for(let w of q)for(let u of nei(w))if(!visited.has(u)){nn.add(u);visited.add(u)}
     q=nn
   }
   return [...q].filter(u=>!dist[u])
 }
 for(let d=3;d<=7;d++){
   let rows=[]
   for(let j=0;j<dist.length;j++)if(dist[j]===d)rows.push([j,gaps(j)])
   rows.sort((a,b)=>a[1].length-b[1].length)
   const r=rows[0]
   report('depth',d,rows.length,'min / max',r[1].length,rows.at(-1)[1].length,'best center',r[0],'sample gaps',r[1].slice(0,10))
 }
 for(const c of [638182,642432]){
   const g=gaps(c),counts=Array(8).fill(0)
   for(const v of g)counts[(D[v]||0)+(extra.get(v)?.length||0)]++
   report(c,g.length,counts,g)
 }
}

const patch=JSON.parse(read('two.json').toString())
const extension=topology(patch)
const depth=census(extension)
check(depth[638182]===3 && depth[642432]===3,'targets')
profile(extension,depth)
if(!process.argv.includes('--census')){
  const original=allCenters()
  const corrected=lengths(extension,original)
  pairs(extension,corrected)
  report('PASS conditional on the original patch certificate')
}
