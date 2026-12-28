import {depth} from './gaps-stack.js'

export const colors=[[70,189,225],[51,215,182],[170,221,121],[255,201,89],[255,139,91],[243,114,155]]
const radial=t=>Math.sqrt(1.5/(1+Math.cos(t)))
function closeSix(){
 let lo=.19,hi=.22
 for(let i=0;i<55;i++){
  const t=(lo+hi)/2
  if(radial(t)*Math.sin(3*t)<.5)lo=t
  else hi=t
 }
 return (lo+hi)/2
}

// Geometry from paths.md. Return the 3D star and its section through y=0.
export function star(n,thinStep=.002){
 const t=n===6?closeSix():thinStep
 const a=radial(t),b=Math.sqrt(1-a*a)
 const tips=Array.from({length:n+1},(_,i)=>{
  const u=(i-n/2)*t
  return [a*Math.cos(u),i%2?b:-b,a*Math.sin(u)]
 })
 if(n===4){
  const [x,y,z]=tips[4],l=Math.hypot(x,y),h=(1-z)/(2*l),q=Math.sqrt(.75-h*h)
  const u=(h*x+q*y)/l,v=(h*y-q*x)/l
  tips.push([u,v,.5],[u,v,-.5])
 }
 const section=tips.slice(0,n).map(([x,y,z],i)=>{
  const [X,,Z]=tips[i+1]
  return {end:[(x+X)/2,(z+Z)/2],height:(z+Z)/(2*(x+X))}
 })
 const faces=tips.map((_,i)=>[0,i+1,(i+1)%7+1])
 return {
  n,section,faces,tips,
  points:[[0,0,0],...tips.map(([x,y,z])=>[x,z,-y])],
  colors:faces.map((_,i)=>i>=n?[150,171,192]:colors[i])
 }
}

export function bounds(k){
 const {faces,layers}=depth(k)
 let a=7n,b=21n,A=k%2?1n:0n
 for(let i=1;i<k;i++){
  if((k-i)%2===1)A+=a
  const next=3n*b-a
  a=b
  b=next
 }
 const cap=BigInt(3*Math.floor(111*k/25)+4),bins=BigInt(512*k)
 const up=d=>(layers+d-1n)/d
 return {layers,cap,upper:faces-(A+1n)/2n,thin:faces-(3n*A+1n)/2n,
  peak:up(bins),parts:up(bins*cap),breaks:up(cap)>bins?up(cap)-bins:0n}
}
