// The all-positive five steps, then the minus completion from four.md.
// Read the link as bearings in a plane normal to -(u0+u1+u2).
const add=(a,b)=>a.map((t,i)=>t+b[i])
const mul=(a,k)=>a.map(t=>t*k)
const sub=(a,b)=>add(a,mul(b,-1))
const dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]

export function doubleTurn(z){
 const rays=[[z,Math.sqrt(1-z*z),0]]
 let x=[1,0,0]
 for(let i=0;i<5;i++){
  const u=rays[i],t=i%2?-z:z
  const e=mul(add(mul(sub(x,u),.5),mul(cross(x,u),Math.sqrt((.5-t)/(1+t)))),1/(1-t))
  rays.push(add(u,e))
  x=sub(e,x)
 }
 const [a,b,c,,,f]=rays,t=dot(a,f)
 rays.push(mul(sub(mul(add(a,f),.5),mul(cross(a,f),Math.sqrt((.5+t)/(1-t)))),1/(1+t)))
 const axis=mul(add(add(a,b),c),-1),unit=mul(axis,1/Math.hypot(...axis))
 const planar=rays.map(v=>sub(v,mul(unit,dot(v,unit))))
 const turns=planar.map((p,i)=>{
  const q=planar[(i+1)%7]
  return Math.atan2(dot(unit,cross(p,q)),dot(p,q))*180/Math.PI
 })
 return {rays,turns}
}
