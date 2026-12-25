(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent), canvas=el('sheet')
let name='wide',metric=0,which=0,outer=true,view,model,drag,renderId
const states={d12:[.44,-.77],d49:[1.55,.51],d24:[.42,-.55],wide:[.42,-.55]}
const pressed=(id,flag)=>el(id).setAttribute('aria-pressed',String(flag))
function paint(quick=false){
 cancelAnimationFrame(renderId)
 renderId=requestAnimationFrame(()=>{
  const scene=draw(canvas,model,view,null,quick)
  if(!scene)return
  const ctx=canvas.getContext('2d'),px=scene.px
  const [x,y]=scene.p[model.ring[which]]
  ctx.beginPath();ctx.arc(x,y,6.2*px,0,Math.PI*2)
  ctx.fillStyle='#cb4a17';ctx.fill()
  ctx.strokeStyle='#fff9ec';ctx.lineWidth=1.9*px;ctx.stroke()
 })
}
function reset(){
 const [theta,phi]=states[name]
 view={theta,phi,zoom:.96,dx:0,dy:0};paint()
}
function choose(key){
 name=key
 for(const id in data)pressed(id,id===key)
 const d=data[name],four=d.P.length>85
 const count=outer?d.T.length:four?112:35
 const colors=d.T.map((f,i)=>i<7?[230,157,87]:i<35?[40,156,149]:i<112&&four?[67,117,143]:[159,170,170])
 model={...d,P:d.P.slice(0,outer?d.P.length:four?85:29),T:d.T.slice(0,count),colors,center:[0,0,0]}
 el('size').textContent=(four?'4 rings':'3 rings')+' · '+count+' faces shown'
 pressed('skin',outer)
 reset();update()
}
function update(){
 const ratios=model.ratios[metric]
 const s=Number(el('power').value)/10000
 const terms=ratios.map(q=>Math.min(1,q)**s)
 const score=terms.reduce((a,b)=>a+b,0)
 const fmt=x=>x<.001||x>1000?x.toExponential(2):Number(x.toPrecision(4)).toString()
 pressed('proj',metric===0);pressed('eucl',metric===1)
 el('powerVal').textContent=s.toFixed(4)
 el('score').textContent=score.toFixed(4)+' / 9.6'
 for(let i=0;i<21;i++){
  const button=el('v'+i)
  const label='Vertex '+model.ring[i]+' · ratio '+fmt(ratios[i])+' · term '+terms[i].toFixed(4)
  button.title=label;button.setAttribute('aria-label',label)
  button.firstChild.style.height=(terms[i]*100)+'%'
  pressed('v'+i,i===which)
 }
 el('value').textContent='Vertex '+model.ring[which]+' · ratio '+fmt(ratios[which])
 el('estimate').textContent='Term '+terms[which].toFixed(4)
 let l=0,r=1
 for(let i=0;i<42;i++){
  const m=(l+r)/2
  if(ratios.reduce((z,x)=>z+Math.min(1,x)**m,0)>9.6)l=m
  else r=m
 }
 el('comment').textContent=(score<=9.6?'This motion clears the test. ':'This motion is above the cutoff. ')+'Its score reaches 9.6 at a power of about '+r.toFixed(5)+'. This is a threshold for the selected motion only.'
 paint()
}
for(let i=0;i<21;i++){
 const b=document.createElement('button')
 b.id='v'+i;b.innerHTML='<span class="bar13"></span>'
 b.onclick=()=>{which=i;update()}
 el('bars').append(b)
}
for(const key in data)el(key).onclick=()=>choose(key)
el('home').onclick=reset
el('skin').onclick=()=>{outer=!outer;choose(name)}
el('proj').onclick=()=>{metric=0;update()}
el('eucl').onclick=()=>{metric=1;update()}
el('power').oninput=update
el('quarter').onclick=()=>{el('power').value='2500';update()}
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
choose(name)
})()
