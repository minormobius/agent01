(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const pressed=(id,on)=>el(id).setAttribute('aria-pressed',String(on))
const green='#0b756b',rust='#b33b20',gold='#d08a23',ink='#26384b',purple='#8763a6'
let mode='five',tag='new',sign=1,whole=false,index=1
let view,model,drag,frame,items,site,links,assigned,lock,marks
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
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
   ctx.fillStyle=color;ctx.strokeText(text,x,y-11*px);ctx.fillText(text,x,y-11*px)
  }
  if(lock){
   const [i,j,a,b]=lock.ids
   for(const n of lock.ids)line(n,p.length-1,ink,true)
   line(a,i,green);line(i,j,rust);line(j,b,green)
   dot(p.length-1,ink,5)
   lock.ids.forEach((v,k)=>{
    dot(v,k<2?rust:green,whole?4:6)
    if(!whole)label(v,v,k<2?'#8e3017':'#005952')
   })
  }else{
   if(whole)for(const [n] of items)dot(n,mode==='five'?green:gold,3)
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
function update(recenter=true){
 const d=data[tag],record=d.cases[sign],old=tag==='old'
 const five=mode==='five',six=mode==='six',paired=mode==='pairs'
 for(const id of ['five','six','pairs'])pressed(id,mode===id)
 pressed('old',old);pressed('new',!old);pressed('reverse',sign===-1);pressed('all',whole)
 el('all').textContent=whole?'Local view':'Full frame'
 el('switchFrame').hidden=!five
 el('reverse').hidden=paired
 el('slots').className=paired?'pair':''
 const colors=[],T=[],visible=new Set()
 const legend=pairs=>el('tip').innerHTML=pairs.map(([color,name])=>'<span style="--tone:'+color+'">'+name+'</span>').join('')
 const cell=(style,top,bottom)=>'<div class="'+style+'"><small>'+top+'</small>'+bottom+'</div>'
 items=paired?data.locks:five?record.heads:record.holes
 el('trial').replaceChildren(...items.map((r,k)=>new Option(paired?r.ids.slice(0,2).join(' + '):'Star '+r[0]+'  ·  '+(k+1)+'/'+items.length,k)))
 el('trial').selectedIndex=index
 lock=paired?items[index]:null
 const focus=new Set()
 if(paired){
  const [i,j,a,b]=lock.ids
  site=i;marks=[...lock.ids,d.P.length]
  focus.add(i);focus.add(j)
  const gap=(lock.eps/1e8).toFixed(8)
  el('overview').textContent='Rim   '+[a,i,j,b].join(' — ')
  legend([[rust,'Paired stars'],[green,'Outer neighbors'],[ink,'Trial tip and radii']])
  el('score').textContent='Required movement > '+gap
  el('slots').innerHTML=lock.ids.map((n,k)=>cell(k<2?'focus':'used','To '+n,Math.hypot(...sub(d.P[n],lock.center)).toFixed(5))).join('')
  el('detail').textContent='Distances from the trial tip. A shared tip needs four unit distances. The best maximum error lies between '+gap+' and '+((lock.eps+1)/1e8).toFixed(8)+'.'
  el('comment').textContent='The two end chords measure '+[i,j].map(n=>(data.chords[n]/1e8).toFixed(5)).join(' and ')+'. '+(index?'Both pass the √3 test. Only the shared tip reveals the obstruction.':'Both exceed √3. The shared tip gives a stronger lower bound on the movement needed.')
 }else{
  const [id,m,row]=items[index]
  site=id;links=row
  assigned=row.slice(3,3+m).filter(i=>i!==null)
  marks=[site,links[0],...assigned]
  if(five)for(const [n] of items)focus.add(n)
  else focus.add(site)
  el('overview').textContent=(old?'Original D':'D130 refit')+'   ·   '+(sign===1?'Positive':'Reverse')+' order'
  legend([[rust,'Star '+site],[ink,'Incoming'],[green,'Assigned child'],...(five?[[gold,'Bridge 49']]:whole?[[gold,'Missing slots']]:[]),[purple,'Other bridges']])
  el('score').textContent=five?record.levels[5]+' of 89 at level five':'202 of 233 at level six'
  el('slots').innerHTML=row.map((v,k)=>cell(k>=3&&k<3+m?(v===null?'empty':'used'):'','Slot '+k,v??'—')).join('')
  const n=m-assigned.length
  el('detail').textContent='Type '+(m===2?'B':'A')+' from '+row[0]+'. '+(n?n+' of '+m+' assigned slots missing.':'All '+m+' assigned slots filled.')+
   (data.chords[id]&&!five?' End chord '+(data.chords[id]/1e8).toFixed(5)+(data.chords[id]>Math.sqrt(3)*1e8?' exceeds √3.':' passes the √3 test.'):'')
  el('comment').textContent=five?(old?'Bridge 49 starts on 1524–1525. Its moving vertices take two fifth-level places. Eleven more places are empty.':'Bridge 49 now starts on 2167–2168. All five stars close, and all 143 descendants through level five stay fixed as 130 moves.'):'31 slots are missing at 22 parents in this direction. Reverse the order to see which parents change. The union contains 28 parents.'
 }
 d.T.forEach((tri,k)=>{
  const bridge=old?(k>=2676&&k<2686):(k>=2925&&k<2935)
  const fan=tri.some(i=>focus.has(i)),selected=tri.includes(site)
  const cap=!old&&k>=2906&&k<2925,added=!old&&k>=2935
  if(!whole&&!fan&&!(five&&(bridge||cap)))return
  tri.forEach(i=>visible.add(i))
  T.push(tri)
  colors.push(bridge?[229,150,51]:cap||added?[47,171,151]:k>=2240?[157,130,183]:selected?[107,144,175]:[176,193,201])
 })
 const P=d.P.map((p,i)=>whole||visible.has(i)?p:d.P[site])
 if(lock)P.push(lock.center)
 model={P,T,colors,center:[0,0,0]}
 if(recenter)reset()
 else paint()
}
function choose(next){
 mode=next;tag='new';index=mode==='five'?1:0;whole=false;sign=1
 update()
}
for(const id of ['five','six','pairs'])el(id).onclick=()=>choose(id)
for(const id of ['old','new'])el(id).onclick=()=>{tag=id;update()}
el('reverse').onclick=()=>{
 sign=-sign
 const next=data[tag].cases[sign][mode==='five'?'heads':'holes']
 index=Math.max(0,next.findIndex(r=>r[0]===site))
 update(!whole)
}
el('prev').onclick=()=>{index=(index+items.length-1)%items.length;update(!whole)}
el('next').onclick=()=>{index=(index+1)%items.length;update(!whole)}
el('trial').onchange=e=>{index=e.target.selectedIndex;update(!whole)}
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
 const target={'#locks':'pairs','#sixth':'six','#figure':'five'}[location.hash]
 if(!target)return
 choose(target)
 el('figure').scrollIntoView({block:'start'})
}
update();jump()
window.addEventListener('hashchange',jump)
})()
