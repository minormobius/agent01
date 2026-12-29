import {piercing,terminalRuns} from './returns-eleven.js'
import {doubleTurn} from './returns-four.js'
import {repeats,conflicts,tails,blocked,triples,expansions,grownConflicts} from './returns-split.js'
import {candidates,comparePlacements} from './returns-pairs.js'
import {joined,unjoined} from './returns-odd.js'
import {testedRuns,clashes,rejected,additions,outerExample} from './returns-nine.js'
import {section,fan,returnBound,liftedPaths,rearrange,offLineShare,rimRun,nineBits,nineRun,groups,spread} from './returns-scene.js'

const el=id=>document.getElementById(id)
const svg=(parent,name,attrs,text)=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg',name)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 if(text!==undefined)node.textContent=text
 parent.append(node)
}
const point=([cx,cy])=>({cx,cy})
const label=(s,x,y,value,fill='#cce0e9',size=16)=>svg(s,'text',{x,y,'text-anchor':'middle',fill,'font-size':size,'font-weight':600},value)
function selected(name,key){
 for(const b of document.querySelectorAll('[data-'+name+']'))b.setAttribute('aria-pressed',String(b.dataset[name]===key))
}
function render(){
 const split=+el('angle').value,width=+el('width').value,s=el('section')
 el('degrees').textContent=split+'°'
 el('offset').textContent=width+'°'
 selected('pattern',split===54&&width===10?'separate':split===0?'repeat':'')
 const {lines,cross}=section(split,width)
 s.replaceChildren()
 svg(s,'circle',{cx:260,cy:194,r:164,fill:'#122e40',stroke:'#638699','stroke-width':1.8})
 svg(s,'path',{d:'M96 194H424M260 30V358',stroke:'#496677','stroke-dasharray':'4 7'})
 label(s,54,42,'EXITS','#bdd5df',15)
 label(s,460,42,'SPINE','#bdd5df',15)
 for(const {start,end,index,copy} of lines){
  const color=index===0?'#51e3be':'#ffab6d'
  const d='M'+start.join(' ')+'L'+end.join(' ')
  svg(s,'path',{d,stroke:'#102a3b','stroke-width':8})
  svg(s,'path',{d,stroke:color,'stroke-width':3.6})
  for(const side of [start,end])svg(s,'circle',{...point(side),r:5.5,fill:color,stroke:'#122e40','stroke-width':1.4})
  label(s,start[0]+33,start[1]+6,copy+(index?'₃':'₀'),color,20)
 }
 if(cross){
  svg(s,'circle',{...point(cross),r:13,stroke:'#fff','stroke-width':2.5,fill:'#9e3949'})
  label(s,cross[0],cross[1]+6,'×','white',21)
 }
 const verdict=el('verdict')
 verdict.classList.toggle('blocked',!!cross)
 const title=document.createElement('strong')
 title.textContent=cross?(split===width?'The exits touch.':'A crossing is forced.'):'The order holds here.'
 verdict.replaceChildren(title,document.createTextNode(cross?'The later visit of P meets the first visit of R. Lower the separation to restore their order.':split===0?'Matching exits keep this order as the spacing shrinks. This is the three-step return.':'Decrease the offset. Any fixed positive separation forces a crossing as the offset tends to zero.'))
}
for(const id of ['angle','width'])el(id).oninput=render
for(const b of document.querySelectorAll('[data-pattern]'))b.onclick=()=>{
 el('angle').value=b.dataset.pattern==='repeat'?0:54
 el('width').value=10
 render()
}
function stars(on){
 selected('place',on?'on':'off')
 for(const reduced of [false,true]){
  const s=el(reduced?'after':'before')
  s.replaceChildren()
  for(const {label:name,central,p,q,text} of fan(reduced,on)){
   svg(s,'polygon',{points:'150,136 '+p.join(',')+' '+q.join(','),fill:central?'#087872':'#d5e5ed',stroke:'white','stroke-width':3})
   label(s,text[0],text[1]+9,name,central?'white':'#1d4053',26)
  }
  svg(s,'circle',{cx:150,cy:136,r:7,fill:'#14384b',stroke:'white','stroke-width':3})
 }
 el('degree').textContent=on?'Five sectors':'Seven sectors'
 el('starline').textContent=on?'Faces 1, 2 and 3 cover the same sector. The other four stay separate. Angles are schematic.':'No three-face sector collapses here. Other folds can still close. Angles are schematic.'
}
for(const b of document.querySelectorAll('[data-place]'))b.onclick=()=>stars(b.dataset.place==='on')
function magnitude(id,n){
 const a=String(n),exponent=document.createElement('sup')
 exponent.textContent=a.length-1
 el(id).replaceChildren('≈ '+a[0]+'.'+a.slice(1,5)+' × 10',exponent)
 el(id).title=n.toLocaleString('en-US')
}
function count(){
 const k=+el('radius').value,m=+el('jump').value
 const {cap,peak,perClass,ppm}=returnBound(k,m)
 el('size').textContent=k
 el('distance').textContent=(m/1000).toFixed(3)
 for(const b of document.querySelectorAll('[data-jump]'))b.setAttribute('aria-current',String(+b.dataset.jump===m))
 el('cohort').textContent=perClass.toLocaleString('en-US')
 magnitude('cap',cap)
 magnitude('required',peak)
 el('meter').firstElementChild.style.width=ppm/10000+'%'
 el('result').textContent=cap>=peak?'The bound leaves room for this fit throughout the required stack.':'At most '+(ppm/10000)+'% of this stack can have the selected fit. That’s at most '+ppm.toLocaleString('en-US')+' in a million.'
}
for(const id of ['jump','radius'])el(id).oninput=count
for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>{el('jump').value=b.dataset.jump;count()}
render()
stars(true)
count()

let proofStep='join'
function drawPaths(){
 const s=el('lift'),n=+el('length').value
 const {spine,paths}=liftedPaths(n)
 const both=proofStep!=='start',join=proofStep==='join'
 const dots=points=>points.map(p=>p.join(',')).join(' ')
 const stroke=(points,color,size,attrs={})=>svg(s,'polyline',{points:dots(points),fill:'none',stroke:color,'stroke-width':size,'stroke-linejoin':'round','stroke-linecap':'round',...attrs})
 s.replaceChildren()
 selected('pair',proofStep)
 el('steps').textContent=n
 for(let i=2;i<spine.length;i++){
  svg(s,'polygon',{points:dots(spine.slice(i-2,i+1)),fill:'#284e63',stroke:'#5c7c8c','stroke-width':1.4})
 }
 stroke(spine,'#cee4ec',4)
 for(const p of spine)svg(s,'circle',{...point(p),r:5,fill:'#cee4ec'})
 label(s,37,155,'A','#cee4ec',24)
 label(s,403,46,'SIDE 1','#a7c6d2',18)
 label(s,117,369,'SIDE 2','#a7c6d2',18)
 if(join){
  stroke(paths.map(path=>path[n]),'#ffac9f',4,{'stroke-dasharray':'7 9'})
  svg(s,'circle',{cx:260,cy:201,r:16,fill:'#963b44',stroke:'white','stroke-width':2.5})
  label(s,260,209,'×','white',28)
 }
 for(const [i,path] of paths.entries()){
  if(i&&!both)break
  const color=i?'#ffab6d':'#51e3be',end=path[n]
  stroke(path,color,4)
  for(const p of path)svg(s,'circle',{...point(p),r:p===end?9:6,fill:color,stroke:'#102a39','stroke-width':2})
  label(s,path[0][0],path[0][1]+(i?-15:31),String(i*3),'white',23)
  label(s,end[0]+(i?27:-27),end[1]+8,'B',color,25)
 }
 el('paradox').classList.toggle('blocked',join)
 el('paradox').textContent=join?'B would have to cross A. The two lines cannot share a vertex, and edges cannot cross in the source plane.':both?'The path from 3 leaves on the other side. The two ends are consecutive in the stack, so both belong to B.':n===1?'One edge joins A to B. This is the touching case. Shift the start by three to lift the path.':'Take a shortest path to a different zigzag. Every intermediate vertex lies off all zigzags.'
}
for(const b of document.querySelectorAll('[data-pair]'))b.onclick=()=>{proofStep=b.dataset.pair;drawPaths()}
el('length').oninput=drawPaths
drawPaths()

let blocks=false
function showOrder(){
 const s=el('ordering'),pick=+el('gap-pick').value
 const {target,between,lost}=rearrange(blocks,pick)
 s.replaceChildren()
 selected('order',blocks?'blocks':'mixed')
 el('adjacent').textContent=pick+' and '+(pick+1)
 const x=i=>30+60*(i-1)
 for(const active of [false,true]){
  for(let i=1;i<=8;i++){
   if((i===pick||i===pick+1)!==active)continue
   const color=i<=4?'#136486':'#ac5518',a=x(i),b=x(target[i-1])
   svg(s,'path',{d:'M'+a+' 36 C'+a+' 114 '+b+' 126 '+b+' 204',fill:'none',stroke:color,opacity:active?1:.22,'stroke-width':active?5:3})
   for(const [cx,cy] of [[a,36],[b,204]]){
    svg(s,'circle',{cx,cy,r:21,fill:active?color:'white',stroke:color,'stroke-width':active?3:1.5})
    label(s,cx,cy+8,String(i),active?'white':color,23)
   }
  }
 }
 el('split-report').textContent=(between?(between===1?'One layer slips':between+' layers slip')+' between this pair.':'This pair stays together.')+' Across the list, '+lost+' of 7 pairs split.'
}
for(const b of document.querySelectorAll('[data-order]'))b.onclick=()=>{blocks=b.dataset.order==='blocks';showOrder()}
el('gap-pick').oninput=showOrder
showOrder()

function percentMinimum(p){
 return (Math.floor(10000*p)/100).toFixed(2)+'%'
}
function share(){
 const power=+el('power').value,s=power/100
 const {twoStep,oneCorner,share:earlier,adjacent:floor}=offLineShare(s)
 el('s-value').textContent=s.toFixed(2)
 for(const b of document.querySelectorAll('[data-power]'))b.setAttribute('aria-current',String(+b.dataset.power===power))
 el('two-step').textContent='≥ '+percentMinimum(twoStep)
 el('one-corner').textContent='≥ '+percentMinimum(oneCorner)
 el('isolated').textContent='≥ '+percentMinimum(earlier)
 el('tip-edges').textContent='≥ '+percentMinimum(floor)
 el('share-report').textContent='At least '+percentMinimum(floor)+' of the total weight lies off the zigzag in this limit.'
 el('weight-scope').textContent=(s===1?
  'For the full lists this bound needs no extra growth assumption. At exponent 1, the capped sum is finite at every fixed scale.':
  'Conditional on the capped sum being finite at each fixed scale for the full lists. This is open at exponent '+s.toFixed(2)+'.')+
  ' Teal shows the minimum as the cap scale goes to zero, then the spatial discount rate goes to zero.'
 document.querySelector('.sharebar i').style.width=100*floor+'%'
}
for(const b of document.querySelectorAll('[data-power]'))b.onclick=()=>{el('power').value=b.dataset.power;share()}
el('power').oninput=share
share()

function quiet(){
 const s=el('quiet-line'),v=+el('quiet-pick').value
 const xy=i=>[36+56*i, i%2?128:36]
 const blocked=[v-2,v-1,v+1,v+2]
 s.replaceChildren()
 for(let i=0;i<7;i++){
  svg(s,'polygon',{points:[i,i+1,i+2].map(j=>xy(j).join(',')).join(' '),fill:'#224758',stroke:'#648897','stroke-width':2})
 }
 for(const j of blocked){
  const [x1,y1]=xy(v),[x2,y2]=xy(j)
  svg(s,'line',{x1,y1,x2,y2,stroke:'#ffb87a','stroke-width':5})
 }
 for(let j=0;j<9;j++){
  const [x,y]=xy(j),fill=j===v?'#55e4c1':blocked.includes(j)?'#ffb87a':'#e0edf1'
  svg(s,'circle',{cx:x,cy:y,r:22,fill,stroke:'#112f40','stroke-width':3})
  if(j===v)svg(s,'circle',{cx:x,cy:y,r:27,fill:'none',stroke:fill,'stroke-width':2})
  label(s,x,y+8,j,'#112f40',25)
 }
 el('quiet-number').textContent=v
 el('quiet-readout').textContent='If '+v+' is quiet, the four orange corners ('+blocked.join(', ')+') cannot be quiet.'
}
el('quiet-pick').oninput=quiet
quiet()

let firstTip='E',runKey='E4'
function drawActivity(names){
 const grid=el('nine-grid')
 grid.replaceChildren()
 function cell(text,kind,desc){
  const box=document.createElement('span')
  box.textContent=text
  box.className=kind
  if(desc)box.setAttribute('aria-label',desc)
  grid.append(box)
 }
 cell('','')
 for(let i=0;i<9;i++)cell(i,'')
 const active=names?.slice(1,-1)??[]
 for(const [row,bits] of Object.entries(nineBits)){
  cell(row,'axis')
  Array.from(bits).forEach((bit,i)=>{
   const key=row+i,hit=active.includes(key)
   cell(bit,hit?'picked':bit==='1'?'active':'inactive',key+(hit?' selected':bit==='1'?' active':' inactive'))
  })
 }
}
function showRun(){
 const size=+el('run-size').value
 const names=runKey?nineRun(runKey):null
 drawActivity(names)
 const {tips,cuts,lo,hi}=rimRun(size,firstTip)
 const s=el('rim-run'),span=cuts.at(-1),gap=386/span
 const x=i=>67+gap*i
 const nodes=[31,...tips.map((_,i)=>(x(cuts[i])+x(cuts[i+1]))/2),489]
 selected('first',firstTip)
 selected('run',runKey)
 el('run-value').textContent=size
 s.replaceChildren()
 function line(x1,y1,x2,y2){
  svg(s,'line',{x1,y1,x2,y2,stroke:'#6890a3','stroke-width':2})
 }
 line(x(0),54,x(span),54)
 line(nodes[0],138,nodes.at(-1),138)
 line(nodes[0],138,x(0),54)
 line(nodes.at(-1),138,x(span),54)
 for(let i=0;i<size;i++)for(let k=cuts[i];k<=cuts[i+1];k++)line(nodes[i+1],138,x(k),54)
 for(let i=0;i<=span;i++){
  const hit=i>=lo&&i<=hi
  svg(s,'circle',{cx:x(i),cy:54,r:hit?10:8,fill:hit?'#ffb87a':'#112e40',stroke:hit?'#ffb87a':'#a9c3d0','stroke-width':2})
 }
 for(const j of [0,size-1])if(tips[j]==='E'){
  svg(s,'line',{x1:x(cuts[j]),x2:x(cuts[j+1]),y1:74,y2:74,stroke:'#55e4c1','stroke-linecap':'round','stroke-width':5})
 }
 nodes.forEach((cx,i)=>{
  const active=i>0&&i<=size
  svg(s,'circle',{cx,cy:138,r:21,fill:active?'#55e4c1':'#112e40',stroke:active?'#55e4c1':'#b2c8d4','stroke-width':2})
  const name=names?names[i]:active?tips[i-1]:tips[i?size-1:0]==='W'?'E':'W'
  label(s,cx,145,name,active?'#102a3b':'#cce0e9',names?20:23)
 })
 label(s,260,27,'SECOND RING', '#cce0e9',18)
 el('run-description').textContent=(names?names.slice(1,-1):tips).join(' · ')+'  /  '+(span+1)+' distinct children'
 const title=document.createElement('strong')
 const ends=[tips[0],tips.at(-1)].filter(t=>t==='E').length
 title.textContent=ends===2?'Both E ends need a child each. ':ends?'The E end needs a child. ':'At least one child must move. '
 const speed=names?'At least one of the '+(hi-lo+1)+' orange candidates must exceed 2.5% of a parent’s speed. ':''
 const extra=size===4?'If only one child moves, one of its own children must move too. ':size===6?'The four tips at the W end need a separate child. ':''
 const key=ends?'Green bars mark the required groups.':''
 el('run-result').replaceChildren(title,document.createTextNode(speed+extra+key))
}
for(const b of document.querySelectorAll('[data-run]'))b.onclick=()=>{
 runKey=b.dataset.run
 firstTip=runKey[0]
 el('run-size').value=nineRun(runKey).length-2
 showRun()
}
for(const b of document.querySelectorAll('[data-first]'))b.onclick=()=>{
 runKey='';firstTip=b.dataset.first;showRun()
}
el('run-size').oninput=()=>{runKey='';showRun()}
showRun()

let period=9,focusGroup=0,method='outer',shape='grown'
function optionsForPeriod(){
 return method==='clash'?clashes:method==='minimum'?testedRuns[period]:groups[period]
}
const choices={3:[0],9:[0,7,3,0]}
const picker=el('spread-pick')
const blockA=el('block-a'),blockB=el('block-b')
for(const pick of [blockA,blockB]){
 for(const key of Object.keys(candidates))pick.add(new Option(key,key))
 pick.onchange=compareBlocks
}
blockB.value='A10'
function compareBlocks(){
 const a=blockA.value,b=blockB.value
 const {ring,sites,note}=comparePlacements(a,b)
 const table=el('block-dots')
 table.replaceChildren()
 table.createCaption().textContent='Ring '+ring
 const head=table.createTHead().insertRow()
 for(const s of ['Block',...sites]){
  const th=document.createElement('th')
  th.scope='col'
  th.textContent=s
  head.append(th)
 }
 const body=table.createTBody()
 for(const key of [a,b]){
  const row=body.insertRow()
  const th=document.createElement('th')
  th.scope='row'
  th.textContent=key
  row.append(th)
  for(const site of sites){
   const active=candidates[key][ring-2].ids.includes(site)
   const td=row.insertCell()
   td.textContent=active?'Active':'Quiet'
   td.className=active?'on':'off'
  }
 }
 const title=document.createElement('strong')
 title.textContent=a!==b?'These placements conflict. ':a==='F'?'A larger block must follow. ':'Same placement. '
 el('block-result').replaceChildren(title,document.createTextNode(a===b?'The newer five-corner test rules this block out on its own.':note))
}
compareBlocks()
const casePick=el('candidate-case')
const grownPick=el('grown-case')
for(const key of Object.keys(expansions).filter(k=>k.startsWith('J'))){
 grownPick.add(new Option('66 · '+key,key))
}
const origins={G57:['S02','S07'],G59:['S03','S05']}
let source=0,span=0
const shared=[0,2,5,8,10]
for(const b of document.querySelectorAll('[data-span]'))b.onclick=()=>{
 span=+b.dataset.span
 renderSpread()
}
for(const b of document.querySelectorAll('[data-source]'))b.onclick=()=>{
 source=+b.dataset.source
 renderSpread()
}
grownPick.onchange=renderSpread
const triplePick=el('triple-case')
for(const [key,rings] of Object.entries(triples)){
 triplePick.add(new Option(key+' · '+rings.map(r=>r.ids.length).join('/'),key))
}
triplePick.onchange=renderSpread
const tailPick=el('tail-case')
for(const [key,rings] of Object.entries(tails).sort(([a],[b])=>Number(b.startsWith('O'))-Number(a.startsWith('O')))){
 tailPick.add(new Option(key+' · '+rings.map(r=>r.ids.length).join('/'),key))
}
tailPick.onchange=renderSpread
const repeatPick=el('repeat-case')
for(const [key,rings] of Object.entries(repeats)){
 repeatPick.add(new Option(key+' · '+rings.map(r=>r.ids.length).join('/'),key))
}
repeatPick.onchange=renderSpread
const titles={A:'Two groups',B:'Right end',C:'Left end',D:'Runs · 44',E:'Runs · 49',F:'Open only'}
for(const id of Object.keys(candidates)){
 casePick.add(new Option(id+' · '+titles[id[0]],id))
}
casePick.onchange=renderSpread
for(const [id,step] of [['previous-case',-1],['next-case',1]])el(id).onclick=()=>{
 const pick=shape==='grown'?grownPick:shape==='triple'?triplePick:shape==='tail'?tailPick:shape==='front'?repeatPick:casePick
 pick.selectedIndex=(pick.selectedIndex+step+pick.length)%pick.length
 renderSpread()
}
function showOuter(wheel){
 const chain=shape==='chain',open=shape==='open'
 const grown=shape==='grown',triple=shape==='triple',tail=shape==='tail',front=grown||triple||tail||shape==='front',current=shape==='current'
 const key=grown?grownPick.value:triple?triplePick.value:tail?tailPick.value:front?repeatPick.value:casePick.value,edgeCase=current&&key==='F'
 const rows=grown?expansions[key]:triple?triples[key]:tail?tails[key]:front?repeats[key]:current?candidates[key]:chain?outerExample:open?unjoined:joined
 const shallow=grown&&key.startsWith('H53')
 const dense=grown&&key.startsWith('K71')
 if(!dense&&source>2)source=0
 const five=grown&&key.startsWith('L')
 const deeper=five||grown&&key.startsWith('J')
 const ends=deeper?terminalRuns(rows):[]
 const origin=grown&&!shallow&&!dense&&!deeper&&source?origins[key][source-1]:null
 const focused=k=>dense?(!source||Math.floor(k/8)===source-1):(!source||Math.floor(k/11)===source-1)&&(!span||(k%11>=shared[span-1]&&k%11<=shared[span]))
 const parents=shallow||dense?new Set(rows[1].parents.filter((p,k)=>focused(k)).flat()):null
 el('gap-picks').hidden=!shallow
 el('source-picks').hidden=!grown||deeper
 if(grown&&!deeper){
  selected('source',String(source))
  const choices=dense?['All','Left','Middle','Right']:shallow?['Both runs','Left run','Right run']:['Conflicts',...origins[key]]
  for(const b of document.querySelectorAll('[data-source]')){
   b.hidden=+b.dataset.source>=choices.length
   b.textContent=choices[+b.dataset.source]||''
  }
  selected('span',String(span))
 }
 const slider=el('outer-pick')
 slider.max=rows.length+1
 const chosen=+slider.value
 selected('shape',shape)
 const y=j=>five?48+j*54:dense?50+j*71:shallow?53+j*66:tail?43+j*29:grown?48+j*41:front?53+j*(rows.length===2?88:rows.length===3?68:49):chain?51+j*40:61+j*(open||edgeCase?85:68)
 const edge=(x1,y1,x2,y2)=>svg(wheel,'line',{x1,y1,x2,y2,stroke:'#85adba','stroke-width':2})
 svg(wheel,'rect',{x:8,y:y(chosen-2)-(tail?13:17),width:384,height:tail?26:34,rx:8,fill:'#234858'})
 label(wheel,29,23,'RING','#b9d4e1',14)
 label(wheel,369,23,'SITES','#b9d4e1',14)
 if(chain)svg(wheel,'line',{x1:265,y1:y(6),x2:265,y2:336,stroke:'#ffb87a','stroke-width':3,'stroke-dasharray':'4 5'})
 if(chain)label(wheel,139,327,'Fails at ring 4','#ffcf9f',17)
 for(const [j,row] of rows.entries()){
  if(j)row.parents.forEach((parents,k)=>{
   const prev=rows[j-1]
   for(const p of parents)edge(prev.x[prev.ids.indexOf(p)],y(j-1),row.x[k],y(j))
  })
  row.ids.forEach((id,k)=>{
   if(front?row.connected[k]:k&&id===row.ids[k-1]+1)edge(row.x[k-1],y(j),row.x[k],y(j))
  })
 }
 for(const [j,row] of rows.entries()){
  const color=row.ring===chosen?'#ffb87a':'#55e4c1'
  label(wheel,22,y(j)+6,row.ring,color,20)
  label(wheel,378,y(j)+6,row.ids.length,color,20)
  row.x.forEach((cx,k)=>{
   const id=row.ids[k]
   let fill=color
   if(dense){
    const run=key==='K71'?3:1
    if(!j&&(key==='K71'?[27,42]:[21,51]).includes(id))fill='#ff9585'
    else if(source&&(j===0?!parents.has(id):j===1?!focused(k):source!==run))fill='#547789'
    else if(j&&row.parents[k].length===2)fill='#fff'
   }else if(shallow){
    if(j===0&&(key==='H53'?[16,17,33,34]:[14,15,31,32]).includes(id))fill='#ff9585'
    else if(j===0?!parents.has(id)&&(source||span):!focused(k))fill='#547789'
    else if(j&&row.parents[k].length===2)fill='#fff'
   }else if(deeper){
    const run=ends.find(r=>r.ring===row.ring&&r.ids.includes(id))
    if(run){
     const dist=Math.abs(run.ids.indexOf(id)-5)
     fill=dist===0?'#fff':dist<=2?'#ff9585':color
    }
   }else if(origin){
    if(triples[origin][j]?.ids.includes(id))fill='#fff'
   }else if(front||current){
    const group=grown?grownConflicts:(front?blocked:conflicts)[key]
    const hit=group.findIndex(([r,i])=>r===row.ring&&i===id)
    if(hit>=0)fill=hit===0||((triple||grown)&&hit===4)?'#fff':'#ff9585'
   }
   svg(wheel,'circle',{cx,cy:y(j),r:five?5.5:dense?[4.45,6,7][j]:deeper&&j===1?5.2:shallow?(j?6.5:5):front?7:7.5,'data-ring':row.ring,'data-site':id,fill,stroke:'#112e40','stroke-width':shallow||dense?1.4:2})
  })
 }
 if(chain){
  label(wheel,124,184,'23 sites','#fff',32)
  label(wheel,124,213,'RULED OUT','#ffb2a8',16)
  svg(wheel,'circle',{cx:265,cy:y(2),r:13,stroke:'#ff9286','stroke-width':3,fill:'none'})
 }else if(deeper){
  label(wheel,200,253,key+'  /  '+(five?75:66)+' ACTIVE SITES','#55e4c1',17)
  label(wheel,200,288,ends.length===1?'One blocked run':ends.length+' blocked runs','#fff',26)
  label(wheel,200,316,'RULED OUT IN 3D','#ffb2a8',15)
 }else if(dense){
  const more=source===(key==='K71'?3:1)
  label(wheel,200,245,source?(more?'This run continues':'This run ends here'):'Three runs of eight','#fff',26)
  label(wheel,200,278,key+'   /   36 + 24 + 11 ACTIVE SITES','#55e4c1',16)
  label(wheel,200,313,'RULED OUT IN 3D','#ffb2a8',15)
 }else if(shallow){
  for(const start of [0,11]){
   for(const [k,offset] of shared.entries()){
    const x=rows[1].x[start+offset]
    const lit=focused(start+offset)
    svg(wheel,'line',{x1:x,y1:133,x2:x,y2:142,stroke:lit?'#fff':'#547789','stroke-width':1.6})
    if(!k)continue
    const prev=rows[1].x[start+shared[k-1]]
    const active=lit&&focused(start+shared[k-1])
    label(wheel,(x+prev)/2,154,offset-shared[k-1],active?'#ffcf9f':'#7192a3',17)
   }
  }
  label(wheel,200,190,'STEPS BETWEEN SHARED CHILDREN','#b9d4e1',14)
  label(wheel,200,238,span?'Gap '+span+'  ·  '+(shared[span]-shared[span-1])+' steps':source?'11 sites in this run':'Two runs of eleven','#fff',28)
  label(wheel,200,276,key+'   /   31 + 22 ACTIVE SITES','#55e4c1',17)
  label(wheel,200,312,'RULED OUT  /  CONFLICT ON RING 2','#ffb2a8',15)
 }else if(grown){
  label(wheel,200,253,key+'  /  RULED OUT IN 3D','#ffb2a8',16)
  label(wheel,200,290,source?origin+' + '+(+key.slice(1)-37)+' sites':'Two blocked triples','#fff',26)
  label(wheel,200,317,'CENTERS 20 AND 35 ON RING 2','#b9d4e1',15)
 }else if(triple){
  label(wheel,200,246,key+'  /  37 SITES  /  RULED OUT IN 3D','#ffb2a8',16)
  label(wheel,200,284,'Two blocked triples','#fff',27)
  label(wheel,200,315,'CENTERS '+blocked[key][0][1]+' AND '+blocked[key][4][1]+' ON RING 2','#b9d4e1',16)
 }else if(front){
  const [ring,center]=blocked[key][0]
  label(wheel,200,252,key+'  /  '+(tail?36:34)+' SITES  /  RULED OUT IN 3D','#ffb2a8',16)
  label(wheel,200,288,'Four quiet arcs','#fff',28)
  label(wheel,200,316,'AROUND SITE '+center+' ON RING '+ring,'#b9d4e1',16)
 }else if(current){
  label(wheel,200,244,key+'  /  RULED OUT IN 3D','#ffb2a8',17)
  label(wheel,200,282,'Five quiet arcs','#fff',28)
  label(wheel,200,313,'AROUND SITE '+conflicts[key][0][1]+' ON RING '+conflicts[key][0][0],'#b9d4e1',16)
 }else{
  if(open){
   svg(wheel,'path',{d:'M334 155 L334 185 L305 185',stroke:'#ff9286','stroke-width':2,fill:'none'})
   label(wheel,194,191,'135 needs two neighbors','#ffb2a8',16)
  }else{
   svg(wheel,'circle',{cx:321,cy:y(0),r:13,stroke:'#ff9286','stroke-width':3,fill:'none'})
   label(wheel,144,186,'Conflict at site 49','#ffb2a8',18)
  }
  label(wheel,200,264,'26 sites','#fff',34)
  label(wheel,200,298,open?'OPEN BOUNDARY':'RULED OUT IN 3D','#ffb2a8',17)
 }
 const {ids}=rows[chosen-2]
 el('outer-index').textContent=chosen
 const caption=key.startsWith('O')?'Open boundary. ':key.endsWith('R')?'Reversed reading. ':''
 const reaches=rows.at(-1).ring
 el('spread-note').textContent=deeper?'Every white center sits between four coral pins. The two fans cannot avoid a crossing.':dense?caption+'The coral sites '+(key==='K71'?'27 and 42':'21 and 51')+' repeat the same star. Their quiet neighbors force six rays into a plane. The last edge cannot move.':shallow?caption+'White dots have two parents. Tap a gap below the diagram to compare the same steps in each run.':front?caption+'From ring two outward, the counts are '+rows.map(r=>r.ids.length).join(' + ')+'. '+(reaches===3?'This placement crosses the block boundary.':'The last active ring is '+reaches+'.'):current?'Five coral sites surround the white center. Each has four consecutive quiet neighbors outside the star.':chain?'The red circle marks site 261. No fully active triangle touches it.':open?'This earlier pattern needs two more sites in the next block. Repeating it leaves both inactive.':'Site 49 forces sites 17 and 21 to coincide. The two required angles cannot coexist.'
 const title=document.createElement('strong')
 title.textContent='Ring '+chosen+' · '+(ids.length===1?'Site ':'Sites ')+ids.join(', ')+'. '
 const note=deeper?'Blocked centers on '+ends.map(v=>'ring '+v.ring+' at '+v.ids[5]).join(', ')+'.':dense?'Ring-three sites in this selection are '+rows[1].ids.filter((id,k)=>focused(k)).join(', ')+'.':shallow?'Shared sites on ring three in this selection are '+rows[1].ids.filter((id,k)=>focused(k)&&rows[1].parents[k].length===2).join(', ')+'.':grown?(origin?'White shows the 37 sites from '+origin+'. The remaining dots show the additions.':'Each coral triple has a quiet flank on the first rim. Switch to '+origins[key].join(' or ')+' to see its 37 starting sites.'):triple?'Each coral triple needs help on its flanks or outside the star. The two sets of possible helpers are disjoint.':front?'The four coral corners each have four quiet neighbors outside the white center’s star.'+(key==='W18'?' Sites 45–51 and 7–10 form one run across the join.':''):current?'The five-corner test excludes this placement even with help from nearby blocks.':chain?'The isolated chain cannot carry the motion.':open?'Site 135 needs site 52 on ring two and site 136 on ring three.':'The first conflict uses two visits to the same star, at 19 and 49.'
 el('spread-result').replaceChildren(title,document.createTextNode(note))
}
function renderSpread(){
 const rows=optionsForPeriod(),row=rows[focusGroup]
 selected('period',String(period))
 selected('group',String(focusGroup))
 selected('count',method)
 el('spacing-slider').hidden=method!=='spacing'
 const {centers,length,gaps,tips,extra,off,total}=spread(period,choices[period])
 const wheel=el('spread-ring')
 wheel.replaceChildren()
 el('candidate-picks').hidden=method!=='outer'||!['grown','triple','tail','front','current'].includes(shape)
 casePick.hidden=shape!=='current'
 repeatPick.hidden=shape!=='front'
 tailPick.hidden=shape!=='tail'
 triplePick.hidden=shape!=='triple'
 grownPick.hidden=shape!=='grown'
 el('source-picks').hidden=method!=='outer'||shape!=='grown'
 el('gap-picks').hidden=true
 el('outer-slider').hidden=el('pattern-picks').hidden=method!=='outer'
 if(method==='outer'){showOuter(wheel);return}
 function place(i,r){
  const a=2*Math.PI*i/length
  return [200+Math.sin(a)*r,170-Math.cos(a)*r]
 }
 const dot=(i,r,size,fill,stroke)=>{
  const [cx,cy]=place(i,r)
  svg(wheel,'circle',{cx,cy,r:size,fill,stroke,'stroke-width':2})
 }
 svg(wheel,'circle',{cx:200,cy:170,r:131,fill:'none',stroke:'#4a687a','stroke-width':2})
 for(let i=0;i<length;i++)dot(i,131,period===3?6:4,'#112e40','#7995a6')
 if(method==='clash'){
  for(const i of rejected)dot(i,131,6,'#55e4c1','#55e4c1')
  const [start,end]=row.sites
  const [x,y]=place(start,111),[u,v]=place(end,111)
  svg(wheel,'path',{d:'M'+x+','+y+' A111 111 0 0 '+(end-start<length/2?1:0)+' '+u+','+v,stroke:'#ff9286','stroke-width':4,'stroke-dasharray':'5 6',fill:'none'})
  for(const i of row.quiet)dot(i,131,7,'#112e40','#ffb87a')
  for(const i of row.sites){
   dot(i,131,8,'#ff9286','#ff9286')
   const [cx,cy]=place(i,154)
   label(wheel,cx,cy+6,i,'#ffb2a8',19)
  }
  label(wheel,200,134,'RULED OUT','#ffb2a8',17)
  label(wheel,200,180,'16 sites','#fff',36)
  label(wheel,200,209,'on ring two','#b9d4e1',17)
  el('spread-note').textContent='Red dots visit the same 3D position. The orange circles mark inactive neighbors.'
  const title=document.createElement('strong')
  title.textContent='Sites '+start+' and '+end+' share a motion axis. '
  el('spread-result').replaceChildren(title,document.createTextNode('Together, the quiet child rays and neighbors '+row.quiet.join(' and ')+' force five consecutive quiet directions. This violates the local edge test.'))
  return
 }
 if(method==='minimum'){
  const count=rows.reduce((n,r)=>n+r.sites.length,0)
  rows.forEach(({sites},j)=>{
   const color=j===focusGroup?'#ffb87a':'#55e4c1'
   const [x,y]=place(sites[0]-.22,113),[u,v]=place(sites.at(-1)+.22,113)
   svg(wheel,'path',{d:'M'+x+','+y+' A113 113 0 0 1 '+u+','+v,stroke:color,'stroke-width':7,'stroke-linecap':'round',fill:'none'})
   for(const i of sites)dot(i,131,period===3?9:6.5,color,period===9&&additions.includes(i)?'#fff':color)
  })
  label(wheel,200,128,period===3?'OFF THE SPINE':'RULED OUT',period===3?'#b9d4e1':'#ffb2a8',16)
  label(wheel,200,180,period===3?'7 / 10':'20 sites','#fff',period===3?45:36)
  label(wheel,200,211,period===3?count+' on ring two':'on ring two','#55e4c1',18)
  el('spread-note').textContent=length+' positions on ring two. '+(period===3?'All three children of W2 are needed at the minimum.':'Orange shows the selected run. White outlines mark the four new sites.')
  const title=document.createElement('strong')
  if(period===3){
   title.textContent='W2 needs sites 8, 9 and 10. '
   el('spread-result').replaceChildren(title,document.createTextNode('Any other placement requires more active sites within the first six rings. Motion remains open.'))
  }else{
   title.textContent=row.sites.length+' sites from '+row.sites[0]+' to '+row.sites.at(-1)+'. '
   const reason=focusGroup===2?'These wrap to positions 0–3 of the next repeat.':'The new sites '+row.sites.filter(i=>additions.includes(i)).join(' and ')+' connect two groups of three.'
   el('spread-result').replaceChildren(title,document.createTextNode(reason+' The right-angle test rules out this placement.'))
  }
  return
 }
 for(const i of row.positions)dot(i,151,4,'#ffb87a','#ffb87a')
 centers.forEach((i,j)=>{
  const color=j===focusGroup?'#ffb87a':'#55e4c1'
  const [x,y]=place(i-2.29,113),[u,v]=place(i+2.29,113)
  svg(wheel,'path',{d:'M'+x+','+y+' A113 113 0 0 1 '+u+','+v,stroke:color,'stroke-width':8,'stroke-linecap':'round',fill:'none'})
  dot(i,131,8,color,color)
 })
 label(wheel,200,128,'OFF THE SPINE','#b9d4e1',16)
 label(wheel,200,183,off+' / '+total,'#fff',45)
 label(wheel,200,214,centers.length+(period===3?' group':' groups')+' of 3','#55e4c1',18)
 picker.max=row.positions.length-1
 picker.value=choices[period][focusGroup]
 el('spread-index').textContent=row.name+' · '+centers[focusGroup]
 el('spread-note').textContent=length+' positions on ring two. Slide between the orange choices. '+(period===3?'The arc follows one possible child of E1.':'Each arc reaches two steps in both directions.')
 const title=document.createElement('strong')
 title.textContent='The spacing test alone gives a minimum gap of '+Math.min(...gaps)+' steps. '
 el('spread-result').replaceChildren(title,document.createTextNode(tips+' active tips plus at least '+extra+' sites farther out give '+off+' off the spine for every '+period+' on it.'))
}
function choosePeriod(n){
 period=n
 if(n===3&&method!=='spacing')method='minimum'
 document.querySelector('[data-count="outer"]').hidden=n===3
 document.querySelector('[data-count="minimum"]').textContent=n===3?'Minimum':'20 fails'
 document.querySelector('[data-count="clash"]').hidden=n===3
 const rows=optionsForPeriod()
 focusGroup=method==='spacing'?rows.length-1:0
 const picks=el('group-picks')
 picks.hidden=n===3||method==='outer'
 picks.replaceChildren()
 rows.forEach(({name},j)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.dataset.group=j
  button.onclick=()=>{focusGroup=j;renderSpread()}
  picks.append(button)
 })
 renderSpread()
}
for(const b of document.querySelectorAll('[data-count]'))b.onclick=()=>{
 method=b.dataset.count
 choosePeriod(period)
}
for(const b of document.querySelectorAll('[data-shape]'))b.onclick=()=>{
 shape=b.dataset.shape
 el('outer-pick').value=2
 renderSpread()
}
el('outer-pick').oninput=renderSpread
picker.oninput=()=>{choices[period][focusGroup]=+picker.value;renderSpread()}
for(const b of document.querySelectorAll('[data-period]'))b.onclick=()=>{
 if(period===3&&b.dataset.period==='9'&&method==='minimum')method='outer'
 choosePeriod(+b.dataset.period)
}
choosePeriod(period)

function renderTurn(){
 const z=+el('turn-z').value,steps=+el('turn-count').value
 const {turns}=doubleTurn(z),s=el('turn-plot'),total=turns.slice(0,steps).reduce((a,b)=>a+b,0)
 s.replaceChildren()
 el('turn-param').textContent=z.toFixed(2)
 el('turn-step').textContent=steps+' / 7'
 const xy=(degrees,radius)=>{
  const angle=degrees*Math.PI/180
  return [200-Math.sin(angle)*radius,166-Math.cos(angle)*radius]
 }
 const pos=a=>xy(a,63+a/10)
 for(const r of [63,99,135])svg(s,'circle',{cx:200,cy:166,r,fill:'none',stroke:'#39596c','stroke-dasharray':'2 5'})
 svg(s,'line',{x1:200,y1:16,x2:200,y2:113,stroke:'#b9d4e1','stroke-width':1.5,'stroke-dasharray':'4 4'})
 let start=0
 for(const [j,turn] of turns.entries()){
  const path=Array.from({length:45},(_,k)=>pos(start+turn*k/44))
  const active=j<steps
  const color=!active?'#466376':j<3?'#55e4c1':'#ffb87a'
  svg(s,'polyline',{points:path.join(' '),fill:'none',stroke:color,'stroke-width':4,'stroke-linejoin':'round'})
  const a=start+turn/2,[cx,cy]=pos(a)
  svg(s,'path',{d:'M-6 -7L4 0L-6 7',transform:'translate('+cx+' '+cy+') rotate('+(-a+180)+')',fill:'none',stroke:color,'stroke-width':3,'stroke-linejoin':'round'})
  start+=turn
 }
 start=0
 for(let j=0;j<=7;j++){
  const [cx,cy]=pos(start)
  svg(s,'circle',{cx,cy,r:11,fill:j===steps?'#fff':'#122e40',stroke:j>steps?'#557589':j>3?'#ffb87a':'#55e4c1','stroke-width':2})
  label(s,cx,cy+5,j%7,j===steps?'#112e40':'#d9e9ef',14)
  start+=turns[j]||0
 }
 label(s,200,171,Math.round(total)+'°','#fff',26)
 label(s,200,329,steps===7?'TWO FULL TURNS':'TURN '+steps+'    ·    +'+turns[steps-1].toFixed(1)+'°',steps===7?'#ffb87a':'#d9e9ef',15)
 el('turn-result').textContent=steps===7?'720° around the axis. An embedded star can wind at most once.':'Through edge '+steps+' the turn is '+total.toFixed(1)+'°. The next edge adds '+turns[steps].toFixed(1)+'°.'
}
el('turn-z').oninput=el('turn-count').oninput=renderTurn
renderTurn()

const cut=piercing()
let allFaces=false
function drawPiercing(){
 const plot=el('pierce'),deg=+el('incline').value
 el('incline-value').textContent=deg+'°'
 selected('fans',allFaces?'full':'cut')
 selected('tilt',String(deg))
 const angle=deg*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const plane=([x,y,z])=>[x,c*y+s*z]
 const {faces,hit,a,b}=cut
 const sample=(allFaces?faces.flat():faces[1].concat([a,b])).map(plane)
 const xs=sample.map(p=>p[0]),ys=sample.map(p=>p[1])
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
 const scale=Math.min(317/(x1-x0),213/(y1-y0))
 const screen=p=>{
  const [x,y]=plane(p)
  return [200+scale*(x-(x0+x1)/2),155-scale*(y-(y0+y1)/2)]
 }
 plot.replaceChildren()
 label(plot,200,26,allFaces?'TWO FANS   /   NINE FACES':'ONE EDGE   /   ONE FACE','#b9d4e1',15)
 const poly=(face,color,opacity,width)=>svg(plot,'polygon',{points:face.map(screen).join(' '),fill:color,'fill-opacity':opacity,stroke:color,'stroke-width':width,'stroke-linejoin':'round'})
 if(allFaces)faces.forEach((f,i)=>{if(i!==1)poly(f,i===0?'#829daa':i<5?'#569e9e':'#bd896d',.12,1.7)})
 poly(faces[1],'#55e4c1',.37,3)
 const edge=(p,q,dash)=>svg(plot,'polyline',{points:[p,q].map(screen).join(' '),stroke:'#ffac70','stroke-linecap':'round','stroke-dasharray':dash?'6 7':'none','stroke-width':4.5})
 edge(a,hit,true)
 edge(hit,b,false)
 for(const v of faces[1])svg(plot,'circle',{...point(screen(v)),r:4,fill:'#55e4c1'})
 for(const v of [a,b])svg(plot,'circle',{...point(screen(v)),r:5.5,fill:'#ffac70'})
 svg(plot,'circle',{...point(screen(hit)),r:7,fill:'#fff',stroke:'#112e40','stroke-width':2.5})
 label(plot,200,301,'CROSSING   /   '+(100*cut.t).toFixed(1)+'% ALONG THE EDGE','#fff',16)
 el('cut-result').textContent=deg===90?'The green face appears as a line. The orange endpoints lie on opposite sides.':deg===0?'The face is seen straight on. The crossing lies strictly inside all three sides.':'The endpoints are '+(-a[2]).toFixed(3)+' below and '+b[2].toFixed(3)+' above the face, in edge lengths.'
}
for(const b of document.querySelectorAll('[data-fans]'))b.onclick=()=>{
 allFaces=b.dataset.fans==='full'
 drawPiercing()
}
for(const b of document.querySelectorAll('[data-tilt]'))b.onclick=()=>{
 el('incline').value=b.dataset.tilt
 drawPiercing()
}
el('incline').oninput=drawPiercing
drawPiercing()
function payments(){
 const k=+el('depth-payment').value,n=134*10**k
 el('payment-count').textContent=n.toLocaleString('en-US')
 el('payment-received').textContent='≥ '+n.toLocaleString('en-US')
 el('payment-result').textContent='The probability of sampling ring three in this law is at most 134 divided by '+n.toLocaleString('en-US')+', or '+(100*134/n).toLocaleString('en-US',{maximumFractionDigits:5})+'%.'
}
el('depth-payment').oninput=payments
payments()
