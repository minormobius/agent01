(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const C=(9878+142*Math.sqrt(5))/389
const model={P:data.P,T:data.T,center:[0,0,0],colors:data.T.map((t,i)=>
 i<7?[229,140,62]:i<35?[43,159,148]:i<112?[65,117,143]:[142,167,171])}
let view,drag,show=true,frame,index=0
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
const rim=data.edges.map(([a],k)=>a>=85?k:-1).filter(i=>i>=0)
el('cut').style.left=100*C/36+'%'
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  if(el('diskPanel').hidden)return
  const scene=draw(canvas,model,view,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  function dot(i,color,r){
   const [x,y]=scene.p[i]
   ctx.beginPath();ctx.arc(x,y,r*px,0,Math.PI*2)
   ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=1.4*px;ctx.stroke()
  }
  function edge(k,chosen){
   const [a,b]=data.edges[k],color=chosen?'#df4913':'#5e3676'
   const [x,y]=scene.p[a], [u,v]=scene.p[b]
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
   ctx.strokeStyle='#fff8e9';ctx.lineWidth=(chosen?6:3.8)*px;ctx.stroke()
   ctx.strokeStyle=color;ctx.lineWidth=(chosen?3.5:1.8)*px;ctx.stroke()
   dot(b,color,chosen?6:3)
   if(chosen)dot(a,color,3.6)
  }
  if(show)for(let k=0;k<32;k++)if(k!==index)edge(k,false)
  edge(index,true)
 })
}
function select(k){
 index=(k+32)%32
 const [i,j,n]=data.edges[index]
 el('pick').value=index
 el('pick').setAttribute('aria-valuetext','Edge from '+i+' to '+j)
 el('edge').textContent='Edge '+i+' → '+j
 el('support').textContent='Site '+(index+1)+' of 32 · '+n+' stars'
 el('comment').textContent=(i>=85?'This edge runs along the rim.':'This edge starts on ring three.')+
  ' Its length constraint forces vertex '+j+' to move faster than 1.4 times the central speed.'
 paint()
}
function reset(){
 view={theta:.48,phi:-.53,zoom:.91,dx:0,dy:-.015}
 paint()
}
el('prev').onclick=()=>select(index-1)
el('next').onclick=()=>select(index+1)
el('pick').oninput=()=>select(Number(el('pick').value))
el('show').onclick=()=>{show=!show;pressed('show',show);paint()}
el('rim').onclick=()=>select(index===rim[0]?rim[1]:rim[0])
el('reset').onclick=reset
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.theta,view.phi]}
canvas.onpointermove=e=>{
 if(!drag)return
 view.theta=drag[2]+(e.clientX-drag[0])*.011
 view.phi=drag[3]+(e.clientY-drag[1])*.011
 paint(true)
}
canvas.onlostpointercapture=()=>{drag=null;paint()}
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 if(e.key==='ArrowLeft')view.theta-=.18
 if(e.key==='ArrowRight')view.theta+=.18
 if(e.key==='ArrowUp')view.phi-=.18
 if(e.key==='ArrowDown')view.phi+=.18
 paint()
}
new ResizeObserver(()=>paint()).observe(canvas)
const add=(svg,name,attrs,text)=>{
 const e=document.createElementNS('http://www.w3.org/2000/svg',name)
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v)
 if(text!==undefined)e.textContent=text
 svg.append(e)
 return e
}
const ink='#342f2a',green='#12665f',purple='#704286',rust='#b44a24'
function group(j){
 const svg=el('group'),x=k=>24+k*29.6,y=145
 svg.replaceChildren()
 const [k,down,adj]=data.group[j]
 for(const highlight of [false,true]){
  for(const [a,,list] of data.group)for(const b of list){
   if(b<a||(a===k||b===k)!==highlight)continue
   const h=15+(b-a)*11
   add(svg,'path',{d:'M'+x(a)+' '+y+' a'+(x(b)-x(a))/2+' '+h+' 0 0 1 '+(x(b)-x(a))+' 0',
    fill:'none',stroke:highlight?rust:green,'stroke-width':highlight?4:2,opacity:highlight?1:.42})
  }
 }
 for(let i=0;i<=20;i++){
  const t=data.group.findIndex(([a])=>a===i)
  add(svg,'circle',{cx:x(i),cy:y,r:t<0?4:9,fill:i===k?rust:t<0?'#c3beb3':green})
  if(t<0)continue
  pressed('site'+t,t===j)
  add(svg,'text',{x:x(i),y:y+36,'text-anchor':'middle','font-size':20,fill:i===k?rust:ink},i)
  add(svg,'rect',{x:x(i)-14,y:y-15,width:28,height:60,fill:'transparent',cursor:'pointer'}).onclick=()=>group(t)
 }
 el('links').textContent='Site '+k+' links to '+down+' sites below and '+adj.length+
   ' in this group ('+adj.join(', ')+').'
}
data.group.forEach(([offset],i)=>{
 const b=document.createElement('button')
 b.id='site'+i;b.textContent=offset;b.onclick=()=>group(i)
 el('sites').append(b)
})
const fmt=n=>n.toLocaleString('en-US')
function chart(){
 const svg=el('chart'),n=Number(el('depth').value),a=data.samples.slice(4)
 const x=r=>35+98*(r-5),y=v=>18+(26.5-v)*53
 svg.replaceChildren()
 el('level').textContent=n
 for(const [v,label] of [[24,'24'],[25,'25'],[C,'Cutoff 26.20957']]){
  add(svg,'path',{d:'M22 '+y(v)+' H540',stroke:v===C?rust:'#d3cfc3','stroke-dasharray':'5 4'})
  add(svg,'text',{x:8,y:y(v)-6,'font-size':16,fill:v===C?rust:ink},label)
 }
 add(svg,'path',{d:'M'+x(n)+' 14 V166',stroke:'#978e7d'})
 for(const [i,color] of [[1,purple],[3,green]]){
  const points=a.map(r=>[x(r[0]),y(r[i+1]/r[i])])
  add(svg,'polyline',{points:points.map(p=>p.join(',')).join(' '),stroke:color,fill:'none','stroke-width':2.8})
  points.forEach(([cx,cy],k)=>add(svg,'circle',{cx,cy,r:k+5===n?6:3,fill:color}))
 }
 for(const [k] of a)add(svg,'text',{x:x(k),y:186,'text-anchor':'middle','font-size':17,fill:ink},k)
 const [,vertices,all,kept,ordered]=data.samples[n-1]
 el('whole').textContent='Full ball '+(all/vertices).toFixed(5)
 el('subset').textContent='Selected '+(ordered/kept).toFixed(5)
 el('counts').textContent='At radius '+n+', keeping '+fmt(kept)+' of '+fmt(vertices)+' vertices gives '+
   fmt(ordered)+' ordered pairs at distance four. Both curves use direct counts.'
}
el('depth').oninput=chart
function mode(disk){
 pressed('disk',disk);pressed('graph',!disk)
 el('diskPanel').hidden=!disk
 el('graphPanel').hidden=disk
 if(disk)paint()
}
el('graph').onclick=()=>mode(false)
el('disk').onclick=()=>mode(true)
reset();select(rim[0]);group(3);chart()
})()
