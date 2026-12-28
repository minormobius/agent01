// The pass shows a cropped, north-up piece of the in-game survey. All three
// marked rooms appear in the source at this level. Pick separated candidates
// so that a fingertip can identify each one, even on narrow screens.
import {inventory} from './mapped.js'
import {rng} from './hall-kit.js'
import {distance} from './heist-engine.js'

function bounds(points){
 const x=[],z=[]
 for(let i=0;i<points.length;i+=2){x.push(points[i]);z.push(-points[i+1])}
 const a=Math.min(...x),b=Math.max(...x),c=Math.min(...z),d=Math.max(...z)
 return {x:(a+b)/2,z:(c+d)/2,w:b-a,l:d-c}
}
export function fragment(rows,leg){
 const units=inventory(rows,leg.level).map(r=>({...bounds(r.p),p:r.p}))
 const target=units.find(r=>r.p===leg.unit.p)
 const full=bounds(units.flatMap(r=>r.p))
 const marked=[target],rand=rng(leg.seed)
 for(let n=0;n<2;n++){
  const ranked=units.map(r=>({r,d:Math.min(...marked.map(a=>distance(a,r)))*(.78+rand()*.22)}))
  ranked.sort((a,b)=>b.d-a.d)
  marked.push(ranked[0].r)
 }
 for(let j=2;j>0;j--){
  const i=Math.floor(rand()*(j+1))
  ;[marked[j],marked[i]]=[marked[i],marked[j]]
 }
 const size=Math.max(target.w,target.l,Math.min(full.w,full.l)*.28)
 const crop={x:target.x,z:target.z,w:size*1.66,l:size*1.66}
 const pos=marked.indexOf(target)
 const gaps=['x','z'].map(axis=>({
  axis,delta:Math.min(...marked.filter(m=>m!==target).map(m=>Math.abs(m[axis]-target[axis])))
 }))
 const field=gaps[0].delta>gaps[1].delta?'x':'z'
 const order=marked.slice().sort((a,b)=>a[field]-b[field])
 const rank=order.indexOf(target)
 const direction=field==='x'?['westernmost','middle','easternmost']:['northernmost','middle','southernmost']
 return {units,marked,crop,full,target,pos,hint:rank===1?'Choose the middle mark, counting from the '+(field==='x'?'left.':'top.'):'Choose the '+direction[rank]+' mark.'}
}
export function drawFragment(parent,puzzle,onPick){
 const holder=document.createElement('div');holder.className='fragment'
 parent.append(holder)
 const {units,marked,crop,full,target}=puzzle
 function graphic(view,isCrop){
  const frame=document.createElement('div')
  frame.className=isCrop?'piece':'whole'
  const width=isCrop?140:330,height=isCrop?140:246
  const c=document.createElement('canvas')
  c.width=width*2;c.height=height*2
  const g=c.getContext('2d')
  g.scale(2,2)
  const scale=Math.min((width-34)/view.w,(height-34)/view.l)
  const X=x=>width/2+(x-view.x)*scale,Y=z=>height/2+(z-view.z)*scale
  for(const u of units){
   g.beginPath()
   for(let i=0;i<u.p.length;i+=2)g.lineTo(X(u.p[i]),Y(-u.p[i+1]))
   g.closePath()
   g.fillStyle=isCrop&&u===target?'#ffce79':'#355973'
   g.strokeStyle='#a1c4d8';g.lineWidth=.81
   g.fill();g.stroke()
  }
  frame.append(c)
  if(!isCrop)marked.forEach((m,i)=>{
   const b=document.createElement('button')
   b.textContent=i+1;b.dataset.room=i+1
   b.style.left=X(m.x)/width*100+'%'
   b.style.top=Y(m.z)/height*100+'%'
   b.onclick=()=>onPick(i,b)
   frame.append(b)
  })
  return frame
 }
 const row=document.createElement('div'),caption=document.createElement('p')
 caption.textContent='Which mark matches the gold room? Both maps face north. A wrong guess costs one alarm.'
 row.append(graphic(crop,true),caption)
 holder.append(row,graphic(full,false))
}
