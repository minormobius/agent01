// R560 is local. R415 can be staged by moving the opposite bank first.
import {chooseSheet,legal} from './mix.js'
import {maxLevels} from './two-waves.js'

export function closureLevels(levels,local,across){
 const next=levels.slice()
 if(local!=null)next[15]=2+local
 if(across!=null){
  next[2]=1
  next[4]=1+across
 }
 return next
}
export function remaining(sheet){
 return 12+[450,467,468,560].filter(v=>sheet.holes[v]).length
}
const slots=(sheet,labels)=>labels.map(v=>sheet.ids.indexOf(v)).filter(i=>i>=0)
export function returnPanel(book,full,first,reload){
 const max=maxLevels(book)
 const controls=document.getElementById('returnControls')
 const buttons=controls.querySelectorAll('button')
 let levels=max.slice(),focus=560,mode='sheet',step=0
 const layers=()=>book.waves[focus===560?0:1]
 const shown=()=>layers().slice(0,step+1).flat()
 const stage=v=>v===560?levels[15]-2:levels[4]-1
 function update(){
  for(const b of buttons){
   const {site,level,show,move}=b.dataset
   if(move){
    b.disabled=!layers()[step+Number(move)]
    continue
   }
   const down=level!==undefined?stage(+site)===+level:
    show?show===mode&&(!site||+site===focus):+site===focus
   b.setAttribute('aria-pressed',down)
  }
  document.getElementById('returnTrace').hidden=mode!=='trace'
  if(mode==='trace'){
   document.getElementById('returnCount').textContent='Step '+(step+1)+' of '+layers().length
   reload('relay',false,layers()[step][0])
  }else if(mode==='cross'||mode==='clear'){
   reload('fold415',mode==='cross',415)
  }else reload('repair',false,mode==='gaps'?247:focus)
 }
 for(const b of buttons)b.onclick=()=>{
  const {site,level,show,move}=b.dataset
  if(move){
   step+=Number(move)
  }else{
   step=0
   if(site)focus=Number(site)
   mode=show&&!(mode===show&&b.getAttribute('aria-pressed')==='true')?show:'sheet'
   if(level!==undefined){
    levels=focus===560?closureLevels(levels,+level,null):closureLevels(levels,null,+level)
   }else if(['trace','cross','clear'].includes(mode)){
    levels=focus===560?closureLevels(levels,1,null):closureLevels(levels,null,2)
   }else if(show==='shuffle'){
    do levels=max.map(n=>Math.floor(Math.random()*(n+1)))
    while(!legal(book,levels))
    mode='sheet'
   }else if(show==='gaps'||show==='both')levels=max.slice()
  }
  update()
 }
 function sites(sheet){
  if(mode==='trace')return slots(sheet,shown())
  if(mode==='gaps')return slots(sheet,Object.keys(sheet.holes).map(Number))
  return slots(sheet,focus===560?[560,415,...layers().flat()]:
   [415,560,675,676,1095,1096,1099,...layers().flat()])
 }
 function trace(sheet,model){
  const all=new Set(slots(sheet,layers().flat())),on=new Set(sites(sheet))
  const T=model.T.filter(t=>t.some(i=>all.has(i)))
  const stable=[...new Set(T.flat())].map(i=>model.stable[i])
  const colors=T.map(t=>t.some(i=>on.has(i))?[255,154,51]:[142,174,198])
  return {surface:{...model,T,stable,colors},count:'R'+focus+' · '+(on.size-1)+' of '+(all.size-1)+' changes forced'}
 }
 function hint(sheet){
  if(mode==='gaps')return '12 parents still need one tip each. Tap a label to inspect the missing triangles.'
  if(mode==='cross')return 'The new edge R415–R1098 pierces the old face R94–R421–R258. The crossing survives a shift of 0.05 at each of the five vertices.'
  if(mode==='clear')return 'Moving R421 and R258 clears the edge. R421 moves more than 0.393 edge lengths.'
  if(mode==='trace'){
   const labels=layers()[step].map(v=>'R'+v).join(', ')
   const why=step===0?'Start with the new tip '+labels+'.':
    focus===415&&step===2?'With R415, R94 and R257 pinned, the new edge would pierce their old triangle with R421. That forces R421 across the fold.':
    (layers()[step].length===1?'A unit edge forces ':'Unit edges force ')+labels+'.'
   return why+' Keep the tip near its new position and traced sites near either position, within 0.001.'
  }
  const notes=focus===560?['R1478 is missing. The repair changes five sites on ring five and 15 on ring six.','R1478 closes R560. All 20 changes lie within four edges. The stars at R450 and R344 can stay closed.']:
   ['R1097 is missing. Move the 15 sites on the far side of the fold first.','The far side has moved. R415 is still open. Choose Closed to add R1097.','R1097 closes R415. Six sites nearby and 15 across a fold change. The farthest are seven edges away.']
  return (385-Object.keys(sheet.holes).length)+' stars. '+(notes[stage(focus)]||'This fit uses an earlier patch. Choose Before or Closed to compare.')
 }
 function reset(){
  levels=max.slice();focus=560;mode='sheet';step=0
  update()
 }
 return {reset,sheet:()=>chooseSheet(book,levels,full,first),sites,trace,hint}
}
