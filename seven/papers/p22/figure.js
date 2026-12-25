(()=>{
const el=id=>document.getElementById(id)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
/* DRAW */
const scenes=JSON.parse(el('data').textContent)
const {T,active,ids}=scenes[0]
let frames,fixed,pins,model,maxTravel,small=false
const canvas=el('mesh'),site=el('site'),time=el('time')
const moving=new Set(active)
const color=i=>pins.has(i)?'#233c52':moving.has(i)?'#006d68':'#b15c18'
const mode=i=>pins.has(i)?'pinned':moving.has(i)?'displaced':'returning'
const initial={theta:.28,phi:-.41,zoom:.91,dx:0,dy:0}
let view={...initial},k=0,id=9,all=false,drag,projection,raf,last,playing=false
const distance=(k,i)=>Math.hypot(...sub(frames[k][i],frames[0][i]))
function change(short){
 stop()
 small=short
 const scene=scenes[Number(short)]
 frames=scene.P.map(f=>f.map(r=>r.map(x=>x/1e12)))
 fixed=scene.fixed
 pins=new Set(fixed)
 site.replaceChildren()
 el('nfixed').textContent=fixed.length+' pinned'
 el('nreturn').textContent=(43-fixed.length)+' return'
 el('short').setAttribute('aria-pressed',short)
 el('wide').setAttribute('aria-pressed',!short)
 view={...initial}
 model={T,P:frames[0],stable:frames[40],center:frames[40][0],
 colors:T.map(t=>t.filter(i=>moving.has(i)).length>=2?[71,157,151]:t.some(i=>pins.has(i))?[127,154,178]:[221,175,109])}
 maxTravel=ids.map((_,i)=>Math.max(...frames.map((_,j)=>distance(j,i))))
for(const [title,which] of [['Track','top'],['Pinned','pinned'],['Return at the end','returning'],['Different endpoints','displaced']]){
 const group=document.createElement('optgroup')
 group.label=title
 const top=[short?39:9,0,60,43,25,6]
 const list=which==='top'?top:ids.map((_,i)=>i).filter(i=>mode(i)===which&&!top.includes(i)).sort((a,b)=>ids[a].localeCompare(ids[b],'en',{numeric:true}))
 for(const i of list)group.append(new Option(ids[i]+' · '+(i===0?'root':mode(i)),i))
 site.append(group)
}
 k=0
 track(short?60:9)
}
el('wide').onclick=()=>change(false)
el('short').onclick=()=>change(true)
function paint(quick=false){
 model.P=frames[k]
 const out=draw(canvas,model,view,null,quick)
 if(!out)return
 const {px,p}=out,ctx=canvas.getContext('2d')
 projection=p.map(a=>a.map(x=>x/px))
 ctx.scale(px,px)
 function dot(i,r){
  const [x,y]=projection[i]
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color(i);ctx.fill()
  ctx.strokeStyle='#fffdfa';ctx.lineWidth=1.4;ctx.stroke()
 }
 if(all)ids.forEach((_,i)=>dot(i,3.4))
 for(const i of fixed)dot(i,5)
 dot(id,7)
 const [x,y]=projection[id],label=ids[id]
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round'
 ctx.strokeStyle='#fffdf5';ctx.fillStyle=color(id);ctx.strokeText(label,x,y-13);ctx.fillText(label,x,y-13)
 ctx.setTransform(1,0,0,1,0,0)
}
const X=k=>3+154*k/80,Y=k=>42-36*distance(k,id)/(maxTravel[id]||1)
function refresh(){
 el('phase').textContent=(k===0?'Start':k===80?'End':k===40?'Midpoint':'Motion')+'  ·  '+(k*1.25)+'%'
 time.value=k
 el('dist').textContent=distance(k,id).toFixed(small?10:7)
 el('curr').setAttribute('cx',X(k))
 el('curr').setAttribute('cy',Y(k))
 paint(playing)
}
function track(i){
 id=i;site.value=i
 el('trace').setAttribute('d',frames.map((_,j)=>(j?'L':'M')+X(j)+' '+Y(j)).join(' '))
 el('trace').setAttribute('stroke',color(i));el('curr').setAttribute('fill',color(i))
 el('dist').style.color=color(i)
 el('caption22').textContent=pins.has(i)?'Site '+ids[i]+' stays fixed for the entire motion. '+(small?'This fit keeps 29 vertices still, including the original seven.':'The seven navy markers are the sites that conflicted with the old field.'):moving.has(i)?'Site '+ids[i]+' belongs to the five-rule set. It finishes '+distance(80,i).toFixed(small?10:7)+' units from its start. Select R60 to see a return.':'Site '+ids[i]+' moves '+distance(40,i).toFixed(small?10:7)+' units by the midpoint and returns to its exact start. The five rules would keep it still throughout.'
 refresh()
}
function stop(){
 cancelAnimationFrame(raf);playing=false;el('play').textContent='▶ Play';el('play').setAttribute('aria-label','Play motion')
}
function step(t){
 if(!playing)return
 if(t-last>=63){last=t;k=Math.min(k+1,80);if(k===80)stop();refresh()}
 if(playing)raf=requestAnimationFrame(step)
}
el('play').onclick=()=>{
 if(playing){stop();refresh();return}
 if(k===80)k=0
 playing=true;last=performance.now();el('play').textContent='Ⅱ Pause';el('play').setAttribute('aria-label','Pause motion')
 refresh();raf=requestAnimationFrame(step)
}
for(const [b,j] of [['home',0],['half',40],['end',80]])el(b).onclick=()=>{stop();k=j;refresh()}
el('turn').onclick=()=>{all=!all;el('turn').setAttribute('aria-pressed',all);el('turn').textContent=all?'Hide sites':'Show all sites';paint()}
time.oninput=()=>{stop();k=Number(time.value);refresh()}
site.onchange=()=>track(Number(site.value))
el('reset').onclick=()=>{view={...initial};paint()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.theta,view.phi]}
canvas.onpointermove=e=>{
 if(!drag)return
 view.theta=drag[2]+(e.clientX-drag[0])*.012;view.phi=drag[3]+(e.clientY-drag[1])*.012
 paint(true)
}
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
  const box=canvas.getBoundingClientRect()
  const d=projection.map(([x,y])=>Math.hypot(x+box.left-e.clientX,y+box.top-e.clientY))
  if(Math.min(...d)<18)track(d.indexOf(Math.min(...d)))
 }
 drag=null;paint()
}
canvas.onlostpointercapture=()=>{drag=null;paint()}
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 if(e.key==='ArrowLeft')view.theta-=.15
 if(e.key==='ArrowRight')view.theta+=.15
 if(e.key==='ArrowUp')view.phi-=.15
 if(e.key==='ArrowDown')view.phi+=.15
 paint()
}
new ResizeObserver(()=>paint()).observe(canvas)
change(false)
})()
