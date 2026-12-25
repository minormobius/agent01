import {lock} from './locks.mjs'
import {random,lattice,solve,check,rank,symmetries,xyz,star,around,diagram,valid} from './lattice.mjs'
import {V3,Fold,hinge,apexOver,audit,trianglesCollide} from './geometry.mjs'
const {sub,unit,cross,dist,dot,mul,add}=V3;
const normal=(a,b,c)=>unit(cross(sub(b,a),sub(c,a)));
// Read signed dihedrals off the base. Keep all abstract vertices distinct
// when unrolling the surface, including returns to a previously used site.
export function develop(G,x,root,seed,max=99,locate=xyz){
 const origin=G.cells[root].p,s=star(G,x,origin),rng=random(seed^0x9b13c);
 const i=Math.floor(rng()*7),Q=[origin,s[i],s[(i+(rng()<.5?1:6))%7]],links=Q.map(()=>[]),T=[],plan=[],depth=[0,1,1]
 function tri(a,b,c){
  T.push([a,b,c])
  for(let [v,l,r] of [[a,b,c],[b,c,a],[c,a,b]]){
   let u=links[v]
   if(!u.length)u.push(l,r)
   else if(u.at(-1)===l&&u[0]===r)continue
   else if(u.at(-1)===l)u.push(r)
   else if(u[0]===r)u.unshift(l)
   else throw Error("Open fan lost")
  }
 }
 tri(0,1,2)
 for(let v=0;v<max;v++){
  let f=links[v], t=around(G,x,Q[v],Q[f[0]],Q[f[1]]), steps=[]
  if(!f.every((u,j)=>String(Q[u])===String(t[j])))throw Error('Base development failed')
  let order=f.slice()
  for(let k=f.length;k<7;k++){
   let n=Q.length, a=f.at(-2),b=f.at(-1)
   let [o,l,r,y]=[Q[v],Q[a],Q[b],t[k]].map(locate)
   let up=normal(o,l,r),mid=mul(add(o,r),.5)
   let bend=Math.atan2(dot(sub(y,mid),up),dot(sub(y,mid),unit(sub(mid,l))))
   steps.push({a,b,n,bend});Q.push(t[k]);links.push([]);depth.push(depth[v]+1)
   tri(v,b,n)
  }
  tri(v,f.at(-1),f[0])
  plan.push({v,steps,start:order[0],from:T.length-steps.length-1,to:T.length})
 }
 let seen=new Map(),repeat=null;
 for(let t=0;t<T.length&&!repeat;t++)for(let v of T[t]){
  let k=String(Q[v]);if(!seen.has(k))seen.set(k,v);
  if(seen.get(k)!==v){repeat={face:t+1,vertex:v,previous:seen.get(k),site:Q[v]};break}
 }
 return {B:Q.map(locate),Q,plan,T,depth,repeat}
}
// A local search over one entire fan. A rollback always removes the
// whole fan. Neither half of a failed closure enters the growth record.
export function trial(D,spread,seed,cap=140){
 const {B,plan,T}=D, F=new Fold(),rng=random(seed^0x8a12d),delta=spread*Math.PI/180;
 let P=F.P;P.push(...B.slice(0,3));F.addTriangle(0,1,2);
 let best={P:P.slice(),T:T.slice(0,1),complete:0},stop=null,visits=0;
 const clash=(a,b)=>{
  const shared=a.filter(v=>b.includes(v)),align=t=>[...shared,...t.filter(v=>!shared.includes(v))].map(i=>P[i]);
  return trianglesCollide(align(a),align(b),shared.length)
 }
 function fan(k,attempt){
  const {v,steps,start,from,to}=plan[k], count=to-from;
  for(let j=0;j<steps.length;j++){
   const {a,b,n,bend}=steps[j],o=P[v],up=normal(o,P[a],P[b]),mid=mul(add(o,P[b]),.5)
   let free=j<steps.length-1;
   let angle=bend+(attempt===0?0:(rng()*2-1)*delta*(attempt<5?.35:1));
   let goal=hinge(o,P[b],P[a],angle,up)
   let options=free?[goal]:apexOver(o,P[b],P[start]).sort((u,w)=>dist(u,goal)-dist(w,goal))
   if(!spread)options=[B[n]]
   if(!options.length)return {kind:'gap',vertex:v,edge:[b,start],chord:dist(P[b],P[start]),points:[P[b],P[start],o]}
   if(free&&j===steps.length-2&&dist(goal,P[start])>Math.sqrt(3)+1e-10){
    return {kind:'gap',vertex:v,edge:[n,start],chord:dist(goal,P[start]),points:[goal,P[start],o]}
   }
   let fail=null
   for(let y of options){
    P[n]=y
    const duplicate=P.slice(0,n).findIndex(p=>Math.abs(p[0]-y[0])<1e-6&&dist(p,y)<1e-6)
    if(duplicate!==-1){fail={kind:'return',vertex:v,other:duplicate,points:T[from+j].map(z=>P[z])};continue}
    fail=null
    for(let l=from+j;l<from+j+(free?1:2);l++){
     let t=T[l],hit=F.blocker(...t)
     if(hit<0)for(let q=from;q<l;q++)if(clash(t,T[q])){hit=q;break}
     if(hit>=0){fail={kind:'cut',vertex:v,through:hit,points:t.map(z=>P[z]),blocker:T[hit].map(z=>P[z])};break}
    }
    if(!fail)break
   }
   if(fail)return fail
  }
  if(count===1){
   let t=T[from]
   if(Math.abs(dist(P[t[1]],P[t[2]])-1)>1e-8)return {kind:'gap',vertex:v,edge:t.slice(1),points:[P[t[1]],P[t[2]],P[v]],chord:dist(P[t[1]],P[t[2]])}
   let through=F.blocker(...t)
   if(through>=0)return {kind:'cut',vertex:v,through,points:t.map(z=>P[z]),blocker:T[through].map(z=>P[z])}
  }
  return null
 }
 function search(k){
  if(k===plan.length){stop={kind:'limit'};return true}
  let {from,to}=plan[k],base=P.length
  for(let attempt=0;attempt<(spread?16:1);attempt++){
   if(visits>=cap)return false;
   visits++;P.length=base;
   let failure=fan(k,attempt)
   if(failure){if(best.complete===k&&!stop)stop=failure;continue}
   for(let i=from;i<to;i++)F.addTriangle(...T[i])
   if(k+1>best.complete){best={P:P.slice(),T:T.slice(0,to),complete:k+1};stop=null}
   if(search(k+1))return true
   F.T.length=from
   for(let a of F.grid.values())while(a.length&&a.at(-1)>=from)a.pop()
  }
  P.length=base
  return false
 }
 search(0)
 return {...best,stop:stop||{kind:'budget'},visits}
}
export function run(par,record){
 const {word,a,b,skew,seed,spread}=par;
 if(!valid(word)||![a,b,skew,seed,spread].every(Number.isInteger)||a<1||b<1||(a*b>18&&(a>6||b>6))||skew<0||skew>=a||seed<0||seed>999999||spread<0||spread>100)throw Error('Check parameters');
 let G=lattice(word,a,b,skew,par.tx,par.ty)
 if(par.archive&&!record)throw Error('Missing archive entry')
 let r=record?{x:record.x,root:record.root,nodes:record.nodes,cut:false,lockedSites:record.yes,batch:record.batch}:solve(G,seed,1200)
 if(record&&(!r.x[r.root]||r.x.length!==G.cells.length))throw Error('Invalid stored origin')
 if(!r.x)return {par,miss:r.cut?'budget':'absent',nodes:r.nodes,sites:G.cells.map(c=>xyz(c.p))}
 const symmetry=symmetries(G,r.x,r.root);
 let base={...r,symmetry,lock:lock(G,r.x,r.root),...check(G,r.x),...rank(G,r.x,r.root),...diagram(G,r.x,r.root,symmetry)};
 if(record&&(base.reachable!==record.sites||base.sites!==record.sites||base.basis.length!==record.rank||!!base.lock!==!!record.locked||base.lock&&!record.yes.includes(base.lock.site)))throw Error('Archive consistency check failed')
 const D=develop(G,r.x,r.root,seed)
 let result=trial(D,spread,seed,spread?540:100);
 let stats=audit(result)
 if(stats.badLengths||stats.edgesOverfull||stats.cuts||stats.wrongVertices||stats.vertices-stats.edges+stats.triangles!==1)throw Error('Mesh did not pass the numerical checks')
 let maxError=0;for(let t of result.T)for(let i=0;i<3;i++)maxError=Math.max(maxError,Math.abs(dist(result.P[t[i]],result.P[t[(i+1)%3]])-1))
 return {par,base,...result,stats,maxError,repeat:D.repeat,depth:D.depth.slice(0,result.P.length),guide:D.B.slice(0,result.P.length),ends:D.plan.slice(0,result.complete).map(p=>p.to)}
}
