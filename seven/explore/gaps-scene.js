import {gaps} from './gaps-data.js'

export const sites=Object.keys(gaps.sites).map(Number)
const ice=[164,204,224],aqua=[66,211,192],gold=[255,184,60],rose=[255,92,137]
const rise=gaps.rise[0]/gaps.rise[1]
const theta=Math.acos(-(1+2*rise*rise)/(2*(1-rise*rise)))
function at([v,i]){
 const [x,y,z]=gaps.points[v],c=Math.cos(i*theta),s=Math.sin(i*theta)
 return [x*c-y*s,x*s+y*c,z+i*rise]
}

export function gapScene(site,root,view){
 const {fan,ends,trials}=gaps.sites[site],trial=trials[root]
 const result={points:[],faces:[],colors:[],trial}
 function triangle(points,color){
  result.faces.push(points.map(p=>result.points.push(p)-1))
  result.colors.push(color)
 }
 if(view==='strip'){
  for(let j=-1;j<=1;j++) for(const f of gaps.faces){
   const coords=f.map(([v,i])=>at([v,i+j]))
   const marked=f.some(([v,i])=>v===site&&i+j===0)
   triangle(coords,marked?gold:f.some(([v])=>gaps.levels[v]===5)?aqua:ice)
  }
  return result
 }
 if(view==='star')for(const f of fan)triangle(f.map(at),ice)
 for(const side of [0,1])if(view==='star'||side===trial.side){
   triangle([at(ends[0]),at(ends[side+1]),trial.point],side===trial.side?gold:aqua)
 }
 triangle(trial.obstacle,rose)
 result.marker=trial.piercing
 return result
}

// The same orthographic fit as raster(). Mark the intersection even when occluded.
export function target(scene,width,height,yaw,pitch,zoom){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch)
 const project=([x,y,z])=>[c*x+s*z,v*(c*z-s*x)-u*y]
 const [X,Y]=project(scene.marker),a=scene.points.map(project)
 const [x,y]=[0,1].map(i=>a.map(p=>p[i]))
 const scale=zoom*.82*Math.min(width/(Math.max(...x)-Math.min(...x)),height/(Math.max(...y)-Math.min(...y)))
 return [width/2+scale*(X-(Math.max(...x)+Math.min(...x))/2),height/2+scale*(Y-(Math.max(...y)+Math.min(...y))/2)]
}
