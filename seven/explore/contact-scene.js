// The finite geometry of contact.md. Display calculations use doubles.
const F=[
 [0,1,2],[0,3,1],[0,2,4],[1,5,2],[0,6,3],[0,4,6],
 [1,3,7],[1,7,5],[2,5,8],[2,8,4]
]
const mirror=[6,9,10,3,4,11,0,12,13]
const T=[...F,...F.filter(f=>!f.includes(6)).map(([i,j,k])=>[mirror[i],mirror[k],mirror[j]])]
const caps=[[3,12,14],[3,14,7],[4,8,15],[4,15,13]]
const add=(a,b)=>a.map((x,i)=>x+b[i])
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const scale=(a,t)=>a.map(x=>x*t)
const flip=([x,y,z])=>[x,-y,z]
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
function third(a,b,c,sign){
 const u=sub(b,a),v=sub(c,a),n=cross(u,v),d=dot(n,n)
 const m=scale(add(scale(cross(v,n),dot(u,u)),scale(cross(n,u),dot(v,v))),.5/d)
 return add(a,add(m,scale(n,sign*Math.sqrt((1-dot(m,m))/d))))
}

export function template(t=0,center=21/40){
 const a=2*Math.atan(center)+t,b=2*Math.atan(21/20)+.55*t,h=Math.sqrt(.75)
 const O=[0,0,0],R=[1,0,0],V=[-h*Math.cos(a),.5,h*Math.sin(a)]
 const W=third(O,R,V,1),Z=[V[0]-h*Math.cos(b),0,V[2]+h*Math.sin(b)],E=third(V,W,Z,-1)
 const p=[O,V,flip(V),W,flip(W),Z,R,E,flip(E)]
 for(const k of [1,2,5,7,8]){
  const [x,y,z]=p[k]
  p.push([1-x,y,z])
 }
 const tip=third(W,E,p[12],1)
 p.push(tip,flip(tip))
 return p.map(([x,y,z])=>[x,y,z+.59*t])
}

export const palette={
 left:[45,211,189],right:[255,130,102],rimA:[97,172,213],rimB:[202,151,221],
 bridge:[255,210,85],cap:[210,239,156],next:[228,245,255]
}
export function folded(pair,s){
 const points=template().slice(0,pair?14:16)
 const faces=pair?T.slice():[...T,...caps]
 const colors=faces.map((f,i)=>palette[i===0?'left':i===10?'right':i===4||i===5?'bridge':
                                i<10?'rimA':i<18?'rimB':'cap'])
 if(pair){
  points.push(...template(s).slice(0,14))
  faces.push(...T.map(f=>f.map(k=>k+14)))
  colors.push(...T.map(()=>palette.next))
 }
 return {points:points.map(([x,y,z])=>[-x,y,z]),faces,colors}
}

// Develop the original triangles in the hyperboloid model, then show them
// in the Poincaré disk. Glued vertices have the same key on both strips.
const edgeKey=(a,b)=>a<b?a+' '+b:b+' '+a
export function mapPatch(pair){
 const faces=[],ends=[],spines=[]
 for(const side of ['L','R']){
  const v=i=>side+i,w=i=>i===0||i===-2?'W'+i:side+'W'+i
  const e=i=>i===0?(side==='L'?'R0':'L0'):side+'E'+i
  const core=side==='L'?'left':'right',rim=side==='L'?'rimA':'rimB'
  for(let i=-7;i<=5;i++){
   faces.push([[v(i),v(i+1),v(i+2)],core],[[v(i),w(i),v(i+2)],rim])
   if(i||side==='L')faces.push([[v(i),e(i),w(i)],i?rim:'bridge'],[[v(i),w(i-2),e(i)],i?rim:'bridge'])
  }
  for(let i=-7;i<=6;i++)spines.push([v(i),v(i+1)])
  ends.push(v(-7),v(7))
 }
 if(!pair)for(const j of [-2,0]){
  const k=j===0?2:-2
  for(const side of ['L','R'])faces.push([['W'+j,side+'E'+k,'X'+j],'cap'])
 }
 const c=Math.cos(2*Math.PI/7),s=c/(1-c)
 const a=Math.sqrt((s+1)/2),b=Math.sqrt((s-1)/2),t=s/a
 const p={L0:[a,-b,0],R0:[a,b,0],W0:[t,0,Math.sqrt(t*t-1)]}
 const edges=new Map()
 for(let step=0;step<faces.length;step++){
  const n=Object.keys(p).length
  for(const [f] of faces)for(let j=0;j<3;j++){
   const x=f[j],y=f[(j+1)%3],z=f[(j+2)%3],k=edgeKey(x,y)
   if(!p[x]||!p[y])continue
   if(!p[z]&&edges.has(k))p[z]=sub(scale(add(p[x],p[y]),2*c),p[edges.get(k)])
   if(p[z])edges.set(k,z)
  }
  if(Object.keys(p).length===n)break
 }
 return {p,faces,spines,ends}
}

export function arc(p,a,b){
 const x=p[a],y=p[b],out=[]
 for(let k=0;k<=8;k++){
  const [t,u,v]=add(scale(x,1-k/8),scale(y,k/8))
  const d=t+Math.sqrt(t*t-u*u-v*v)
  out.push([u/d,-v/d])
 }
 return out
}

// Actual sites in the completed-contact estimate. Repeated template points
// belong to separate vertices on this map.
export const smaller=['W-2','W0','X-2','X0'],others=[]
for(const side of ['L','R']){
 for(const j of [-4,-2,0,2,4])smaller.push(side+j)
 for(const j of [-4,2])smaller.push(side+'W'+j)
 for(const j of [-2,2])smaller.push(side+'E'+j)
 for(const j of [-3,-1,1,3])others.push(side+j)
}

export const proofSites=new Set([...smaller,...others])

// Five spine vertices have two three-step returns. Which lower tip
// is white depends on the direction of increasing height in copy P.
export function hingeWindow(side,i,rising){
 const sites=Array.from({length:5},(_,j)=>side+(i+j))
 const active=rising?0:1
 const steps=[0,1].map(j=>[sites[j],sites[j+3]])
 return {sites,steps,active,tip:steps[active][rising?0:1]}
}

// The four W tips over the two returning spine edges, in the order
// A+, B+, A−, B−. Negative-index occurrences have their own vertices.
export const tips=[5,11,16,17]
export const flapColors=[[50,222,190],[255,145,88],[105,186,250],[239,136,197]]
// Keep the same normalized slider position on each closed interval.
// For the upper interval the cotangent reaches zero at the half-turn.
export function flapAngle(value,range){
 const t=value-.875
 if(range==='mixed')return (1-t)*2*Math.atan(.875)+t*Math.PI
 if(range==='bridge')return 2*Math.atan((30+t)/16)
 if(range==='upper')return Math.PI-2*Math.atan((1-t)*16/31)
 return 2*Math.atan(value)
}
export function independent(params,range='original'){
 const p=template(0,range==='shifted'?27/50:21/40)
 const h=Math.sqrt(.75)
 for(const [j,v] of [1,9,2,10].entries()){
  const a=range==='shifted'?shiftAngle(j):flapAngle(params[j],range),side=j%2?1:-1
  p[tips[j]]=add(p[v],[side*h*Math.cos(a),j<2?-.5:.5,h*Math.sin(a)])
  p[[7,12,8,13][j]]=third(p[v],p[j<2?3:4],p[tips[j]],j<2?side:-side)
 }
 p[14]=third(p[3],p[7],p[12],1)
 p[15]=third(p[4],p[8],p[13],-1)
 const faces=[...T,...caps].map((f,i)=>f.map(k=>i===8&&k===5?16:i===16&&k===11?17:k))
 faces.push([1,16,2],[9,10,17])
 const colors=faces.map((f,i)=>{
  const j=tips.findIndex(k=>f.includes(k))
  if(j>=0)return flapColors[j]
  if(i>=18)return palette.cap
  if(i===4||i===5)return palette.bridge
  if(i===0||i===10)return i===0?palette.left:palette.right
  return i<10?palette.rimA:palette.rimB
 })
 return {points:p.map(([x,y,z])=>[-x,y,z]),faces,colors}
}

function shiftAngle(j){return 2*Math.atan(j<2?43/20:21/20)}
// Perpendicular cut in unit coordinates, through the edge midpoint.
export function shiftedSlice(distance){
 const a=2*Math.atan(27/50),h=Math.sqrt(.75)
 return [0,2].map(j=>{
  const angle=shiftAngle(j)-a
  return {run:h*Math.cos(angle),rise:h*Math.sin(angle),height:distance*Math.tan(angle)}
 })
}
