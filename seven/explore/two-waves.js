// Three stages of each repair, on top of the R326 sheet.
import {chooseSheet,legal} from './mix.js'

export const isPair=mode=>['corner','double','jump469','jump566','pass409','duo','repair','fold415','relay','near468','far450'].includes(mode)
export const maxLevels=book=>book.groups.map(g=>g.variants.length-1)
export function pairLevels(levels,a,b){
 const next=levels.slice()
 if(a!=null)next[8]=1+a
 if(b!=null){
  next[15]=b?2:1
  next[20]=b===2?2:1
 }
 return next
}
export function cost(sheet){
 return 14+[450,467,468].filter(i=>sheet.holes[i]).length
}
export function pairPanel(book,full,first,reload){
 const $=id=>document.getElementById(id)
 const buttons=[...document.querySelectorAll('#duoControls button')]
 const max=maxLevels(book)
 let levels=max.slice(),focus=468,screen='sheet',stepIndex=0
 const layers=()=>book.waves[focus===468?0:1]
 const reached=()=>layers().slice(0,stepIndex+1).flat()
 const slots=(sheet,list)=>list.map(v=>sheet.ids.indexOf(v)).filter(i=>i>=0)
 const stage=i=>i===468?levels[8]-1:levels[20]===2?2:levels[15]===2?1:levels[20]*levels[15]===1?0:-1
 function update(){
  for(const b of buttons){
   if(b.dataset.shift){
    b.disabled=!layers()[stepIndex+Number(b.dataset.shift)]
    continue
   }
   const v=+b.dataset.root
   const down=b.dataset.step!==undefined?stage(v)===+b.dataset.step
    :b.dataset.look?screen===b.dataset.look:false
   b.setAttribute('aria-pressed',down)
  }
  for(const b of document.querySelectorAll('[data-contact]')){
   b.setAttribute('aria-pressed',focus===+b.dataset.contact)
  }
  $('duoStatus').textContent=focus===468?'R468 · 4 edges':'R450 · 11 edges'
  $('duoTrace').hidden=screen!=='relay'
  if(screen==='relay'){
   $('duoCount').textContent='Step '+(stepIndex+1)+' of '+layers().length
   reload('relay',false,layers()[stepIndex][0])
   return
  }
  const detail=screen==='cross'||screen==='clear'
  reload(detail?(focus===468?'near468':'far450'):'duo',screen==='cross',screen==='gaps'?247:focus)
 }
 function setStep(i,n){
  focus=i
  levels=i===468?pairLevels(levels,n,null):pairLevels(levels,null,n)
 }
 for(const b of buttons)b.onclick=()=>{
  const {root,step,look,contact,action}=b.dataset
  if(b.dataset.shift){
   stepIndex+=Number(b.dataset.shift)
   update()
   return
  }
  stepIndex=0
  if(contact){
   focus=+contact
   if(screen==='gaps')screen='sheet'
   if(['cross','clear','relay'].includes(screen))setStep(focus,2)
  }else if(root){
   setStep(+root,+step);screen='sheet'
  }else if(look){
   screen=screen===look?'sheet':look
   if(screen==='gaps')levels=max.slice()
   if(['cross','clear','relay'].includes(screen))setStep(focus,2)
  }else{
   screen='sheet'
   levels=max.slice()
   if(action==='shuffle'){
    do levels=max.map(n=>Math.floor(Math.random()*(n+1)))
    while(!legal(book,levels))
   }
  }
  update()
 }
 function sites(sheet){
  if(screen==='relay')return slots(sheet,reached())
  const list=screen==='gaps'?Object.keys(sheet.holes).map(Number):
   focus===468?[468,450,466,761,762,1231,1232,1235,1236,1237,1238]:
    [450,468,344,560,561,562,732,733,1188,1189,1190,1191,910,911,912,913,914,1477,1479,1480,1482,1484]
  return slots(sheet,list)
 }
 function trace(sheet,model){
  const all=new Set(slots(sheet,layers().flat())),on=new Set(sites(sheet))
  const T=model.T.filter(t=>t.some(i=>all.has(i)))
  const stable=[...new Set(T.flat())].map(i=>model.stable[i])
  const colors=T.map(t=>t.some(i=>on.has(i))?[255,154,51]:[142,174,198])
  return {surface:{...model,T,stable,colors},count:on.size+' of '+all.size+' forced'}

 }
 function hint(sheet){
  if(screen==='relay'){
   const names=layers()[stepIndex].map(v=>'R'+v).join(', ')
   return (stepIndex?layers()[stepIndex].length===1?'A unit edge now forces ':'Unit edges now force ':'With the local repair in place, a crossing forces ')+names+'. Assume each far site stays within 0.001 of its old or new position. Steps follow the proof. Play moves the sheet.'
  }
  if(screen==='gaps')return '14 gaps remain. Each needs one rim vertex. Tap any highlighted parent to inspect it.'
  if(screen==='cross')return focus===468?'The new edge R468–R1237 pierces the old pink face at R466.':'The old edge R127–R560 pierces the new green face at R450.'
  if(screen==='clear')return focus===468?'The orange face clears the new edge. R1231 and R1232 both shift more than 0.18.':'R560 shifts more than 0.044 edge lengths. The orange edge clears the green face.'
  const s=stage(focus),n=385-Object.keys(sheet.holes).length
  const msg=focus===468?['R1237 is missing. Move two rim sites four steps away first.','R1231 and R1232 have moved. R468 still needs its tip.','R1237 closes R468. Seven old sites on ring six are refitted.']:
  ['R733 and R1189 are too far apart to add the tip.','Four sites on ring five and ten on the rim shift across the fold. R450 is still open.','R1190 closes R450. Its repair reaches 11 edges away.']
  return n+' stars. '+(s<0?'This combination uses an earlier patch. Choose a stage to inspect R'+focus+'.':msg[s])
 }
 function reset(){
  focus=468;screen='sheet';levels=max.slice()
  update()
 }
 return {reset,trace,sheet:()=>chooseSheet(book,levels,full,first),sites,hint}
}
