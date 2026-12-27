import {pairPanel,isPair,cost} from './two-waves.js'
import {returnPanel,remaining} from './return-fold.js'
import {passPanel} from './double-pass.js'
import {cornerPanel} from './four-tips.js'
import {frontierPanel} from './frontier.js'
let frontierView
const finalActive=()=>duo===frontierView
const cornerActive=()=>duo===fourTips
const sixActive=()=>duo===sixTips
let sixTips,fourTips,duo,earlierPair,latestPair,newPair,added371,added373
const doubleActive=()=>duo===newPair
const latest=()=>duo===latestPair
const startingSheet=()=>doubleActive()?added373:latest()?added371:added326
import {patchPanel} from './mix.js'
import {sites326,read326,corridor326,line326} from './r326.js'
let mixer,prior326,added326,tipMode='fit'
const tracing326=()=>rebuild&&fit==='wave'&&tipActive()&&tipMode==='route'
const tipActive=()=>waveMode==='tip'||waveMode==='pinch'
import {drawPass,detail,signedGap,gateText,isDetail,jumps} from './wave.js'
let wave,trace,original,lever,twins,stage=341,flipped=false,waveMode='sheet',restore=true,lastFit='paired'
const gains=[297,328,329,294,296,433,508,536,537,538,542,553,567,598]
function highlights(){
 if(isPair(waveMode))return duo.sites(wave)
 if(tipActive())return sites326(wave,tipMode)
 if(waveMode==='mix')return mixer.sites()
 if(waveMode==='open')return Object.keys(wave.holes).map(Number)
 if(waveMode==='trace')return [...trace.layers,...trace.remote].flat().map(v=>wave.ids.indexOf(v))
 return waveMode==='gate'?[297]:jumps[waveMode]?.face||(wave===original?gains.slice(1):wave===lever?gains:[422,555,...gains])
}
function waveView(){
 const steps=[...trace.layers,...trace.remote],n=+$('traceStep').value
 const shown=steps.slice(0,n+1).flat(),current=steps[n]
 const jump=jumps[waveMode]
 $('fitSteps').hidden=waveMode!=='sheet'
 for(const b of document.querySelectorAll('[data-stars]'))b.setAttribute('aria-pressed',stage===+b.dataset.stars)
 $('gateFit').hidden=waveMode!=='gate'
 $('lineGap').hidden=waveMode!=='gate'||flipped
 for(const b of document.querySelectorAll('[data-flip]'))b.setAttribute('aria-pressed',flipped===(b.dataset.flip==='new'))
 $('tracePanel').hidden=waveMode!=='trace'
 $('gatePanel').hidden=waveMode!=='gate'||flipped
 $('jumpPanel').hidden=!jump||tipActive()||isPair(waveMode)
 $('editCount').textContent=shown.length+' / 68'
 const q=$('waveHint')
 if(isPair(waveMode))q.textContent=duo.hint(wave)
 else if(tipActive())q.textContent=read326(wave,model.P,tipMode)
 else if(waveMode==='mix')q.textContent=mixer.hint(385-Object.keys(wave.holes).length)
 else if(jump){
  const edge=jump.other.slice(0,2).map(i=>'R'+i).join('–')
  q.textContent=restore?'The old edge '+edge+' cuts the green face across '+jump.steps+' graph steps. Keeping that face forces an endpoint shift above '+jump.pad+' edges.':'The orange face carries the same edge '+edge+' in the new fit. It clears the green face on all nine paths.'
 }else if(waveMode==='trace'){
  q.textContent=(n===0?'Start at R121. Either new tip R1413 or R1416 forces this change.':n<9?'Unit edges force '+current.length+' more sites near their refitted positions.':n===9?'The 11-step crossing reaches 16 sites around R282.':'The 6-step crossing reaches 3 sites around R855.')+' The slider shows logical steps. Play controls the motion.'
 }else if(waveMode==='gate')q.textContent=flipped?'R495 reflects through the plane of R185, R303 and R496. The spoke clears the green face throughout all nine paths.':gateText(frame)
 else if(waveMode==='open')q.textContent='44 stars still need 45 private sites. Select a parent for its missing labels.'
 else q.textContent=wave===original?'13 stars close together, including R328 and R329. The 339-star fit adds R297.':wave===lever?'R495 reflects across a fold and frees R297. Select 341 stars to see two more reflections.':'Reflections at R422 and R555 close two more stars. Orange shows all 16 gains since the 325-star fit.'
 for(const b of document.querySelectorAll('[data-wave]'))b.setAttribute('aria-pressed',b.dataset.wave===waveMode)
 for(const b of document.querySelectorAll('[data-restore]'))b.setAttribute('aria-pressed',restore===(b.dataset.restore==='old'))
 for(const b of document.querySelectorAll('[data-gate]'))b.setAttribute('aria-pressed',+b.dataset.gate===frame)
 return shown.map(v=>wave.ids.indexOf(v))
}
function waveCamera(){
 if(tracing326())return {...resetView(),theta:-.77,phi:1.218,zoom:.86,dy:-.03}
 const [theta,phi]=jumps[waveMode]?.angle||[-2.95,-1.25]
 return isDetail(waveMode)?{...resetView(),theta,phi}:resetView()
}
import {extend,withClosure,regrow} from './rings.js'
let isolated=false,visible,frontier,extraD=false
let rebuild=false,fit='paired',grown,limits,paired,previous,edgeMode='sheet'
const pairedRoots=[286,287,327,534,328,329]
const rowFor=i=>limits.find(([v])=>v===i)
const compareFit=()=>fit==='before'
let rim=false,rimData,fans,trial,alternate=false,layer='closure',fanGroup='new',extension,closed,showExtra=false
function fanLabels(){
 if(fanGroup==='new')return extension.ids.map(k=>closed.ids.indexOf(k))
 if(fanGroup==='cost')return extension.cover.map(k=>rimData.ids.indexOf(k))
 if(fanGroup==='repair')return (alternate?trial:fans.repair.solution).map(k=>rimData.ids.indexOf(k))
 return Object.keys(fanGroup==='single'?rimData.holes:fanGroup==='pair'?fans.pairs:fans.weights).map(Number)
}
let five=false,rings,depth=5
import {patternScene} from './paths.js'
import {draw} from './surface.js'
const $=id=>document.getElementById(id)
const mesh=$('mesh'), select=$('vertex')
const buttons=[...document.querySelectorAll('[data-v]')]
const resetView=()=>({theta:.28,phi:-.41,zoom:mesh.clientWidth<460?.85:.91,dx:0,dy:0})
let nine=false,pattern=0,paths,scene
const variants=[59,60,62,64,65,67]
let view=resetView(),four=false,triple=false,small=false,all=false,frame=0,id=9,projection,drag,raf,stamp
let scenes,model,poses,fixed,active,ids,distances,top,request
const kind=i=>five?(scene.added.has(i)?1:active.has(i)?2:0):fixed.has(i)?0:active.has(i)?2:1
const ink=i=>['#374f8b','#ad4c17','#006965'][kind(i)]
const marker=i=>['#314c86','#ff952e','#008580'][kind(i)]
const num=v=>nine&&v>0&&v<.0001?v.toExponential(4):v.toFixed(small?10:7)
function paint(coarse=false){
 if(!model)return
 model.P=poses[frame]
 const more=rim&&layer==='closure'&&showExtra&&frame%40===0?extension.last[frame/40]:null
 const showD=rebuild&&fit==='holes'&&frame===120&&extraD&&id===330
 const last=frontier.last
 const display=showD?{...model,P:model.P.concat([last.P.map(x=>x/1e14)]),T:model.T.concat(last.T),colors:model.colors.concat(last.T.map(()=>[252,65,108]))}:more?{...model,P:model.P.concat(more.P.map(p=>p.map(x=>x/1e14))),T:model.T.concat(more.T),colors:model.colors.concat(more.T.map(()=>[235,64,116]))}:model
 let surface=display,stepSites
 visible=null
 $('isolate').hidden=!rebuild
 if(rebuild){
  $('isolate').setAttribute('aria-pressed',isolated)
  $('isolate').textContent=isolated?'Full sheet':'Isolate star'
  if(fit==='wave')stepSites=waveView()
  if(fit==='wave'&&isDetail(waveMode)){
   surface=detail(model,previous,wave,isPair(waveMode)?startingSheet():tipActive()?prior326:paired,frame,waveMode,restore)
   if(waveMode==='gate'&&!flipped){
    const d=signedGap(surface.P,surface.P.at(-1))
    $('lineGap').textContent='Signed line distance  '+(d>=0?'+':'−')+Math.abs(d).toFixed(6)
   }
   visible=new Set(surface.T.flat().filter(i=>i<ids.length))
   $('counts').textContent=isPair(waveMode)?'R'+jumps[waveMode].face[0]+(restore?' · crossing':' · clear'):waveMode==='gate'?(flipped?'R297 · Repaired':'R297 · Local test'):restore?'Old edge · crossing':'Refitted edge · clear'
   $('isolate').hidden=true
  }else if(fit==='wave'&&waveMode==='relay'){
   const layer=duo.trace(wave,model)
   surface=layer.surface
   visible=scene.added
   $('isolate').hidden=true
   $('counts').textContent=layer.count
  }else if(tracing326()){
   surface=corridor326(model,highlights())
   visible=scene.added
   $('isolate').hidden=true
   $('counts').textContent='R326 → R0 → R764 · 11 edges'
  }else if(fit==='wave'&&waveMode==='trace'&&!isolated){
   const on=new Set(stepSites)
   surface={...model,colors:model.T.map(t=>t.some(i=>on.has(i))?[255,151,52]:[167,191,199])}
   $('counts').textContent='R121 · '+on.size+(on.size===1?' site reached':' sites reached')
  }else if(fit==='paired'&&edgeMode!=='sheet'){
   const g=paired.ids.indexOf(1409),old=grown.ids.indexOf(1409)
   const pos=model.P.slice()
   if(edgeMode==='old')pos[g]=previous.P[frame][old]
   const T=[[105,286,468],[534,868,g]]
   visible=new Set(T.flat())
   surface={...model,P:pos,T,stable:[...visible].map(i=>i===g?previous.P[60][old]:model.stable[i]).concat([model.stable[g]]),center:pos[286],
    colors:[[75,198,180],edgeMode==='old'?[255,81,124]:[255,162,65]]}
   $('counts').textContent=edgeMode==='old'?'Old edge · intersection':'New edge · clear'
   $('isolate').hidden=true
  }else if(isolated){
   const T=display.T.filter(t=>t.includes(id))
   visible=new Set(T.flat())
   surface={...display,T,stable:[...visible].map(i=>model.stable[i]||display.P[i]),center:model.P[id],
    colors:T.map(t=>showD&&t.includes(1562)?[252,65,108]:t.some(i=>i>=617)?[255,162,65]:[91,193,185])}
   $('counts').textContent=ids[id]+' · '+T.length+' of 7 faces'
  }else $('counts').textContent=display.P.length+' vertices · '+display.T.length+' faces'
  if(fit==='holes'){
   $('poseD').setAttribute('aria-pressed',showD)
   $('poseD').textContent=showD?'Remove R1421':'Fit R330 at D'
   if(id===330)$('fanStatus').textContent=showD?'Pink shows the extra child R1421 at D only. This separate fit has clearance above 0.0004.':'R330 can close only at D among the four marks. Both choices cross at A, B and C. Try Fit R330 at D.'
  }
  mesh.setAttribute('aria-label',$('counts').textContent+'. Drag or use the arrow keys to rotate.')
 }
 const r=draw(mesh,surface,view,null,coarse)
 if(!r)return
 const {px,p}=r,ctx=mesh.getContext('2d')
 projection=p.slice(0,ids.length).map(a=>a.map(x=>x/px))
 ctx.save()
 ctx.scale(px,px)
 function point(i,radius){
  if(visible&&!visible.has(i))return
  const [x,y]=projection[i]
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI)
  ctx.fillStyle=marker(i);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()
 }
 if(more||showD)for(const index of showD?[1562]:[1455,1456]){
  const [x,y]=p[index]
  ctx.beginPath();ctx.arc(x/px,y/px,5,0,2*Math.PI)
  ctx.fillStyle='#c01e59';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()
 }
 if(rebuild&&fit==='wave'&&waveMode==='pass409')drawPass(ctx,projection,surface,frame,restore)
 if(tracing326())line326(ctx,projection,highlights())
 if(all)for(let i=0;i<ids.length;i++)point(i,five?2:3.5)
 if(five){
  for(const i of rebuild&&fit==='wave'&&waveMode==='trace'?stepSites:scene.added)point(i,4)
  if(rebuild&&rowFor(id)&&!['holes','paired','wave'].includes(fit)){
   const group=rowFor(id)[2].filter(i=>i>=232)
   for(const i of group)point(i,5)
   if(!compareFit())for(const t of model.T)if(t.includes(id))for(const i of t)if(i>=617)point(i,5)
  }
  if(rim&&fanGroup==='repair'){
   const rule=fans.repair.rules.find(([site])=>site===rimData.ids[id])
   if(rule)for(const label of rule[1])point(rimData.ids.indexOf(label),6)
  }else if(rim&&fans.sets[id]){
   for(const label of fans.sets[id]){
    const k=rimData.ids.indexOf(label)
    if(k>=0&&k<ids.length)point(k,5)
   }
  }
  if(rim&&layer!=='refit'&&rimData.holes[id]){
   const [,a,b]=rimData.holes[id]
   ctx.save();ctx.beginPath()
   ctx.moveTo(...projection[a].slice(0,2));ctx.lineTo(...projection[b].slice(0,2))
   ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke()
   ctx.strokeStyle='#a13508';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.stroke();ctx.restore()
   point(a,4);point(b,4)
  }
 }else{
 for(const i of fixed)point(i,nine?3.1:4.6)
 if(nine)for(const i of scene.returning)point(i,variants.includes(i)?6.3:4.2)
 }
 if(rebuild&&fit==='wave'&&isPair(waveMode)&&isDetail(waveMode)&&id===jumps[waveMode].face[0]){ctx.restore();return}
 const [x,y]=projection[id]
 const orient=(x>mesh.clientWidth*.52||tracing326()&&id===326&&x>94)?-1:1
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
 if(k!==120)extraD=false
 if(rim&&layer==='closure'&&showExtra&&k%40===0&&(id===429||id===402)){
  const parent=extension.last[k/40].parent
  if(id!==parent){track(parent);return}
 }
 for(const b of document.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',k===Number(b.dataset.pose))
 for(const b of document.querySelectorAll('[data-mark]'))b.setAttribute('aria-pressed',k===Number(b.dataset.mark))
 const atMark=four&&k%40===0
 $('extraFan').hidden=!(rim&&layer==='closure')
 if(!$('extraFan').hidden){
  const last=atMark?extension.last[k/40]:null
  $('compare').disabled=!last
  $('compare').textContent=showExtra?'Hide 18th fan':'Show 18th fan'
  $('compare').setAttribute('aria-pressed',showExtra&&atMark)
  $('extraStatus').textContent=last?(showExtra?'Pink pair at R':'One more fits at R')+last.parent+' · pose '+'ABCD'[k/40]+' (static)':'Select A, B, C or D to compare.'
  $('counts').textContent=last&&showExtra?'1457 vertices · 1977 faces':'1455 vertices · 1974 faces'
  mesh.setAttribute('aria-label',$('counts').textContent+'. Drag or use the arrow keys to rotate. Tap a vertex to select it.')
 }
 $('percent').textContent=atMark?'Pose '+'ABCD'[k/40]:+(100*k/(poses.length-1)).toFixed(1)+'%'
 if(!five)$('back').textContent=(43-fixed.size)+(atMark?' home':' return')
 const chord=$('chord')
 chord.hidden=!(rim&&layer!=='refit'&&rimData.holes[id])
 if(!chord.hidden){
  const [,a,b]=rimData.holes[id]
  const length=Math.hypot(...poses[k][a].map((x,i)=>x-poses[k][b][i]))
  chord.textContent=ids[a]+' to '+ids[b]+' · '+length.toFixed(5)+' (limit √3 ≈ 1.73205)'
 }
 $('scrub').value=k
 $('value').textContent=num(distances[k])
 $('dot').setAttribute('cx',xx(k));$('dot').setAttribute('cy',yy(k))
 $('needle').setAttribute('d','M'+xx(k)+' 6V98')
 paint(Boolean(raf))
}
function track(i){
 id=i;select.value=i
 if(rebuild&&fit==='wave'&&waveMode==='relay'&&!scene.added.has(i)){duo.reset();return}
 if(tracing326()&&!scene.added.has(i)){tipMode='fit';view=resetView();load('wave',true);return}
 if(id!==330)extraD=false
 if(rebuild&&fit==='wave'&&isDetail(waveMode)){
  const shown=waveMode==='gate'?[297,484,485,185,303,495,...(flipped?[788,789,1280]:[])]:[...jumps[waveMode].face,...jumps[waveMode].other]
  if(!shown.includes(wave.ids[i])){if(isPair(waveMode)){duo.reset();return}waveMode=tipActive()?'tip':'sheet';tipMode='fit';view=resetView();load('wave',true);return}
 }
 if(rebuild&&fit==='paired'&&edgeMode!=='sheet'&&![105,286,468,534,868].includes(i)){
  edgeMode='sheet'
  for(const b of document.querySelectorAll('[data-edge]'))b.setAttribute('aria-pressed',b.dataset.edge===edgeMode)
 }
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
 if(four)$('explain').textContent=s+[
  ' stays fixed through the entire motion.',
  ' moves between each pair of marks. At B, C and D it is exactly back at A. Its largest sampled excursion is '+num(top)+'.',
  ' changes position at every mark. It moves '+num(distances[120])+' units from A to D.'
 ][kind(i)]
 if(five){
  const level=i>=617?6:i>=232?5:i>=85?4:i>=29?3:i>=8?2:i?1:0
  $('explain').textContent=s+' · Ring '+level+'. '+(active.has(i)?
   (!rim&&!rebuild&&scene.added.has(i)?'One of the 24 extra sites forced to change on ring four. ':'It changes at every mark. ')+'From A to D it moves '+num(distances[120])+' units.':
   (fixed.has(i)?'Pinned for the whole path.':'Its position agrees at A, B, C and D. The graph shows its motion between marks to display precision.'))
  if(rim&&(i===429||i===402)){
   $('explain').textContent=s+' accepts one more pair at '+(i===429?'A and B. C and D are blocked.':'C and D. A and B are blocked.')+' The original 804 rim sites must keep their marked positions for this test.'
  }else if(rim&&layer==='closure'&&i>=1421){
   const parent=extension.T.find(t=>t.includes(i)).find(v=>v<617)
   $('explain').textContent+=' One of two new vertices at R'+parent+'. This fan stays complete on all nine paths.'
  }else if(rim&&fans.pairs[i]){
   const [j,k]=fans.pairs[i]
   $('explain').textContent=s+' needs R'+j+' and R'+k+'. At each mark every pair of angles either misses the unit distance or causes a crossing.'
  }else if(rim&&rimData.holes[i]){
   const [j,,,wide]=rimData.holes[i]
   $('explain').textContent=s+' needs R'+j+' to close its fan. '+(wide?
    'At all four marks the shared children are too far apart.':
    'At all four marks both possible positions give crossings.')+(layer==='refit'?' Add the shared sites to see the chord.':'')
  }else if(rim&&rimData.refit.includes(i))$('explain').textContent+=' One of the 20 refitted sites.'
  else if(!rim&&depth===5&&(i===329||i===536))$('explain').textContent+=' Edge R536–R329 blocks every new triangle on this fit.'
 }else if(nine){
  for(const el of $('six').children)el.setAttribute('aria-pressed',Number(el.dataset.i)===id)
  if(variants.includes(i)){
   const which=paths.paths.flatMap((r,j)=>r.extra.includes(i)?[j+1]:[])
   $('explain').textContent=s+(fixed.has(i)?' stays fixed on this path.':' returns at B, C and D. Peak sampled displacement is '+num(top)+'.')+' It moves on paths '+which.join(', ')+'.'
  }else if(scene.returning.has(i)){
   $('explain').textContent=s+' is one of the 11 sites that must return on every optimal path. Its largest sampled excursion here is '+num(top)+'.'
  }
 }
 const repair=$('repair')
 repair.hidden=!(rim&&fans.sets[i])
 if(!repair.hidden){
  const labels=fans.sets[i].map(k=>'R'+k)
  const last=labels.pop()
  repair.textContent='Weight '+(fans.weights[i]||0)+' of 83. With the five inner rings fixed, at least one of '+labels.join(', ')+' or '+last+' must move.'
 }
 if(rebuild){
  const entry=rowFor(i),missing=(fit==='wave'?wave:fit==='paired'?paired:grown).holes[i]
  for(const b of $('joinedRoots').children)b.setAttribute('aria-pressed',+b.dataset.site===i)
  for(const b of document.querySelectorAll('[data-site-id]'))b.setAttribute('aria-pressed',+b.dataset.siteId===i)
  for(const b of $('roots').children)b.setAttribute('aria-pressed',+b.dataset.site===i)
  if(fit==='wave'){
   for(const b of $('waveRoots').children)b.setAttribute('aria-pressed',+b.dataset.parent===i)
   const msg=waveMode==='gate'&&flipped?'The reflected fit keeps all 338 earlier stars. Through ring five only R495 changes. On ring six we released 17 positions and added R1280.':waveMode==='gate'?'The signed distance measures the lines through R297–R1280 and R303–R495. Zero marks contact here. The test uses only the five-ring disk and one proposed fan.':waveMode==='trace'?'Assume each of 68 sites stays within 0.0005 of its old or new position. Choosing the new position at any of the first 49 forces all 68 to use the new fit.':jumps[waveMode]?'The two faces are shown alone. The old edge deliberately mixes two fits.':missing?'R'+i+' needs '+missing.map(k=>'R'+k).join(' and ')+'.':i>=232&&i<617?'R'+i+' has all seven faces.'+((gains.includes(i)||i===422||i===555)?' This star was open in the 325-star fit.':''):'Select a fifth-ring parent to inspect its fan.'
   const locked=(isPair(waveMode)&&Object.keys(wave.holes).length===(sixActive()?6:cornerActive()?8:doubleActive()?10:latest()?12:14)||tipActive()||waveMode==='mix'&&Object.keys(wave.holes).length===(wave.holes[326]?17:16))&&missing
   $('fanStatus').textContent=finalActive()&&isPair(waveMode)?waveMode==='relay'?'Choose All five to return to the certified sheet.':msg:waveMode==='pass409'?'Only the two faces are shown. The signed distance compares their highlighted lines in 3D.':isPair(waveMode)&&isDetail(waveMode)?'Only the two contact faces are shown. Crossing restores one old face for comparison.':isPair(waveMode)&&latest()&&[560,415].includes(i)&&!missing?'R'+i+' has seven triangles. The new tip is R'+(i===560?1478:1097)+'.':isPair(waveMode)&&[468,450].includes(i)&&!missing?'R'+i+' has seven triangles. The new tip is R'+(i===468?1237:1190)+'.':tracing326()?'Step '+highlights().indexOf(i)+' of 11. The strip shows the faces along one shortest route. Tap a label to follow it.':waveMode==='pinch'?'The two triangles are shown alone. The crossing view deliberately restores the old rim triangle.':tipActive()&&i===326&&tipMode!=='old'?'R1403 completes the seven triangles at R326. The other 368 stars stay closed.':msg+(locked?([326,450,483,562,582].includes(i)?' The two neighbors are too far apart.':' Any available unit attachment pierces the sheet.'):'')
  }else if(fit==='paired'){
   const states={286:'R286 now has all seven triangles. Eight fifth-ring positions were released to close this fan.',287:'R287 stays complete as R286 closes beside it.',327:'R327 stays complete. Its child R868 anchors the triangle that needed to move.',534:'R534 still needs R1410. Its triangle on R868 and R1409 was repositioned.',328:'R328 cannot close while these five rings stay fixed. Its proof requires a shift above 0.00150.',329:'R329 cannot close while these five rings stay fixed. Its proof requires a shift above 0.00005.'}
   $('fanStatus').textContent=edgeMode==='old'?'Restoring R1409 alone drives the pink edge from R534 through the green triangle on R105, R286 and R468. Rotate to see the crossing.':edgeMode==='new'?'The orange triangle turns away from the green one. The two faces stay separated on all nine paths.':states[i]||(missing?'R'+i+' still needs '+missing.map(k=>'R'+k).join(' and ')+'.':'Try Old edge and New edge to compare the same two triangles.')
  }else if(entry&&fit!=='holes'){
   const [,pad,sites]=entry
   const support=sites.filter(j=>j>=232).map(j=>'R'+j).join(', ')
   $('fanStatus').textContent=compareFit()?'R'+i+' cannot close at any time on the old fit, even with the entire sixth ring free.':'R'+i+' has all seven triangles on every path. Switch to 6 blocked to see its old surroundings.'
   repair.hidden=false
   repair.textContent='With rings one to four unchanged, closing R'+i+' requires a shift greater than '+(pad/1e6).toFixed(5)+' edge lengths at one or more of these sites on ring five. '+support+'.'
  }else{
   $('fanStatus').textContent=fit==='holes'?'Select any orange parent to see which sites it still needs.':'Select one of the six parents to see its displacement bound.'
   if(!compareFit()&&i>=232&&i<617){
    const why={length:'The two neighbors are too far apart at all four marks.',contact:'Both choices cross the sheet at all four marks.',pair:'No angle pair works at any mark with the existing sites fixed.'}
    const blocked=[286,328,329].includes(i)
    $('fanStatus').textContent=missing?'R'+i+' still needs '+missing.map(k=>'R'+k).join(' and ')+'. '+(blocked?'Even replacing the whole rim cannot close this star. The inner fit must move by more than '+(i===329?'0.00005':'0.00150')+' at some site in its proof.':i===330?'Only D works with all other sites held in place.':why[frontier.reasons[i]]):'R'+i+' has all seven triangles.'
   }
  }
 }
 if(rim&&fanGroup==='cost'&&i>=617){
  repair.hidden=false
  repair.textContent=(scene.added.has(i)?'Selected in this 84-site cover. ':'Outside this cover. ')+'The cover meets 166 necessary conditions. The drawing shows the original positions.'
 }
 if(rim&&fanGroup==='repair'&&layer==='private'&&i>=617){
  const label=rimData.ids[i]
  const rule=fans.repair.rules.find(([site])=>site===label)
  repair.hidden=false
  repair.textContent=(scene.added.has(i)?'Included in this set. ':'Outside this set. ')+(rule?
   'Moving R'+label+' requires moving '+rule[1].map(k=>'R'+k).join(' or ')+'.':
   'This is a list of sites to change. The sheet still shows their original positions.')
 }
 $('plot').setAttribute('aria-label',$('explain').textContent)
 show(frame)
}
function stop(){
 cancelAnimationFrame(raf);raf=0
 $('icon').setAttribute('d','M5 3L17 10 5 17Z')
 $('play').lastElementChild.textContent='Play'
}
function load(name,retain=false){
 stop()
 if(name==='frontier'||name==='six-tips'||name==='four-tips'||name==='two-waves'||name==='return-fold'||name==='double-pass'){
  duo=name==='frontier'?frontierView:name==='six-tips'?sixTips:name==='four-tips'?fourTips:name==='double-pass'?newPair:name==='return-fold'?latestPair:earlierPair
  view=resetView()
  duo.reset();return
 }
 if(name==='r326'){waveMode='tip';name='wave';tipMode='fit';retain=false}
 else if(name==='mix'){waveMode='mix';name='wave';restore=true;retain=false}
 else if(name==='wave'&&!retain)waveMode='sheet'
 const pair=name==='wave'&&retain&&isPair(waveMode)
 $('frontier').setAttribute('aria-pressed',pair&&finalActive())
 $('frontierControls').hidden=!pair||!finalActive()
 $('six-tips').setAttribute('aria-pressed',pair&&sixActive())
 $('four-tips').setAttribute('aria-pressed',pair&&cornerActive())
 $('cornerControls').hidden=!pair||!(cornerActive()||sixActive())
 $('double-pass').setAttribute('aria-pressed',pair&&doubleActive())
 $('passControls').hidden=!pair||!doubleActive()
 $('return-fold').setAttribute('aria-pressed',pair&&latest())
 $('two-waves').setAttribute('aria-pressed',pair&&duo===earlierPair)
 $('returnControls').hidden=!pair||!latest()
 $('duoControls').hidden=!pair||duo!==earlierPair
 const mixing=name==='wave'&&waveMode==='mix',tip=name==='wave'&&tipActive()
 $('r326').setAttribute('aria-pressed',tip)
 $('tipControls').hidden=!tip
 for(const b of document.querySelectorAll('[data-tip]'))b.setAttribute('aria-pressed',tipMode===b.dataset.tip)
 $('mix').setAttribute('aria-pressed',mixing)
 $('mixPanel').hidden=!mixing
 if(fit!=='wave')lastFit=fit
 fit=name==='wave'?'wave':lastFit
 if(name==='wave'&&!retain&&!mixing&&!tip){waveMode='sheet';restore=true;stage=341}
 wave=pair?duo.sheet():tip?(tipMode==='old'?prior326:added326):mixing?mixer.sheet():waveMode==='gate'?(flipped?lever:original):waveMode==='sheet'?({338:original,339:lever,341:twins})[stage]:waveMode==='open'?twins:original
 rebuild=name==='regrown'||name==='wave';rim=name==='rim';five=rebuild||rim||name==='five';nine=five||name==='nine';four=nine||name==='four';small=name==='short';triple=name==='triple'
 if(!retain){view=resetView();frame=0;isolated=false}
 const base=nine?patternScene(paths,pattern):scenes[four?3:triple?2:+small]
 const s=scene=rebuild?(compareFit()?extend(base,rimData,'refit'):regrow(base,rimData,fit==='wave'?wave:fit==='paired'?paired:grown)):five?extend(base,rim?(layer==='closure'?closed:rimData):rings,rim?(layer==='closure'?'private':layer):depth):base
 $('regrown').setAttribute('aria-pressed',name==='regrown')
 $('wave').setAttribute('aria-pressed',name==='wave'&&!pair&&!mixing&&!tip)
 $('waveModes').hidden=name!=='wave'||pair||mixing||tip
 $('wavePanel').hidden=$('waveRoots').hidden=name!=='wave'
 $('edgeMode').hidden=!(rebuild&&fit==='paired')
 $('regrowth').hidden=name!=='regrown';$('focusFan').hidden=!rebuild
 if(rebuild){
  $('newPair').hidden=fit!=='paired'
  if(fit==='paired')previous=regrow(base,rimData,grown)
  for(const b of document.querySelectorAll('[data-edge]'))b.setAttribute('aria-pressed',b.dataset.edge===edgeMode)
  if(fit==='wave'){
   if(jumps[waveMode])previous=regrow(base,rimData,pair?startingSheet():tip?prior326:paired)
   $('waveRoots').replaceChildren()
   $('waveRoots').hidden=isDetail(waveMode)||waveMode==='trace'
   for(const site of highlights()){
    const b=document.createElement('button')
    b.textContent='R'+wave.ids[site];b.dataset.parent=site;b.onclick=()=>track(site)
    $('waveRoots').append(b)
   }
  }
  s.added=new Set(fit==='wave'?highlights():fit==='paired'?pairedRoots:fit==='holes'?Object.keys(grown.holes).map(Number):limits.map(([i])=>i))
  $('roots').hidden=['holes','paired','wave'].includes(fit)
  $('obstacles').hidden=fit!=='holes'
  for(const b of document.querySelectorAll('[data-fit]'))b.setAttribute('aria-pressed',b.dataset.fit===fit)
 }
 $('fanFilter').hidden=!rim
 if(rim){
  s.added=new Set(fanLabels())
  for(const b of document.querySelectorAll('[data-fans]'))b.setAttribute('aria-pressed',b.dataset.fans===fanGroup)
  $('switchSet').hidden=fanGroup!=='repair'
  $('switchSet').textContent=alternate?'Show 52-site cover':'Show 53-site trial'
  $('fanHint').textContent={
   new:'Orange marks 34 new sites. Together they finish 17 fans on every path. At the four marks you can show an extra pair in pink. It changes parents between B and C.',
   cost:'With five rings fixed, at least 83 original rim sites must move at A–C and 84 at D. For the orange set, all 14 forced reflections fit together at each pose. The six blocked fans now rule out every repair confined to this rim.',
   single:'22 fans lack one child. Select R233 to measure the span or R329 to see why both choices cross.',
   pair:'The first 49 two-child exclusions in Paper 22. The follow-up rules out 24 more at each mark.',
   repair:alternate?'This trial fails at R294. With R781 and R1270 fixed, both positions of R782 force crossings at R1269.':'These 52 sites meet the inequalities in §17. A further test blocks R692 at B, C and D and R666 at D. Try the 53-site alternative.',
   bound:'40 fans have weight 2 and three have weight 1. Each site carries at most 2, so covering 83 requires 42 changes.'
  }[fanGroup]
 }
 $('rim').setAttribute('aria-pressed',rim)
 $('five').setAttribute('aria-pressed',five&&!rim&&!rebuild)
 $('depth').hidden=!nine||rim||rebuild
 $('layers').hidden=!rim
 for(const b of document.querySelectorAll('[data-layer]'))b.setAttribute('aria-pressed',b.dataset.layer===layer)
 $('innerPaths').hidden=five
 for(const b of document.querySelectorAll('[data-depth]'))b.setAttribute('aria-pressed',Number(b.dataset.depth)===(five?depth:3))
 $('counts').textContent=s.ids.length+' vertices · '+s.T.length+' faces'
 mesh.setAttribute('aria-label',$('counts').textContent+'. Drag or use the arrow keys to rotate. Tap a vertex to select it.')
 $('visits').setAttribute('aria-label','Jump to a common pose')
 $('changes').textContent=five?(s.active.length-24)+' other changes':'42 displaced'
 $('nine').setAttribute('aria-pressed',nine&&!five)
 $('paths').hidden=!nine;$('pool').hidden=!nine||five
 if(nine){
  $('trio').textContent=s.extra.map(i=>s.ids[i]).join(' · ')
  for(const el of $('pathButtons').children)el.setAttribute('aria-pressed',Number(el.dataset.index)===pattern)
  for(const el of $('six').children){
   const i=Number(el.dataset.i),returns=s.returning.has(i)
   el.className=returns?'return':'pin'
   el.textContent=s.ids[i]
   el.setAttribute('aria-label',s.ids[i]+(returns?' returns':' fixed'))
  }
 }
 $('metric').textContent=triple||four?'Distance from pose A':'Distance from start'
 $('title').textContent=rebuild?(fit==='wave'?pair?(finalActive()?'One gap at R'+duo.gap():sixActive()?'Six tips and six gaps':cornerActive()?'Four tips and eight gaps':doubleActive()?'Two crossings between A and B':latest()?'One local repair, one across a fold':'Two waves across the folds'):tip?'Eleven steps to R326':mixing?'Mix 21 patches':'Across the folds':fit==='paired'?'Two stars together':compareFit()?'Six blocked fans':fit==='holes'?'63 sites to place':'Six fans reopened'):rim?'Ring six in progress':five?(depth===5?'Five':'Four')+' rings in motion':nine?'Nine paths, four poses':four?'Four visits, one sweep':triple?'Three poses, 43 shared sites':'Motion on three rings'
 $('triple').setAttribute('aria-pressed',triple)
 $('four').setAttribute('aria-pressed',four&&!nine)
 $('visits').hidden=!four
 $('grid').setAttribute('d','M7 6H323M7 52H323M7 98H323'+(four?'M112.33 6V98M217.67 6V98':'M165 6V98'))
 $('scrub').max=s.P.length-1
 $('poses').hidden=!triple
 document.querySelector('.playback').hidden=triple
 const times=document.querySelectorAll('[data-time]')
 times.forEach((b,i)=>{b.hidden=i===3&&!four;b.textContent=(four?['A','B','C','D']:triple?['Pose A','Pose B','Pose C']:['Start','Middle','End'])[i];b.dataset.time=triple?i:i*40})
 $('back').hidden=triple
 $('claim').textContent=nine?'All nine paths pass through exactly the same four poses.':four?'The 43 quiet sites return to the same coordinates at all four marks.':triple?'Three placements with exactly the same 43 quiet vertices.':'The same 42 vertices change position in both sweeps.'
 document.querySelector('.note a').href='../papers/p22/paper.html#'+(nine?'result8':four?'result7':triple?'result6':'result5')
 document.querySelector('.fine').textContent=nine?'The graph rescales for each vertex. Orange points return. Blue points stay fixed. A value of 1e−6 means one millionth of an edge.':four?'Distances are in unit edges. The graph rescales for each vertex. Tap A, B, C or D to compare returns.':triple?'Switch between the three unit placements. No continuous path between them is assumed.':'Unit edge length. The graph rescales for each vertex. Markers show through folds.'
 fixed=new Set(s.fixed);active=new Set(s.active);ids=tracing326()?wave.ids.map(v=>'R'+v):s.ids
 poses=nine?s.P:s.P.map(f=>f.map(p=>p.map(x=>x/1e12)))
 model={P:poses[0],T:s.T,stable:poses[four?60:triple?1:40],center:poses[four?60:triple?1:40][0],
  colors:s.T.map(t=>five&&t.some(i=>s.added.has(i))?[251,158,64]:t.filter(i=>active.has(i)).length>=2?[59,181,169]:five||t.some(i=>fixed.has(i))?[134,164,221]:[248,160,71])}
 $('wide').setAttribute('aria-pressed',!small&&!triple&&!four);$('short').setAttribute('aria-pressed',small)
 $('pinned').textContent=fixed.size+' fixed';$('back').textContent=(43-fixed.size)+' return'
 const far=rebuild&&fit==='wave'?(highlights()[1]??highlights()[0]):rebuild?(fit==='paired'?287:fit==='holes'?247:327):rim?(fanGroup==='new'?429:fanGroup==='cost'?782:fanGroup==='repair'?670:fanGroup==='single'?329:577):five?(depth===5?307:39):triple?68:small||four?39:9
 const example=rebuild&&fit==='wave'?highlights()[0]:rebuild?(fit==='paired'?286:fit==='holes'?233:352):rim?(fanGroup==='new'?1421:fanGroup==='cost'?617:fanGroup==='repair'?710:fanGroup==='single'?233:547):five?113:nine?25:four?67:60
 $('returner').dataset.v=example;$('returner').textContent=ids[example]
 $('far').dataset.v=far;$('far').textContent=ids[far]
 select.replaceChildren()
 const groups=rebuild?['Other sites agreeing at marks',fit==='wave'?'Highlighted':fit==='holes'?'Open stars':'Six parents','Other changes']:rim?['Other sites agreeing at marks',fanGroup==='new'?'New sites':['repair','cost'].includes(fanGroup)?'Repair candidate':'Blocked fans','Other changes']:five?['Agree at marks','Added on ring four','Other changes']:['Fixed','Move and return','Displaced']
 for(const [k,title] of groups.entries()){
  const group=document.createElement('optgroup');group.label=title
  const list=ids.map((_,i)=>i).filter(i=>kind(i)===k).sort((a,b)=>ids[a].localeCompare(ids[b],'en',{numeric:true}))
  for(const i of list)group.append(new Option(ids[i],i))
  select.append(group)
 }
 $('context').textContent=nine?'At least 14 quiet sites must move when all 42 selected sites move and the seven original pins hold. Each path achieves this minimum. They share 11 returning sites, including 131 and 216. The remaining three are the only choices. All nine paths keep clearance above 0.010. The Four visits tab shows a different, larger motion.':four?'Seven sites stay pinned. The other 36 quiet sites move between marks. Try R67 to see a return or R39 to see the largest A to D displacement. The 42 selected sites differ at every pair of marks. The proof guarantees clearance above 0.007 for the entire sweep.':triple?'The 42 other vertices change position in each comparison. Each disk has clearance above 0.036. Section 7 proves that a separate limiting fit allows at most three nearby configurations of its 34-site core for any fixed set of quiet positions.':small?'Here 29 vertices stay fixed. At these endpoints, moving all 42 selected sites while holding the seven original pins requires at least 14 others to move. All 14 return.':'On this disk seven vertices stay fixed and 36 move and return. Both disks keep more than 0.03 units of clearance. The five rules describe which vertices change position between endpoints.'
 if(rim||rebuild){
  const blockedChanges=[...s.added].filter(i=>active.has(i)).length
  $('pinned').textContent=(ids.length-active.size-s.added.size+blockedChanges)+' agree'
  $('back').textContent=s.added.size+' highlighted'
  $('changes').textContent=(active.size-blockedChanges)+' change'
  $('claim').textContent=active.size+' sites change between marks. '+(ids.length-active.size)+' agree.'
  $('context').textContent='The original 804 sites complete 272 fans. Another 34 vertices finish 17 more on all nine paths with clearance above 0.002. At each pose an 18th fan fits, but only at R429 for A and B or R402 for C and D. The 84-site cover was a necessary test. Six fans rule out completion with these five rings fixed. Open New fit to see the repair.'
  document.querySelector('.note a').href='https://github.com/minormobius/agent01/tree/claude/seven-frame-refit/seven/lab/refit/closure'
  document.querySelector('.fine').textContent=fanGroup==='new'?'The 17 orange pairs move with the sheet. The pink pair is a separate static fit at each mark and is hidden between poses.':['repair','cost'].includes(fanGroup)?'The orange sites are proposed changes. The drawing keeps the original positions. The proof counts changes separately in each connected group.':'Orange marks the selected group. Larger dots show the sites used in a fan’s proof when their layer is visible. Dashed lines measure spans.'
  if(rebuild){
   $('changes').textContent=(active.size-blockedChanges)+' other changes'
   $('claim').textContent=compareFit()?'No sixth ring can complete these five rings.':'945 of 1,008 rim sites · 324 of 385 stars complete'
   $('context').textContent=compareFit()?'Each orange parent independently blocks completion throughout all nine motions. Keeping rings one to four requires changing at least six distinct sites on ring five. The previous 84-site cover only considered changes on ring six.':'The first four rings follow the same motion. Refitting 38 sites on ring five opens all six formerly blocked fans with clearance above 0.002 on all nine paths. 63 sites remain. R286, R328 and R329 each require another change to the inner fit. Select 61 open to inspect them.'
   document.querySelector('.note a').href='https://github.com/minormobius/agent01/tree/claude/seven-frame-refit/seven/lab/refit/fanlimit'
   document.querySelector('.fine').textContent=fit==='holes'?'With this sheet fixed, none can close at A, B or C. Only R330 can close at D. The pink addition is static.':'Orange marks the six parents. Larger dots show the selected group on ring five and its new children. Compare the fits at the same angle and time.'
   if(fit==='wave'){
    if(pair){
     $('claim').textContent=(wave.ids.length-617)+' of 1,008 rim sites · '+(385-Object.keys(wave.holes).length)+' of 385 stars complete'
     if(finalActive()){
      $('context').textContent='Three separate fits each close 384 stars along all nine paths, with clearance above 0.002. Every star closes in at least one fit. None closes all 385.'
      document.querySelector('.fine').textContent=duo.gap()===565?'Finishing this fit requires moving at least four old sites, one by more than 0.007 of an edge. Both tip positions are blocked.':'This fit closes R565 by refitting '+(duo.gap()===566?123:97)+' sites. Both possible tips at R'+duo.gap()+' cut the sheet. The first hits a face at R212.'
      document.querySelector('.note a').href+='#one-gap-at-r565'
     }else if(sixActive()){
      $('context').textContent='The 25 sites in the R561 and R562 repair each travel less than a millionth of an edge from their starting positions. Claude’s two pairs work together with R469 and R566. All 373 earlier stars stay closed, whichever of the six tips you select.'
      document.querySelector('.fine').textContent='Switching tips compares separate fits. Play follows one fit with clearance above 0.002 on all nine paths. To finish the fullest sheet, six or more current sites must move by over 0.00001. At R582 alone, one neighbor must move by more than 0.10279.'
      document.querySelector('.note a').href+='#six-tips-on-one-sheet'
     }else if(cornerActive()){
      $('context').textContent='Claude’s R247 and R403 share a repair at R657. R469 and R566 reach across folds. All four can close on the same sheet while keeping the 373 earlier stars. The R409 tab shows why the rim moves between A and B.'
      document.querySelector('.fine').textContent='The traces follow two deductions from different tips. The buttons switch fits. Play follows one fit through the four marks. All nine paths clear 0.002. Completing the fullest fit requires moving at least eight current sites by more than 0.00001.'
      document.querySelector('.note a').href+='#four-tips-on-one-sheet'
     }else if(doubleActive()){
      $('context').textContent='R469 and R566 can close in either order, keeping all 373 earlier stars. Tap R469 or R566, then compare Crossing and Repaired. Old R409 shows the two crossings that fall between marked poses.'
      document.querySelector('.fine').textContent='Shuffle samples 143,769,600 compatible fits. Completing this one requires moving at least '+(remaining(wave)-2)+' existing sites by more than 0.00001. Each fit keeps clearance above 0.002 on all nine paths. Play follows one fit. The buttons switch fits.'
      document.querySelector('.note a').href+='#two-crossings-between-a-and-b'
     }else if(latest()){
      $('context').textContent='R560 closes within four edges. R415 reaches seven edges across a fold. Both retain all 371 earlier stars. Trace shows what is forced when marked sites stay within 0.001 of the old or new positions.'
      document.querySelector('.fine').textContent='Shuffle draws from 36,864,000 compatible fits. A complete sixth ring requires moving at least '+remaining(wave)+' current sites by more than 0.00001. Clearance exceeds 0.002 along all nine paths. Play follows one path. Stage buttons switch fits.'
      document.querySelector('.note a').href+='#a-local-repair-and-a-jump-across-a-fold'
     }else{
     $('context').textContent='R468 and R450 can close in either order. Switch each row from Before to Far side to Closed, or tap a site name to inspect its crossing. R326 stays closed throughout.'
     document.querySelector('.fine').textContent='Shuffle draws from 15,482,880 compatible fits. Completing this one requires moving at least '+cost(wave)+' existing sites by more than 0.00001. Each fit clears 0.002 on all nine paths. Play follows one fit. The buttons switch between fits.'
     document.querySelector('.note a').href+="#two-waves-across-the-folds"
     }
    }else if(tip){
     $('claim').textContent=tipMode==='old'?'991 of 1,008 rim sites · 368 complete stars':'992 of 1,008 rim sites · 369 of 385 stars complete'
     $('context').textContent='All five inner rings keep their motion. Keep R840, R862 and R1400 in place as well, and every R326 closure must move R764 by more than 0.10 at A and 0.15 at B. This site is 11 edges away.'
     document.querySelector('.fine').textContent='Eleven steps is sharp with those anchors. Release the three rim anchors and the minimum lies between 3 and 11. A two-step repair at A or B would have to change 11 sites, including R326, R531 and R532 on ring five. Play follows one fit. The buttons switch between fits.'
    }else if(mixing){
     $('claim').textContent=(wave.ids.length-617)+' of 1,008 rim sites · '+(385-Object.keys(wave.holes).length)+' of 385 stars complete'
     $('context').textContent='These 21 patches give 4,423,680 fits on the same four inner rings. Each keeps the 341 original stars and clears 0.002 throughout nine motions. Any completion of this fit must move at least '+(16+Number(!!wave.holes[467])+Number(!!wave.holes[326]))+' existing vertices by more than 0.00001 edge lengths.'
     document.querySelector('.fine').textContent='Orange marks the selected stars. Three choices force another repair across a fold. R254 needs R404, R436 needs R271 and R409 needs R568. Switching fits is a discrete edit. Play follows a continuous motion within one fit.'
    }else{
     $('claim').textContent=wave===original?'960 of 1,008 rim sites · 338 of 385 stars complete':wave===lever?'961 of 1,008 rim sites · 339 of 385 stars complete':'963 of 1,008 rim sites · 341 of 385 stars complete'
     $('context').textContent='All 325 earlier stars survive. Changing R121, R200 and R201 on ring four unlocks R328 and R329. The first three rings and seven pins keep their original paths. Clearance exceeds 0.002 throughout all nine motions.'
     if(wave===twins)$('context').textContent+=' Reflecting R495 frees R297. Two more reflections close R422 and R555.'
     if(wave===lever)$('context').textContent+=' One more refit closes R297 while keeping the first 338 stars.'
     document.querySelector('.fine').textContent=waveMode==='gate'&&flipped?'Orange shows four of the seven triangles at R297. The green face now lies on the other side of the reflection plane. The other faces are hidden for clarity.':waveMode==='gate'?'Pink shows the proposed attachment before the crossing. Lilac marks the contact window and orange follows it. The graph tracks the selected vertex of the inner sheet.':'The trace compares the 325-star and 338-star fits at the same instant. With those 14 additions in place, 85 changes follow from edge lengths and 19 from crossings when each site stays within 0.0005 of either fit.'
    }
   }else if(fit==='paired'){
    $('claim').textContent='946 of 1,008 rim sites · 325 of 385 stars complete'
    $('context').textContent='R286 and R287 now close together. All 324 previously complete stars remain intact, with clearance above 0.002 on all nine paths. This leaves 62 private sites at 60 stars. R328 and R329 still require changes inside the rim.'
    document.querySelector('.fine').textContent='Old edge shows a deliberate collision for comparison. New edge shows the two faces in the certified fit. The 61 open tab describes the preceding 324-star fit.'
   }
  }
 }else if(five){
  $('pinned').textContent=(ids.length-active.size)+' agree'
  $('back').textContent='24 added'
  $('claim').textContent=active.size+' vertices change at every mark. The other '+(ids.length-active.size)+' agree.'
  $('context').textContent='Every child of a changing parent now changes too. The old rules missed the 24 orange sites on ring four. All nine paths reach the same four poses with separation above 0.003. Keeping all five rings would force 462 sites to change on ring six. Edge R536–R329 blocks every new triangle. Ring six shows the refit.'
  document.querySelector('.note a').href='../papers/p22/paper.html#s12'
  document.querySelector('.fine').textContent='Orange marks the 24 added changes. Blue sites agree at A, B, C and D. Select a ring or path to compare the same moment.'
 }
 for(const b of buttons)b.className=+b.dataset.v===0?'':['pin','return','move'][kind(+b.dataset.v)]
 track(retain&&id<ids.length?id:rebuild||rim?example:five?113:nine?59:small?60:far)
}
function advance(t){
 if(!raf)return
 if(t-stamp>=73){
  stamp=t
  if(frame===poses.length-2)stop()
  show(frame+1)
 }
 if(raf)raf=requestAnimationFrame(advance)
}
const modes=['frontier','six-tips','four-tips','double-pass','return-fold','two-waves','r326','mix','wave','regrown','rim','five','nine','four','wide','short','triple']
function jump(){
 const preset=location.hash.slice(1)
 if(modes.includes(preset)){
  load(preset)
  $('motion').scrollIntoView({block:'start'})
 }
}
function radiusPanel(data){
 const examples=$('radiusMode'),parent=$('parentSite'),marks=$('marks')
 function update(){
  const name=examples.value, key=parent.value
  const group=data.neighbors[key],required=group.length===1?1:Math.sqrt(.75)
  const actual=data[name][key][marks.selectedIndex]/1e6
  const kids=group.filter(i=>i>=85)
  $('measured').textContent=actual.toFixed(6)
  $('needed').textContent=group.length===1?'≤ 1':'√3/2 ≈ 0.866025'
  $('children4').textContent=kids.join(' · ')
  const rule=group.length===1?'One fixed neighbor forces the three positions onto a unit sphere.':('Quiet neighbors '+group[0]+' and '+group[1]+' share a unit edge. Their unit spheres meet in a circle of radius √3/2.')
  $('reason').textContent=rule+' The measured radius is too '+(actual>required?'large':'small')+'. '+(kids.length===2?'At least one of the two children must change position.':'Child '+kids[0]+' must change position.')+' Values are shown to six decimals.'
  $('obstructions').textContent=name==='triple'?'20 blocked parents on this triple.':'22 blocked parents on every triple.'
 }
 function fill(){
  const name=examples.value,last=parent.value
  parent.replaceChildren()
  for(const i of Object.keys(data[name]))parent.append(new Option(i+' · '+paths.ids[i],i))
  parent.value=(last&&data[name][last])?last:(name==='triple'?'39':'33')
  marks.selectedIndex=0;marks.disabled=name==='triple'
  update()
 }
 examples.onchange=fill;marks.onchange=parent.onchange=update
 $('locate').onclick=()=>{
  const j=Number(parent.value)
  history.replaceState(null,'','#'+examples.value)
  load(examples.value);track(j)
  show((triple?1:40)*[0,0,0,1][marks.selectedIndex])
  $('motion').scrollIntoView({block:'start'})
 }
 examples.value='nine';fill()
}
function init(data){
 grown=data[11];limits=data[12];frontier=data[13];paired=data[14];original=data[15];trace=data[16];lever=data[17];wave=twins=data[18]
 prior326=data[19];added326=data[21]
 added371=data[22]
 const reloadPair=(mode,old,site)=>{
  const wasPair=rebuild&&fit==='wave'&&isPair(waveMode)
  const reset=!wasPair||waveMode!==mode
  waveMode=mode;restore=old;isolated=false;id=duo.sheet().ids.indexOf(site)
  if(!wasPair)frame=0
  if(reset)view=waveCamera()
  load('wave',true)
 }
 earlierPair=pairPanel(data[23],added371,twins,reloadPair)
 added373=data[24]
 latestPair=returnPanel(data[25],added373,twins,reloadPair)
 frontierView=frontierPanel(data[32],reloadPair,k=>{stop();show(k)},data[33],data[34])
 sixTips=cornerPanel(data[31],data[30],twins,reloadPair)
 fourTips=cornerPanel(data[29],data[28],twins,reloadPair)
 newPair=passPanel(data[27],data[26],twins,reloadPair,k=>{stop();show(k)})
 for(const b of document.querySelectorAll('[data-tip]'))b.onclick=()=>{
  const wasRoute=tracing326(),closeUp=waveMode==='pinch'
  tipMode=b.dataset.tip
  waveMode=['clear','cross'].includes(tipMode)?'pinch':'tip'
  restore=tipMode==='cross'
  if(closeUp!==(waveMode==='pinch')||wasRoute||tipMode==='route')view=waveCamera()
  if(waveMode==='pinch'||tipMode==='route'||tipMode==='gaps')isolated=false
  id=tipMode==='gaps'?247:326
  load('wave',true)
 }
 mixer=patchPanel(data[20],prior326,twins,added326,site=>{
  if(fit!=='wave'||waveMode!=='mix')return
  id=site
  load('wave',true)
 })
 mixer.refresh()
 for(const b of document.querySelectorAll('[data-wave]'))b.onclick=()=>{
  waveMode=b.dataset.wave;restore=true;isolated=false;flipped=false;stage=341;wave=twins
  $('traceStep').value=0;id=highlights()[0];view=waveCamera()
  load('wave',true)
 }
 for(const b of document.querySelectorAll('[data-stars]'))b.onclick=()=>{
  stage=+b.dataset.stars
  if(id>=617)id=stage===341?422:stage===339?297:328
  load('wave',true)
 }
 for(const b of document.querySelectorAll('[data-flip]'))b.onclick=()=>{
  flipped=b.dataset.flip==='new';id=297;load('wave',true)
 }
 for(const b of document.querySelectorAll('[data-restore]'))b.onclick=()=>{
  restore=b.dataset.restore==='old';track(jumps[waveMode].face[0])
 }
 for(const b of document.querySelectorAll('[data-gate]'))b.onclick=()=>{stop();show(+b.dataset.gate)}
 $('traceStep').oninput=()=>{
  isolated=false
  const list=[...trace.layers,...trace.remote][+$('traceStep').value]
  track(wave.ids.indexOf(list[0]))
 }
 for(const site of pairedRoots){
  const b=document.createElement('button')
  b.textContent='R'+site;b.dataset.site=site;b.onclick=()=>{edgeMode='sheet';load('regrown',true);track(site)}
  $('joinedRoots').append(b)
 }
 for(const b of document.querySelectorAll('[data-edge]'))b.onclick=()=>{
  edgeMode=b.dataset.edge;isolated=false
  for(const t of document.querySelectorAll('[data-edge]'))t.setAttribute('aria-pressed',t===b)
  track(286)
 }
 for(const b of document.querySelectorAll('[data-site-id]'))b.onclick=()=>track(+b.dataset.siteId)
 $('poseD').onclick=()=>{
  stop();extraD=!extraD;frame=120;track(330)
 }
 for(const [site] of limits){
  const b=document.createElement('button')
  b.textContent='R'+site;b.dataset.site=site;b.onclick=()=>track(site)
  $('roots').append(b)
 }
 for(const b of document.querySelectorAll('[data-fit]'))b.onclick=()=>{
  extraD=false;edgeMode='sheet';fit=b.dataset.fit
  if(fit==='paired')id=286
  else if(fit==='holes'){if(!grown.holes[id])id=233}
  else if(!rowFor(id))id=352
  load('regrown',true)
 }
 scenes=data;rimData=scenes[7];fans=scenes[8];trial=scenes[9];extension=scenes[10];closed=withClosure(rimData,extension);rings=scenes[6];paths=scenes[4];radiusPanel(scenes[5])
 paths.paths.forEach((r,j)=>{
  const b=document.createElement('button')
  b.textContent=j+1;b.dataset.index=j
  b.setAttribute('aria-label','Path '+(j+1)+' with '+r.extra.map(i=>paths.ids[i]).join(', '))
  b.onclick=()=>{pattern=j;load(rebuild&&fit==='wave'?'wave':rebuild?'regrown':rim?'rim':five?'five':'nine',true)}
  $('pathButtons').append(b)
 })
 for(const i of variants){
  const b=document.createElement('button')
  b.dataset.i=i;b.onclick=()=>track(i);$('six').append(b)
 }
 $('status').hidden=true
 const preset=location.hash.slice(1)
 load(modes.includes(preset)?preset:'frontier')
 for(const b of document.querySelectorAll('[data-layer]'))b.onclick=()=>{
  if(layer!==b.dataset.layer){
   layer=b.dataset.layer
   if(layer==='closure'){fanGroup='new';id=1421}
   else if(['new','repair','cost'].includes(fanGroup)){fanGroup='single';id=233}
   load('rim',true)
  }
 }
 $('compare').onclick=()=>{
  stop();showExtra=!showExtra
  if(showExtra)track(extension.last[frame/40].parent)
  else show(frame)
 }
 $('switchSet').onclick=()=>{alternate=!alternate;load('rim',true)}
 for(const b of document.querySelectorAll('[data-fans]'))b.onclick=()=>{
  if(fanGroup===b.dataset.fans)return
  fanGroup=b.dataset.fans
  if(fanGroup==='new')layer='closure'
  if(['repair','cost'].includes(fanGroup)){layer='private';alternate=false}
  id=fanGroup==='new'?1421:fanGroup==='cost'?617:fanGroup==='repair'?710:fanGroup==='single'?233:547
  load('rim',true)
 }
 for(const b of document.querySelectorAll('[data-depth]'))b.onclick=()=>{
  const d=Number(b.dataset.depth)
  depth=d===3?5:d
  const name=d===3?'nine':'five'
  history.replaceState(null,'','#'+name)
  load(name,true)
 }
 window.addEventListener('hashchange',jump)
 for(const name of modes)$(name).onclick=()=>{
  if($(name).getAttribute('aria-pressed')==='true')return
  if(name==='five')depth=5
  history.replaceState(null,'','#'+name);load(name)
 }
 for(const b of document.querySelectorAll('[data-mark]'))b.onclick=()=>{stop();show(+b.dataset.mark)}
 for(const b of document.querySelectorAll('[data-pose]'))b.onclick=()=>show(+b.dataset.pose)
 $('play').onclick=()=>{
  if(raf){stop();show(frame);return}
  showExtra=false
  if(frame===poses.length-1)show(0)
  $('icon').setAttribute('d','M4 3H9V17H4ZM12 3H17V17H12Z')
  $('play').lastElementChild.textContent='Pause'
  stamp=performance.now();raf=requestAnimationFrame(advance)
 }
 for(const b of buttons)b.onclick=()=>track(+b.dataset.v)
 for(const b of document.querySelectorAll('[data-time]'))b.onclick=()=>{stop();show(+b.dataset.time)}
 select.onchange=()=>track(+select.value)
 $('scrub').oninput=e=>{stop();show(+e.target.value)}
 $('dots').onclick=()=>{all=!all;$('dots').setAttribute('aria-pressed',all);paint()}
 $('isolate').onclick=()=>{isolated=!isolated;paint()}
 $('reset').onclick=()=>{view=rebuild&&fit==='wave'?waveCamera():resetView();paint()}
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
   const d=projection.map(([x,y],i)=>visible&&!visible.has(i)?Infinity:Math.hypot(x+left-e.clientX,y+top-e.clientY))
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
Promise.all(['tracks','poses','sweep','patterns','radii','rings','rim','fans','trial','closure','regrown','limits','frontier','paired','wave','trace','lever','twins','mix','catalogue','r326','two-waves','wave-choices','return-fold','return-choices','double-pass','pass-choices','four-tips','tip-choices','six-tips','six-choices','frontier-fit','open566-fit','open567-fit'].map(name=>fetch('./'+name+'.json').then(r=>r.json()))).then(([tracks,poses,sweep,patterns,radii,rings,rim,fans,trial,closure,regrown,limits,frontier,paired,wave,trace,lever,twins,mix,catalogue,r326,waves,choices,latestFit,levels,passFit,passChoices,joinedFit,tipChoices,sixFit,sixChoices,frontierFit,open566,open567])=>init([...tracks,poses,sweep,patterns,radii,rings,rim,fans,trial,closure,regrown,limits,frontier,paired,wave,trace,lever,twins,mix,catalogue,r326,waves,choices,latestFit,levels,passFit,passChoices,joinedFit,tipChoices,sixFit,sixChoices,frontierFit,open566,open567])).catch(()=>{
 $('status').innerHTML='Could not load the poses. <a href="../papers/p22/paper.html#figure">Open the embedded viewer</a>.'
})
