const {openEnds,old,pure,prev,dirs,x:P,t:T,strips,ring,counts,tipStart,bands}=data
const navy=[103,141,176],orange=[239,141,55],jade=[6,156,142],gray=[190,199,207],red=[172,58,34],sand=[213,168,93]
const layer=[[29,67,93],[40,102,137],[68,122,154],[101,151,191],[160,183,206],jade]
const fc=['','','#902e26','#c0573a','#d68a41','#e5bf78','#91b7c0','#09766e']
const total=[0,7,35,112,315,847,2240],actual=[0,7,35,112,315,847,T.length-635]
const rgb=c=>'rgb('+c.join(',')+')'
const str=(id,s)=>el(id).textContent=s
const visual=el('mesh'),map=el('map'),slide=el('slide')
let oldScene,oldMarks=[],activeChord=null
let mode=0,showCount=69,band=6,rt=0,fan=ring.indexOf(297),picked=-1
let context=false,isolated=false,routeOnly=false,bandOnly=false,baseOnly=false
const belong=T.map((_,i)=>strips.findIndex(([a,b])=>i>=a&&i<b))
let visible=[],shades=[],path=[],marks=[],pair=null,scene
function render(cv,view,fast){
 if(!scene||!cv.clientHeight)return
 const former=cv.id==='oldmesh'
 if(mode===3&&!former)render(el('oldmesh'),view,fast)
 const r=draw(cv,former?oldScene:scene,mode===3?{...view,zoom:view.zoom*.88,dy:view.dy+.035}:view,pair,fast)
 if(path.length){
  const ctx=cv.getContext('2d'),px=r.px
  for(const [w,col] of [[5,'#fff3de'],[2.5,'#822719']]){
   ctx.beginPath()
   path.forEach(i=>ctx.lineTo(...r.p[i].slice(0,2)))
   ctx.strokeStyle=col;ctx.lineWidth=w*px;ctx.lineJoin='round';ctx.stroke()
  }
  for(const i of path){
   ctx.beginPath();ctx.arc(...r.p[i].slice(0,2),3.6*px,0,7);ctx.fillStyle='#812d15';ctx.fill()
   ctx.strokeStyle='white';ctx.lineWidth=px;ctx.stroke()
  }
 }
 const line=activeChord
 if(mode===3&&line&&(!former||!line.newOnly)){
  const ctx=cv.getContext('2d'),px=r.px
  ctx.save();ctx.beginPath()
  for(const i of line)ctx.lineTo(...r.p[i].slice(0,2))
  ctx.setLineDash([6*px,4*px]);ctx.lineWidth=3*px;ctx.strokeStyle='#8b2417';ctx.stroke();ctx.restore()
 }
 label(cv,r,(former?oldMarks:marks).map(i=>[i,String(i),'#76321e']))
 return r
}
function inspect(k){
 if(k<0)return
 const j=visible[k],s=T[j],id=belong[j]
 str('inspect',s.join(' – ')+(id>=0?' · Bridge '+(id+1):'')+(bands[j]>0?' · Ring '+bands[j]:''))
 el('at').hidden=id<0||mode===2
 picked=id
}
const camera3=camera('mesh',render,inspect)
function reset(){
 const a=mode===2&&isolated?[1.24,-.58]:mode===3?(ring[fan]===297?[.68,1.10]:dirs[fan]):[.94,-.57]
 camera3.home(...a)
}
el('at').onclick=()=>{rt=picked;isolated=false;go(2)}
function row(id,parts){
 el(id).innerHTML=parts.map(([s,c])=>'<span style="--c:'+(typeof c==='string'?c:rgb(c))+'">'+s+'</span>').join('')
}
function toggle(txt,on,fn){
 const b=document.createElement('button');b.innerText=txt;b.setAttribute('aria-pressed',String(on));b.onclick=()=>{fn();update()};el('tools').append(b)
}
function update(){
 el('compare').classList.toggle('dual',mode===3);activeChord=null
 visible=[];shades=[];path=[];marks=[];pair=null
 el('at').hidden=true;str('inspect','');el('tools').replaceChildren()
 let title,about,big,unit,sequence,detail,stats,caption,legend
 const use=(i,c)=>{visible.push(i);shades.push(c)}
 const frameCol=j=>j<1725?navy:j<tipStart?sand:j<2544?jade:orange
 let label,min=1,max,value
 if(mode===0){
  title=baseOnly?'The previous frame':'The refitted frame'
  about=baseOnly?'This is the geometry before the refit. It carried 201 complete stars on the fifth rim.':'The gold strips carry the 69 return routes. Orange triangles close part of the sixth ring.'
  max=69;min=0;label='Bridges shown';value=showCount
  const k=baseOnly?0:showCount
  T.forEach((_,j)=>{if(baseOnly?j<2544:(j<1725||j>=tipStart||belong[j]<k))use(j,frameCol(j))})
  big=visible.length.toLocaleString('en-US')+' faces';unit=baseOnly?'Previous frame with all 69 bridges':'In view · '+k+' of 69 bridges'
  sequence=baseOnly?'201 complete fans on the fifth rim':'1,725 original + '+strips.slice(0,k).reduce((c,[a,b])=>c+b-a,0)+' bridge + 173 rim + '+(T.length-2544)+' new'
  detail=baseOnly?'Switch back to see the new frame.':'The slider filters the view. The proof uses the complete surface.'
  stats=baseOnly?[['Vertices','1,975'],['Full stars','433']]:[['Refit vertices',P.length.toLocaleString('en-US')],['Handles / rims','29 / 12'],['Complete stars',232+counts.filter(c=>c===7).length]]
  caption=baseOnly?'Showing the earlier placement.':'Select a gold triangle to trace its bridge.'
  legend=[['Disk',navy],['Bridges',sand],['Earlier rim',jade]];if(!baseOnly)legend.push(['New faces',orange])
  toggle('Previous',baseOnly,()=>{baseOnly=true})
  toggle('Refit',!baseOnly&&showCount===69,()=>{baseOnly=false;showCount=69})
 }else if(mode===1){
  max=6;value=band;label='Outer ring'
  title='Ring '+band;about='Ring number is measured from site 0. Each step follows one edge of the tiling.'
  T.forEach((_,j)=>{const b=bands[j];if(b>0&&(bandOnly?b===band:b<=band))use(j,b===6&&j>=2544?orange:layer[b-1])})
  const lo=bandOnly?band-1:0
  big=(actual[band]-actual[lo]).toLocaleString('en-US')+' / '+(total[band]-total[lo]).toLocaleString('en-US')
  unit=bandOnly?'In the selected band':'Through ring '+band
  sequence='Center 0 · '+(total[band]-actual[band])+' missing'
  detail=band===6?'Each highlighted triangle fills a distinct slot in the target disk.':'The entire band is present in the repeated disk.'
  stats=[['In this band',(actual[band]-actual[band-1])+' / '+(total[band]-total[band-1])],['Largest complete radius',5]]
  caption='The 635 bridge faces outside the sixth ring are hidden.'
  legend=band===6?[['Earlier rings',layer[4]],['Earlier sixth band',jade],['Added to ring six',orange]]:[['Outermost band',layer[band-1]]]
  if(bandOnly)legend=legend.slice(band===6?1:0)
  toggle('Cumulative',!bandOnly,()=>bandOnly=false)
  toggle('Band only',bandOnly,()=>bandOnly=true)
  if(!bandOnly||band===1)marks=[0]
 }else if(mode===2){
  max=strips.length;value=rt+1;label='Bridge'
  const [a,b,ends,walk]=strips[rt]
  const nodes=new Set(walk),focus=new Set(ends)
  T.forEach((f,j)=>{
   const hit=j>=a&&j<b
   if(hit||!isolated&&(routeOnly?f.some(i=>nodes.has(i)):true))use(j,hit?orange:f.some(i=>nodes.has(i))?navy:gray)
  })
  if(!isolated){path=walk;marks=[0]}else marks=ends
  title='Bridge '+value+' of '+max
  about=isolated?'The strip meets the rest of the disk at the two labeled edges.':'The red walk starts at 0, crosses the strip and returns to 0 on the frame. The line also shows hidden edges.'
  big=isolated?(b-a)+' triangles':(walk.length-1)+' steps'
  unit=isolated?'In the connecting strip':'One trip around this circuit'
  sequence=isolated?'Edges '+ends.slice(0,2).join(' – ')+' and '+ends.slice(2).join(' – '):walk.join(' › ')
  detail=isolated?'Both end edges have fixed positions in the disk. The proof allows the two ends to move with different states.':'In the lifted sheet each trip reaches another copy of the center.'
  stats=[['Strip faces',b-a],['Attachment 1',ends.slice(0,2).join(' – ')],['Attachment 2',ends.slice(2).join(' – ')]]
  legend=isolated?[['Selected strip',orange]]:[['Route','#822719'],['Adjacent faces',navy],['Strip',orange]]
  caption=isolated?'All four attachment sites are marked.':'Each route is a walk on existing unit edges.'
  toggle('Whole',!isolated&&!routeOnly,()=>{isolated=false;routeOnly=false;reset()})
  toggle('Path',!isolated&&routeOnly,()=>{isolated=false;routeOnly=true;reset()})
  toggle('Strip',isolated,()=>{isolated=true;reset()})
 }else{
  max=ring.length;value=fan+1;label='Rim position'
  const id=ring[fan],star=T.filter(q=>q.includes(id)),near=new Set(star.flat())
  const oldStar=T.slice(0,2544).filter(q=>q.includes(id)),was=new Set(oldStar.flat()),former=[],c=[]
  T.forEach((f,j)=>{
   if(f.includes(id))use(j,j>=2544?orange:jade)
   else if(context&&f.some(i=>near.has(i)))use(j,gray)
   if(j<2544&&(f.includes(id)||context&&f.some(i=>was.has(i)))){former.push(f);c.push(f.includes(id)?navy:gray)}
  })
  oldScene=model(prev,former,c)
  title='Site '+id
  const gained=counts[fan]-old[fan],closed=counts[fan]===7,wasBlocked=pure.includes(id)
  const name=closed?(gained?'Newly closed':'Already closed'):'Open fan'
  about=wasBlocked?'The earlier disk ruled out closure here with its positions fixed.':closed?'Seven triangles now meet here.':'All missing triangles at this site belong to ring six.'
  big=old[fan]+' → '+counts[fan];unit='Incident triangles · '+name
  sequence=closed?'Complete fan':(7-counts[fan])+' still needed at this site'
  detail=wasBlocked&&closed?'Moving the old disk made this closure possible. The earlier obstruction still holds at the old positions.':gained?'This fan gained '+gained+' '+(gained===1?'triangle.':'triangles.'):'The refit retains all earlier faces here.'
  const ends={297:[764,765],280:[725,726],341:[867,868],360:[908,909]}[id]
  marks=[id];oldMarks=[id]
  if(ends){
   activeChord=ends;marks.push(...ends);oldMarks.push(...ends)
   const dist=x=>Math.hypot(...sub(x[ends[0]],x[ends[1]])).toFixed(5)
   sequence=dist(prev)+' → '+dist(P)+' units'
   detail='The dashed span joins '+ends[0]+' and '+ends[1]+'. Two unit equilateral triangles can span at most √3 ≈ 1.73205.'
  }
  if(!ends&&openEnds[id]){
   const [a,b]=openEnds[id]
   activeChord=[a,b];activeChord.newOnly=true
   marks.push(a,b)
   sequence='Open chord · '+Math.hypot(...sub(P[a],P[b])).toFixed(5)
   detail='The missing triangle requires distance 1 between '+a+' and '+b+'.'+(id===403?' This is the closest of 76 gaps. Swinging the loose tip alone fails the fold test.':'')
  }
  stats=[['Newly closed',counts.filter((d,j)=>d===7&&old[j]<7).length],['Complete on rim',counts.filter(d=>d===7).length+' / 385']]
  str('was','Before · '+old[fan]+' / 7');str('now','Refit · '+counts[fan]+' / 7')
  caption='Both views turn together. Compare the actual positions before and after the refit.'
  legend=[['Before',navy],['Refitted',jade],['New faces',orange]]
  toggle('Fan only',!context,()=>context=false)
  toggle('Neighbors',context,()=>context=true)
  toggle('Next closure',false,()=>{do{fan=(fan+1)%385}while(counts[fan]!==7||old[fan]===7);reset()})
  drawMap()
 }
 for(const [id,t] of Object.entries({kind:['FINITE FRAME','DISTANCE FROM CENTER','INDEPENDENT CIRCUIT','FIFTH RIM'][mode],name:title,about,big,unit,sequence,detail,caption,label,value}))str(id,t)
 slide.min=min;slide.max=max;slide.value=value
 slide.disabled=mode===0&&baseOnly
 el('prev').disabled=value<=min||slide.disabled;el('next').disabled=value>=max||slide.disabled
 row('leg',legend);el('stats').querySelector('tbody').innerHTML=stats.map(([s,v])=>'<tr><td>'+s+'</td><td>'+v+'</td></tr>').join('')
 for(const b of document.querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',String(+b.dataset.m===mode))
 scene=model(mode===0&&baseOnly?prev:P,visible.map(i=>T[i]),shades);camera3.change()
}
function setVal(n){if(mode===0)showCount=n;else if(mode===1)band=n;else if(mode===2)rt=n-1;else fan=n-1;update();if(mode===3)reset()}
slide.oninput=()=>setVal(+slide.value)
el('prev').onclick=()=>setVal(+slide.value-1);el('next').onclick=()=>setVal(+slide.value+1)
function go(m){mode=m;update();reset()}
for(const b of document.querySelectorAll('[data-m]'))b.onclick=()=>go(+b.dataset.m)
el('fit').onclick=reset
function drawMap(){
 const w=map.clientWidth,h=map.clientHeight,r=2
 map.width=w*r;map.height=h*r
 const ctx=map.getContext('2d');ctx.scale(r,r)
 const dw=w/55,dh=h/7
 for(const [i,d] of counts.entries()){
  let x=(i%55)*dw,y=Math.floor(i/55)*dh
  ctx.fillStyle=fc[d];ctx.fillRect(x+.5,y+1,dw-1,dh-2)
  if(dw>=13){ctx.fillStyle=[2,3,7].includes(d)?'white':'#1f2a2c';ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.fillText(d,x+dw/2,y+dh/2+4)}
  if(d===7&&old[i]!==7){ctx.strokeStyle='#ffc050';ctx.lineWidth=2.8;ctx.strokeRect(x+1.3,y+2,dw-2.6,dh-4)}
  if(pure.includes(ring[i])){
   ctx.beginPath();ctx.arc(x+dw*.77,y+dh*.23,Math.min(2.8,dw*.28),0,7);ctx.fillStyle='#12181b';ctx.fill()
  }
  if(i===fan){ctx.strokeStyle='#141f26';ctx.lineWidth=2.8;ctx.strokeRect(x+1.4,y+1.4,dw-2.8,dh-2.8)}
 }
 el('siteid').value=ring[fan]
 const tag=pure.includes(ring[fan])?'This geometry could not close on the previous disk. ':''
 str('reason',tag+'Before the refit this site had '+old[fan]+' incident triangles. '+(counts[fan]===7?(old[fan]===7?'It remains complete.':'It now closes.'):(7-counts[fan])+' still missing.'))
 str('info','Site '+ring[fan]+' · '+counts[fan]+' of 7 triangles · row '+(1+Math.floor(fan/55))+', column '+(fan%55+1))
}
function pick(i){fan=i;if(mode===3){update();reset()}else drawMap()}
map.onclick=e=>{const b=map.getBoundingClientRect();pick(clamp(Math.floor((e.clientY-b.top)*7/b.height),0,6)*55+clamp(Math.floor((e.clientX-b.left)*55/b.width),0,54))}
for(let s of ring.slice().sort((a,b)=>a-b))el('siteid').add(new Option(s,s))
el('siteid').onchange=()=>pick(ring.indexOf(+el('siteid').value))
el('wide').onclick=()=>{fan=ring.indexOf(297);context=false;go(3);el('lab').scrollIntoView({block:'start'})}
el('closegap').onclick=()=>{fan=ring.indexOf(403);context=false;go(3);el('lab').scrollIntoView({block:'start'})}
el('metric').onclick=()=>{let i=fan;do{i=(i+1)%385}while(!pure.includes(ring[i]));pick(i)}
el('gap').onclick=()=>{let i=fan;do{i=(i+1)%385}while(counts[i]===7);pick(i)}
el('frommap').onclick=()=>{go(3);el('lab').scrollIntoView({block:'start'})}
row('mapleg',[2,3,4,5,6,7].map(i=>[i+' faces · '+counts.filter(c=>c===i).length+' sites',fc[i]]))
new ResizeObserver(drawMap).observe(map);drawMap();go(3)
