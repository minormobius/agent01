import {icons} from './icons.mjs'
import {draw,compass} from './draw.mjs'
import {snapshots} from './separation-data.mjs'
import {build,xyz,patch,faceView,compareRows,correspondence} from './stars-engine.mjs'
const $=id=>document.getElementById(id)
const canvas=$('model'),fmt=n=>n.toLocaleString('en-US')
const signed=n=>n===0?'0':(n<0?'−':'+')+fmt(Math.abs(n))
const press=(id,f)=>$(id).setAttribute('aria-pressed',String(f))
const button=(text,fn,active)=>{const el=document.createElement('button');el.innerHTML=text;el.onclick=fn
 if(active!==undefined)el.setAttribute('aria-pressed',String(active))
 return el}
const option=(v,text)=>{const x=document.createElement('option');x.value=v;x.textContent=text;return x}
const go=id=>$(id).scrollIntoView({block:'start'})
const modes=['patch','fan','disk'],sets=['original','a','b']
const query=new URLSearchParams(location.search)
let set=sets.includes(query.get('set'))?query.get('set'):'original'
let mode=modes.includes(query.get('view'))?query.get('view'):'patch'
let id=Number(query.get('v')),to=Number(query.get('edge')??-1),family='',labels=true
let mapping,models,model,star,source,examples,trial,scene,view,projection,page=0,drag,frame,finish
let comparison=query.get('trial')!==null
const isOriginal=()=>set==='original'
function camera(){
 view=faceView(star)
 if(mode==='disk')view={theta:-.72,phi:.68,x:0,y:0,zoom:.92}
 paint()
}
function paint(fast=false){
 cancelAnimationFrame(frame);clearTimeout(finish)
 frame=requestAnimationFrame(()=>{
  projection=draw(canvas,scene,view,{fast})
  if(!projection)return
  compass($('axes'),projection)
  const ctx=canvas.getContext('2d'),px=canvas.width/canvas.clientWidth
  const point=v=>projection.U[scene.index.get(v)].map(n=>n/px)
  const line=(a,b,color,width)=>{
   const [x,y]=point(a),[u,v]=point(b)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  ctx.save();ctx.scale(px,px)
  if(mode==='disk'&&isOriginal()){
   for(const t of model.stars.values())for(const e of t.edges)if(e.flow&&!model.stars.has(e.to))
    line(t.i,e.to,e.flow>0?'#8fffe8ad':'#ff96a8c9',1.6)
  }
  for(let n of star.q)line(id,n,'#bfffff65',1)
  line(id,to,'#392416bb',6);line(id,to,'#ffd09a',3)
  const badge=(v,center)=>{
   const [x,y]=point(v),edge=v===to,green=comparison&&trial.best[id][1].includes(v)
   let col=center?'#8ffff0':edge?'#ffbf80':green?'#caef92':!model.stars.has(v)?'#b0bada':'#f4f7ff'
   if(!labels&&!edge&&!center)return
   const r=labels?(v>=1000?19:v>=100?16:v>=10?13:11):5
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI)
   ctx.fillStyle=center||edge||green?col:'#101733f2';ctx.fill()
   ctx.strokeStyle=center||edge||green?'#0d1124':col;ctx.lineWidth=1.4;ctx.stroke()
   if(!labels)return
   ctx.fillStyle=center||edge||green?'#0c1130':col;ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='600 12px Inter, sans-serif';ctx.fillText(v,x,y+.5)
  }
  if(mode!=='disk')for(let v of star.q)if(v!==to)badge(v,false)
  badge(to,false);badge(id,true)
  ctx.restore()
  if(fast)finish=setTimeout(()=>paint(),150)
 })
}
function updateURL(){
 const q=new URLSearchParams({set,v:id,edge:to,view:mode})
 if(trial)q.set(comparison?'trial':'base',trial.seed)
 history.replaceState(null,'','?'+q)
}
function redraw(fit=false){
 comparison=!!(comparison&&trial&&mode==='patch')
 scene=patch(model,star,mode,comparison?trial:null)
 // Both sides use one projection box, even as the trial moves the outer tips.
 if(mode==='patch'&&trial)scene.frameP=scene.P.concat(patch(model,star,mode,comparison?null:trial).P)
 edgePanel()
 modes.forEach(v=>press(v,v===mode));press('labels',labels)
 const chips=comparison?[['#73ebde','Center'],['#cef49b','Match'],['#af91ff','Different']]:
  mode==='disk'&&isOriginal()?[['#86f7e6','Positive rim'],['#ff9ba9','Negative rim']]:
  mode==='fan'?[['#73e7db','Selected star'],['#ffc183','Spoke']]:
  [['#73e7db','Selected star'],['#b39aff','Neighbors']]
 $('legend').innerHTML=chips.map(([c,n])=>'<span style="--tint:'+c+'">'+n+'</span>').join('')
 $('size').textContent=fmt(scene.T.length)+' faces · Drag to orbit'
 press('home',!comparison);press('compare',comparison)
 $('compare').disabled=!trial
 $('home').textContent=isOriginal()?'1094':'Refit '+set.toUpperCase()
 $('compare').textContent=trial?'Trial '+trial.seed:'Trial'
 if(trial){
  const [site,match]=trial.best[id]
  $('matchTitle').textContent=match.length+' of 7 neighbors match'
  $('matchNote').innerHTML='Trial <a href="./index.html#motif-'+trial.seed+'-32">#'+trial.seed+'</a>, site '+site+' fits the center'+(match.length?' and stars '+match.join(', '):' alone')+'. '+(comparison?'Showing the aligned trial. Switch to 1094 to see what changes.':'Select the trial to swap in its outer faces.')
 }else{
  $('matchTitle').textContent=isOriginal()?'Open neighborhood':'Refitted sheet '+set.toUpperCase()
  $('matchNote').textContent=isOriginal()?'Choose vertex 0 through 7 for a comparison with seven complete neighbors.':'The 201 completed fans on the sixth ring bring this sheet to 433 full stars. Switch to Original to compare periodic bases.'
 }
 updateURL()
 if(fit)camera();else paint()
}
function edgePanel(){
 const e=star.edges.find(e=>e.to===to),other=model.stars.get(to)
 $('join').textContent='Edge '+id+' · '+to
 $('follow').disabled=!other
 $('follow').textContent=other?'Follow edge':'Open rim'
 let msg=''
 if(isOriginal()){
  const reverse=other?.edges.find(u=>u.to===id)
  msg=other?signed(e.flow)+' here and '+signed(reverse.flow)+' at vertex '+to+' cancel.':
    (e.flow?'This spoke contributes '+signed(e.flow)+' to the rim sum.':'This flat spoke adds zero to the rim sum.')
  if(other){
   const n=compareRows(examples,star,to,'pair').length
   msg+=' '+(n?fmt(n)+' matching '+(n===1?'trial.':'trials.'):'No matching trial.')
  }
 }else{
  msg=other?'Both ends carry the same weight. This edge would cancel in a closed repeat.':'This neighbor still has an incomplete fan. Its weight has no partner in the star sum.'
 }
 if(comparison)msg=trial.best[id][1].includes(to)?
   'Star '+to+' matches in this trial. The table uses the original 1094 motion.':
   'The trial changes star '+to+'. Contributions and Follow edge refer to the original 1094 disk.'
 $('readout').textContent=msg
 for(const b of $('edges').children)b.setAttribute('aria-pressed',String(+b.value===to))
}
function chooseEdge(n){
 to=n;redraw();filters()
}
function inspect(){
 $('shape').textContent=isOriginal()?'SHAPE '+star.tag+'  /  '+model.ids.filter(i=>model.stars.get(i).tag===star.tag).length+' IN DISK':'REFIT '+set.toUpperCase()+'  /  PARTIAL RING 6'
 $('title').textContent='Vertex '+id
 $('scope').textContent=isOriginal()?'Select a spoke to see how its contribution cancels or reaches the rim.':'These are the seven folds in cyclic order. Weights use the actual refitted angles.'
 if(isOriginal()&&id!==mapping.toGrown.get(id))$('scope').textContent='This is vertex '+mapping.toGrown.get(id)+' in the refits. Select a spoke to trace its contribution.'
 if(!isOriginal()&&mapping.toOriginal.has(id))$('scope').textContent='Original vertex '+mapping.toOriginal.get(id)+' in the refitted geometry. Weights use the new angles.'
 $('column').textContent=isOriginal()?'Contribution':'Neighbor'
 $('total').hidden=!isOriginal()
 $('sum').textContent=isOriginal()?signed(star.sum):''
 $('edges').replaceChildren(...star.edges.map(e=>{
  const rim=!model.stars.has(e.to)
  const angle=Math.abs(e.angle)<.0005?'0':e.angle.toFixed(isOriginal()?1:3)
  const weight=isOriginal()?Math.round(e.weight):e.weight.toFixed(3)
  const b=button('<span><b>'+e.to+'</b>'+(rim&&isOriginal()?'<small class="rim">rim</small>':'')+'</span><span>'+angle+'°</span><span>'+weight+'</span><span>'+(isOriginal()?signed(e.flow):rim?'Rim':'Full')+'</span>',()=>chooseEdge(e.to))
  b.className='cols';b.value=e.to;return b
 }))
}
function ids(){return model.ids.filter(i=>!family||model.stars.get(i).tag===family)}
function select(v,edge=-1,seed=0,keep=false){
 model=models[set]
 id=model.stars.has(v)?v:0;star=model.stars.get(id)
 if(star.tag!==family)family=''
 to=star.q.includes(edge)?edge:star.q[0]
 const ranked=isOriginal()?compareRows(examples,star,to,'wheel'):[]
 trial=ranked.find(r=>r.seed===seed)||ranked[0]
 comparison=!!(keep&&trial)
 sets.forEach(k=>press(k,k===set))
 $('vertex').replaceChildren(...ids().map(x=>option(x,x)));$('vertex').value=id
 $('prev').disabled=$('next').disabled=ids().length===1
 for(const el of $('shapes').children)el.setAttribute('aria-pressed',String(isOriginal()&&(family||star.tag)===el.value))
 $('sites').replaceChildren(...models.original.ids.filter(i=>!family||models.original.stars.get(i).tag===family).map(i=>{
  const t=button(String(i),()=>{set='original';select(i);go('viewer')},isOriginal()&&id===i)
  t.title='Shape '+models.original.stars.get(i).tag+' · Vertex '+i;return t
 }))
 inspect();redraw(true);filters()
}
function showLibrary(){
 const list=compareRows(examples,isOriginal()?star:models.original.stars.get(0),to,$('filter').value)
 const search=$('search').value.trim().replace(/^#/,'')
 const filtered=list.filter(r=>String(r.seed).includes(search))
 const n=filtered.length,per=6
 page=Math.max(0,Math.min(page,Math.ceil(n/per)-1))
 $('count').textContent=fmt(n)+' of 486 trials'
 $('earlier').disabled=page===0;$('later').disabled=(page+1)*per>=n
 $('page').textContent=n?(page*per+1)+'–'+Math.min(n,(page+1)*per)+' of '+fmt(n):'No trials in this selection'
 const c=isOriginal()&&id<8?id:0
 $('list').replaceChildren(...filtered.slice(page*per,page*per+per).map(r=>{
  const item=document.createElement('div');item.className='trial'
  const link='./index.html#motif-'+r.seed+'-32'
  item.innerHTML='<a href="'+link+'">#'+r.seed+'</a><div><label>Cell</label>'+r.sites+' sites</div><div><label>Shapes</label>'+Object.keys(r.tagCounts).sort().join(' ')+'</div><div><label>Edge pairs</label>'+r.pairs.length+' of 63</div><div><label>At vertex '+c+'</label><b>'+(r.best[c]?r.score[c]+' of 7':'No fit')+'</b></div>'
  const v=r.best[c]?c:r.best.findIndex(Boolean)
  if(v!==-1){
   const b=button('Compare at '+v,()=>{set='original';mode='patch';family='';select(v,-1,r.seed,true);go('viewer')})
   item.append(b)
  }else{const a=document.createElement('a');a.href=link;a.textContent='Open trial';item.append(a)}
  return item
 }))
}
function filters(){
 const opts=[]
 if(isOriginal()){
  if(id<8)opts.push(['wheel','Same center as vertex '+id])
  if(model.stars.has(to))opts.push(['pair','Exact pair '+id+' · '+to])
  opts.push(['shape','Includes shape '+star.tag])
 }
 opts.push(['families','Only shapes from 1094'],['all','All 486 trials'])
 $('filter').replaceChildren(...opts.map(([k,v])=>option(k,v)))
 $('filter').value=opts[0][0];$('search').value='';page=0;showLibrary()
}
function gallery(){
 const orig=models.original
 for(const k of source.types){
  const group=orig.ids.filter(i=>orig.stars.get(i).tag===k.tag)
  if(!group.length)continue
  const s=orig.stars.get(group[0]),el=button('',()=>{
   set='original';family=k.tag;mode='fan';select(group[0]);go('viewer')
  })
  el.value=k.tag;el.title='Inspect shape '+k.tag
  const tile=document.createElement('canvas'),caption=document.createElement('span')
  caption.innerHTML=k.tag+'<small>× '+group.length+'</small>'
  el.append(tile,caption);$('shapes').append(el)
  const scene=patch(orig,s,'fan')
  scene.groups=1
  const render=()=>draw(tile,scene,faceView(s),{thumb:true})
  new ResizeObserver(render).observe(tile);render()
 }
}
function bind(){
 const shift=d=>{let l=ids();select(l[(l.indexOf(id)+d+l.length)%l.length])}
 $('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1)
 $('vertex').onchange=e=>select(+e.target.value)
 $('follow').onclick=()=>select(to,id)
 for(const k of sets)$(k).onclick=()=>{
  if(set===k)return
  const map=isOriginal()?mapping.toGrown:k==='original'?mapping.toOriginal:null
  set=k;family=''
  select(map?(map.get(id)??0):id,map?(map.get(to)??-1):to)
 }
 for(const k of modes)$(k).onclick=()=>{mode=k;comparison=false;redraw(true)}
 $('home').onclick=()=>{comparison=false;redraw()}
 $('compare').onclick=()=>{const fit=mode!=='patch';mode='patch';comparison=true;redraw(fit)}
 $('labels').onclick=()=>{labels=!labels;redraw()}
 $('showAll').onclick=()=>{set='original';family='';mode='disk';select(model===models.original?id:mapping.toOriginal.get(id));go('viewer')}
 $('rim').onclick=()=>{
  const r=source.stars.flatMap((s,i)=>s.neighbors.map((v,k)=>({i,v,f:s.flow[k]}))).filter(e=>e.v>=29).sort((a,b)=>b.f-a.f)[0]
  family='';set='original';mode='disk';select(r.i,r.v);go('viewer')
 }
 $('find').onclick=()=>{if(isOriginal()&&model.stars.has(to)){$('filter').value='pair';$('search').value='';page=0;showLibrary()}}
 $('filter').onchange=$('search').oninput=()=>{page=0;showLibrary()}
 $('earlier').onclick=()=>{page--;showLibrary()};$('later').onclick=()=>{page++;showLibrary()}
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('copyText').textContent='Link copied'}
  catch{$('copyText').textContent='Use address bar'}
  setTimeout(()=>$('copyText').textContent='Copy star link',1800)
 }
 const zoom=f=>{view.zoom=Math.max(.22,Math.min(9,view.zoom*f));paint(true)}
 $('more').onclick=()=>zoom(1.23);$('less').onclick=()=>zoom(1/1.23);$('reset').onclick=camera
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,theta:view.theta,phi:view.phi,moved:false}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(Math.hypot(x,y)<4&&!drag.moved)return
  drag.moved=true;view.theta=drag.theta-x*.008;view.phi=drag.phi+y*.008;paint(true)
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(!e.isPrimary||!drag)return
  const moved=drag.moved;drag=null
  if(moved||!projection){paint();return}
  const box=canvas.getBoundingClientRect(),px=canvas.width/box.width
  let nearest=-1,dist=19
  projection.U.forEach(([x,y],k)=>{
   const v=scene.ids[k]
   if(comparison&&!star.q.includes(v))return
   if(!model.stars.has(v)&&!star.q.includes(v))return
   const d=Math.hypot(e.clientX-box.left-x/px,e.clientY-box.top-y/px)
   if(d<dist){dist=d;nearest=v}
  })
  if(nearest<0||nearest===id)return
  if(comparison||!model.stars.has(nearest))chooseEdge(nearest)
  else select(nearest,id)
 }
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key))return
  e.preventDefault()
  if(e.key==='0')return camera()
  if(e.key.length===1)return zoom(e.key==='-'?1/1.2:1.2)
  view.theta+=e.key==='ArrowLeft'?.13:e.key==='ArrowRight'?-.13:0
  view.phi+=e.key==='ArrowUp'?-.13:e.key==='ArrowDown'?.13:0;paint()
 }
 new ResizeObserver(()=>paint()).observe(canvas)
}
async function start(){
 icons()
 const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
 ;[source,examples]=await Promise.all([load('./disk.json'),load('./repeats.json')])
 const s=snapshots.find(x=>x.label==='outer')
 mapping=correspondence(source.T,s.T)
 models={original:build(source.P.map(xyz),source.T,source),a:build(s.P,s.T),b:build(s.B,s.T)}
 $('allSum').textContent=fmt(source.total/648)
 const exposed=Array.from(models.original.stars.values()).flatMap(x=>x.edges).filter(e=>e.to>=29)
 $('rimSum').textContent=fmt(exposed.reduce((a,e)=>a+e.flow,0))
 gallery();select(id,to,+(query.get('trial')??query.get('base')),comparison);bind()
}
await start().catch(e=>{$('error').textContent='Could not load the star browser. Refresh to retry.';$('error').hidden=false;console.error(e)})
