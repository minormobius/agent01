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
for(let d=2;d<=8;d++){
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
  for(let j=1;j<ids.length;j++)x.push(x[j-1]+(ids.length>24?(connected[j]?10:23):ids.length===24?(connected[j]?12.5:23):ids.length>19?(connected[j]?13.5:18):connected[j]?15:22))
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

// Four consecutive corners around each white center, from four.py former.
export const blocked={
 W01:[[2,19],[3,52],[3,51],[3,50],[3,49]],
 W01R:[[2,14],[3,39],[3,38],[3,37],[3,36]],
 W02:[[2,13],[3,36],[3,35],[3,34],[2,12]],
 W02R:[[2,19],[3,52],[3,51],[3,50],[3,49]],
 W03:[[2,15],[2,16],[3,41],[3,40],[3,39]],
 W03R:[[2,19],[3,52],[3,51],[3,50],[3,49]],
 W04:[[2,18],[3,49],[3,48],[3,47],[2,17]],
 W04R:[[2,14],[3,39],[3,38],[3,37],[3,36]],
 W05:[[2,20],[2,21],[3,54],[3,53],[3,52]],
 W05R:[[2,14],[3,39],[3,38],[3,37],[3,36]],
 W06:[[4,301],[5,790],[5,789],[5,788],[5,787]],
 W06R:[[4,339],[5,890],[5,889],[5,888],[5,887]],
 W07:[[4,302],[5,793],[5,792],[5,791],[5,790]],
 W07R:[[4,338],[5,887],[5,886],[5,885],[5,884]],
 W08:[[4,304],[5,798],[5,797],[5,796],[5,795]],
 W08R:[[4,336],[5,882],[5,881],[5,880],[5,879]],
 W09:[[4,305],[5,801],[5,800],[5,799],[5,798]],
 W09R:[[4,335],[5,879],[5,878],[5,877],[5,876]],
 W10:[[4,300],[5,787],[5,786],[5,785],[4,299]],
 W10R:[[4,340],[4,341],[5,892],[5,891],[5,890]],
 W11:[[4,303],[4,304],[5,795],[5,794],[5,793]],
 W11R:[[4,337],[5,884],[5,883],[5,882],[4,336]],
 W12:[[4,303],[5,795],[5,794],[5,793],[4,302]],
 W12R:[[4,337],[4,338],[5,884],[5,883],[5,882]],
 W13:[[4,306],[4,307],[5,803],[5,802],[5,801]],
 W13R:[[4,334],[5,876],[5,875],[5,874],[4,333]],
 W14:[[3,115],[4,302],[4,301],[4,300],[3,114]],
 W14R:[[3,128],[4,336],[4,335],[4,334],[3,127]],
 W15:[[2,13],[3,36],[3,35],[3,34],[2,12]],
 W15R:[[2,20],[2,21],[3,54],[3,53],[3,52]],
 W16:[[2,15],[2,16],[3,41],[3,40],[3,39]],
 W16R:[[2,18],[3,49],[3,48],[3,47],[2,17]],
 W17:[[3,116],[4,305],[4,304],[4,303],[3,115]],
 W17R:[[3,128],[3,129],[4,337],[4,336],[4,335]],
 W18:[[2,9],[3,26],[3,25],[3,24],[3,23]],
 W18R:[[2,24],[3,65],[3,64],[3,63],[3,62]],
}

// Ring-two and ring-three groups are shared across these 45 pairs.
// The remaining fields run from ring four to eight, in report() order.
const tips=['13-20,28-35,44 47-49,86-88,115-116','13-20,28-35,44-45 47-49,86-88,115-116']
const farther=`
1 303 793 2076-2077 5436-5438 14234-14236
1 303 793 2077-2078 5439-5441 14242-14244
1 303 794 2078-2079 5441-5443 14247-14249
1 303 794 2079-2080 5444-5446 14255-14257
1 303 794 2080-2081 5447-5449 14263-14265
1 303 795 2081-2082 5449-5451 14268-14270
1 303 795 2082-2083 5452-5454 14276-14278
0 302-303 790 2068-2069 5415-5417 14179-14181
0 302-303 790 2069-2070 5418-5420 14187-14189
0 302-303 791 2070-2071 5420-5422 14192-14194
0 302-303 791 2071-2072 5423-5425 14200-14202
0 302-303 791 2072-2073 5426-5428 14208-14210
0 302-303 792 2073-2074 5428-5430 14213-14215
0 302-303 792 2074-2075 5431-5433 14221-14223
0 302-303 792 2075-2076 5434-5436 14229-14231
0 302-303 793 2075-2076 5434-5436 14229-14231
0 302-303 793 2076-2077 5436-5438 14234-14236
0 302-303 793 2076 5435-5437 14231-14234
0 302-303 793 2077-2078 5439-5441 14242-14244
0 302-303 793 2077 5437-5439 14236-14239
0 302-303 793 2077 5438-5440 14239-14242
0 302-303 793 2078-2079 5441-5443 14247-14249
0 302-303 793 2078 5440-5442 14244-14247
0 303-304 795 2080-2081 5447-5449 14263-14265
0 303-304 795 2081-2082 5449-5451 14268-14270
0 303-304 795 2081 5448-5450 14265-14268
0 303-304 795 2082-2083 5452-5454 14276-14278
0 303-304 795 2082 5450-5452 14270-14273
0 303-304 795 2082 5451-5453 14273-14276
0 303-304 795 2083-2084 5454-5456 14281-14283
0 303-304 795 2083 5453-5455 14278-14281
0 303-304 796 2083-2084 5454-5456 14281-14283
0 303-304 796 2084-2085 5457-5459 14289-14291
0 303-304 796 2085-2086 5460-5462 14297-14299
0 303-304 797 2086-2087 5462-5464 14302-14304
0 303-304 797 2087-2088 5465-5467 14310-14312
0 303-304 797 2088-2089 5468-5470 14318-14320
0 303-304 798 2089-2090 5470-5472 14323-14325
0 303-304 798 2090-2091 5473-5475 14331-14333
0 303 793-794 2077-2078 5439-5441 14242-14244
0 303 793-794 2078-2079 5441-5443 14247-14249
0 303 793-794 2078 5440-5442 14244-14247
0 303 794-795 2080-2081 5447-5449 14263-14265
0 303 794-795 2081-2082 5449-5451 14268-14270
0 303 794-795 2081 5448-5450 14265-14268
`.trim().split('\n')
export const tails={}
for(const mirror of [false,true]){
 for(const [k,line] of farther.entries()){
  const key='T'+String(k+1).padStart(2,'0')+(mirror?'R':'')
  const shape=tips[line[0]]+line.slice(1)
  const list=diagram(shape,mirror)
  tails[key]=list
  const mid=list[5].ids[1],last=list[6].ids
  const side=list[5].ids[mirror?0:2]
  blocked[key]=[[7,mid],[7,side],...(mirror?last.slice(0,3):last.slice(-3).reverse()).map(i=>[8,i])]
 }
}

// The eight reversal pairs in flanks.py. Both triples are highlighted.
const flanks=`
13-20,28-35,44-45 47-49,86-88,115-118 303-308 801-803
13-20,28-35,44 47-49,86-88,114-117 300-306 793-795
13-20,28-35,44 47-49,86-88,114-116 299-303 785-790
13-20,28-35,44 47-49,86-88,114-116 300-304 790-795
13-20,28-35,44 47-49,86-88,114-116 300-303 787-793
13-20,28-35,44 47-49,86-88,115-117 302-306 793-798
13-20,28-35,44 47-49,86-88,115-117 303-307 798-803
13-20,28-35,44 47-49,86-88,115-117 303-306 795-801
`.trim().split('\n')
export const triples={}
for(const mirror of [false,true]){
 for(const [k,line] of flanks.entries()){
  const key='S'+String(k+1).padStart(2,'0')+(mirror?'R':'')
  triples[key]=diagram(line,mirror)
  const groups=mirror?[[15,39],[30,78]]:[[18,47],[33,86]]
  blocked[key]=groups.flatMap(([c,j])=>[[2,c],[3,j],[3,j+1],[3,j+2]])
 }
}

// Examples passing the finite tests of flanks.py expanded.
export const expansions={
 G57:diagram('13-21,28-36,44-45 47-54,86-93,114-117 300-307 793-795,798-803',false),
 G59:diagram('13-21,28-36,44 47-54,86-93,114-116 299-303 785-793 2062-2068',false),
}

// One reversal pair after the one-sided test. Keep cyclic runs together.
const shallow='13-30,33-45 65-75,104-114'
expansions.H53=diagram(shallow,false)
expansions.H53R=diagram(shallow,true)
export const grownConflicts=[[2,20],[2,21],[3,54],[3,53],[2,35],[2,36],[3,93],[3,92]]

// Seven possible ends of a 36-site open block before testing ring-seven centers.
// Each row gives the ring-five site, then the first site on rings six to eight.
const ends=[[793,2076,5436,14234],[793,2077,5439,14242],[794,2078,5441,14247],
 [794,2079,5444,14255],[794,2080,5447,14263],[795,2081,5449,14268],[795,2082,5452,14276]]
for(const [index,[a,b,c,d]] of ends.entries()){
 const name='O0'+(index+1)
 const base='13-15,18-20,28-30,33-35,44-45,48-51 115-116,130-135 303 '
 tails[name]=diagram(base+a+' '+b+'-'+(b+1)+' '+c+'-'+(c+2)+' '+d+'-'+(d+2),false)
 blocked[name]=[[7,c+1],[7,c+2],[8,d+2],[8,d+1],[8,d]]
}

// The shallow survivors of twopins.py. Three eight-site runs on ring three.
const dense='13-48 60-67,99-106,112-119 298-308'
expansions.K71=diagram(dense,false)
expansions.K71R=diagram(dense,true)

// Nine reversal pairs at 66 with activity through ring six.
const sixRing=`
13-20,28-35,42-43 39-49,78-88,110-113 290-292,294-295 764-772 2008-2015
13-20,28-35,42-43 39-49,78-88,111-114 293-294,296-298 769-777 2021-2028
13-20,28-35,42-43 39-49,78-88,111-113 292-293,295-296 767-774 2013-2023
13-20,28-35,43-44 39-49,78-88,112-115 295-297,299-300 777-785 2042-2049
13-20,28-35,43 39-49,78-88,112-114 294-295,297-298 772-780 2026-2036
13-20,28-35,43 39-49,78-88,112-114 295-296,298-299 774-782 2034-2044
13-20,28-35,44 39-49,78-88,114-116 299-300,302-303 785-793 2060-2070
13-20,28-35,44 39-49,78-88,114-116 300-301,303-304 787-795 2068-2078
13-20,28-35,44 39-49,78-88,115-117 303-304,306-307 795-803 2089-2099
`.trim().split('\n')
for(const mirror of [false,true]){
 for(const [i,fields] of sixRing.entries()){
  expansions['J0'+(i+1)+(mirror?'R':'')]=diagram(fields,mirror)
 }
}

// splitarc.md lists all four five-ring placements in this order.
const fiveRing=`
7,9-10,18-22,24-25,33-36,48-51 19-26,57-65,90-91,93-94,135 55-62,157-164,238-245 628-638
12-15,23-24,26-30,38-39,41-45 33-34,36-37,62-70,101-109 89-96,170-177,272-279 238-248
7,9-10,18-22,24-25,33-35,48-51 19-26,57-65,88-89,91-92,135 55-62,157-164,232-240 615-625
13-15,23-24,26-30,38-39,41-45 35-36,38-39,62-70,101-109 94-102,170-177,272-279 251-261
`.trim().split('\n')
for(const [i,fields] of fiveRing.entries())expansions['L0'+(i+1)]=diagram(fields,false)
