(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const pressed=(id,on)=>el(id).setAttribute('aria-pressed',String(on))
const green='#0b756b',rust='#b33b20',gold='#d08a23',ink='#26384b',purple='#8763a6'
let alt=false
let mode='pairs',tag='new',sign=1,whole=false,index=0,paths=true
let view,model,drag,frame,items,site,links,assigned,lock,marks
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  if(mode==="patternTab")return diagram()
  const scene=draw(canvas,model,view,null,quick)
  if(!scene)return
  const {px,p}=scene,ctx=canvas.getContext('2d')
  function dot(i,color,r){
   ctx.beginPath();ctx.arc(p[i][0],p[i][1],r*px,0,2*Math.PI)
   ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.6*px;ctx.strokeStyle='#fffaf1';ctx.stroke()
  }
  function line(i,j,color,dash=false){
   ctx.beginPath();ctx.moveTo(...p[i].slice(0,2));ctx.lineTo(...p[j].slice(0,2))
   ctx.setLineDash(dash?[4*px,3*px]:[])
   ctx.lineWidth=4.2*px;ctx.strokeStyle='#fffaf1c9';ctx.stroke()
   ctx.lineWidth=2*px;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([])
  }
  function label(i,text,color){
   const [x,y]=p[i]
   ctx.font='600 '+(canvas.clientWidth<440?11:13)*px+'px system-ui'
   ctx.textAlign='center';ctx.lineWidth=3.5*px;ctx.lineJoin='round';ctx.strokeStyle='#fffbf3'
   const baseline=y+(y<62*px?21:-11)*px
   ctx.fillStyle=color;ctx.strokeText(text,x,baseline);ctx.fillText(text,x,baseline)
  }
  if(lock){
   const [i,j,a,b]=lock.ids
   const end=tag==='old'?p.length-1:lock.tip
   for(const n of lock.ids)line(n,end,ink,tag==='old')
   line(a,i,green);line(i,j,rust);line(j,b,green)
   dot(end,ink,6)
   if(!whole)label(end,tag==='old'?'Trial':lock.tip,ink)
   lock.ids.forEach((v,k)=>{
    dot(v,k<2?rust:green,whole?4:6)
    if(!whole)label(v,v,k<2?'#8e3017':'#005952')
   })
  }else{
   if(whole)for(const [n] of items)dot(n,gold,3)
   if(!whole){
    for(const a of assigned)line(site,a,green)
    line(site,links[0],ink,true)
    dot(links[0],ink,5)
    for(const a of assigned){dot(a,green,5);label(a,a,'#005952')}
   }
   dot(site,rust,7)
   label(site,site,'#882d16')
  }
 })
}
function reset(){
 if(mode==='patternTab'){view={theta:0,phi:0};paint();return}
 view={theta:-.4,phi:.52,zoom:.88,dx:0,dy:0}
 if(!whole){
  // Pick an opening angle with room for the marked vertex labels.
  let best=-1
  for(let a=0;a<16;a++)for(let b=-3;b<=3;b++){
   const v={...view,theta:a*Math.PI/8,phi:b*.43}
   const {p,scale}=project(model,v,canvas.clientWidth,canvas.clientHeight)
   let dist=115
   for(const i of marks)for(const j of marks)if(i!==j)
    dist=Math.min(dist,Math.hypot(p[i][0]-p[j][0],1.6*(p[i][1]-p[j][1])))
   let spread=1
   if(!lock)for(const x of assigned)for(const y of assigned)if(x!==y){
    const [a,b]=sub(p[x],p[site]),[c,d]=sub(p[y],p[site])
    spread=Math.min(spread,1-(a*c+b*d)/Math.max(1,Math.hypot(a,b)*Math.hypot(c,d)))
   }
   const score=Math.min(dist,90)+.32*scale+Math.min(.6,spread)*45
   if(score>best){view=v;best=score}
  }
 }
 paint()
}
function diagram(){
 const {rings,A,E,paths:tree,candidate,high}=data.graph,depth=index+1,live=new Set(alt?candidate:A),extra=new Set(alt?high:[])
 const px=Math.max(2,Math.min(3,devicePixelRatio)),w=canvas.clientWidth,h=canvas.clientHeight
 canvas.width=w*px;canvas.height=h*px
 const ctx=canvas.getContext('2d')
 ctx.scale(px,px);ctx.translate(w/2,h/2+4);ctx.lineCap='round'
 const P=[[0,0]],R=Math.min(.46*w,.394*h)
 let angle=-Math.PI/2-5.5*2*Math.PI/7+view.theta
 for(let k=1;k<=depth;k++){
  const ring=rings[k],arc=2*Math.PI/ring.length
  ring.forEach((n,j)=>{
   const a=angle+j*arc
   P[n]=[R*k/depth*Math.cos(a),R*k/depth*Math.sin(a)]
  })
  angle-=arc/2
 }
 function lines(edges,color,width,test){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
  for(const [i,j] of edges)if(P[i]&&P[j]&&test(i,j)){
   ctx.moveTo(...P[i]);ctx.lineTo(...P[j])
  }
  ctx.stroke()
 }
 lines(E,'#bcc2bc',depth<=4?.85:.45,()=>true)
 lines(E,green,depth<=3?2.8:depth===4?2:1.3,(i,j)=>live.has(i)&&live.has(j))
 if(paths)lines(tree,'#ae6231',depth<=4?1.9:1.1,()=>true)
 if(!alt&&depth===2){
  ctx.beginPath()
  for(const i of [3,4,10])ctx.lineTo(...P[i])
  ctx.closePath();ctx.fillStyle='#edb165aa';ctx.fill()
  lines([[0,1],[0,5],[2,3],[4,10]],'#984016',4,()=>true)
 }
 P.forEach(([x,y],i)=>{
  const on=live.has(i)
  ctx.beginPath();ctx.arc(x,y,i===0?6:on?Math.max(1.6,5.9-depth*.77):Math.max(.6,3-depth*.48),0,2*Math.PI)
  ctx.fillStyle=i===0?rust:extra.has(i)?'#7d4493':on?green:'#879598';ctx.fill()
  if(on){ctx.lineWidth=.75;ctx.strokeStyle='#fff';ctx.stroke()}
 })
 if(!alt&&depth===2){
  ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  for(const i of [1,2,3,4,5,10]){
   const [x,y]=P[i],r=i===10?.83:.7
   ctx.beginPath();ctx.arc(x*r,y*r,i===10?11:9,0,2*Math.PI)
   ctx.fillStyle=i===10?'#9c3f18':'#fffdf5';ctx.fill()
   ctx.fillStyle=i===10?'#fff':'#193c3b';ctx.fillText(i===10?'B₃':i,x*r,y*r)
  }
 }
}
const legend=pairs=>el('tip').innerHTML=pairs.map(([color,name])=>'<span style="--tone:'+color+'">'+name+'</span>').join('')
const cell=(style,top,bottom)=>'<div class="'+style+'"><small>'+top+'</small>'+bottom+'</div>'
function update(recenter=true){
 const d=data[tag],record=d.cases[sign],old=tag==='old'
 const graph=mode==='patternTab',paired=mode==='pairs'
 for(const id of ['pairs','six','patternTab'])pressed(id,mode===id)
 pressed('old',old);pressed('new',!old);pressed('reverse',sign===-1);pressed('all',whole)
 el('all').textContent=whole?'Local view':'Full frame'
 el('all').hidden=graph
 el('switchFrame').hidden=!paired
 el('variant').hidden=!graph
 el('variant').textContent=alt?'Original pattern':'New pattern'
 el('reverse').hidden=paired
 el('reverse').textContent=graph?'Show assigned tree':'Reverse'
 if(graph)pressed('reverse',paths)
 el('slots').className=paired?'pair':graph?'rings':''
 el('hint').textContent=graph?'Drag to turn':'Drag to rotate'
 canvas.setAttribute('aria-label',(graph?'Abstract tiling. Active vertices and the assigned tree.':'Folded unit triangles.')+' Drag or use arrow keys to turn.')
 items=graph?[1,2,3,4,5,6]:paired?data.locks:record.holes
 el('trial').replaceChildren(...items.map((r,k)=>new Option(graph?'Ring '+r+' of 6':paired?r.ids.slice(0,2).join(' + '):'Star '+r[0]+'  ·  '+(k+1)+'/'+items.length,k)))
 el('trial').selectedIndex=index
 lock=paired?items[index]:null
 if(graph){
  const {rings}=data.graph,A=alt?data.graph.candidate:data.graph.A
  const num=rings.map(row=>row.filter(v=>A.includes(v)).length)
  el('overview').textContent=(alt?'Five rules':'Abstract tiling')+'  ·  Ring '+(index+1)
  legend([[rust,'Root'],[green,'Active'],['#879598','Stationary'],...(paths?[['#ae6231','Assigned tree']]:[]),...(alt?[['#7d4493','6+ active neighbors']]:index===1?[['#984016','Forced vertical']]:[])])
  el('score').textContent=num[index+1]+' active of '+rings[index+1].length+' on this ring'
  el('slots').innerHTML=items.map(n=>'<button data-ring="'+n+'" aria-pressed="'+(n===index+1)+'"><small>Ring '+n+'</small>'+num[n]+'</button>').join('')
  for(const b of el('slots').children)b.onclick=()=>{index=+b.dataset.ring-1;update(false)}
  el('detail').textContent='Every active interior site has five active neighbors. All '+[2,5,13,34,89,233][index]+' assigned descendants at this level are stationary.'
  el('comment').textContent='Three rules repeat on the graph. AB gives AABA, AABA gives AABA and BAA, and BAA gives AB and BAA. A has one inward neighbor and B has two. Section 5 proves this pattern cannot be a continuous flex in 3D.'
  if(alt){
   el('detail').textContent='All '+[2,5,13,34,89,233][index]+' assigned descendants stay still. Every active site has a purple site at itself, next door or across an edge of its link in the full pattern.'
   el('comment').innerHTML='The first two rings match the moving sites at 130. Purple sites avoid the anchor obstruction. Seven sites must stop moving on ring three, so the inner motion needs a refit. <a href="#s7">Read the five rules</a>.'
  }else if(index===1){
   el('detail').textContent='The highlighted triangle blocks this motion. The dark orange edges would all have to be parallel to the fixed edge between the two gray sites on ring one.'
   el('comment').innerHTML='Measure height along that fixed edge. Sites 3 and 4 must have equal height. But 4 to B₃ is vertical, so site 3 must be half a unit above or below 4. <a href="#s5">See the contradiction in Section 5</a>.'
  }else{
   el('comment').innerHTML+=' <a href="#lock">Inspect the blocked triangle</a>.'
  }
  if(recenter)view={theta:0,phi:0}
  paint();return
 }
 const colors=[],T=[],visible=new Set(),focus=new Set()
 if(paired){
  const [i,j,a,b]=lock.ids,tip=old?lock.center:d.P[lock.tip]
  site=i;marks=[...lock.ids,old?d.P.length:lock.tip]
  focus.add(i);focus.add(j)
  const gap=(lock.eps/1e8).toFixed(8)
  el('overview').textContent=(old?'Before':'Repaired')+'   ·   '+[a,i,j,b].join(' — ')
  legend([[rust,'Paired stars'],[green,'Outer neighbors'],[ink,old?'Trial tip and radii':'Shared tip '+lock.tip],...(old?[]:[[gold,'New triangles']])])
  el('score').textContent=old?'Movement required > '+gap:'Tip '+lock.tip+'  ·  4 unit edges'
  el('slots').innerHTML=lock.ids.map((n,k)=>cell(k<2?'focus':'used','To '+n,Math.hypot(...sub(d.P[n],tip)).toFixed(5))).join('')
  el('detail').textContent=old?'Distances to the trial tip from Paper 20. Even the best center misses unit distance by more than '+gap+'.':'The same tip closes both stars. Each now has seven triangles. Select Before to inspect the old obstruction.'
  el('comment').textContent='The two orders reach this tip through '+i+' and '+j+'. Both pairs were repaired together. A third tip at 2254 closes star 2161, bringing level six to 205 of 233.'
 }else{
  const [id,m,row]=items[index]
  site=id;links=row;assigned=row.slice(3,3+m).filter(i=>i!==null)
  marks=[site,links[0],...assigned];focus.add(site)
  el('overview').textContent='D130 refit   ·   '+(sign===1?'Positive':'Reverse')+' order'
  legend([[rust,'Star '+site],[ink,'Incoming'],[green,'Assigned child'],...(whole?[[gold,'Missing slots']]:[]),[purple,'Bridges']])
  el('score').textContent='205 of 233 at level six'
  el('slots').innerHTML=row.map((v,k)=>cell(k>=3&&k<3+m?(v===null?'empty':'used'):'','Slot '+k,v??'—')).join('')
  const n=m-assigned.length
  el('detail').textContent='From '+row[0]+'. '+n+' of '+m+' assigned slots missing.'
  el('comment').textContent='28 slots are missing at 19 parents in this direction. Reverse the order to see which parents change. Switch to the full frame to locate all 19.'
 }
 d.T.forEach((tri,k)=>{
  if(!whole&&!tri.some(i=>focus.has(i)))return
  tri.forEach(i=>visible.add(i));T.push(tri)
  colors.push(k>=3034?[230,153,54]:paired&&tri.includes(site)?[67,155,148]:k>=2240&&k<2906||k>=2925&&k<2935?[158,136,183]:k>=2906?[107,150,174]:[177,193,201])
 })
 const P=d.P.map((p,i)=>whole||visible.has(i)?p:d.P[site])
 if(lock&&old)P.push(lock.center)
 model={P,T,colors,center:[0,0,0]}
 if(recenter)reset()
 else paint()
}
function choose(next){
 alt=false;mode=next;tag='new';index=mode==='patternTab'?3:0;whole=false;sign=1;paths=true;update()
}
for(const id of ['pairs','six','patternTab'])el(id).onclick=()=>choose(id)
for(const id of ['old','new'])el(id).onclick=()=>{tag=id;update()}
el('variant').onclick=()=>{alt=!alt;update(false)}
el('reverse').onclick=()=>{
 if(mode==='patternTab'){paths=!paths;update(false);return}
 sign=-sign
 const next=data[tag].cases[sign].holes
 index=Math.max(0,next.findIndex(r=>r[0]===site));update(!whole)
}
el('prev').onclick=()=>{index=(index+items.length-1)%items.length;update(!whole&&mode!=='patternTab')}
el('next').onclick=()=>{index=(index+1)%items.length;update(!whole&&mode!=='patternTab')}
el('trial').onchange=e=>{index=e.target.selectedIndex;update(!whole&&mode!=='patternTab')}
el('reset').onclick=reset
el('all').onclick=()=>{whole=!whole;update()}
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
function jump(){
 const target={'#candidate':'patternTab','#lock':'patternTab','#pattern':'patternTab','#sixth':'six','#figure':'pairs'}[location.hash]
 if(!target)return
 choose(target)
 if(location.hash==='#candidate'){alt=true;index=3;update()}
 if(location.hash==='#lock'){index=1;paths=false;update()}
 el('figure').scrollIntoView({block:'start'})
}
update();jump()
window.addEventListener('hashchange',jump)
})()
