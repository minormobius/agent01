import * as T from './three.js'
import {length} from './ribbon.js'
let seed=1905
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function surface(map){
 const c=document.createElement('canvas');c.width=1024;c.height=4096
 const g=c.getContext('2d')
 g.scale(c.width/2000,c.height/length);g.translate(1000,0)
 g.fillStyle='#241c38';g.fillRect(-1000,0,2000,length)
 for(let i=0;i<31000;i++){
  g.fillStyle='rgba(255,176,122,'+rand()*.095+')'
  g.fillRect(rand()*1900-950,rand()*length,rand()*24+1,rand()*22+1)
 }
 function path(w){
  g.beginPath();g.moveTo(w[0],w[1]);for(let i=2;i<w.length;i+=2)g.lineTo(w[i],w[i+1])
 }
 for(let p of map.green){path(p);g.fillStyle='#183848';g.fill()}
 for(const w of map.airfield.paving){path(w);g.fillStyle='#4e485e';g.fill()}
 for(const [d,w] of map.airfield.lanes){
  path(w);g.lineWidth=d;g.strokeStyle='#292938';g.stroke()
  g.lineWidth=.9;g.strokeStyle='#d8a243';g.stroke()
 }
 g.lineJoin='round'
 for(let [d,w] of map.roads){
  path(w)
  g.strokeStyle=d>7?'#96617a':'#413353';g.lineWidth=d+3;g.stroke()
  g.strokeStyle=d>7?'#3d2d47':'#211d35';g.lineWidth=d;g.stroke()
 }
 for(let w of map.water){
  path(w);g.fillStyle='#177b9a';g.fill()
  g.lineWidth=2;g.strokeStyle='#54d7fb';g.stroke()
 }
 for(let [h,w] of map.buildings){
  path(w);g.closePath()
  g.shadowColor='#060317';g.shadowOffsetX=-Math.min(45,h*.24);g.shadowOffsetY=-h*.1;g.shadowBlur=6
  g.fillStyle='#121026';g.fill()
  g.shadowColor='transparent'
  g.strokeStyle=h>45?'#e49966':'#5d4867';g.lineWidth=1.9;g.stroke()
 }
 let img=new T.CanvasTexture(c)
 img.flipY=false;img.anisotropy=4
 return img
}

// Cache street paint at driving scale. All shoulders go down first, then
// pavement, then markings, so intersecting ways make one continuous road.
export function paintStreets(streets,uniforms){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const g=c.getContext('2d',{alpha:false})
 const tex=new T.CanvasTexture(c)
 tex.flipY=false;tex.anisotropy=4
 uniforms.paint.value=tex
 const origin=uniforms.tile.value
 let prev=null
 return function update(car){
  const s=(car.s%length+length)%length,x=car.x
  if(prev&&Math.abs(x-prev.x)<52&&Math.abs(s-prev.s)<52)return
  prev={s,x}
  const u=Math.round(x)-160,v=Math.round(s)-160
  origin.set(u,v)
  const k=c.width/320
  g.setTransform(k,0,0,k,-u*k,-v*k)
  g.fillStyle='#000';g.fillRect(u,v,320,320)
  const near=new Set()
  for(let j=v-16;j<v+360;j+=32)for(let i=u-16;i<u+360;i+=32)
   for(const e of streets.lanes.at(j,i))near.add(e.path)
  const stroke=(w,d,color)=>{
   g.lineWidth=d;g.strokeStyle=color
   g.beginPath();g.moveTo(w[0],w[1])
   for(let i=2;i<w.length;i+=2)g.lineTo(w[i],w[i+1])
   g.stroke()
  }
  g.lineCap=g.lineJoin='round'
  for(const {w,d} of near)stroke(w,d+1.45,'#aa5511')
  for(const {w,d} of near)stroke(w,d+.38,'#ffdf00')
  for(const {w,d} of near)stroke(w,d-.25,'#ff0000')
  g.lineCap='butt'
  g.setLineDash([3.6,4.5])
  for(const {w,d} of near)if(d>=8)stroke(w,.27,'#ff00ff')
  g.setLineDash([])
  tex.needsUpdate=true
 }
}
