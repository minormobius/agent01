import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL(name,import.meta.url))
const data=read('../reach.bin')
const src=read('../../sheets/hinged_8.json').toString()
const get=n=>n==='seed'?src:data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
const report=console.log
const check=(ok,msg)=>{if(!ok)throw Error(String(msg))}
// Rebuild the original disk from the proof record. No viewer coordinates.
const seed = JSON.parse(get('seed'))
const V=808242, F=1048304
const T=new Uint32Array(3*F), xyz=new Float64Array(3*(V+10000))
const D=new Uint8Array(V), layer=new Uint8Array(V)
const left=new Uint32Array(V), right=new Uint32Array(V), apex=new Uint32Array(V)
const star=new Int32Array(7*V).fill(-1)
let count=0
function add(a,b,c,rim){
  for(const i of [a,b,c]){
    check(i<V && D[i]<7,'unexpected star')
    T[count]=i
    star[7*i+D[i]++]=Math.floor(count++/3)
  }
  if(rim){left[c]=b;right[b]=c}
}
for(let i=0;i<seed.T.length;i++)add(...seed.T[i],i>=8526)
for(let i=0;i<seed.P.length;i++)xyz.set(seed.P[i],3*i)
layer.fill(7,1625,4264)
for(let i=5887;i<8526;i++){
  const [l,a,r]=seed.T[i]
  left[r]=l
  right[l]=r
  apex[l]=a
}
layer.fill(8,4264,seed.P.length)
let n=seed.P.length
const f=new DataView(get('proof'))
let off=8
function word(){let x=f.getUint32(off,true);off+=4;return x}
for(let k=9;k<=43;k++){
  check(word()===k,'pass number')
  word()
  const won=word(), chosen=[],edges=[]
  off+=12
  for(let h=0;h<won;h++){
    let v=word()
    check(layer[v]===k-1 && left[v] && right[v],'missing arc')
    chosen.push(v)
    for(const i of [left[v],v])if(!apex[i]){edges.push(i);apex[i]=1}
  }
  let next=n
  for(const i of edges.sort((a,b)=>a-b))apex[i]=next++
  for(const i of edges)add(i,apex[i],right[i],false)
  for(const v of chosen){
    let a=apex[left[v]],b=apex[v]
    while(D[v]<6){add(v,a,next,true);a=next++}
    add(v,a,b,true)
  }
  check(next-n===word(),'point count')
  layer.fill(k,n,next)
  for(let i=3*n;i<3*next;i++){xyz[i]=f.getFloat64(off,true);off+=8}
  n=next
}
check(off===f.byteLength && n===V && count===3*F,'incomplete record')
const P=i=>[xyz[i*3],xyz[i*3+1],xyz[i*3+2]]
const set=(i,x)=>xyz.set(x,3*i),face=i=>[T[3*i],T[3*i+1],T[3*i+2]];
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const sq=a=>dot(a,a)
const unit=a=>mul(a,1/Math.sqrt(sq(a)));
const incident=v=>Array.from(star.subarray(v*7, v*7+D[v]))
const nb=v=>Array.from(new Set(incident(v).flatMap(face))).filter(x=>x!==v).sort((a,b)=>a-b)
const old=v=>nb(v).filter(i=>i<v)
const future=v=>nb(v).filter(i=>i>v)
const follow=(roots,dir=future)=>{let out=new Set(roots);for(let v of out)for(let j of dir(v))out.add(j);return [...out].sort((a,b)=>a-b)}
const ends=v=>{let a=incident(v).map(face);let l=a.map(t=>t[(t.indexOf(v)+1)%3]),r=a.map(t=>t[(t.indexOf(v)+2)%3]);return [r.find(i=>!l.includes(i)),l.find(i=>!r.includes(i))]}

export {V,F,T,D,P,set,face,incident,follow,old,ends,plus,minus,mul,dot,cross,sq,unit,read,report,check,get,seed,left,right,apex,layer,nb,xyz}
