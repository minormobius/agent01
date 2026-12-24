let selected,neighbors=false,obstacles=false,measured=true
function render(cv,view,fast){
 if(!selected)return
 selected.models.forEach((m,j)=>{
  const pane=j?cv:el('oldmesh'),[center,a,b]=m.labels,t=[],colors=[]
  m.T.forEach((face,k)=>{
   const central=face.includes(center),role=m.roles[k]
   if(role==='obstacle'?!obstacles:!central&&!neighbors)return
   t.push(face)
   colors.push(role==='bad'?[199,64,40]:role==='ok'?[44,163,148]:role==='obstacle'?[171,74,73]:role==='added'?[240,136,45]:central?(j?[13,160,144]:[98,144,180]):[197,204,203])
  })
  const cut=m.cut&&obstacles
  const r=draw(pane,model(m.P,t,colors,cut?[7,8]:[]),{...view,zoom:view.zoom*.90},null,fast)
  if(cut)drawCut(pane,r)
  const marks=[[center,String(selected.i),'#134d49']]
  if(selected.tip)marks.push([3,String(selected.tip),'#14415e'])
  if(measured){
   const c=pane.getContext('2d')
   c.save();c.beginPath();c.moveTo(...r.p[a].slice(0,2));c.lineTo(...r.p[b].slice(0,2))
   c.lineWidth=2.3*r.px;c.setLineDash([6*r.px,4*r.px]);c.strokeStyle='#932e15';c.stroke();c.restore()
   marks.push([a,String(selected.pairs[j][0]),'#932e15'],[b,String(selected.pairs[j][1]),'#932e15'])
  }
  label(pane,r,marks)
 })
}
const orbit=camera('mesh',render)
function pressed(id,on){el(id).setAttribute('aria-pressed',String(on))}
function basis(f){
 const [a,b,d]=f.base,e=unit(sub(b,a)),m=mul(add(a,b),.5),t=sub(d,m)
 return {e,m,t}
}
const {e,m,t}=basis(data.folds[1]),s=sub(data.tip,m)
const angle=Math.atan2(dot(s,cross(e,t)),dot(s,t))*180/Math.PI
function signed(n){return (n>0?'+':'')+n.toFixed(6)}
function testFold(){
 const v=+el('angle').value,theta=v*Math.PI/180
 el('anglelabel').textContent='Fold angle '+v.toFixed(3)+'°'
 data.folds.forEach((f,j)=>{
  const {e,t}=basis(f)
  const ray=add(mul(t,Math.cos(theta)),mul(cross(e,t),Math.sin(theta)))
  const [a,b]=f.axes.map(u=>dot(u,cross(e,ray)))
  const panel=el('r'+j),good=a>0&&b>0
  panel.classList.toggle('good',good)
  panel.innerHTML='<b>'+(j?'2,105':'2,103')+' · '+(good?'Both positive':'Rejected')+'</b><span>410 &nbsp; '+signed(a)+'</span><span>1976 &nbsp; '+signed(b)+'</span>'
 })
}
function resetFold(){el('angle').value=angle.toFixed(3);testFold()}
// Intersect each edge of one displayed face with the other face's plane.
// The integer certificate uses strict crossings, independently of this drawing.
function segment(A,B){
 const cuts=[]
 function clip(T,[a,b,c]){
  const u=sub(b,a),v=sub(c,a),normal=cross(u,v)
  T.forEach((p,j)=>{
   const d=sub(T[(j+1)%3],p),den=dot(normal,d)
   if(Math.abs(den)<1e-12)return
   const t=dot(normal,sub(a,p))/den
   if(t<=0||t>=1)return
   const q=add(p,mul(d,t)),w=sub(q,a)
   const s=dot(cross(w,v),normal),r=dot(cross(u,w),normal)
   if(s>0&&r>0&&s+r<dot(normal,normal))cuts.push(q)
  })
 }
 clip(A,B);clip(B,A)
 return cuts
}
function drawCut(cv,r){
 const ctx=cv.getContext('2d')
 const [a,b]=r.p.slice(-2)
 ctx.save();ctx.lineCap='round'
 ctx.beginPath()
 ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
 ctx.strokeStyle='#192828';ctx.lineWidth=6*r.px;ctx.stroke()
 ctx.strokeStyle='#ffe96b';ctx.lineWidth=3*r.px;ctx.stroke()
 ctx.restore()
}
function showTrial(test){
 const crossing=!!test.obstacles
 active('tests',test.i,crossing)
 const {i,a,b,tip,base:[A,B,O],axes:[U,V]}=test
 const u=sub(A,O),v=sub(B,O),c=dot(u,v),n=cross(u,v)
 const center=add(O,mul(add(u,v),.5/(1+c)))
 const offset=mul(n,Math.sqrt((1+2*c)/(2*(1+c)*(1-c*c))))
 const models=[-1,1].map((q,j)=>{
  const point=add(center,mul(offset,q)),p=sub(point,O)
  const values=[dot(cross(u,p),U),dot(cross(p,v),V)]
  el('stage'+j).textContent=j?'Plus branch':'Minus branch'
  el('count'+j).textContent='Rejected'
  el('d'+j).textContent=a+'  '+signed(values[0])+'  ·  '+b+'  '+signed(values[1])
  if(crossing){
   const f=test.obstacles[j],wall=f.map(v=>data.bases[1].P[v])
   const cut=segment([O,point,B],wall)
   el('d'+j).textContent='Hits ('+f.join(', ')+')'
   return {P:[O,A,B,point,...wall,...cut],T:[[0,1,3],[0,3,2],[4,5,6]],
     labels:[0,1,2],roles:['ok','ok','obstacle'],cut:cut.length===2}
  }
  return {P:[O,A,B,point],T:[[0,1,3],[0,3,2]],labels:[0,1,2],roles:values.map(t=>t<0?'bad':'ok'),values}
 })
 const view=unit(add(unit(n),mul(unit(add(u,v)),1.2)))
 selected={i,tip,pairs:[[a,b],[a,b]],models,view:[Math.atan2(view[0],view[1]),Math.asin(view[2])]}


 for(const id of ['barriers','context','fold','sites'])el(id).hidden=true
 el('tests').hidden=false
 if(crossing){
  el('barriers').hidden=false
  obstacles=true
  pressed('barriers',true)
  el('tests').value='walls'
  el('title').textContent='Site 251 · both positions collide'
  el('info').textContent='Vertex 1977 must be one unit from 251, 410 and 1829. In the latest fit each choice makes triangle (251, 1977, 1829) cut through a red triangle. Yellow marks the intersection.'
  el('bound').textContent='Both crossings persist if the eight supporting vertices move by at most 0.016 per coordinate, even with every direction free.'
  el('added').textContent='Turn off Obstacles to isolate the two trials. Neither is part of the verified frame.'
  orbit.home(...selected.view)
  return
 }
 el('tests').value=i
 el('title').textContent='Site '+i+' · two positions for '+tip
 el('info').textContent='In the 2,105-face fit, keep '+i+', '+a+' and '+b+' in place. Only two points are one unit from all three. The numbers under each trial give the signed corners at '+a+' and '+b+'. Red marks a negative corner. Neither trial counts toward the frame.'
 el('bound').textContent='Even with '+tip+' free, at least one of those three positions or the two unit directions must change by more than 0.04 in Euclidean distance.'
 el('added').textContent='The test menu covers 19 sites where the corner signs rule out both branches. At seven more sites the anchors are too far apart ('+data.metric.join(', ')+'). The 26 groups use disjoint vertices.'
 orbit.home(...selected.view)
}
const {stars,changes,tests,total}=data
const number=n=>n.toLocaleString('en-US')
const lists={all:stars,sites:changes,tests:[data.blocked,...tests]}
const modeName={sites:'gain',tests:'test',all:'rim'}
const starFor=i=>stars.find(c=>c.i===i)
const completed=stars.filter(c=>c.counts[1]===7).length
el('total').textContent=number(total)
el('fill').style.width=100*total/2240+'%'
el('complete').textContent=completed+' of '+stars.length+' complete'
let mode
function active(key,i,crossing=false){
 if(mode==='tests'||key==='tests'){
  obstacles=false
  pressed('barriers',false)
 }
 mode=key
 for(const k of Object.keys(lists))el(k).hidden=k!==key
 el(key).value=i
 const trial=key==='tests'
 el('frames').classList.toggle('trial',trial)
 for(const [button,on] of Object.entries({
  join:key==='sites'&&i===409,grow:key==='sites'&&i===410,trial,
  latest:key==='sites'&&changes.some(s=>s.i===i&&s.labels[1]===total)
 }))pressed(button,on)
 el('mesh').setAttribute('aria-label',trial?'Plus branch':'Later fan')
 el('oldmesh').setAttribute('aria-label',trial?'Minus branch':'Earlier fan')
 for(const child of el('map').children)
  child.setAttribute('aria-current',String(+child.value===i))
 el('hover').textContent=describe(starFor(i))
 const url=crossing?'#crossing-251':'#'+modeName[key]+'-'+i
 if(location.hash!==url)history.replaceState(null,'',url)
}
function rimModel(site,j){
 const {i,pairs,patches,counts}=site, {P,T}=data.bases[j]
 const chosen=patches[j]
 const ids=[...new Set(chosen.flatMap(k=>T[k]))]
 const idx=new Map(ids.map((k,n)=>[k,n]))
 return {
  P:ids.map(k=>P[k]), T:chosen.map(k=>T[k].map(v=>idx.get(v))),
  roles:chosen.map(k=>i===409&&[686,1516,2487].includes(k)?'obstacle':k>=data.bases[0].T.length?'added':'old'),
  labels:[i,...pairs[j]].map(v=>idx.get(v)),count:counts[j]
 }
}
function select(site){
 const {i,labels,pairs,delta}=site
 const all=!!site.patches
 const models=site.models??[rimModel(site,0),rimModel(site,1)]
 selected={...site,models}
 active(all?'all':'sites',i)
 el('context').hidden=false
 el('barriers').hidden=i!==409
 el('fold').hidden=i!==410||all
 if(!el('fold').hidden)resetFold()
 for(const [j,v] of models.entries()){
  const [,a,b]=v.labels
  el('stage'+j).textContent=number(labels[j])+' faces'
  el('count'+j).textContent=v.count+' / 7'
  const name=v.count===7?(i===409?'New edge':'Edge'):'Gap span'
  el('d'+j).textContent=name+'  '+Math.hypot(...sub(v.P[a],v.P[b])).toFixed(6)
 }
 const remaining=7-models[1].count
 el('title').textContent='Site '+i+' · '+(remaining?models[1].count+' of seven faces':'complete fan')
 const tip=delta.length?'Orange marks the new '+(delta.length===1?'triangle.':'triangles.'):'The same triangles surround this vertex in both fits.'
 el('info').textContent=i===409?'The gap between 410 and 1976 grew from 0.394279 to a unit edge. The orange triangle closes the fan.':
  i===410&&!all?'Closing 409 gave 410 its third triangle. Two more wrap tightly around it. Try other fold angles below.':
  tip+' '+(remaining?'The open ends are '+pairs[1].join(' and ')+'.':'All seven triangles meet at this vertex.')
 el('bound').textContent=i===409?'Show Obstacles to see the three older triangles that blocked this join.':
  i===410&&!all?'The direction at 1976 changed enough to allow the first tight fold.':
  i===262?'To close this fan, either 429 or 2023 must move more than 0.062 edge lengths, even with 1981 free.':
  remaining===0?'Seven triangles meet at the center.':remaining===1?'One triangle remains to close the fan.':remaining+' triangles remain to close the fan.'
 el('added').textContent=delta.length?'Added '+delta.map(f=>'('+f.join(', ')+')').join('  ·  '):'Rim position '+(stars.indexOf(site)+1)+' of 385'
 orbit.home(...site.view)
}
function openSite(key,entry){
 if(key==='tests')showTrial(entry)
 else select(entry)
}
for(const [key,items] of Object.entries(lists)){
 el(key).replaceChildren(...items.map(c=>new Option(c.obstacles?'Crossings 251':(key==='tests'?'Corners ':'Site ')+c.i,c.obstacles?'walls':c.i)))
 el(key).onchange=()=>openSite(key,items[el(key).selectedIndex])
}
function gain(i){select(changes.find(c=>c.i===i))}
el('join').onclick=()=>gain(409)
el('grow').onclick=()=>gain(410)
el('trial').onclick=()=>showTrial(data.blocked)
el('latest').onclick=()=>select(changes[0])
el('more').onclick=()=>{
 const list=lists[mode]
 openSite(mode,list[(el(mode).selectedIndex+1)%list.length])
}
el('barriers').onclick=()=>{obstacles=!obstacles;pressed('barriers',obstacles);orbit.change()}
el('context').onclick=()=>{neighbors=!neighbors;pressed('context',neighbors);orbit.change()}
el('measure').onclick=()=>{measured=!measured;pressed('measure',measured);orbit.change()}
el('reset').onclick=()=>orbit.home(...selected.view)
el('angle').oninput=testFold
el('actual').onclick=resetFold
el('notes').onclick=()=>el('paper').showModal()
function describe(s){
 const [a,b]=s.counts
 return 'Site '+s.i+' · '+b+' of 7 faces'+(b>a?' · gained '+(b-a):'')
}
for(const s of stars){
 const b=document.createElement('button')
 b.value=s.i
 b.className=s.delta.length?'gained':s.counts[1]===7?'seven':s.counts[1]===6?'six':'partial'
 b.title=describe(s)
 b.setAttribute('aria-label',b.title)
 b.onfocus=b.onmouseenter=()=>el('hover').textContent=b.title
 b.onclick=()=>{
  select(s)
  el('all').focus({preventScroll:true})
  document.querySelector('nav').scrollIntoView({block:'start'})
 }
 el('map').append(b)
}
el('map').onmouseleave=()=>el('hover').textContent=describe(starFor(selected.i))
function navigate(){
 const [route,num]=location.hash.slice(1).split('-')
 if(route==='travel'){
  gain(262)
  history.replaceState(null,'','#travel')
  el('travel').scrollIntoView()
  return
 }
 if(route==='crossing'||route==='251')return showTrial(data.blocked)
 const key=Object.keys(lists).find(k=>modeName[k]===route)??'sites'
 const site=lists[key].find(c=>!c.obstacles&&c.i===Number(num||route))
 if(site)openSite(key,site)
 else gain(409)
}
window.addEventListener('hashchange',navigate)
navigate()

const bars=el('distribution')
for(const bound of data.levels){
 const bar=document.createElement('span')
 bar.style.height=(100*bound/800000)+'%'
 bars.append(bar)
}
function movement(){
 const r=Number(el('radius').value)*1000
 const count=data.levels.filter(v=>v>=r).length
 const anchors=data.anchors.filter(v=>v>=r).length
 el('distance').textContent='Distance in edge lengths · '+(r/1e6).toFixed(3)
 el('radius').setAttribute('aria-valuetext',(r/1e6).toFixed(3)+' edge lengths')
 bars.style.setProperty('--threshold',100*r/800000+'%')
 for(let i=0;i<data.levels.length;i++)bars.children[i].classList.toggle('above',i<count)
 el('moves').textContent=(count?'At least '+count+(count===1?' vertex must':' vertices must')+' move farther.':'No movement above this distance is forced by this test.')+
  (anchors?' Even excluding tips attached to just one triangle, the lower bound is '+anchors+'.':'')
}
el('radius').oninput=movement
movement()
