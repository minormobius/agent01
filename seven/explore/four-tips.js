// The two tips at R657 can be omitted independently after the shared
// repair. R469 and R566 have independent switches on the same disk.
import {chooseSheet} from './mix.js'
import {maxLevels} from './two-waves.js'
import {passLevels} from './double-pass.js'

const parents=[247,403,469,566,561,562],labels=[1068,1067,1240,1493,1481,1483]
export function tipLevels(high,mask){
 const levels=passLevels(high,mask&4?2:0,mask&8?2:0)
 levels[2]=mask===null||mask===12?1:2+(mask&3)
 if(high[15]===7){
  levels[2]=mask&3?2+(mask&3):1
  levels[15]=mask&48?4+(mask>>4):3
 }
 return levels
}
const $=id=>document.getElementById(id)
const slots=(sheet,labels)=>labels.map(v=>sheet.ids.indexOf(v)).filter(i=>i>=0)
export function cornerPanel(book,full,first,reload){
 const high=maxLevels(book),buttons=$('cornerControls').querySelectorAll('button')
 const six=!!book.bank,all=six?63:15
 const roots=parents.slice(0,six?6:4),tips=labels.slice(0,roots.length)
 let mask=all,focus=0,mode='view',step=0
 const sheet=()=>chooseSheet(book,tipLevels(high,mask),full,first)
 const layers=()=>(focus>=4?book.bank:book.corner)[tips[focus]]
 function update(){
  for(const b of buttons){
   const {switchTip,combo,follow,advance,holes}=b.dataset
   if(advance){
    b.disabled=mode!=='trace'||!layers()[step+Number(advance)]
    continue
   }
   const on=switchTip!==undefined?!!(mask&(1<<+switchTip)):
    follow!==undefined?mode==='trace'&&focus===+follow:
    holes!==undefined?mode==='gaps':mode==='view'&&mask===(combo==='base'?null:+combo)
   b.setAttribute('aria-pressed',on)
  }
  $('cornerTrace').hidden=mode!=='trace'
  if(mode==='trace'){
   $('cornerStep').textContent='Step '+(step+1)+' of '+layers().length
   reload('relay',false,layers()[step][0])
  }else reload('corner',false,mode==='gaps'?295:roots[focus])
 }
 function select(b){
  const {switchTip,combo,follow,advance,holes}=b.dataset
  if(advance)step+=Number(advance)
  else{
   mode='view';step=0
   if(switchTip!==undefined){
    focus=+switchTip;mask=(mask??0)^(1<<focus)
   }else if(follow!==undefined){
    focus=+follow;mode='trace';mask=all^(1<<(focus^1))
   }else if(holes!==undefined){mode='gaps';mask=all}
   else{mask=combo==='base'?null:+combo;focus=mask===12?2:mask===48?4:0}
  }
  update()
 }
 function sites(sheet){
  if(mode==='gaps')return slots(sheet,Object.keys(sheet.holes).map(Number))
  if(mode==='trace')return slots(sheet,layers().slice(0,step+1).flat())
  return slots(sheet,[...roots,657,...(six?[913]:[]),...tips])
 }
 function trace(sheet,model){
  const all=new Set(slots(sheet,layers().flat())),on=new Set(sites(sheet))
  const T=model.T.filter(t=>t.some(i=>all.has(i)))
  const stable=[...new Set(T.flat())].map(i=>model.stable[i])
  const colors=T.map(t=>t.some(i=>on.has(i))?[255,154,51]:[142,174,198])
  return {surface:{...model,T,stable,colors},count:'R'+roots[focus]+' · '+(on.size-1)+' of 23 changes forced'}
 }
 function hint(sheet){
  if(mode==='gaps')return (six?'Six':'Eight')+' parents each need one more tip. Select a label and isolate the star to see its five existing faces.'
  if(mode==='trace'){
   const radius=focus>=4?'0.0001':focus===0?'0.001':'0.0005'
   const next=step===0?'Start with tip R'+tips[focus]+'.':'Unit edges force '+layers()[step].map(v=>'R'+v).join(', ')+'.'
   return next+' Keep the tip within '+radius+' of its new position and the other 23 sites within that distance of either fit. R'+roots[focus^1]+' stays open.'
  }
  if(six&&mask===63)return 'All six tips fit. Tap a parent to remove its tip. Trace R561 or R562 to see how either one forces the same 23 changes.'
  if(six&&!mask)return 'All six tips are out. The earlier 373 stars stay closed. Tap a parent to add its tip.'
  if(mask===null)return 'The 373-star starting fit. Tap R247 or R403 to switch the shared R657 neighborhood and add that tip.'
  if(!mask)return 'The 23 sites around R657 have moved. All four tips are out. Tap any parent in the first row to add its tip.'
  if(mask===15&&!six)return 'All four stars close together. Tap a parent in the first row to remove its tip, or compare the two pairs.'
  return (385-Object.keys(sheet.holes).length)+' stars. '+roots.flatMap((v,i)=>mask&(1<<i)?['R'+tips[i]+' closes R'+v]:[]).join(' · ')+'.'
 }
 function reset(){
  $('cornerControls').classList.toggle('sixTips',six)
  for(const b of buttons){
   const d=b.dataset
   if(d.switchTip!==undefined)b.hidden=+d.switchTip>=roots.length
   if(d.combo!==undefined&&d.combo!=='base'){
    const col=+d.col
    d.combo=(six?[15,48,63]:[3,12,15])[col]
    b.textContent=(six?['First four','561 + 562','All six']:['247 + 403','469 + 566','All four'])[col]
   }
   if(d.follow!==undefined){
    d.follow=(+d.follow%2)+(six?4:0)
    b.textContent='Trace R'+roots[d.follow]
   }
   if(d.holes!==undefined)b.textContent=(six?6:8)+' gaps'
   b.onclick=()=>select(b)
  }
  mask=all;focus=six?4:0;step=0;mode='view';update()
 }
 return {reset,sheet,sites,trace,hint}
}
