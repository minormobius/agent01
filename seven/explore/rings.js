// Paper 22 §§13 and 15. Solve the same sphere and plane equations on the rounded
// data for display. The integer certificate covers the entire interval.
const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
const load=p=>p.map(x=>x/1e14)
export function extend(scene,disk,depth){
 // The incomplete rim has gaps in its original numbering.
 const count=disk.ids?({refit:617,shared:1002,private:disk.ids.length})[depth]:depth===4?232:617
 const marks=disk.marks.map(row=>row.slice(0,count-85).map(load))
 const order=disk.order.filter(([i])=>i<count).map(([i,b,n])=>[i,b,n.map(load)])
 const active=disk.active.filter(i=>i<count)
 const selected=new Set(active)
 const ids=scene.ids.concat(marks[0].map((_,i)=>'R'+(disk.ids?.[i+85]??i+85)))
 const T=disk.T.filter(f=>f.every(i=>i<count))
 const P=scene.P.map((p,frame)=>{
  if(frame%40===0)return p.concat(marks[frame/40])
  const s=(frame-60)/60
  const t=(s+1)*1.5
  const w=[(1-t)*(2-t)*(3-t)/6,t*(2-t)*(3-t)/2,t*(t-1)*(3-t)/2,t*(t-1)*(t-2)/6]
  const y=p.slice()
  for(const [i,b,n] of order){
   const j=i-85
   const z=selected.has(i)?[0,1,2].map(k=>w[0]*marks[0][j][k]+w[1]*marks[1][j][k]+w[2]*marks[2][j][k]+w[3]*marks[3][j][k]):marks[0][j]
   const v=z.slice()
   for(let step=0;step<6;step++){
    const dir=[],r=[]
    for(const a of b){
     const u=sub(v,y[a])
     dir.push(u)
     r.push((dot(u,u)-1)/2)
    }
    for(const g of n){
     dir.push(g)
     r.push(dot(g,sub(v,z)))
    }
    const [a,c,d]=dir,h=cross(c,d),k=cross(d,a),l=cross(a,c),det=dot(a,h)
    for(let m=0;m<3;m++)v[m]-=(r[0]*h[m]+r[1]*k[m]+r[2]*l[m])/det
   }
   y[i]=v
  }
  return y
 })
 return {...scene,P,T,ids,active,added:new Set(disk.extra)}
}

// Append the verified extension in dependency order. Keep the P22 indices stable.
export function withClosure(rim,extra){
 const out={...rim,marks:rim.marks.map((row,m)=>row.concat(extra.marks[m]))}
 for(const key of ['ids','order','active','T'])out[key]=rim[key].concat(extra[key])
 return out
}

// Solve the original first five rings, then their replacements and new rim.
// Drop all superseded coordinates before drawing or counting the mesh.
export function regrow(base,rim,data){
 const work={
  ids:Array.from({length:617+data.order.length},(_,i)=>i),
  marks:rim.marks.map((m,k)=>m.slice(0,617-85).concat(data.marks[k])),
  order:rim.order.filter(([i])=>i<617).concat(data.order),
  active:data.active,T:[],extra:[]
 }
 const result=extend(base,work,'private'),active=new Set(data.active)
 return {...result,P:result.P.map(frame=>data.keep.map(i=>frame[i])),
  T:data.T,ids:base.ids.concat(data.ids.slice(85).map(i=>'R'+i)),
  active:data.keep.flatMap((v,i)=>active.has(v)?[i]:[])}
}
