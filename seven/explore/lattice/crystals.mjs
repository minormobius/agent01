import {icons,icon} from './icons.mjs'
import {draw,viewState,compass} from './draw.mjs'
import {slabs} from './crystal-data.mjs'
import {crystal,patch,grow,recipe,families} from './crystal-engine.mjs'
import {best,total} from './crystal-results.mjs'
icons()
const $=id=>document.getElementById(id)
const canvas=$('model')
const startView=()=>({...viewState(),theta:-.57,phi:.34})
let view=startView(),scene,result,playing,drag,render,finish
let family,seed,source,word,G,at,site
const fmt=n=>n.toLocaleString('en-US')
const letter=t=>'ABCDEF'[t]
function paint(fast=false){
 cancelAnimationFrame(render)
 clearTimeout(finish)
 render=requestAnimationFrame(()=>{
  const shown=result?result.ends[+$('fan').value-1]||1:scene.T.length
  const p=draw(canvas,scene,view,{fast,count:shown})
  if(p)compass($('axes'),p)
  $('mesh').textContent=shown+' triangles'+(result?' · numerical':' · local view')
  if(fast)finish=setTimeout(()=>paint(),180)
 })
}
function camera(){view=startView();paint()}
function zoom(x){view.zoom=Math.max(.32,Math.min(6,x*view.zoom));paint(true)}
$('reset').onclick=camera
$('less').onclick=()=>zoom(.83)
$('more').onclick=()=>zoom(1.2)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.pointerId)return
 view.theta+=(e.clientX-drag.clientX)*.009
 view.phi+=(e.clientY-drag.clientY)*.009
 drag=e;paint(true)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.001*e.deltaY))}
canvas.onkeydown=e=>{
 const k=e.key
 if(['+','=','-'].includes(k))return zoom(k==='-'?.85:1.17)
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))return
 e.preventDefault()
 view.theta+=.12*((k==='ArrowRight')-(k==='ArrowLeft'))
 view.phi+=.12*((k==='ArrowDown')-(k==='ArrowUp'))
 paint(true)
}
function mode(sheet){
 $('sheet').setAttribute('aria-pressed',sheet)
 $('base').setAttribute('aria-pressed',!sheet)
 $('key').hidden=sheet
 $('scrubber').hidden=!sheet
}
function pause(){
 clearInterval(playing);playing=null
 $('play').innerHTML=icon('play')
 $('play').setAttribute('aria-label','Play stack')
}
const picks=Array.from({length:12},(_,i)=>{
 const b=document.createElement('button')
 b.textContent=i+1
 b.onclick=()=>{pause();site=i;base()}
 $('sites').append(b)
 return b
})
function root(){return at*12+site}
function base(fast=false){
 result=null;mode(false)
 picks.forEach((b,i)=>{
  const lock=G.flags[at*12+i]
  b.className=lock?'locked':''
  b.setAttribute('aria-pressed',i===site)
  b.title='Site '+(i+1)+(lock?' · internal lock':' · no internal lock recorded')
  b.setAttribute('aria-label',b.title)
 })
 scene=patch(G,root(),+$('depth').value)
 $('out').textContent='Site '+(site+1)+(G.flags[root()]?' has an internal lock.':' has no recorded internal lock.')+' Try a finite run from here.'
 paint(fast)
}
function display(fast=false){
 const q=word[at],c=slabs[q.type]
 $('value').textContent='Slab '+fmt(at+1)+' / '+fmt(word.length)
 $('sample').value=at
 $('sample').setAttribute('aria-valuetext',$('value').textContent)
 $('name').textContent=letter(q.type)+' · #'+c.seed+' · cut '+(c.cut+1)
 $('type').value=q.type
 $('shift').value=q.shift
 $('slide').value=q.slide
 $('offset').textContent=(q.slide/100).toFixed(2)
 for(let [i,k] of ['x','y','z'].entries())$(k).setAttribute('aria-pressed',!!(q.flip&(1<<i)))
 $('profile').innerHTML=word.map((w,i)=>'<b class="'+(i===at?'selected':w.type%2?'crossing':'')+'" style="height:'+(10+.9*(w.slide+50))+'%"></b>').join('')
 $('largest').textContent=fmt(G.P.length)
 $('count').textContent=fmt(G.flags.filter(Boolean).length)
 const edited=word.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(source[i])).length
 $('info').textContent=fmt(word.length*28)+' triangles per repeat · seed '+seed+(edited?' · '+edited+' edited':'')+'. The window shows nearby triangles.'
 base(fast)
}
function build(f,n,s,i=0){
 pause()
 family=f;seed=s;at=0;site=i
 $('size').value=n;$('seed').value=seed;$('family').value=f
 source=recipe(f,n,s)
 word=source.map(w=>({...w}))
 G=crystal(word)
 $('sample').max=n-1;$('sample').disabled=n===1
 for(const k of ['play','prev','next'])$(k).disabled=n===1
 $('type').innerHTML=families[f].map(t=>'<option value="'+t+'">'+letter(t)+' · #'+slabs[t].seed+'</option>').join('')
 $('shift').innerHTML=Array.from({length:slabs[word[0].type].t},(_,i)=>'<option>'+i+'</option>').join('')
 display()
}
function edit(changes,fast=false){
 pause()
 Object.assign(word[at],changes)
 G=crystal(word);display(fast)
}
$('restore').onclick=()=>edit(source[at])
$('type').onchange=e=>edit({type:+e.target.value})
$('shift').onchange=e=>edit({shift:+e.target.value})
$('slide').oninput=e=>edit({slide:+e.target.value},true)
$('depth').onchange=()=>{pause();base()}
for(const [i,k] of ['x','y','z'].entries())$(k).onclick=()=>edit({flip:word[at].flip^(1<<i)})
$('build').onclick=()=>{
 if($('size').reportValidity()&&$('seed').reportValidity())build(+$('family').value,+$('size').value,+$('seed').value)
}
$('mix').onclick=()=>{
 if($('size').reportValidity())build(+$('family').value,+$('size').value,Math.floor(Math.random()*1000000))
}
function select(i){
 at=(i+word.length)%word.length
 display(true)
}
$('prev').onclick=()=>{pause();select(at-1)}
$('next').onclick=()=>{pause();select(at+1)}
$('sample').oninput=e=>{pause();select(+e.target.value)}
$('profile').onclick=e=>{
 const rect=$('profile').getBoundingClientRect()
 pause();select(Math.min(word.length-1,Math.floor((e.clientX-rect.left)/rect.width*word.length)))
}
$('play').onclick=()=>{
 if(playing)return pause()
 $('play').innerHTML=icon('pause')
 $('play').setAttribute('aria-label','Pause stack')
 playing=setInterval(()=>select(at+1),620)
}
function fan(){
 $('fanNumber').textContent=$('fan').value+' / '+result.complete
 paint(true)
}
$('fan').oninput=fan
function run(record=false){
 pause()
 try{
  result=grow(G,root(),seed)
  scene=result;mode(true)
  $('fan').max=result.complete;$('fan').value=result.complete
  $('out').textContent='Site '+(site+1)+' grew '+result.T.length+' triangles in '+result.complete+' complete fans. '+(record&&best.faces!==result.T.length?'Replay differs from the scan.':'Numerical mesh checks passed.')
  fan()
 }catch(e){base();$('out').textContent=e.message}
}
$('base').onclick=()=>{pause();base()}
$('run').onclick=$('sheet').onclick=()=>run()
$('old').onclick=()=>build(0,8,31296)
$('big').onclick=()=>build(2,1024,71129,5)
$('long').onclick=()=>{build(best.family,best.n,best.seed,best.site-1);run(true)}
$('stats').textContent='Across '+fmt(total)+' finite growth runs the longest reached '+best.faces+' triangles. Select Longest run to replay it.'
$('save').onclick=()=>{
 pause()
 const count=result?result.ends[+$('fan').value-1]||1:scene.T.length
 const T=scene.T.slice(0,count),P=scene.P.slice(0,Math.max(...T.flat())+1)
 const payload={family,seed,word,slab:at,site,periods:G.per,positions:G.P,links:G.links,internalLocks:G.flags,
  mesh:{P,T,labels:scene.labels,model:scene.model},growth:result?{spread:75,limit:180,budget:800,fans:+$('fan').value}:null,
  notes:'Indices start at zero. Each link is [target,u,v,h] with integer translations in periods. Slide is in hundredths. Coordinates are rounded. Growth is numerical.'}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}))
 a.download='seven-crystal-'+seed+'-slab-'+(at+1)+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const query=new URLSearchParams(location.search)
build(2,32,720024,4)
if(query.has('big'))$('big').click()
if(query.has('best'))$('long').click()
new ResizeObserver(()=>paint()).observe(canvas)
