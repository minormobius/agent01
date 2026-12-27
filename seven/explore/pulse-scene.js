import {pulse} from './pulse-data.js'

export const steps=30
export function phase(i,time,mode,bits){
 if(mode==='bits')return bits[i] ? .7 : .5
 const s=Math.floor(i/3)-time-(i%3)*.4
 return Math.max(0,Math.min(1,s,mode==='pulse'?(6-s)/5:1))
}
export function sample(t){
 const a=t*(pulse.frames.length-1),i=Math.min(Math.floor(a),pulse.frames.length-2)
 const l=pulse.frames[i],r=pulse.frames[i+1],u=a-i
 return {
   xyz:l.xyz.map((p,k)=>p.map((x,j)=>x+u*(r.xyz[k][j]-x))),
   value:l.value+u*(r.value-l.value)
 }
}
export function tint(t,negative){
 if(negative)return [255,96,142]
 return [Math.round(55+270*t),Math.round(190+30*t),Math.round(197-160*t)]
}
const h=pulse.rise[0]/pulse.rise[1],angle=Math.acos(-(1+2*h*h)/(2*(1-h*h)))
const faces=pulse.block.map((f,i)=>({
 f,i,band:Math.max(...f.map(([v])=>pulse.levels[v])),
 moving:f.some(([v])=>pulse.dynamic.includes(v))
}))
const colors=[[255,180,92],[77,185,179],[94,166,203],[155,212,227],[214,234,238],[132,185,215]]
export function drawStrip(states,view){
 const result={points:[],faces:[],colors:[]}
 for(let i=0;i<states.length;i++){
   const map=new Map(),t=states[i],pose=sample(t),mark=tint(t,pose.value<0)
   function vertex([v,j]){
     const key=(j+3)*pulse.points.length+v
     if(!map.has(key)){
       const k=pulse.dynamic.indexOf(v)
       const [x,y,z]=k<0?pulse.points[v]:pose.xyz[k]
       const a=angle*(i+j),c=Math.cos(a),s=Math.sin(a)
       // Additional spacing is a translation of the entire block for display.
       const offset=view==='true'?0:Math.floor(i/3)*(view==='patch' ? .32 : .52)
       map.set(key,result.points.length)
       result.points.push([x*c-y*s,z+(i+j)*h+offset,-x*s-y*c])
     }
     return map.get(key)
   }
   for(const {f,i:index,moving,band} of faces){
     if(view==='patch'&&!moving)continue
     result.faces.push(f.map(vertex))
     result.colors.push(moving?(index===141&&pose.value<0?[255,53,109]:mark):colors[band])
   }
 }
 return result
}
