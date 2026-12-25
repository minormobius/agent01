(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const data=JSON.parse(el('data').textContent), canvas=el('sheet')
const limit=6*Math.sqrt(5)-4
let rings=5,metric=0,which=0,show=true,view,model,drag,renderId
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
  if(show)for(const i of data.ring)dot(i,data.slow.includes(i)?'#b17b1f':'#19588c',3.8)
  dot(data.ring[which],'#db4813',6.1)
 })
}
function reset(){
 view={theta:.48,phi:-.53,zoom:.96,dx:0,dy:0};paint()
}
function choose(n){
 rings=n
 for(let i=2;i<=5;i++)pressed('r'+i,i===n)
 const count=[35,112,315,847][n-2]
 const colors=data.T.map((f,i)=>i<7?[229,140,62]:i<35?[43,159,148]:i<112?[65,117,143]:i<315?[121,154,159]:[179,185,178])
 model={P:data.P.slice(0,[29,85,232,617][n-2]),T:data.T.slice(0,count),colors,center:[0,0,0]}
 el('size').textContent=model.P.length+' vertices · '+count+' faces'
 paint()
}
function ratiosFor(k){
 const q=10**-k
 const values=data.basis.map(([v,w])=>{
  const z=v.map((a,i)=>a+q*w[i])
  return metric===0?Math.abs(z[0]):Math.hypot(...z.slice(1))
 })
 return values.slice(1).map(a=>a/values[0])
}
const power=()=>Number(el('power').value)/1000
const termsFor=k=>ratiosFor(k).map(x=>Math.min(1,x)**power())
const sum=s=>s.reduce((a,b)=>a+b,0)
function update(){
 const k=Number(el('mix').value)
 const ratios=ratiosFor(k),terms=termsFor(k),score=sum(terms)
 const fmt=x=>x<.001||x>1000?x.toExponential(2):Number(x.toPrecision(4)).toString()
 pressed('proj',metric===0);pressed('eucl',metric===1)
 el('powerVal').textContent=power().toFixed(3)
 el('mixVal').innerHTML='10<sup>−'+k+'</sup>'
 el('mix').setAttribute('aria-valuetext','10 to the negative '+k)
 el('score').textContent=score.toFixed(4)+' / '+limit.toFixed(4)
 for(let i=0;i<21;i++){
  const button=el('v'+i)
  const label='Vertex '+data.ring[i]+' · ratio '+fmt(ratios[i])+' · term '+terms[i].toFixed(4)
  button.title=label;button.setAttribute('aria-label',label)
  button.firstChild.style.height=(terms[i]*100)+'%'
  pressed('v'+i,i===which)
 }
 el('value').textContent='Vertex '+data.ring[which]+' · ratio '+fmt(ratios[which])
 el('estimate').textContent='Term '+terms[which].toFixed(4)
 el('comment').textContent=(score<limit?'Below':'Above')+' the graph bound by '+Math.abs(limit-score).toFixed(4)+'. Nine vertices contribute 1 each. The twelve slow vertices add '+(score-9).toFixed(4)+' in total.'
 paint()
}
for(let i=0;i<21;i++){
 const b=document.createElement('button')
 b.id='v'+i;b.innerHTML='<span class="bar13"></span>'
 if(data.slow.includes(data.ring[i]))b.className='slow'
 b.onclick=()=>{which=i;update()}
 el('bars').append(b)
}
for(let j=2;j<=5;j++)el('r'+j).onclick=()=>choose(j)
el('home').onclick=reset
el('dots').onclick=()=>{show=!show;pressed('dots',show);paint()}
el('proj').onclick=()=>{metric=0;update()}
el('eucl').onclick=()=>{metric=1;update()}
el('power').oninput=el('mix').oninput=update
el('quarter').onclick=()=>{el('power').value='250';update()}
el('pass').onclick=()=>{
 let k=6
 while(k<160&&sum(termsFor(k))>=limit)k++
 el('mix').value=k;update()
}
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
reset();choose(5);update()
})()
