// wheel.py, one line per reversal pair. Each field lists one ring.
const support=`
13-15,18-20,28-30,33-35,44-46 49-52,88-91,115-119 303-308
12-15,18-20,28-30,33-35,47-49 34-36,75-78,125-129 332-337
13-16,18-20,28-30,33-35,47-49 39-41,75-78,125-129 332-337
13-15,17-20,28-30,33-35,44-46 47-49,88-91,115-119 303-308
13-15,18-21,28-30,33-35,44-46 52-54,88-91,115-119 303-308
13-20,28-35,44 47-49,86-88,114-116 300-303 787-790
13-20,28-35,44 47-49,86-88,114-116 300-303 790-793
13-20,28-35,44 47-49,86-88,115-117 303-306 795-798
13-20,28-35,44 47-49,86-88,115-117 303-306 798-801
13-20,28-35,44 47-49,86-88,114-116 299-303 785-787
13-20,28-35,44 47-49,86-88,114-116 300-304 793-795
13-20,28-35,44 47-49,86-88,115-117 302-306 793-795
13-20,28-35,44 47-49,86-88,115-117 303-307 801-803
13-20,28-35,44 47-49,86-88,114-117 300-306
12-15,18-20,27-30,33-35,47-49 34-36,73-75,125-129 332-337
13-16,18-20,28-31,33-35,47-49 39-41,78-80,125-129 332-337
13-20,28-35,44-45 47-49,86-88,115-118 303-308
7-10,18-20,23-25,33-35,45-51 23-26,62-65,130-135
`.trim().split('\n')
const mod=(i,n)=>(i%n+n)%n
const rows=[null,{n:18,first:0,offset:0,degree:Array.from({length:18},(_,i)=>1+i%2)}]
for(let d=2;d<=5;d++){
 const prev=rows[d-1],parents=[],degree=[]
 let offset=0
 for(let i=0;i<prev.n;i++){
  for(let k=0;k<4-prev.degree[i];k++){
   parents.push(k?[i]:[i-1,i])
   degree.push(k?1:2)
  }
  if(i===prev.offset)offset=parents.length
 }
 const first=d===2?7:prev.degree.slice(0,prev.first).reduce((s,k)=>s+4-k,1)
 rows.push({n:degree.length,first,offset,parents,degree})
}
function ranges(s){
 return s.split(',').flatMap(group=>{
  const [a,b=a]=group.split('-').map(Number)
  return Array.from({length:b-a+1},(_,j)=>a+j)
 })
}
function diagram(line,mirror){
 const result=[]
 let start
 for(const [k,field] of line.split(' ').entries()){
  const ring=k+2,{n,first,offset,parents}=rows[ring]
  const ids=ranges(field).map(i=>mirror?first+mod(offset-i-first,n):i).sort((a,b)=>a-b)
  // Put the widest quiet interval at the outside of the drawing so
  // groups spanning the end of the numbered block stay connected.
  if(!k){
   const gaps=ids.map((i,j)=>mod(i-ids[(j+ids.length-1)%ids.length],n))
   const j=gaps.indexOf(Math.max(...gaps))
   start=mod(ids[j]-Math.floor(gaps[j]/2),n)
  }else{
   start=rows[ring-1].degree.slice(0,start).reduce((s,d)=>s+4-d,0)
  }
  ids.sort((a,b)=>mod(a-start,n)-mod(b-start,n))
  const connected=ids.map((i,j)=>!!j&&mod(i-ids[j-1],n)===1)
  const row={ring,ids,connected}
  const prev=result.at(-1)
  if(prev){
   const pc=rows[ring-1]
   row.parents=ids.map(i=>parents[mod(i,n)].map(j=>pc.first+mod(j-pc.first,pc.n)).filter(j=>prev.ids.includes(j)))
  }
  const x=[0]
  for(let j=1;j<ids.length;j++)x.push(x[j-1]+(connected[j]?15:22))
  if(!prev){
   row.x=x.map(t=>44+312*t/x.at(-1))
  }else{
   const targets=row.parents.map((p,j)=>p.length?p.reduce((s,i)=>s+prev.x[prev.ids.indexOf(i)],0)/p.length:44+312*x[j]/x.at(-1))
   // Fit increasing coordinates to the parents with a minimum dot spacing.
   const chunks=[]
   for(let j=0;j<targets.length;j++){
    chunks.push({n:1,x:targets[j]-x[j]})
    while(chunks.length>1&&chunks.at(-1).x<chunks.at(-2).x){
     const b=chunks.pop(),a=chunks.pop()
     chunks.push({n:a.n+b.n,x:(a.x*a.n+b.x*b.n)/(a.n+b.n)})
    }
   }
   const dx=chunks.flatMap(c=>Array(c.n).fill(Math.max(44,Math.min(356-x.at(-1),c.x))))
   row.x=x.map((t,j)=>t+dx[j])
  }
  result.push(row)
 }
 return result
}
export const repeats={}
for(const mirror of [false,true]){
 for(const [k,line] of support.entries()){
  const key='W'+String(k+1).padStart(2,'0')+(mirror?'R':'')
  repeats[key]=diagram(line,mirror)
 }
}

// For each former minimum, the first site is the center. The next five
// entries are the active corners in link order, as [ring, index].
export const conflicts={
 A00:[[3,128],[3,129],[4,337],[4,336],[4,335],[4,334]],
 A01:[[3,129],[3,130],[4,340],[4,339],[4,338],[4,337]],
 A10:[[3,128],[3,129],[4,337],[4,336],[4,335],[4,334]],
 A11:[[3,129],[3,130],[4,340],[4,339],[4,338],[4,337]],
 B0:[[3,128],[3,129],[4,337],[4,336],[4,335],[4,334]],
 C0:[[3,115],[3,116],[4,303],[4,302],[4,301],[4,300]],
 D0:[[3,115],[3,116],[4,303],[4,302],[4,301],[4,300]],
 E0:[[3,128],[3,129],[4,337],[4,336],[4,335],[4,334]],
 B1:[[3,129],[3,130],[4,340],[4,339],[4,338],[4,337]],
 C1:[[3,116],[4,306],[4,305],[4,304],[4,303],[3,115]],
 D1:[[3,116],[3,117],[4,306],[4,305],[4,304],[4,303]],
 E1:[[3,129],[3,130],[4,340],[4,339],[4,338],[4,337]],
 F:[[2,35],[2,36],[3,93],[3,92],[3,91],[2,34]],
}
