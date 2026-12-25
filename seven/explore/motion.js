import {draw} from './surface.js'
const $=id=>document.getElementById(id)
const mesh=$('mesh'), select=$('vertex')
const buttons=[...document.querySelectorAll('[data-v]')]
const resetView=()=>({theta:.28,phi:-.41,zoom:mesh.clientWidth<460?.85:.91,dx:0,dy:0})
let view=resetView(),triple=false,small=false,all=false,frame=0,id=9,projection,drag,raf,stamp
let scenes,model,poses,fixed,active,ids,distances,top,request
const kind=i=>fixed.has(i)?0:active.has(i)?2:1
const ink=i=>['#374f8b','#ad4c17','#006965'][kind(i)]
const marker=i=>['#314c86','#ff952e','#008580'][kind(i)]
const num=v=>v.toFixed(small?10:7)
function paint(coarse=false){
 if(!model)return
 model.P=poses[frame]
 const r=draw(mesh,model,view,null,coarse)
 if(!r)return
 const {px,p}=r,ctx=mesh.getContext('2d')
 projection=p.map(a=>a.map(x=>x/px))
 ctx.save()
 ctx.scale(px,px)
 function point(i,radius){
  const [x,y]=projection[i]
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI)
  ctx.fillStyle=marker(i);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()
 }
 if(all)for(let i=0;i<85;i++)point(i,3.5)
 for(const i of fixed)point(i,4.6)
 const [x,y]=projection[id]
 const orient=x>mesh.clientWidth*.52?-1:1
 const dy=y<70?34:-34,ax=x+orient*32,ay=y+dy,label=ids[id]
 ctx.font='600 14px Inter, sans-serif'
 const len=ctx.measureText(label).width+20,left=orient>0?ax:ax-len
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ax,ay);ctx.lineTo(left+len/2,ay);ctx.strokeStyle='white';ctx.stroke()
 ctx.fillStyle='white';ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect(left,ay-14,len,28,6)
 else ctx.rect(left,ay-14,len,28)
 ctx.fill()
 ctx.fillStyle='#122c3c';ctx.fillText(label,left+10,ay+5)
 point(id,7.5);ctx.restore()
}
const xx=k=>7+316*k/(poses.length-1), yy=k=>98-92*distances[k]/(top||1)
function show(k){
 frame=k
 for(const b of document.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',k===Number(b.dataset.pose))
 $('percent').textContent=+(k*1.25).toFixed(2)+'%'
 $('scrub').value=k
 $('value').textContent=num(distances[k])
 $('dot').setAttribute('cx',xx(k));$('dot').setAttribute('cy',yy(k))
 $('needle').setAttribute('d','M'+xx(k)+' 6V98')
 paint(Boolean(raf))
}
function track(i){
 id=i;select.value=i
 for(const b of buttons)b.setAttribute('aria-pressed',Number(b.dataset.v)===id)
 distances=poses.map(p=>Math.hypot(...p[id].map((x,j)=>x-poses[0][id][j])))
 top=Math.max(...distances)
 const path=triple?distances.map((_,k)=>'M'+xx(k)+' 98V'+yy(k)+'h.1').join(' '):distances.map((_,k)=>(k?'L':'M')+xx(k)+' '+yy(k)).join(' ')
 $('curve').setAttribute('d',path);$('fill').setAttribute('d',triple?'':path+' L323 98H7Z')
 $('curve').style.strokeWidth=triple?'9px':'2.6px'
 $('curve').style.strokeLinecap='round'
 $('plot').style.color=$('value').style.color=ink(i)
 let s='Vertex '+ids[i]
 if(!i)s='The root (130)'
 $('explain').textContent=triple?s+(fixed.has(i)?' occupies the same position in all three poses.':' is '+num(distances[1])+' units from A in pose B and '+num(distances[2])+' units from A in pose C.'):s+[' stays fixed for the entire sweep. Its distance from the start is always zero.',
  ' moves '+num(distances[40])+' units by the midpoint and returns exactly to its start.',
  ' belongs to the five-rule set. It ends '+num(distances[80])+' units from its start.'][kind(i)]
 $('plot').setAttribute('aria-label',$('explain').textContent)
 show(frame)
}
function stop(){
 cancelAnimationFrame(raf);raf=0
 $('icon').setAttribute('d','M5 3L17 10 5 17Z')
 $('play').lastElementChild.textContent='Play'
}
function load(short,isTriple=false){
 stop();small=short;triple=isTriple;view=resetView();frame=0
 const s=scenes[triple?2:+small]
 $('metric').textContent=triple?'Distance from pose A':'Distance from start'
 $('title').textContent=triple?'Three poses, 43 shared sites':'Motion on three rings'
 $('triple').setAttribute('aria-pressed',triple)
 $('poses').hidden=!triple
 document.querySelector('.playback').hidden=triple
 const times=document.querySelectorAll('[data-time]')
 times.forEach((b,i)=>{b.textContent=(triple?['Pose A','Pose B','Pose C']:['Start','Middle','End'])[i];b.dataset.time=triple?i:i*40})
 $('back').hidden=triple
 $('claim').textContent=triple?'Three placements with exactly the same 43 quiet vertices.':'The same 42 vertices change position in both sweeps.'
 document.querySelector('.note a').href='../papers/p22/paper.html#'+(triple?'result6':'result5')
 document.querySelector('.fine').textContent=triple?'Switch between the three unit placements. No continuous path between them is assumed.':'Unit edge length. The graph rescales for each vertex. Markers show through folds.'
 fixed=new Set(s.fixed);active=new Set(s.active);ids=s.ids
 poses=s.P.map(f=>f.map(p=>p.map(x=>x/1e12)))
 model={P:poses[0],T:s.T,stable:poses[triple?1:40],center:poses[triple?1:40][0],
  colors:s.T.map(t=>t.filter(i=>active.has(i)).length>=2?[59,181,169]:t.some(i=>fixed.has(i))?[134,164,221]:[248,160,71])}
 $('wide').setAttribute('aria-pressed',!small&&!triple);$('short').setAttribute('aria-pressed',small)
 $('pinned').textContent=fixed.size+' fixed';$('back').textContent=(43-fixed.size)+' return'
 const far=triple?68:small?39:9
 $('far').dataset.v=far;$('far').textContent=ids[far]
 select.replaceChildren()
 for(const [k,title] of ['Fixed','Move and return','Displaced'].entries()){
  const group=document.createElement('optgroup');group.label=title
  const list=ids.map((_,i)=>i).filter(i=>kind(i)===k).sort((a,b)=>ids[a].localeCompare(ids[b],'en',{numeric:true}))
  for(const i of list)group.append(new Option(ids[i],i))
  select.append(group)
 }
 $('context').textContent=triple?'The 42 other vertices change position in each comparison. Each disk has clearance above 0.036. Section 7 proves that a separate limiting fit allows at most three nearby configurations of its 34-site core for any fixed set of quiet positions.':small?'Here 29 vertices stay fixed. At these endpoints, moving all 42 selected sites while holding the seven original pins requires at least 14 others to move. All 14 return.':'On this disk seven vertices stay fixed and 36 move and return. Both disks keep more than 0.03 units of clearance. The five rules describe which vertices change position between endpoints.'
 for(const b of buttons)b.className=+b.dataset.v===0?'':['pin','return','move'][kind(+b.dataset.v)]
 track(short?60:far)
}
function advance(t){
 if(!raf)return
 if(t-stamp>=73){
  stamp=t
  if(frame===79)stop()
  show(frame+1)
 }
 if(raf)raf=requestAnimationFrame(advance)
}
function jump(){
 const preset=location.hash.slice(1)
 if(preset==='wide'||preset==='short'||preset==='triple'){
  load(preset==='short',preset==='triple')
  $('motion').scrollIntoView({block:'start'})
 }
}
function init(data){
 scenes=data
 $('status').hidden=true
 load(location.hash==='#short',location.hash==='#triple')
 window.addEventListener('hashchange',jump)
 for(const name of ['wide','short','triple'])$(name).onclick=()=>{
  if($(name).getAttribute('aria-pressed')==='true')return
  history.replaceState(null,'','#'+name);load(name==='short',name==='triple')
 }
 for(const b of document.querySelectorAll('[data-pose]'))b.onclick=()=>show(+b.dataset.pose)
 $('play').onclick=()=>{
  if(raf){stop();show(frame);return}
  if(frame===80)show(0)
  $('icon').setAttribute('d','M4 3H9V17H4ZM12 3H17V17H12Z')
  $('play').lastElementChild.textContent='Pause'
  stamp=performance.now();raf=requestAnimationFrame(advance)
 }
 for(const b of buttons)b.onclick=()=>track(+b.dataset.v)
 for(const b of document.querySelectorAll('[data-time]'))b.onclick=()=>{stop();show(+b.dataset.time)}
 select.onchange=()=>track(+select.value)
 $('scrub').oninput=e=>{stop();show(+e.target.value)}
 $('dots').onclick=()=>{all=!all;$('dots').setAttribute('aria-pressed',all);paint()}
 $('reset').onclick=()=>{view=resetView();paint()}
 mesh.onpointerdown=e=>{if(e.isPrimary){mesh.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.theta,view.phi]}}
 mesh.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  view.theta=drag[2]+(e.clientX-drag[0])*.011
  view.phi=drag[3]+(e.clientY-drag[1])*.011
  cancelAnimationFrame(request);request=requestAnimationFrame(()=>paint(!!drag))
 }
 mesh.onpointerup=e=>{
  if(!e.isPrimary)return
  if(drag&&projection&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
   const {left,top}=mesh.getBoundingClientRect()
   const d=projection.map(([x,y])=>Math.hypot(x+left-e.clientX,y+top-e.clientY))
   if(Math.min(...d)<20)track(d.indexOf(Math.min(...d)))
  }
  drag=null;paint()
 }
 mesh.onlostpointercapture=()=>{drag=null}
 mesh.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  view.theta+=({ArrowRight:.14,ArrowLeft:-.14}[e.key]||0)
  view.phi+=({ArrowUp:.14,ArrowDown:-.14}[e.key]||0);paint()
 }
 new ResizeObserver(()=>paint()).observe(mesh)
}
Promise.all(['tracks','poses'].map(name=>fetch('./'+name+'.json').then(r=>r.json()))).then(([tracks,poses])=>init([...tracks,poses])).catch(()=>{
 $('status').innerHTML='Could not load the poses. <a href="../papers/p22/paper.html#figure">Open the embedded viewer</a>.'
})
