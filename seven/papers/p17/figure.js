(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
const lambda=(3+Math.sqrt(5))/2
let view,drag,frame,model,dist,route,highlight,only=false,bridges=true
let tag='C',kind='six',motion='refit',index=0,rad=4,showTree=false
function reset(){view={theta:-.4,phi:.52,zoom:1,dx:0,dy:-.02};paint()}
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  if(!model)return
  const scene=draw(canvas,model,view,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  function dot(i,color,r){
   const [x,y]=scene.p[i]
   ctx.beginPath();ctx.arc(x,y,r*px,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=1.5*px;ctx.stroke()
  }
  if(!only){
   ctx.beginPath()
   for(const i of route){const [a,b]=scene.p[i];ctx.lineTo(a,b)}
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=5*px;ctx.stroke()
   ctx.strokeStyle='#ce511b';ctx.lineWidth=2.8*px;ctx.stroke()
   for(const i of route)dot(i,'#df5725',3)
   dot(route[0],'#e25a22',6.5)
  }
  if(!only&&showTree&&kind==='six'&&motion==='refit'){
   for(const i of data[tag].trials[index].vertices)dot(i,'#a92760',4)
  }
  dot(highlight,'#d6a71c',8)
  dot(route.at(-1),'#173751',highlight===route.at(-1)?4:6)
 })
}
const plain=x=>x>=.001?Number(x.toPrecision(4)).toString():x.toExponential(2).replace('e-','e−')
function select(){
 const d=data[tag],set=d.pairs[kind]
 const [center,root]=set[index]
 el('pick').selectedIndex=index
 const adj=d.adj??=Array.from({length:1625},()=>new Set())
 if(!adj[0].size)for(const [a,b,c] of d.T.slice(0,2240)){
  for(const [i,j] of [[a,b],[b,c],[c,a]]){adj[i].add(j);adj[j].add(i)}
 }
 dist=Array(1625).fill(-1);dist[center]=0
 const q=[center],prev=[]
 for(const i of q)for(const j of adj[i])if(dist[j]<0){
  dist[j]=dist[i]+1;prev[j]=i;q.push(j)
 }
 route=[root]
 while(route.at(-1)!==center)route.push(prev[route.at(-1)])
 const n=dist[root],u=d[motion]
 rad=Math.min(n-2,rad)
 const numbers=el('matrix')
 numbers.style.gridTemplateColumns='repeat('+(n-1)+',minmax(0,1fr))'
 numbers.replaceChildren()
 let J=0,count
 for(let r=0;r<=n-2;r++){
  const ids=q.filter(i=>dist[i]<=r),y=ids.reduce((a,b)=>u[a]>u[b]?a:b)
  const value=u[y]/u[root],limit=(3.5/lambda**(n-r))**4
  const score=lambda**(n-r)*value**.25
  J=Math.max(J,score)
  const b=document.createElement('button')
  b.onclick=()=>{rad=r;select();el('matrix').children[r].focus({preventScroll:true})}
  b.setAttribute('aria-pressed',String(r===rad))
  b.classList.toggle('fail',score>=3.5)
  b.innerHTML='R '+r+'<i><b class="'+(score>=3.5?'over':'')+'" style="width:'+Math.min(100,100*score/3.5)+'%"></b></i><small>'+score.toFixed(2)+'</small>'
  b.setAttribute('aria-label','Radius '+r+', score '+score.toFixed(4))
  numbers.append(b)
  if(r===rad){
   highlight=y;count=ids.length
   el('detail').textContent='Radius '+r+' covers '+count+(count===1?' vertex.':' vertices.')+' Site '+y+' has the largest speed ratio, '+plain(value)+'. The limit is '+plain(limit)+'.'
  }
 }
 el('score').textContent=(J<3.5?'Pass':'Miss')+' · '+J.toFixed(4)+' / 3.5'
 el('score').classList.toggle('fail',J>=3.5)
 el('score').dataset.value=J
 const trial=kind==='six'&&motion==='refit'?d.trials[index]:null
 el('more').hidden=!trial
 el('warning').hidden=!!trial
 if(trial){
  el('tree').disabled=only;pressed('tree',showTree&&!only)
  el('special').textContent='First ring '+trial.first.toFixed(3)+(trial.passes?' passes':' misses')+' the 4.764 cutoff. The lowest partial sum on tree level four is '+trial.cost.toFixed(3)+'. It must be below 1.0001.'
  el('tree').textContent=showTree&&!only?'Hide tree sites':'Mark tree sites'
  el('what').textContent=showTree&&!only?'Pink dots mark '+trial.vertices.length+' sites in a lowest-cost trial.':''
 }
 for(const id of ['C','D','six','rim','seven','original','refit'])pressed(id,[tag,kind,motion].includes(id))
 pressed('bridges',bridges&&!only);pressed('only',only)
 el('bridges').disabled=only
 el('overview').textContent=only?'Radius '+rad+' · center '+center:'Root '+root+' → center '+center+' · '+(bridges?(tag==='C'?73:72):0)+' bridges'
 const T=[],colors=[],ids=new Set()
 for(let j=0;j<d.T.length;j++){
  const t=d.T[j],bridge=j>=2240
  if(bridge&&(only||!bridges))continue
  const inside=!bridge&&t.every(a=>dist[a]<=rad)
  if(only&&!inside)continue
  T.push(t);colors.push(bridge?[165,135,185]:inside?[40,169,157]:[179,188,189])
  for(const i of t)ids.add(i)
 }
 const P=only?d.P.map((p,i)=>ids.has(i)?p:d.P[center]):d.P
 model={P,T,center:[0,0,0],colors}
 paint()
}
function menu(){
 const set=data[tag].pairs[kind]
 el('pick').replaceChildren(...set.map(([c,r],i)=>new Option((i+1)+'/'+set.length+' · '+r+' → '+c,i)))
 index=0;rad=kind==='seven'?5:4;select()
}
for(const k of ['C','D'])el(k).onclick=()=>{tag=k;menu()}
for(const k of ['six','rim','seven'])el(k).onclick=()=>{kind=k;menu()}
for(const k of ['refit','original'])el(k).onclick=()=>{motion=k;select()}
el('only').onclick=()=>{only=!only;select()}
el('bridges').onclick=()=>{bridges=!bridges;select()}
el('pick').onchange=()=>{index=el('pick').selectedIndex;select()}
function shift(k){index=(index+k+el('pick').length)%el('pick').length;select()}
el('next').onclick=()=>shift(1);el('prev').onclick=()=>shift(-1)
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
el('tree').onclick=()=>{showTree=!showTree;select()}
function jump(){
 const m=location.hash.match(/^#([CD])-(\d+)$/)
 if(!m||+m[2]<1||+m[2]>data[m[1]].pairs.six.length)return
 tag=m[1];kind='six';motion='refit';only=false;showTree=true
 menu();index=+m[2]-1;select()
 el('figure').scrollIntoView({block:'start'})
}
reset();menu();jump()
window.addEventListener('hashchange',jump)
})()
