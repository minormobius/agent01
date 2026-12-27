// Reconstruct the triangles from the ordered star IDs. The display vertices
// have been rounded to 1/700 of an edge and are never used by the proof.
export function decode(bytes,stats){
 const file=new DataView(bytes)
 if(new TextDecoder().decode(bytes.slice(0,8))!=='FANVIEW1')throw Error('Bad mesh header')
 const end=stats.at(-1)
 const xyz=new Int16Array(end.vertices*3),faces=new Uint32Array(end.faces*3)
 const degree=new Uint8Array(end.vertices),left=new Int32Array(end.vertices),right=new Int32Array(end.vertices)
 const apex=new Uint32Array(end.vertices)
 const steps=[{layer:7,faces:5887,vertices:4264,stars:1625,arcs:1,longest:2639},...stats]
 let pos=8,n=0,f=0,radius=0
 function points(until){
  while(n<until){
   let r=0
   for(let j=0;j<3;j++){
    const a=file.getInt16(pos,true)
    xyz[3*n+j]=a;pos+=2;r+=a*a
   }
   radius=Math.max(r,radius);n++
  }
 }
 function add(v,i,j,rim){
  faces[f++]=v;faces[f++]=i;faces[f++]=j
  degree[v]++;degree[i]++;degree[j]++
  if(rim){left[j]=i;right[i]=j}
 }
 points(4264);steps[0].radius=Math.sqrt(radius)
 points(stats[0].vertices);steps[1].radius=Math.sqrt(radius)
 for(let k=0;k<stats[0].faces;k++){
  add(file.getUint16(pos,true),file.getUint16(pos+2,true),file.getUint16(pos+4,true),k>=8526)
  pos+=6
 }
 for(const step of stats.slice(1)){
  const chosen=[],edges=[]
  for(let k=0;k<step.won;k++){
   const v=file.getUint32(pos,true);pos+=4
   if(!left[v]||!right[v])throw Error('Missing edge')
   chosen.push(v)
   for(const a of [left[v],v])if(!apex[a]){edges.push(a);apex[a]=1}
  }
  let next=n
  for(const i of edges.sort((a,b)=>a-b))apex[i]=next++
  for(const i of edges)add(i,apex[i],right[i],false)
  for(const v of chosen){
   let a=apex[left[v]],b=apex[v]
   while(degree[v]<6){add(v,a,next,true);a=next++}
   add(v,a,b,true)
  }
  if(f!==3*step.faces||next!==step.vertices||edges.length!==step.tips)throw Error('Growth counts disagree')
  points(next);step.radius=Math.sqrt(radius)
 }
 if(pos!==bytes.byteLength)throw Error('Unexpected mesh data')
 return {steps,xyz,faces,degree}
}
