// Each band is an edge from its base to a pressure node at its lip.
// Dirichlet outlets all have pressure zero. A bridge is a passive resistor.
// Cache the symbolic fill pattern between topology changes. Eliminate high
// node indices first. All conductances and numeric factors are rebuilt per step.
function circuit(w){
  const n=w.bands.length+1,rows=Array.from({length:n},()=>new Map()),edges=[];
  const slot=(i,j)=>{
    let a=rows[i].get(j);
    if(!a){a={j,c:0};rows[i].set(j,a)}
    return a
  };
  function edge(a,b,s,link){
    const i=Math.max(a,b),j=Math.min(a,b);
    edges.push({a,b,s,link,element:j<0?null:slot(i,j),g:0})
  }
  const node=s=>s.kids.length?s.i+1:-1;
  for(const s of w.bands)edge(s.parent+1,node(s),s,false);
  for(const l of w.links)edge(l.a+1,l.b+1,l,true);
  const list=[],all=[];
  for(let i=n-1;i>0;i--){
    if(!rows[i].size)continue;
    const low=[...rows[i].values()].sort((a,b)=>b.j-a.j);
    const fill=[];
    for(let k=0;k<low.length;k++){
      all.push(low[k]);
      for(let j=k+1;j<low.length;j++)fill.push(slot(low[k].j,low[j].j))
    }
    list.push({i,low,fill})
  }
  const arr=()=>new Float64Array(n);
  return {n,edges,list,all,diag:arr(),P:arr(),mass:arr(),temp:arr(),check:arr(),order:[]}
}
export function route(w,ref,L,cold,update,exchange){
  if(w.graph?.n!==w.bands.length+1)w.graph=circuit(w);
  const {edges,list,all,diag,P,mass,temp,check,order}=w.graph;
  diag.fill(0);diag[0]=1/ref;
  for(const h of all)h.c=0;
  for(const e of edges){
    const {a,b,s,element,link}=e;
    const g=e.g=s.r**4/(link?s.length:L);
    diag[a]+=g;
    if(element){diag[b]+=g;element.c+=g}
  }
  for(const {i,low,fill} of list){
    let k=0;
    for(let m=0;m<low.length;m++){
      const h=low[m],f=h.c/diag[i];diag[h.j]-=f*h.c;
      for(let j=m+1;j<low.length;j++)fill[k++].c+=f*low[j].c
    }
  }
  P[0]=w.p.feed/diag[0];
  for(let m=list.length-1;m>=0;m--){
    const {i,low}=list[m];let sum=0;
    for(const h of low)sum+=h.c*P[h.j];
    P[i]=sum/diag[i]
  }
  w.q=w.p.feed-P[0]/ref;
  w.available=4*w.q*(w.p.hot-cold);
  mass.fill(0);temp.fill(0);check.fill(0);
  check[0]=mass[0]=w.q;temp[0]=w.q*w.p.hot;
  for(const e of edges){
    const q=e.g*(P[e.a]-(e.b<0?0:P[e.b]));
    e.s.reverse=q<0;e.s.flow=Math.abs(q);
    e.src=q<0?e.b:e.a;e.dst=q<0?e.a:e.b;
    check[e.a]-=q;if(e.b>=0)check[e.b]+=q
  }
  for(const residual of check)w.errFlow=Math.max(w.errFlow,Math.abs(residual));
  // Sort by source pressure, so all inflow has been mixed before transport.
  // Start from the previous step's order to exploit near-sorted pressure.
  if(!order.length)order.push(...edges);
  order.sort((x,y)=>P[y.src]-P[x.src]);
  for(const e of order){
    const {src,dst,s}=e;
    s.inlet=mass[src]>0?temp[src]/mass[src]:cold;
    if(e.link)s.out=s.inlet;else exchange(w,s,update);
    if(dst>=0){mass[dst]+=s.flow;temp[dst]+=s.flow*s.out}
  }
}
