import {strips} from './screw-data.js'

const bands=[[255,165,83],[59,188,181],[91,169,214],[151,219,233],[212,240,245],[255,163,66]]
export function screwScene(site,steps,rings,flip=false){
 const {points:base,rise,levels,block,reversed}=strips[site]
 const h=rise[0]/rise[1],angle=Math.acos(-(1+2*h*h)/(2*(1-h*h)))
 const points=[],faces=[],colors=[],ids=new Map(),degree=base.map(()=>0)
 function vertex(t,i){
   const key=i*base.length+t
   if(!ids.has(key)){
     const [x,y,z]=(flip&&reversed.changed[t])||base[t],c=Math.cos(i*angle),s=Math.sin(i*angle)
     ids.set(key,points.length)
     points.push([c*x-s*y,z+i*h,-s*x-c*y])
   }
   return ids.get(key)
 }
 for(const f of block){
   const band=Math.max(...f.map(([t])=>levels[t]))
   if(band>rings)continue
   for(const [t] of f)degree[t]++
   for(let i=0;i<steps;i++){
     faces.push(f.map(([t,j])=>vertex(t,i+j)))
     colors.push(flip&&f===block[reversed.face]?[255,87,139]:bands[band])
   }
 }
 return {faces,points,colors,stars:degree.filter(d=>d===7).length,angle}
}
