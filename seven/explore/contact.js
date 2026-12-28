import {raster} from './pleat-scene.js'
import {target} from './gaps-scene.js'
import {mapPatch,arc,folded,palette,smaller,others,independent,flapAngle,shiftedSlice,tips,flapColors,proofSites,hingeWindow} from './contact-scene.js'

import {stackShare} from './contact-count.js'

const el=id=>document.getElementById(id)
const canvas=el('mesh'),ctx=canvas.getContext('2d')
let side='L',rising=true,windowData
const sliders=tips.map((_,j)=>el('wing'+j))
let activeTip=0,band=location.hash==='#three'?'shifted':location.hash==='#mixed'?'mixed':'original'
let view=location.hash==='#test'?'test':['#flaps','#mixed','#three'].includes(location.hash)?'flaps':'map',mode='single',patch,shape,yaw,pitch,zoom,start,frame=0
function dot([x,y],r,color){
 ctx.beginPath()
 ctx.arc(x,y,r,0,2*Math.PI)
 ctx.fillStyle=color
 ctx.fill()
 ctx.lineWidth=1.5
 ctx.strokeStyle='#0e2937'
 ctx.stroke()
}
function line(points,width,color,fill){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 ctx.strokeStyle=color
 ctx.lineWidth=width
 ctx.stroke()
}
function mark([a,b,c,d]){
 line([a,b],5,'#0e2937')
 line([a,b],2.6,'#ffdf77')
 for(const p of [a,b])dot(p,4.8,'#ffcf51')
 for(const p of [c,d])dot(p,4.4,'#fff')
}
function tiling(w,h){
 const {p,faces,spines}=patch
 const size=Math.min(w*.49,h*.475)*zoom
 const screen=([x,y])=>[w/2+x*size,h/2+y*size]
 const edge=(a,b)=>arc(p,a,b).map(screen)
 ctx.beginPath()
 ctx.arc(w/2,h/2,size,0,2*Math.PI)
 ctx.strokeStyle='#54778b'
 ctx.lineWidth=1
 ctx.stroke()
 ctx.lineJoin='round'
 for(const [f,kind] of faces){
  if(view==='test'&&!f.every(k=>proofSites.has(k)))continue
  const color=palette[kind]
  const core=['left','right','bridge','cap'].includes(kind)
  line(f.flatMap((a,i)=>edge(a,f[(i+1)%3])),1,'#103348','rgba('+color.join(',')+','+(core?1:.55)+')')
 }
 for(const [a,b] of spines){
  if(view==='test'&&(!proofSites.has(a)||!proofSites.has(b)))continue
  const points=edge(a,b)
  line(points,3.4,'#0f3644')
  line(points,1.5,'#fff')
 }
 if(view==='test'){
  const {steps,active,sites,tip}=windowData
  const xy=k=>edge(k,k)[0]
  for(const [j,pair] of steps.entries()){
   const pts=pair.map(xy)
   line(pts,5,'#0a3548')
   ctx.setLineDash(j===active?[]:[4,4])
   line(pts,2.7,j===active?'#ffeb5b':'#d4edff')
   ctx.setLineDash([])
  }
  for(const k of smaller)dot(xy(k),3.8,'#fff')
  for(const k of others)dot(xy(k),4.7,'#ff941d')
  for(const k of sites){
   const [x,y]=xy(k)
   ctx.beginPath()
   ctx.arc(x,y,k===tip?9:6.8,0,Math.PI*2)
   ctx.strokeStyle=k===tip?'#ffeb5b':'#133544'
   ctx.lineWidth=k===tip?3:1.6
   ctx.stroke()
  }
 }else mark(['L0','R0','W0','W-2'].map(k=>edge(k,k)[0]))
}
function flatView(){return view==='test'||view==='map'}
function draw(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
  frame=0
  const dpr=Math.min(devicePixelRatio||1,2)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(!w||!h)return
  canvas.width=w;canvas.height=h;ctx.scale(dpr,dpr)
  if(flatView())tiling(w/dpr,h/dpr)
  else{
   const pair=mode==='pair'
   const solid=pair?{...shape,faces:shape.faces.slice(0,18)}:shape
   ctx.putImageData(new ImageData(raster(solid,w,h,yaw,pitch,zoom),w,h),0,0)
   const xy=shape.points.map(marker=>target({...shape,marker},w/dpr,h/dpr,yaw,pitch,zoom))
   if(pair){
    const edges=new Set()
    for(const f of shape.faces.slice(18))for(const [i,a] of f.entries()){
     const b=f[(i+1)%3],key=Math.min(a,b)*32+Math.max(a,b)
     if(edges.has(key))continue
     line([xy[a],xy[b]],1.2,'#e5f6ffbb')
     edges.add(key)
    }
   }
   mark([0,6,3,4].map(i=>xy[i]))
   if(view==='flaps'){
    for(const [j,i] of tips.entries())dot(xy[i],5.5,'rgb('+flapColors[j].join(',')+')')
    if(activeTip!==null&&band!=='shifted'){
     const [x,y]=xy[tips[activeTip]]
     ctx.beginPath()
     ctx.arc(x,y,9,0,2*Math.PI)
     ctx.lineWidth=2.2
     ctx.strokeStyle='#fff'
     ctx.stroke()
    }
   }
  }
  el('notice').hidden=true
 })
}
function reset(){pitch=view==='flaps'?.39:.08;yaw=Math.PI+(mode==='pair'?.33:view==='flaps'?.31:0);zoom=flatView()?.97:view==='flaps'?.83:.94;draw()}
function update(){
 const pair=mode==='pair',map=flatView(),t=+el('amount').value/1000
 const free=view==='flaps'
 shape=free?independent(sliders.map(s=>+s.value/1000),band):folded(pair,t)
 patch=mapPatch(pair)
 el('scope').textContent=map?'Tiling · One patch shown':pair?'Two templates':'Folded template'
 el('hint').textContent=map?'13 faces per line':'Drag to rotate'
 el('stars').textContent=pair?'5 of 7':'7 of 7'
 el('explain').textContent=map?'Follow the two white zigzags. The yellow edge joins one vertex of each.':'The yellow edge and white dots stay marked even when hidden behind a face.'
 el('detail').textContent=pair?'Both endless pleats change the order of the copies. Each white dot still needs two triangles to complete its star.':'The four green triangles close both stars opposite the joining edge. Every vertex along each zigzag has seven triangles.'
 el('guide').textContent=map?'The map shows a finite part of the tiling. The triangles look smaller toward the rim because distances are compressed.':
   pair?'The pale wireframe shows the second copy, including hidden edges. At zero the two templates coincide.':'Each bright pleat triangle carries infinitely many faces in the limit. The actual folds open slightly to separate them.'
 el('legend').innerHTML=pair?'<i class="copy"></i>Second copy':'<i></i>Added faces'
 el('scrub').hidden=!pair||map
 el('param').textContent=t.toFixed(3)
 canvas.style.touchAction=map?'pan-y':'none'
 canvas.style.cursor=map?'auto':'grab'
 canvas.setAttribute('aria-label',map?'Map of two zigzags in the hyperbolic tiling. Plus and minus zoom.':'Rotate the folded geometry by dragging or using arrow keys. Plus and minus zoom.')
 const test=view==='test'
 el('paneltitle').textContent=test?'Two neighboring folds':'At the joining edge'
 el('cases').hidden=free
 el('flapdata').hidden=!free
 el('normaldata').hidden=test||free
 if(free){
  const shifted=band==='shifted'
  el('shiftinfo').hidden=!shifted
  el('freecontrols').hidden=shifted
  el('paneltitle').textContent=shifted?'Where the fourth copy fails':'Turn the four flaps'
  const degrees=value=>(180/Math.PI*flapAngle(value,band)).toFixed(2)+'°'
  const mixed=band==='mixed'
  const high=mixed?sliders.filter(s=>flapAngle(+s.value/1000,band)>2*Math.atan(31/16)).length:band==='upper'?4:0
  el('beta').textContent=degrees(.875)+' to '+degrees(1.875)+' · '+(22-2*high)+' gaps tested'
  el('mixinfo').hidden=el('mixproof').hidden=!mixed
  el('caution').hidden=el('wideproof').hidden=mixed
  for(const b of document.querySelectorAll('[data-band]'))b.setAttribute('aria-pressed',String(b.dataset.band===band))
  el('scope').textContent='30 vertices · Folded limit'
  el('explain').textContent='Drag to rotate. The four dots mark the flap tips, even when hidden. The white ring follows your last adjustment.'
  if(shifted){
   el('explain').textContent='Drag to rotate. The green and blue dots mark the two tips in the slice.'
   el('beta').textContent='tan(α/2) = 0.54 · 18 gaps tested'
   updateSlice()
  }
  sliders.forEach((s,j)=>{
   const angle=(180/Math.PI*flapAngle(+s.value/1000,band)).toFixed(2)+'°'
   el('degrees'+j).value=angle
   s.setAttribute('aria-valuetext',angle)
   s.style.setProperty('--flap','rgb('+flapColors[j].join(',')+')')
   const label=s.labels[0]
   label.style.setProperty('--flap','rgb('+flapColors[j].join(',')+')')
  })
 }
 el('testdata').hidden=!test
 if(test){
  const i=Number(el('window').value)
  windowData=hingeWindow(side,i,rising)
  const {steps,active,tip}=windowData
  const label=k=>k.slice(1).replace('-','−')
  const vector=steps[active].map(label).join(' → ')
  el('scope').textContent='30 vertices · 36 triangles'
  el('hint').textContent='Short return'
  el('explain').textContent='Lines join tips three steps apart. Yellow marks the return controlled by a white dot. The dashed return can be larger.'
  el('span').textContent=label(side+i)+' to '+label(side+(i+4))
  el('smallprint').textContent='For matching order, the white tip at '+label(tip)+' bounds the '+vector+' return by 1.1 × D. Switch direction to see the other tip take over.'
  canvas.setAttribute('aria-label','Completed contact on the tiling. '+el('smallprint').textContent)
  for(const btn of document.querySelectorAll('[data-side]'))btn.setAttribute('aria-pressed',String(btn.dataset.side===side))
  for(const btn of document.querySelectorAll('[data-run]'))btn.setAttribute('aria-pressed',String((btn.dataset.run==='up')===rising))
 }
 for(const key of ['view','case'])for(const b of document.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',String(b.dataset[key]===(key==='view'?view:mode)))
 draw()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;if(view==='test'||view==='flaps')mode='single';if(view==='flaps')chooseFit(flapFit());update();reset()}
for(const b of document.querySelectorAll('[data-case]'))b.onclick=()=>{
 mode=b.dataset.case
 if(mode==='pair')view='fold'
 else if(view==='test')view='map'
 reset()
 update()
}
el('amount').oninput=update
el('window').oninput=update
for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>{side=b.dataset.side;update()}
for(const b of document.querySelectorAll('[data-run]'))b.onclick=()=>{rising=b.dataset.run==='up';update()}
el('try').onclick=()=>document.querySelector('[data-view="test"]').click()
sliders.forEach((s,j)=>{s.oninput=()=>{activeTip=j;update()}})
function preset(values){
 sliders.forEach((s,j)=>{s.value=values[j]})
 activeTip=null
 update()
 reset()
}
for(const b of document.querySelectorAll('[data-band]'))b.onclick=()=>{
 band=b.dataset.band
 chooseFit(flapFit())
 update()
}
el('equal').onclick=()=>preset([1050,1050,1050,1050])
el('vary').onclick=()=>preset([875,1875,1875,875])
function updateSlice(){
 const distance=+el('cut').value/1000,x=190-210*distance
 const slice=shiftedSlice(distance)
 for(const [j,part] of ['high','low'].entries()){
  const {run,rise,height}=slice[j]
  el(part+'ray').setAttribute('d','M190 200L'+(190-210*run)+' '+(200-210*rise))
  el(part+'spot').setAttribute('cx',x)
  el(part+'spot').setAttribute('cy',200-210*height)
 }
 el('cutline').setAttribute('d','M'+x+' '+(200-210*slice[0].height)+' V'+(200-210*slice[1].height))
 el('cutout').textContent=distance.toFixed(3)
 el('cutread').textContent='Positive height '+slice[0].height.toFixed(3)+' · Negative height '+slice[1].height.toFixed(3)
}
el('cut').oninput=updateSlice
function flapFit(){return band==='shifted'?'shifted':band==='mixed'?'mixed':band==='original'?'free':'combined'}
let fit='fixed'
function showCount(id,value){
 const node=el(id)
 const exact=value.toLocaleString('en-US')
 if(fit==='fixed'){node.removeAttribute('title');node.textContent=exact;return}
 const digits=value.toString()
 const exponent=document.createElement('sup')
 exponent.textContent=digits.length-1
 node.replaceChildren('≈ '+digits[0]+'.'+digits.slice(1,5)+' × 10',exponent)
 node.title=exact
}
function count(){
 const k=Number(el('radius').value)
 const {peak,upper,cap}=stackShare(k,fit)
 el('radiusout').textContent=k
 showCount('required',peak)
 showCount('maxfit',cap)
 el('share').firstElementChild.style.width=upper+'%'
 el('reading').textContent=peak<=cap?'At this radius the count still leaves room for this fit throughout the stack.':
  'At most '+upper+'% of this stack can fit. The other layers need a different fit.'
 for(const b of document.querySelectorAll('[data-radius]'))b.setAttribute('aria-current',String(+b.dataset.radius===k))
}
const options={
 fixed:[60,80,70,'Exact face match · Vertex error ≤ 1/2,000'],
 family:[115,130,125,'Angles vary by layer · Vertex error ≤ 1/40,000'],
 free:[200,220,210,'Original range · Vertex error ≤ 1/4,000,000'],
 shifted:[133,150,145,'Shifted center · Vertex error ≤ 1/4,000,000'],
 mixed:[235,250,245,'Mixed angles · Vertex error ≤ 1/40,000,000'],
 combined:[210,225,220,'Three ranges · Vertex error ≤ 1/4,000,000']
}
function chooseFit(key){
 fit=key
 for(const b of document.querySelectorAll('[data-fit]')){
  const name=b.dataset.fit
  b.setAttribute('aria-pressed',String(name===key))
  for(const part of ['fit','values'])el(name+part).hidden=name!==key
 }
 const r=el('radius'),[min,max,value,rule]=options[key]
 el('rule').textContent=rule
 r.min=min
 r.max=max
 r.value=value
 count()
}
for(const b of document.querySelectorAll('[data-fit]'))b.onclick=()=>chooseFit(b.dataset.fit)
el('radius').oninput=count
for(const b of document.querySelectorAll('[data-radius]'))b.onclick=()=>{el('radius').value=b.dataset.radius;count()}
chooseFit(location.hash==='#family'?'family':view==='flaps'?flapFit():'fixed')
const zoomBy=x=>{zoom=Math.max(.5,Math.min(5,zoom*x));draw()}
el('plus').onclick=()=>zoomBy(1.25)
el('minus').onclick=()=>zoomBy(.8)
el('home').onclick=reset
canvas.onpointerdown=e=>{
 if(flatView())return
 canvas.setPointerCapture(e.pointerId)
 start=[e.clientX,e.clientY,yaw,pitch]
}
canvas.onlostpointercapture=()=>{start=null}
canvas.onpointermove=e=>{
 if(!start)return
 yaw=start[2]+(e.clientX-start[0])*.012
 pitch=start[3]+(e.clientY-start[1])*.012
 draw()
}
canvas.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')zoomBy(1.25)
 if(e.key==='-')zoomBy(.8)
 if(flatView()||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 yaw+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0
 pitch+=e.key==='ArrowDown'?-.12:e.key==='ArrowUp'?.12:0
 draw()
}
update()
reset()
new ResizeObserver(draw).observe(canvas)
