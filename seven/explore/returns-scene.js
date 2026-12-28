import {bounds} from './layers-scene.js'

// Positions along two facing arcs of the slice boundary, in degrees.
// Increasing angle on either side moves the endpoint down the page.
// From bottom to top on the right, the order is P0, P3, R0, R3.
export function section(split,width){
 const left=[split/2+1.5*width,-split/2+.5*width,split/2-.5*width,-split/2-1.5*width]
 const point=(degrees,sign)=>{
  const a=degrees*Math.PI/180
  return [260+sign*164*Math.cos(a),194+164*Math.sin(a)]
 }
 const lines=left.map((a,i)=>({
  start:point([27,9,-9,-27][i],1),end:point(a,-1),
  index:i%2?3:0,copy:i<2?'P':'R'
 }))
 // The middle two chords are reflections about the horizontal axis.
 const [x0,y0]=lines[1].start,[x1,y1]=lines[1].end
 const cross=split<width?null:[x0+(x1-x0)*(y0-194)/(y0-y1),194]
 return {lines,cross}
}

export function fan(reduced,onLine){
 const labels=onLine&&reduced?['1–3',4,5,6,7]:[1,2,3,4,5,6,7]
 const point=(t,r)=>[150+r*Math.sin(t),136-r*Math.cos(t)]
 const step=2*Math.PI/labels.length
 return labels.map((label,i)=>{
  const mid=(i-(onLine&&!reduced?1:0))*step
  return {label,central:onLine&&i<(reduced?1:3),p:point(mid-step/2,119),q:point(mid+step/2,119),text:point(mid,71)}
 })
}

export function returnBound(k,milli){
 const perClass=18000n/BigInt(milli-16)
 const cap=6n*4n*1024n*32768n*3000n**2n*3584n*perClass
 const {peak}=bounds(k)
 const ppm=cap>=peak?1000000n:(cap*1000000n+peak-1n)/peak
 return {perClass,cap,peak,ppm:Number(ppm)}
}

// The line is drawn horizontally. The vertical scale is schematic.
// The two prospective ends are reflections about the diagram center.
export function liftedPaths(length){
 const vertex=i=>[185+50*i,201+(i%2===0?-20:20)]
 const spine=Array.from({length:12},(_,i)=>vertex(i-4))
 const paths=[0,3].map(i=>{
  const [x,y]=vertex(i),side=Math.sign(y-201)
  const span=60+8*length
  return Array.from({length:length+1},(_,j)=>[x+side*42*j/length,y+side*span*j/length])
 })
 return {spine,paths}
}

export function rearrange(blocks,pick){
 const target=blocks?[4,3,2,1,5,6,7,8]:[1,3,5,7,2,4,6,8]
 const gaps=target.slice(1).map((n,i)=>Math.abs(n-target[i])-1)
 return {target,between:gaps[pick-1],lost:gaps.filter(Boolean).length}
}

export function offLineShare(s){
 const cost=2*7**s+(1+2**(1-s))*(56/3)**s
 const d=(2*Math.SQRT2-Math.sqrt(3))/8,q=2/3
 const R=2*(q-d)**s,B=(d**s+R*q**s)/(1+R)
 const payment=x=>x<=1?x**s:1+(x-1)**s
 const upper=1.158
 const cuts=[.001,(upper-1)/2,(upper-.137)/2]
 const nonquiet=Math.min(payment(1.370),...cuts.map(b=>payment(upper-2*b)+2*b**s))
 const bound=r=>{
  const y=Math.max(.960-.867*r,(1.005-.867*r)/1.4)
  const z=2*y**s
  return (payment(r)+z*nonquiet)/(1+z)
 }
 const C=Math.min(payment(upper),...[.182,(1.4*.960-1.005)/(.4*.867),1,upper].map(bound))
 return {twoStep:1/(1+cost),oneCorner:d**s/(2+d**s),share:B/(2+B),adjacent:C/(2+C)}
}


// Walk the actual binary pattern, including the inactive tip at either end.
export const nineBits={V:'111111111',E:'110111101',W:'110110110'}
export function nineRun(key){
 const ring=Array.from({length:9},(_,i)=>2*i%9).flatMap(i=>['E'+i,'W'+i])
 const j=ring.indexOf(key),on=k=>nineBits[k[0]][k[1]]==='1'
 if(j<0||!on(key)||on(ring.at(j-1)))throw new Error('Expected a run start')
 const names=[ring.at(j-1),key]
 for(let k=j+1;on(names.at(-1));k++)names.push(ring[k%ring.length])
 return names
}

// Use one of the two one-ended tests in five.md, or the older W E W test.
export function rimRun(size,first){
 const tips=Array.from({length:size},(_,i)=>(i%2===0)===(first==='W')?'W':'E')
 const endsW=tips.at(-1)==='W'
 let start=-1,span=0
 if(size===3&&endsW){start=0;span=3}
 else if(size>=4&&first==='W'){start=0;span=4}
 else if(size>=4&&endsW){start=size-4;span=4}
 else if(size>=5){start=0;span=5}
 const cuts=[0]
 for(const tip of tips)cuts.push(cuts.at(-1)+(tip==='W'?2:3))
 return {tips,cuts,lo:start<0?-1:cuts[start],hi:start<0?-1:cuts[start+span]}
}

// Disjoint two-edge neighborhoods from ends.md §7. Each list holds the
// admissible indices of a representative, before reducing modulo the period.
export const groups={
 3:[{name:'E1',positions:[10,11,12,13]}],
 9:[
  {name:'E4',positions:[10,11,12,13]},
  {name:'E8 / E1',positions:[20,21,22,23,25,26,27,28]},
  {name:'E5',positions:[35,36,37,38]},
  {name:'W7–W0',positions:[43,44,45,46,47,48,49,50]}
 ]
}
export function spread(period,choices){
 const rows=groups[period],length=period*5
 const centers=rows.map(({positions},j)=>positions[choices[j]]%length)
 const gaps=rows.map(({positions},j)=>{
  const next=rows[(j+1)%rows.length].positions
  return next[0]+(j===rows.length-1?length:0)-positions.at(-1)
 })
 const tips=period===3?4:13,extra=centers.length*3,off=tips+extra
 return {length,centers,gaps,tips,extra,off,total:period+off}
}
