(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent),canvas=el('sheet')
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
const names=['C87','C257','D287','D611'],full=[2,5]
while(full.length<11)full.push(3*full.at(-1)-full.at(-2))
let name='C87',depth=4,bridges=true,flat=false,only=false,tree=true
let view,drag,frame,model,trial,sheet
function reset(){view={theta:-.4,phi:.52,zoom:.94,dx:0,dy:-.015};paint()}
function paint(quick=false){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  if(!model)return
  const fixed={theta:0,phi:-Math.PI/2,zoom:.89,dx:0,dy:0}
  const scene=draw(canvas,model,flat?fixed:view,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  function dot(i,color,r){
   const [x,y]=scene.p[i]
   ctx.beginPath();ctx.arc(x,y,r*px,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=(r>3?1.5:.6)*px;ctx.stroke()
  }
  if(!only&&tree){
   const sites=trial.levels[depth-1]
   ctx.beginPath()
   for(const level of trial.levels.slice(0,depth))for(const [i,p] of level){
    ctx.moveTo(scene.p[p][0],scene.p[p][1]);ctx.lineTo(scene.p[i][0],scene.p[i][1])
   }
   const width=depth>6?.7:1.7
   ctx.strokeStyle='#fffff3bd';ctx.lineWidth=(width+1.7)*px;ctx.stroke()
   ctx.strokeStyle='#15565ddd';ctx.lineWidth=width*px;ctx.stroke()
   const rad=Math.min(flat?4.5:5.5,32/Math.sqrt(sites.length))
   for(const [i] of sites)dot(i,trial.W[i]?'#ea8817':'#167769',rad)
  }
  dot(trial.r,'#b94717',7)
 })
}
function score(){
 const n=+el('mix').value
 const ratio=n===-25?0:10**n
 el('value').textContent=ratio===0?'Off':n===0?'1':'10^'+n
 const factor=ratio*Math.hypot(...trial.W[trial.r])/Math.hypot(...sheet.U[trial.r])
 const speed=i=>Math.hypot(...sheet.U[i].map((a,k)=>a*factor+(trial.W[i]?.[k]??0)))
 const root=speed(trial.r),subtree=new Map()
 for(let l=depth-1;l>=0;l--)for(const [i,p] of trial.levels[l]){
  const best=Math.max(subtree.get(i)||0,Math.min(1,speed(i)/root)**.25)
  subtree.set(p,(subtree.get(p)||0)+best)
 }
 const cost=subtree.get(trial.r)
 el('effect').classList.toggle('fail',cost>=1.0001)
 el('effect').textContent='Largest nonroot antichain score through level '+depth+' is '+(cost===0?'0':cost.toPrecision(5))+'. The cutoff is 1.0001.'
}
function select(){
 sheet=data[name[0]];trial=sheet.trials[name]
 const row=trial.levels[depth-1],missing=full[depth-1]-row.length,live=row.filter(([i])=>trial.W[i]).length
 for(const id of names)pressed(id,id===name)
 pressed('flat',flat);pressed('fold',!flat);pressed('tree',tree&&!only)
 pressed('only',only);pressed('bridges',bridges&&!flat)
 el('bridges').disabled=flat;el('tree').disabled=only
 el('hint').hidden=flat;canvas.style.cursor=flat?'default':'grab'
 el('overview').textContent='Root '+trial.r+' · '+Object.keys(trial.W).length+' moving vertices in frame'
 el('score').textContent='Level '+depth+' · '+row.length+' of '+full[depth-1]+' sites'
 el('progress').textContent=missing?missing+' missing':'Complete level'
 const matrix=el('matrix');matrix.replaceChildren()
 for(const [l,a] of trial.levels.entries()){
  const b=document.createElement('button')
  b.onclick=()=>{depth=l+1;select();matrix.children[l].focus({preventScroll:true})}
  b.setAttribute('aria-pressed',String(depth===l+1))
  b.setAttribute('aria-label','Depth '+(l+1)+', '+a.length+' of '+full[l]+' sites reached')
  b.innerHTML='L'+(l+1)+'<i><b style="width:'+100*a.length/full[l]+'%"></b></i><small>'+a.length+'</small>'
  matrix.append(b)
 }
 const prefix=trial.levels.slice(0,depth).flat()
 el('detail').textContent=(row.length-live)+' fixed and '+live+' moving on this level. Across all reached levels through '+depth+', '+prefix.filter(([i])=>!trial.W[i]).length+' of '+prefix.length+' descendants stay fixed.'
 const T=[],colors=[],ids=new Set()
 for(const [j,t] of sheet.T.entries()){
  const bridge=j>=2240,active=t.some(i=>trial.W[i])
  if(bridge&&(!bridges||flat)||only&&!active)continue
  T.push(t)
  colors.push(bridge?(active?[200,120,148]:[157,131,184]):active?[238,159,82]:[189,199,198])
  for(const i of t)ids.add(i)
 }
 const base=flat?data.map:sheet.P
 const P=only?base.map((p,i)=>ids.has(i)?p:base[trial.r]):base
 model={T,P,center:[0,0,0],colors}
 score();paint()
}
function change(k){name=k;depth=4;only=false;tree=true;select()}
for(const k of names)el(k).onclick=()=>change(k)
el('mix').oninput=score
el('flat').onclick=()=>{flat=true;select()}
el('fold').onclick=()=>{flat=false;select()}
el('only').onclick=()=>{only=!only;select()}
el('bridges').onclick=()=>{bridges=!bridges;select()}
el('tree').onclick=()=>{tree=!tree;select()}
el('reset').onclick=()=>{flat=false;bridges=true;el('mix').value=-25;reset();change(name)}
canvas.onpointerdown=e=>{if(flat)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.theta,view.phi]}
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
 const m=location.hash.slice(1)
 if(!names.includes(m))return
 change(m)
 el('figure').scrollIntoView({block:'start'})
}
reset();select();jump()
window.addEventListener('hashchange',jump)
})()
