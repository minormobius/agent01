(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
const full=[1,2,5,13,34,89,233,610]
let tag,index,depth,view,drag,frame,model,trial,sheet
let bridges=true,only=true,sign=1
let paths,targets,sites,walking=false,steps=[]
const legend=el('tip').innerHTML
function reset(){view={theta:-.4,phi:.52,zoom:.9,dx:0,dy:-.012};paint()}
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  if(!model)return
  const camera=canvas.clientWidth<440?{...view,zoom:.8,dy:0}:view
  const scene=draw(canvas,model,camera,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  function dot(i,color,r){
   const [x,y]=scene.p[i]
   ctx.beginPath();ctx.arc(x,y,r*px,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=(r>3?1.5:.6)*px;ctx.stroke()
  }
  function route(list,color,width){
   ctx.beginPath()
   for(const {path} of list){
    const [x,y]=scene.p[path[0]]
    ctx.moveTo(x,y)
    for(const i of path.slice(1))ctx.lineTo(scene.p[i][0],scene.p[i][1])
   }
   ctx.lineCap=ctx.lineJoin='round'
   ctx.strokeStyle='#fffff3c0';ctx.lineWidth=(width+1.85)*px;ctx.stroke()
   ctx.strokeStyle=color;ctx.lineWidth=width*px;ctx.stroke()
  }
  if(walking){
   route([paths[0]],'#5f4a7a',2.5)
   route([paths[1]],'#087973',steps.at(-1)===0?4.4:2.6)
   route([paths[2]],'#97511d',steps.at(-1)===1?4.4:2.6)
   dot(paths[0].path.at(-1),'#e79012',7)
  }else if(!only||!targets.length){
   route(sites,'#0c5f62c0',sites.length>80?.8:1.6)
   for(const {id} of sites)dot(id,'#087b73',Math.min(5,35/Math.sqrt(sites.length)))
  }
  if(!walking&&targets.length){
   route(targets,'#99500e',targets.length<8?3:1.9)
   for(const {id,path} of targets){
    if(only&&targets.length<8)for(const j of path.slice(1,-1))dot(j,'#087b73',3.8)
    dot(id,'#e79012',targets.length<8?7:4.8)
   }
  }
  dot(trial.r,'#b33a18',7)
 })
}
function grow(){
 const rows=[[{id:trial.r,p:trial.p,n:2,path:[trial.r]}]]
 for(let h=1;h<=7;h++){
  const row=[]
  for(const {id,p,n,path} of rows[h-1]){
   if(!bridges&&id>=617)continue
   const link=sheet.L[id],k=link.indexOf(p)
   for(let a=0;a<n;a++){
    const child=link[(k+sign*(3+a)+7)%7]
    if(child!==null)row.push({id:child,p:id,n:a===n-1?2:3,path:[...path,child]})
   }
  }
  rows.push(row)
 }
 return rows
}
function showWalk(){
 const [[prefix,a,b],letters]=data.routes[sign],end=prefix.at(-1),m=steps.length
 paths=[{path:[130,...prefix]},{path:[end,...a]},{path:[end,...b]}]
 const depth=steps.reduce((d,i)=>d+(i?b:a).length,prefix.length)
 el('tip').innerHTML='<span style="--tone:#b33a18">Root 130</span><span style="--tone:#e79012">Return site '+end+'</span><span style="--tone:#5f4a7a">First five steps</span><span style="--tone:#8961a6">Bridge faces</span>'
 el('score').textContent='Unwrapped · depth '+depth
 el('position').textContent='Copy of site '+end+' · '+m+' return'+(m===1?'':'s')
 el('back').disabled=!m
 for(const [i,id] of ['left','right'].entries())el(id).textContent='Bridge '+letters[i]+' · '+[a,b][i].length+' steps'
 el('word').textContent=m?'Path through cuts · '+steps.map(i=>letters[i]).join(' → '):'At the first copy. Choose either bridge to continue.'
 el('detail').innerHTML='<strong>'+(m<32?2**m:'2^'+m)+' distinct '+(m?'copies':'copy')+'</strong> within '+(5+Math.max(a.length,b.length)*m)+' steps by these routes. Both return to the same label on a new copy. The drawing projects them onto the finite frame.'
 el('effect').textContent='Every reached descendant stays fixed in the lifted flex. The injective sheet has vanishing relative gaps at each fixed depth. Missing children remain open.'
}
function select(){
 for(const id of ['walk','matrix'])el(id).hidden=(id==='walk')!==walking
 el('tip').innerHTML=legend
 pressed('open',walking)
 const {r,p,h,groups,cost,lift}=trial,rows=grow()
 const special=tag==='D'&&r===130&&p===573
 const example=special&&depth===5
 const ids=groups.flatMap(([g])=>g)
 const focus=new Set(example?[1965,1966]:depth===h?ids:[])
 sites=rows[depth]
 targets=sites.filter(({id})=>focus.has(id))
 paths=(only&&targets.length?targets:sites)

 pressed('C',tag==='C');pressed('D',tag==='D')
 pressed('reverse',sign<0);pressed('bridges',bridges&&!walking);pressed('disk',!bridges)
 pressed('only',only);pressed('all',!only)
 el('overview').textContent=tag+r+' · slot '+p+' · '+(sign>0?'positive':'reverse')+' · '+(index+1)+' / '+sheet.cases.length
 el('legend').textContent=example?'Moving sites':'Certificate sites'
 el('score').textContent='Level '+depth+' · '+sites.length+' of '+full[depth]+' sites'
 const matrix=el('matrix')
 matrix.replaceChildren()
 for(let k=1;k<=7;k++){
  const b=document.createElement('button'),count=rows[k].length
  b.onclick=()=>{depth=k;select();matrix.children[k-1].focus({preventScroll:true})}
  b.setAttribute('aria-pressed',String(depth===k))
  b.setAttribute('aria-label','Level '+k+', '+count+' of '+full[k]+' sites reached'+(h===k?', certified level':''))
  if(k===h)b.classList.add('proved')
  b.innerHTML='L'+k+'<i><b style="width:'+100*count/full[k]+'%"></b></i><small>'+count+'</small>'
  matrix.append(b)
 }
 const detail=el('detail')
 const missing=ids.filter(i=>!rows[h].some(t=>t.id===i)).length
 const first=rows[h].find(t=>ids.includes(t.id))
 if(example){
  detail.innerHTML=bridges?'<strong>Flex cost 2.</strong> Sites 1965 and 1966 move over 142 and 157 times as fast as the root. Each contributes the full unit.':'<strong>Flex cost 0.</strong> Every reached descendant is fixed. Follow the bridges to include two moving children.'
 }else if(depth===h&&!missing){
  detail.innerHTML='<strong>Lower bound '+(cost/1e8).toFixed(8)+'</strong> for every motion in Theorem 1. The cutoff is 1.0001. '+(ids.length<=5?'Sites '+ids.join(', '):ids.length+' sites')+' in '+groups.length+' groups suffice.'
  const table=document.createElement('details')
  table.innerHTML='<summary>Groups and first path</summary>'+groups.map(([g,q],i)=>'<div>Group '+(i+1)+' · q = '+q/1e9+' · sites '+g.join(', ')+'</div>').join('')+'<div>'+first.path.join(' → ')+'</div>'
  detail.append(table)
 }else if(depth===h){
  detail.textContent='The disk rule omits '+missing+' of '+ids.length+' certificate sites. Follow bridges for the full bound. An incomplete test does not show that a motion exists.'
 }else{
  detail.textContent=(full[depth]-sites.length?full[depth]-sites.length+' slots are missing. ':'This level is complete. ')+(special&&depth<5?'The D130 flex fixes this entire level. ':'')+'The certificate uses level '+h+', marked in gold.'
 }
 el('effect').textContent=special?'D130 escapes on the cover. The moving patch and the assigned paths reach different copies of the strip.':lift.length?'Separate lifts still open · '+lift.map(x=>x==='cycle'?'a loop changes copies':'a target is on another copy').join(' and ')+'.':'The certificate also works when different lifts move independently.'
 if(walking)showWalk()
 const active=new Set([r,...paths.flatMap(({path})=>path)])
 const T=[],colors=[],included=new Set()
 for(const [j,t] of sheet.T.entries()){
  const bridge=j>=2240
  if(bridge&&!bridges||only&&!t.some(i=>active.has(i)))continue
  T.push(t)
  colors.push(bridge?[168,139,193]:[185,201,197])
  for(const i of t)included.add(i)
 }
 const P=sheet.P.map((point,i)=>included.has(i)?point:sheet.P[r])
 model={T,P,center:[0,0,0],colors}
 paint()
}
function change(k){
 walking=false;steps=[]
 index=(k+sheet.cases.length)%sheet.cases.length
 el('trial').selectedIndex=index
 trial=sheet.cases[index];depth=trial.h
 select()
}
function choose(name,k=0){
 tag=name;sheet=data[tag]
 el('trial').replaceChildren(...sheet.cases.map(({r,p,h},i)=>new Option(tag+r+' · slot '+p+' · L'+h,i)))
 change(k)
}
for(const id of ['C','D'])el(id).onclick=()=>choose(id)
el('trial').onchange=e=>change(e.target.selectedIndex)
el('next').onclick=()=>change(index+1)
el('prev').onclick=()=>change(index-1)
el('reverse').onclick=()=>{steps=[];sign=-sign;select()}
el('only').onclick=()=>{only=true;select()}
el('all').onclick=()=>{only=false;select()}
el('bridges').onclick=()=>{walking=false;bridges=true;select()}
el('disk').onclick=()=>{walking=false;bridges=false;select()}
el('reset').onclick=()=>{only=true;bridges=true;sign=1;reset();change(index)}
el('five').onclick=()=>{only=true;bridges=true;choose('D');depth=5;select()}
el('cert').onclick=()=>{bridges=true;change(index)}
function unwrap(){
 only=true;bridges=true;choose('D')
 walking=true;select()
}
el('open').onclick=el('unwrap').onclick=unwrap
el('left').onclick=()=>{steps.push(0);select()}
el('right').onclick=()=>{steps.push(1);select()}
el('back').onclick=()=>{steps.pop();select()}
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
 if(location.hash==='#escape'){
  sign=1;unwrap()
  el('figure').scrollIntoView({block:'start'})
  return
 }
 const m=location.hash.match(/^#([CD])(\d+)(?:-(\d+))?$/)
 if(!m)return
 const k=data[m[1]].cases.findIndex(t=>t.r===+m[2]&&(!m[3]||t.p===+m[3]))
 if(k===-1)return
 bridges=true;only=true;sign=1
 choose(m[1],k)
 el('figure').scrollIntoView({block:'start'})
}
reset();choose('D');jump()
window.addEventListener('hashchange',jump)
})()
