import {accordion,crossingExample,releaseExample,add,sub,dot,mul,cross,unit} from './accordion.js'
import {regrow} from './rings.js'
import {patternScene} from './paths.js'

const el=id=>document.getElementById(id)
const canvas=el('foldMap'),ctx=canvas.getContext('2d')
const buttons=(key,fn)=>document.querySelectorAll('[data-'+key+']').forEach(b=>fn(b,+b.dataset[key]))
const setOn=(key,value)=>buttons(key,(b,v)=>b.setAttribute('aria-pressed',v===value))
let root=566,site=0,spread=true,time=80,fold,poses,pattern,rim,sheet,drag,animate
let yaw,pitch
const steps={534:0,566:0}
const fmt=v=>v<.00001?v.toExponential(4).replace('e-','e−'):v.toFixed(7)

function reset(){
 yaw=site?-.79:-.42
 pitch=site?.71:.92
 if(fold?.site===site&&fold.root===root)draw()
}
function draw(){
 if(!fold)return
 const {x,tip:[a,b,c,d],fold:stack,extra,join}=fold
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1)
 canvas.width=Math.round(w*dpr)
 canvas.height=Math.round(h*dpr)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.fillStyle='#a9def02a'
 for(let i=14;i<w;i+=24)for(let j=15;j<h;j+=24)ctx.fillRect(i,j,1.6,1.6)
 const e=unit(sub(x[d],x[c])),f=unit(sub(x[root],mul(add(x[c],x[d]),.5))),n=unit(cross(e,f))
 const exploded=spread&&!site
 const project=(v,layer)=>{
  const p=sub(x[v],x[root])
  const a=dot(p,e),b=dot(p,f),z=dot(p,n)+layer*(exploded?.39*2**(-steps[root]/4):0)
  const i=a*Math.cos(yaw)-b*Math.sin(yaw),j=a*Math.sin(yaw)+b*Math.cos(yaw)
  return [i,-j*Math.cos(pitch)-z*Math.sin(pitch),z*Math.cos(pitch)-j*Math.sin(pitch)]
 }
 const parts=[...stack,...join,...extra].map((t,k)=>{
  const coords=t.map(v=>project(v,1-k))
  const color=k===0?'#fb9c46':k===1?'#699eff':k===2?'#29c4ab':k<3+join.length?'#91b4c6':k%2?'#cf9cfe':'#a07fe5'
  return {t,coords,color,z:coords.reduce((s,c)=>s+c[2],0)/3}
 })
 const vs=parts.flatMap(t=>t.coords)
 const range=i=>[Math.min(...vs.map(p=>p[i])),Math.max(...vs.map(p=>p[i]))]
 const [l,r]=range(0),[u,v]=range(1)
 const scale=Math.min((w-88)/Math.max(r-l,.78),(h-130)/Math.max(v-u,.5),w*.76)
 const pt=([a,b])=>[w/2+scale*(a-(l+r)/2),h/2+scale*(b-(u+v)/2)]
 const stroke=(list,color,width,closed=false)=>{
  ctx.beginPath()
  list.forEach((p,i)=>i?ctx.lineTo(...pt(p)):ctx.moveTo(...pt(p)))
  if(closed)ctx.closePath()
  ctx.strokeStyle=color
  ctx.lineWidth=width
  ctx.stroke()
 }
 ctx.lineJoin='round'
 if(exploded){
  ctx.setLineDash([4,5])
  for(const [i,j] of [[0,1],[1,2]]){
   for(const id of stack[i].filter(p=>stack[j].includes(p))){
    stroke([project(id,1-i),project(id,1-j)],'#c5e2eeab',1.3)
   }
  }
  ctx.setLineDash([])
 }
 const shades=parts.slice().sort((p,q)=>p.z-q.z)
 for(const {color,coords} of shades){
  stroke(coords,color,1.6,true)
  ctx.fillStyle=color+(exploded?'d6':'97')
  ctx.fill()
  stroke(coords,'#ffffff95',.8,true)
  for(const p of coords){
   ctx.beginPath()
   ctx.arc(...pt(p),3.3,0,Math.PI*2)
   ctx.fillStyle='#ecfbff'
   ctx.fill()
  }
 }
 const labels=site?[[site,0],[2422,0],[root,0]]:exploded&&steps[root]<6?[[a,1],[b,1],[c,-1],[d,-1],[root,0]]:[[root,0],[a,0],[b,0]]
 ctx.font='600 '+(w<420?11:12)+'px Inter, sans-serif'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 const placed=[]
 for(const [id,layer] of labels){
  const [px,py]=pt(project(id,layer))
  const label=site&&id===2422?'R2422':!site&&(!exploded||steps[root]>=6)&&id!==root?'R'+id+' / '+(id===a?'R'+c:'R'+d):'R'+id
  const size=ctx.measureText(label).width+16
  const lx=Math.max(6+size/2,Math.min(w-6-size/2,px+(px>w/2?18:-18)))
  let ly=py+(py<h/2?-19:19)
  for(const [i,j] of placed)if(Math.abs(i-lx)<size&&Math.abs(j-ly)<25)ly+=ly<h/2?26:-26
  if(lx+size/2>w-93&&ly<56)ly=py+18
  if(lx+size/2>w-130&&ly>h-55)ly=py-18
  placed.push([lx,ly])
  ctx.fillStyle=site&&id===2422?'#f3e9ff':'#102d40ef'
  ctx.beginPath()
  ctx.roundRect(lx-size/2,ly-11,size,22,5)
  ctx.fill()
  ctx.fillStyle=site&&id===2422?'#442d6c':'white'
  ctx.fillText(label,lx,ly)
 }
 el('viewLabel').textContent=site?'R'+site+' · 7 faces · true scale':exploded?'R'+root+' · layers separated for display':'R'+root+' · true scale'
}
let side=0
function showPiercing(){
 if(!poses)return
 const turn=+el('turn').value
 const {face,edge,t,weights}=crossingExample(sheet,poses[time],side,turn)
 const x=60+200*weights[1]+100*weights[2]
 const y=202-100*Math.sqrt(3)*weights[2]
 setOn('side',side)
 el('turnLabel').textContent='R'+face[1]
 el('leftLabel').textContent='R'+face[0]
 el('rightLabel').textContent='R'+face[1]
 el('turnValue').textContent='−'+turn.toFixed(1)+'°'
 el('piercing').setAttribute('cx',x)
 el('piercing').setAttribute('cy',y)
 el('leader').setAttribute('d','M41 120 V'+(y-26)+' L'+x+' '+y)
 el('edgeM').textContent='R'+edge[0]
 el('edgeN').textContent='R'+edge[1]
 el('slice').style.left=(t*100)+'%'
 el('where').textContent=(t*100).toFixed(2)+'% along the edge from R'+edge[0]
}
let drop=348,variant,exchange
function showRelease(){
 if(!exchange)return
 const {face,edge,weights,gaps,t,sign}=releaseExample(variant,exchange[time],drop)
 setOn('drop',drop)
 el('retain').textContent=(385-gaps.length)+' / 385'
 el('gaps').textContent=gaps.map(i=>'R'+i).join(', ')
 el('dropA').textContent='R'+face[0]
 el('dropB').textContent='R'+face[1]
 el('removed').setAttribute('cx',60+200*weights[1]+100*weights[2])
 el('removed').setAttribute('cy',202-100*Math.sqrt(3)*weights[2])
 el('dropEdge').textContent='R'+edge[0]+' to R'+edge[1]+' · '+(t*100).toFixed(2)+'% along'
 el('branch').textContent=sign>0?'Positive':'Negative'
}
function update(){
 showRelease()
 if(!poses)return
 const exp=steps[root]
 fold=accordion(sheet,poses[time],root,2**(-exp),site)
 showPiercing()
 const [a,b,c,d]=fold.tip
 setOn('root',root);setOn('site',site);setOn('frame',time)
 el('pairA').textContent='R'+a+' to R'+c
 el('pairB').textContent='R'+b+' to R'+d
 el('scale').textContent=exp?'1 / '+(2**exp).toLocaleString('en-US'):'1'
 el('tight').min=site?4:0
 el('tight').value=exp
 el('tight').setAttribute('aria-valuetext',el('scale').textContent)
 el('initial').textContent=site?'1 / 16':'Original'
 el('time').value=time
 el('spread').hidden=!!site
 el('spread').setAttribute('aria-pressed',spread)
 el('distA').textContent=fmt(fold.chords[0])
 el('distB').textContent=fmt(fold.chords[1])
 // State the exact rational bound. Rounding up could overstate a certified value.
 el('lower').textContent='1 / '+((site?6250:500)*2**exp).toLocaleString('en-US')
 el('how').textContent=site===1494?'R1494 puts R2422 outside the green band. Even if we free R2422, the first two violet faces already block R921.':site===921?'Four violet faces complete R921 with R2422 inside the green band. R1494 stays open.':'Slide right to halve the opening parameter. Both growth options use R566 and begin at 1/16 or tighter.'
 el('pathNote').textContent=root===566?'R566 barely moves along these paths. Choose R534 to see the openings change from pose to pose.':'R534 moves between marks. Its opening fraction stays fixed as the underlying hinges turn.'
 draw()
}
function stop(){
 cancelAnimationFrame(animate)
 animate=null
 el('play').textContent='Play'
}
function choosePath(){
 const scene=patternScene(pattern,+el('path').value)
 poses=regrow(scene,rim,sheet).P
 exchange=regrow(scene,rim,variant).P
 update()
}
function start(){
 buttons('drop',(b,k)=>b.onclick=()=>{drop=k;showRelease()})
 buttons('side',(b,k)=>b.onclick=()=>{side=k;showPiercing()})
 el('turn').oninput=showPiercing
 buttons('root',(b,k)=>b.onclick=()=>{root=k;site=0;reset();update()})
 buttons('site',(b,k)=>b.onclick=()=>{
  site=k
  if(site){root=566;steps[566]=Math.max(4,steps[566])}
  reset();update()
 })
 buttons('frame',(b,k)=>b.onclick=()=>{stop();time=k;update()})
 el('tight').oninput=()=>{steps[root]=+el('tight').value;update()}
 el('time').oninput=()=>{stop();time=+el('time').value;update()}
 el('home').onclick=reset
 el('spread').onclick=()=>{spread=!spread;update()}
 el('play').onclick=()=>{
  if(animate){stop();return}
  if(time===120)time=0
  el('play').textContent='Pause'
  const start=performance.now()-time*65
  function play(now){
   time=Math.max(0,Math.min(120,Math.floor((now-start)/65)))
   update()
   if(time===120)stop()
   else animate=requestAnimationFrame(play)
  }
  animate=requestAnimationFrame(play)
 }
 for(let i=0;i<9;i++)el('path').add(new Option('Path '+(i+1),i))
 el('path').onchange=choosePath
 canvas.onpointerdown=e=>{
  drag=[e.clientX,e.clientY,yaw,pitch]
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=drag[2]+(e.clientX-drag[0])*.012
  pitch=drag[3]+(e.clientY-drag[1])*.012
  draw()
 }
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  yaw+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0
  pitch+=e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0
  draw()
 }
 new ResizeObserver(draw).observe(canvas)
 reset()
 choosePath()
}
Promise.all(['patterns','rim','frontier-fit','open567-fit'].map(name=>fetch(name+'.json').then(r=>r.json())))
 .then(data=>{[pattern,rim,sheet,variant]=data;start()})
 .catch(()=>{el('viewLabel').textContent='Sheet unavailable. Reload to retry.'})
