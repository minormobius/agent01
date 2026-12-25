(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const sets=JSON.parse(el('data').textContent), canvas=el('sheet')
const limits=[0,7-Math.sqrt(5),6*Math.sqrt(5)-4,92-34*Math.sqrt(5),31]
let metric=0,which=0,show=true,skin=true,view,model,drag,renderId
let fixed=false,data,ring,radius=3
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
function paint(quick=false){
 cancelAnimationFrame(renderId)
 renderId=requestAnimationFrame(()=>{
  const scene=draw(canvas,model,view,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  function dot(i,color,r){
   const [x,y]=scene.p[i]
   ctx.beginPath();ctx.arc(x,y,r*px,0,Math.PI*2)
   ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle='#fff9ec';ctx.lineWidth=1.4*px;ctx.stroke()
  }
  if(show&&radius===4){
   for(const [outer,inner] of Object.entries(data.rays)){
    const [x,y]=scene.p[outer], [u,v]=scene.p[inner]
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
    ctx.strokeStyle='#fffaf1';ctx.lineWidth=4*px;ctx.stroke()
    ctx.strokeStyle=ring[which]===Number(outer)?'#db4813':'#693778';ctx.lineWidth=2*px;ctx.stroke()
   }
  }
  if(show)for(const i of ring)dot(i,data.rays[i]?'#693778':data.slow.includes(i)?'#b17b1f':'#19588c',radius===4?3:3.8)
  if(show)dot(ring[which],'#db4813',6.1)
 })
}
function reset(){
 view={theta:.48,phi:-.53,zoom:.96,dx:0,dy:0};paint()
}
function mesh(){
 const count=skin?315:112
 const colors=data.T.map((f,i)=>i<7?[229,140,62]:i<35?[43,159,148]:i<112?[65,117,143]:[161,177,173])
 model={P:data.P.slice(0,skin?232:85),T:data.T.slice(0,count),colors,center:[0,0,0]}
 el('size').textContent=model.P.length+' vertices · '+count+' faces'
 pressed('skin',skin)
 paint()
}
function choose(n){
 radius=n
 data=sets[Number(fixed)]
 ring=data.rings[n-1]
 which=ring.findIndex(v=>!data.slow.includes(v))
 el('proj').disabled=el('skin').disabled=n===4
 if(n===4){
  metric=1;skin=true
  if(!fixed)which=ring.findIndex(v=>data.rays[v])
 }
 for(let i=1;i<=4;i++)pressed('r'+i,i===n)
 pressed('family',!fixed);pressed('fixed',fixed)
 el('mix').min=fixed?'11':'50'
 const bars=el('bars')
 bars.replaceChildren()
 bars.classList.toggle('outer',n===4)
 bars.style.gridTemplateColumns='repeat('+ring.length+',minmax(0,1fr))'
 for(let i=0;i<ring.length;i++){
  const b=document.createElement('button')
  b.id='v'+i;b.innerHTML='<span class="bar13"></span>'
  if(data.slow.includes(ring[i]))b.className='slow'
  if(data.rays[ring[i]])b.className='forced'
  b.onclick=()=>{which=i;show=true;pressed('dots',true);update()}
  bars.append(b)
 }
 mesh()
 update()
}
function ratiosFor(k){
 const q=10**-k
 const values=data.basis.map(([v,w])=>{
  const z=v.map((a,i)=>a+q*w[i])
  return metric===0?Math.abs(z[0]):Math.hypot(...z.slice(1))
 })
 return ring.map(i=>values[i]/values[0])
}
const power=()=>Number(el('power').value)/1000
const termsFor=k=>ratiosFor(k).map(x=>Math.min(1,x)**power())
const sum=s=>s.reduce((a,b)=>a+b,0)
function update(){
 const limit=limits[radius],k=Number(el('mix').value)
 const ratios=ratiosFor(k),terms=termsFor(k),score=sum(terms)
 const fmt=x=>x<.001||x>1000?x.toExponential(2):Number(x.toPrecision(4)).toString()
 pressed('proj',metric===0);pressed('eucl',metric===1)
 el('powerVal').textContent=power().toFixed(3)
 el('mixVal').innerHTML='10<sup>−'+k+'</sup>'
 el('mix').setAttribute('aria-valuetext','10 to the negative '+k)
 el('score').textContent=score.toFixed(4)+' / '+limit.toFixed(4)
 for(let i=0;i<ring.length;i++){
  const button=el('v'+i)
  const label='Vertex '+ring[i]+' · ratio '+fmt(ratios[i])+' · term '+terms[i].toFixed(4)
  button.title=label;button.setAttribute('aria-label',label)
  button.firstChild.style.height=(terms[i]*100)+'%'
  pressed('v'+i,i===which)
 }
 const j=ring[which]
 el('value').textContent=(data.rays[j]?'Edge '+data.rays[j]+' → '+j:'Vertex '+j)+' · ratio '+fmt(ratios[which])
 el('estimate').textContent='Term '+terms[which].toFixed(4)
 const fast=ring.filter(v=>!data.slow.includes(v)).length
 const ceiling=fast+(ring.length-fast)*10**((fixed?4-k:8-k)*power())
 const claim=ceiling<limit?'The proved upper bound is below this cutoff.':
   fixed&&radius===3?'Every one-sided motion on this disk scores at least 18.':
   'Move the scale right to reduce the slow terms.'
 el('comment').textContent=fast+' of '+ring.length+' sites contribute 1 each. '+claim
 if(radius===4)el('comment').textContent=fixed?
  'The outer stars are incomplete. Only Euclidean gaps are available. The counting ceiling of 31 may admit improvement.':
  '39 outer vertices are forced above the central speed for every one-sided tangent, already 8 more than the counting ceiling.'
 paint()
}
for(let j=1;j<=4;j++)el('r'+j).onclick=()=>choose(j)
el('family').onclick=()=>{fixed=false;choose(radius)}
el('fixed').onclick=()=>{fixed=true;choose(radius)}
el('skin').onclick=()=>{skin=!skin;mesh()}
el('home').onclick=reset
el('dots').onclick=()=>{show=!show;pressed('dots',show);paint()}
el('proj').onclick=()=>{metric=0;update()}
el('eucl').onclick=()=>{metric=1;update()}
el('power').oninput=el('mix').oninput=update
el('quarter').onclick=()=>{el('power').value='250';update()}
el('pass').onclick=()=>{el('mix').value=el('mix').max;update()}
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
reset();choose(3)
})()
