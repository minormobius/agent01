// Share the renderer's triangulation and coordinates. A flat roof in map
// space can be several metres from the rendered plane on the bent ribbon.
import * as T from './three.js'
import {frame,point,length as L,wrap} from './ribbon.js'

export function massing(w,h,seed,base){
 const points=[]
 let cx=0,s=0
 for(let i=0;i<w.length;i+=2){
  const a=new T.Vector2(w[i],w[i+1])
  points.push(a);cx+=a.x;s+=a.y
 }
 s/=points.length;cx/=points.length
 if(h>35&&Math.hypot(cx-424,s-4059)<112)return
 const rows=T.ShapeUtils.triangulateShape(points,[])
 for(const a of points){
  a.x+=(cx-a.x)*(.000024*h+.0007*seed)
  a.y+=(s-a.y)*(.000024*h+.0007*seed)
 }
 const top=points.map(a=>point(a.y+base,a.x,h+1.9))
 return {points,rows,top,cx,s}
}
export function roofMap(){
 const cells=new Map(),ray=new T.Ray(),hit=new T.Vector3()
 const cell=x=>Math.floor(x/36)
 function add({rows,points,top},base,id){
  const verts=top.map(v=>new T.Vector3(...v))
  for(const face of rows){
   const xs=face.map(i=>points[i].x),ss=face.map(i=>points[i].y+base)
   // Allow for the chord of the ribbon pulling inwards on long edges.
   const ds=Math.max(...ss)-Math.min(...ss)
   const pad=3+ds*ds/4000+ds*(Math.max(...xs)-Math.min(...xs))/3200
   const triangle={a:verts[face[0]],b:verts[face[1]],c:verts[face[2]],id}
   for(let i=cell(Math.min(...xs)-pad);i<=cell(Math.max(...xs)+pad);i++){
    for(let j=cell(Math.min(...ss)-pad);j<=cell(Math.max(...ss)+pad);j++){
     const key=j*100+i
     if(!cells.has(key))cells.set(key,[])
     cells.get(key).push(triangle)
    }
   }
  }
 }
 function sample(s,x){
  const triangles=cells.get(cell(wrap(s,2*L))*100+cell(x))
  if(!triangles||Math.abs(x)<26)return {h:0,id:-1}
  ray.origin.set(...point(s,x,2.07))
  ray.direction.set(...frame(s).up)
  let h=0,id=-1
  for(const t of triangles){
   if(!ray.intersectTriangle(t.a,t.b,t.c,false,hit))continue
   const height=hit.sub(ray.origin).dot(ray.direction)
   if(height>h){h=height;id=t.id}
  }
  return {h,id}
 }
 return {add,sample}
}
