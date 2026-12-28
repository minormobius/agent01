import {wrap,width} from './ribbon.js'

// Selected starts are points on the source polylines, facing into town.
// [OSM path index in city.json, starting vertex, next vertex, metres in]
export const starts={
 flamingo:[713,0,1,6],paris:[687,1,0,6],bellagio:[1436,0,1,4],
 circus:[11,0,1,19],harmon:[1409,0,1,2],mgm:[1496,0,1,1],
 alley:[684,0,1,12],linq:[771,0,1,9],service:[912,0,1,8]
}
const empty=[]
const bin=v=>Math.floor(v/32)
function grid(){
 const cells=new Map()
 return {add(item,x,y,u,v,pad=0){
  for(let s=bin(Math.min(y,v)-pad);s<=bin(Math.max(y,v)+pad);s++)
   for(let k=bin(Math.min(x,u)-pad);k<=bin(Math.max(x,u)+pad);k++){
    const key=s*100+k
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(item)
   }
 },at:(s,x)=>cells.get(bin(s)*100+bin(x))||empty}
}
function segment(x,s,u,v,props){
 const dx=u-x,ds=v-s
 return {x,s,dx,ds,scale:1/(dx*dx+ds*ds||1),...props}
}
const along=(e,x,s)=>Math.max(0,Math.min(1,((x-e.x)*e.dx+(s-e.s)*e.ds)*e.scale))
export function streetMap(data){
 const lanes=grid(),walls=grid(),buildings=grid(),paths=[],blocks=[]
 const {floors,water}=data.clearance
 data.roads.forEach(([d,w],id)=>{
  if(d===4||d===6)return // pedestrian paths, including bridges over traffic
  const name=data.names[id]||(d===5?'Service road':'Side street')
  const path={id,d,w,name}
  paths.push(path)
  for(let i=2;i<w.length;i+=2){
   const [x,s,u,v]=w.slice(i-2,i+2)
   lanes.add(segment(x,s,u,v,{path}),x,s,u,v,d/2+6)
  }
 })
 function perimeter(w,wet=false){
  let x=w.at(-2),s=w.at(-1)
  for(let i=0;i<w.length;i+=2){
   const u=w[i],v=w[i+1]
   if(x!==u||s!==v)walls.add(segment(x,s,u,v,{wet}),x,s,u,v,5)
   x=u;s=v
  }
 }
 function block(rings){
  if(!rings.length)return
  blocks.push(rings)
  const xs=[],ss=[]
  for(const w of rings){
   perimeter(w)
   for(let i=0;i<w.length;i+=2){xs.push(w[i]);ss.push(w[i+1])}
  }
  buildings.add(rings,Math.min(...xs),Math.min(...ss),Math.max(...xs),Math.max(...ss))
 }
 data.buildings.forEach(([h,w],i)=>block(floors[i]||[w]))
 for(const w of water)perimeter(w,true)
 // Structures modelled separately from the lidar massing.
 for(const [id,r] of [['sphere',69],['strat',7],['venice',12],['balloon',2]]){
  const [x,s]=data.landmarks[id],ring=[]
  for(let i=0;i<28;i++)ring.push(x+r*Math.cos(i*Math.PI/14),s+r*Math.sin(i*Math.PI/14))
  block([ring])
 }
 const [x,s]=data.landmarks.luxor
 block([[x-91,s-91,x+91,s-91,x+91,s+91,x-91,s+91]])
 function start(id){
  const [k,i,j,d]=Object.hasOwn(starts,id)?starts[id]:starts.flamingo
  const w=data.roads[k][1],x=w[2*i],s=w[2*i+1]
  const a=Math.atan2(w[j*2]-x,w[2*j+1]-s)
  return {x:x+d*Math.sin(a),s:s+d*Math.cos(a),a}
 }
 function road(s,x,margin=0){
  const z=wrap(s)
  let best=Infinity,path=null
  for(const e of lanes.at(z,x)){
   const t=along(e,x,z)
   const dist=Math.hypot(x-e.x-t*e.dx,z-e.s-t*e.ds)
   if(dist<=e.path.d/2+margin&&dist<best){best=dist;path=e.path}
  }
  return path
 }
 function solid(s,x){
  const z=wrap(s)
  for(const rings of buildings.at(z,x)){
   let inside=false
   for(const w of rings){
    let u=w.at(-2),v=w.at(-1)
    for(let i=0;i<w.length;i+=2){
     if((v>z)!==(w[i+1]>z)&&x<u+(z-v)*(w[i]-u)/(w[i+1]-v))inside=!inside
     u=w[i];v=w[i+1]
    }
   }
   if(inside)return true
  }
  return false
 }
 // Closest point on each wall or shoreline to a wheel/foot probe. Keep
 // continuous s in the physics solver, folding only the lookup coordinate.
 function obstacle(s,x,r,openRim=false){
  if(Math.abs(x)<24-r)return
  const z=wrap(s),rim=width(s,Math.sign(x))-7
  let best=r,hit
  if(!openRim&&Math.abs(x)+r>rim)hit={depth:Math.abs(x)+r-rim,n:{x:Math.sign(x),s:0}}
  for(const e of walls.at(z,x)){
   const t=along(e,x,z)
   const dx=e.x+t*e.dx-x,ds=e.s+t*e.ds-z
   const sq=dx*dx+ds*ds
   if(sq>=best*best||sq<1e-14)continue
   best=Math.sqrt(sq)
   hit={depth:r-best,n:{x:dx/best,s:ds/best},wet:e.wet}
  }
  return hit
 }
 function walk(p,ds,dx){
  const count=Math.max(1,Math.ceil(Math.hypot(ds,dx)/.32))
  for(let i=0;i<count;i++){
   p.s+=ds/count;p.x+=dx/count
   const h=obstacle(p.s,p.x,.44)
   if(h){p.s-=h.n.s*h.depth;p.x-=h.n.x*h.depth}
  }
 }
 return {paths,blocks,road,start,obstacle,solid,walk,water,buildings,lanes}
}
