// Triangular layers in integer coordinates. One unit has squared form
// (x*x+x*y+y*y+6*z*z)/9. Adjacent layers must use different registers.
export const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
export const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
export const unit=d=>d[0]**2+d[0]*d[1]+d[1]**2+6*d[2]**2===9;
export const xyz=([x,y,z])=>[(x+y/2)/3,Math.sqrt(3)*y/6,z*Math.sqrt(2/3)];
export const mod=(i,n)=>((i%n)+n)%n;
export function random(seed) {
  let s=seed|0;
  return ()=>{s=(s+0x6d2b79f5)|0;let x=Math.imul(s^(s>>>15),s|1);
    x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296};
}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function valid(w) {
 return /^[ABC]{2,12}$/.test(w)&&[...w].every((a,i)=>a!==w[(i+1)%w.length]);
}
export function period(w){for(let i=1;i<=w.length;i++) if(w.length%i===0&&w.slice(0,i).repeat(w.length/i)===w)return i}
export function family(w){return period(w)===2?'HCP':period(w)===3?'FCC':'Mixed'}
export function words(n){
 let a=[];
 function rec(w){if(w.length===n){if(valid(w)&&period(w)===n)a.push(w);return}
  for(let t of 'ABC')if(w.at(-1)!==t)rec(w+t)}
 rec('AB');return a
}
const shapes=new Map();
function link(word,k){
 const offs=j=>word.charCodeAt(mod(j,word.length))-65;
 const key=[-1,1].map(d=>mod(offs(k+d)-offs(k),3)).join();
 if(shapes.has(key))return shapes.get(key);
 let D=[];
 for(let z=-1;z<=1;z++)for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
  let d=[x,y,z], t=offs(k+z)-offs(k);
  if(unit(d)&&mod(x-t,3)===0&&mod(y-t,3)===0)D.push(d);
 }
 const adj=D.map(p=>D.map((q,i)=>unit(sub(p,q))?i:-1).filter(i=>i>=0));
 const rings=[[]];
 function walk(path){
  let a=path[0],prev=path.at(-1)
  if(path.length===7){if(path[1]<prev&&adj[prev].includes(a))rings.push(path);return}
  for(let j of adj[prev])if(j>a&&!path.includes(j))walk([...path,j])
 }
 for(let i=0;i<12;i++)walk([i]);
 const codes=D.map((d,i)=>rings.map(r=>{
  const j=r.indexOf(i);return j<0?0:(1<<adj[i].indexOf(r[(j+1)%7]))|(1<<adj[i].indexOf(r[(j+6)%7]));
 }));
 let result={D,adj,rings,codes};
 shapes.set(key,result);return result;
}
export function lattice(word,a,b,skew=0,tx=0,ty=0){
 if(!valid(word)||a<1||b<1)throw Error('Check the repeat and side lengths');
 const L=word.length, V=L*a*b, reg=k=>word.charCodeAt(mod(k,L))-65;
 const index=([x,y,z])=>{
  let j=(y-reg(z))/3-ty*Math.floor(z/L), i=(x-reg(z))/3-tx*Math.floor(z/L);
  return (mod(z,L)*b+mod(j,b))*a+mod(i-skew*Math.floor(j/b),a)
 };
 const cells=Array.from({length:V},(_,v)=>{
  let k=Math.floor(v/(a*b)),j=Math.floor(v/a)%b,i=v%a;
  return {p:[3*i+reg(k),3*j+reg(k),k],S:link(word,k)}
 });
 const lookups=new Map();
 for(let {p,S} of cells){
  let cell=cells[index(p)];
  cell.arcs=S.D.map((d,i)=>{
   let v=index(add(p,d)),B=cells[v].S;
   let cacheKey=S.D.join('|')+'/'+i+'/'+B.D.join('|');
   if(!lookups.has(cacheKey)){
    let back=B.D.findIndex(e=>add(e,d).every(a=>a===0));
    const convert=B.adj[back].map(j=>S.adj[i].findIndex(k=>String(add(d,B.D[j]))===String(S.D[k])));
    if(back<0||convert.includes(-1))throw Error('Broken lattice');
    let dest=B.codes[back].map(c=>convert.reduce((m,t,j)=>c&(1<<j)?m|(1<<t):m,0));
    lookups.set(cacheKey,{src:S.codes[i],dest});
   }
   return {v,...lookups.get(cacheKey)}
  })
 }
 return {word,a,b,skew,tx,ty,cells,index}
}
// Each site is empty or has a single simple seven-cycle. Across every
// directed edge both endpoints must name the same two incident triangles.
export function solve(G,seed,limit=5000){
 const cells=G.cells,rng=random(seed),N=cells.length;
 let domains=cells.map(c=>c.S.rings.map((_,i)=>i));
 const root=Math.floor(rng()*N);
 domains[root]=domains[root].slice(1);
 let nodes=0,cut=false;
 function dfs(dom,start){
  if(nodes++>=limit){cut=true;return null}
  let queue=[start],marked=new Uint8Array(N);marked[start]=1;
  for(let i=0;i<queue.length;i++){
   const u=queue[i];marked[u]=0;
   for(const {v,src,dest} of cells[u].arcs){
    let supported=0;
    for(let j of dom[u])supported|=1<<src[j];
    let before=dom[v],after=null;
    for(let k=0;k<before.length;k++){
     let j=before[k];
     if(!(supported&(1<<dest[j]))){if(after===null)after=before.slice(0,k)}
     else if(after)after.push(j)
    }
    if(after){
     if(!after.length)return null;
     dom[v]=after;
     if(!marked[v]){queue.push(v);marked[v]=1}
    }
   }
  }
  let next=-1,m=Infinity;
  for(let i=0;i<N;i++)if(dom[i].length>1&&(dom[i][0]!==0||i===root)&&dom[i].length<m){m=dom[i].length;next=i}
  if(next===-1)return dom.map(a=>a[0]);
  for(let opt of shuffle(dom[next].slice(),rng)){
   let d=dom.slice();d[next]=[opt];
   let r=dfs(d,next);
   if(r)return r;
   if(cut)return null;
  }
  return null;
 }
 let x=dfs(domains,root);
 return {x,root,nodes,cut};
}
export function check(G,x){
 let n=0;
 for(let [i,c] of G.cells.entries()){
  if(!c.S.rings[x[i]])throw Error('Bad cell index')
  if(x[i])n++;
  for(let e of c.arcs)if(e.src[x[i]]!==e.dest[x[e.v]])throw Error('Unmatched edge')
 }
 if(!n||7*n%6)throw Error('Empty or incomplete quotient');
 return {sites:n,edges:7*n/2,faces:7*n/3};
}

export function star(G,x,p) {
 if(G.neighbors)return G.neighbors(p)
 const v=G.index(p),s=G.cells[v].S
 return s.rings[x[v]].map(i=>add(p,s.D[i]))
}
export function around(G,x,p,q,r){
 const s=star(G,x,p),i=s.findIndex(t=>String(t)===String(q))
 if(i<0)throw Error('Neighbor missing')
 let step=String(s[(i+1)%7])===String(r)?1:-1
 if(String(s[(i+step+7)%7])!==String(r))throw Error('Inconsistent oriented fan')
 return s.map((_,j)=>s[mod(i+step*j,7)])
}
export function rank(G,x,root){
 let reps=new Map([[root,G.cells[root].p]]), basis=[];
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
 for(let p of reps.values())for(let q of star(G,x,p)){
  let v=G.index(q)
  if(!reps.has(v)){reps.set(v,q);continue}
  let d=sub(q,reps.get(v)), [a,b]=basis
  if(!d.some(Boolean)||basis.length>=3)continue
  if(!a||(!b&&cross(a,d).some(Boolean))||(b&&cross(a,b).reduce((s,e,j)=>s+e*d[j],0)))basis.push(d)
 }
 return {basis,reachable:reps.size}
}
export function diagram(G,x,root,sym){
 const copy=new Map(),copies=[]
 for(let j=0;j<x.length;j++)if(x[j]&&!copy.has(j)){
  sym.shifts.forEach((d,k)=>copy.set(G.index(add(G.cells[j].p,d)),k))
 }
 // One triangle per translation orbit, lifted at its lexicographically
 // first corner. Keep the boundary vertices unfolded in ambient space.
 let P=[],T=[],reg=[],map=new Map()
 function id(p){
  if(!map.has(String(p))){map.set(String(p),P.length);P.push(xyz(p));reg.push(p[2])}
  return map.get(String(p))
 }
 const vec=(d)=>d.find(n=>n!==0)>0
 for(let {p} of G.cells){
  let r=star(G,x,p)
  r.forEach((q,i)=>{let s=r[(i+1)%7];if(vec(sub(q,p))&&vec(sub(s,p))){T.push([id(p),id(q),id(s)]);copies.push(copy.get(G.index(p)))}})
 }
 return {P,T,reg,copies,origin:xyz(G.cells[root].p),periods:[[3*G.a,0,0],[3*G.skew,3*G.b,0],[3*G.tx,3*G.ty,G.word.length]].map(xyz)}
}

// Find translations of the actual face set that the requested box hides.
// Matching one occupied orbit fixes a possible translation modulo the box.
// At every image check membership *before* wrapping it into the quotient.
export function symmetries(G,x,root){
 const occupied=G.cells.map((c,i)=>i).filter(i=>x[i]);
 const signatures=new Map();
 for(const i of occupied){
  const p=G.cells[i].p,s=star(G,x,p)
  const faces=s.map((v,j)=>[sub(v,p).join(),sub(s[(j+1)%7],p).join()].sort().join('/')).sort()
  signatures.set(i,faces.join(';'))
 }
 const shifts=[]
 for(const v of occupied){
  const d=sub(G.cells[v].p,G.cells[root].p),images=new Set()
  for(const j of occupied){
   const q=add(G.cells[j].p,d)
   const k=G.word.charCodeAt(mod(q[2],G.word.length))-65
   if((q[0]-k)%3||(q[1]-k)%3)break
   const t=G.index(q)
   if(signatures.get(t)!==signatures.get(j))break
   images.add(t)
  }
  if(images.size===occupied.length)shifts.push(d)
 }
 if(!shifts.length||occupied.length%shifts.length)throw Error('Invalid translation orbit')
 shifts.sort((u,v)=>Number(u.some(Boolean))-Number(v.some(Boolean)))
 return {shifts,unique:occupied.length/shifts.length}
}
