// The two tips at R657 can be omitted independently after the shared
// repair. R469 and R566 have independent switches on the same disk.
import {chooseSheet} from './mix.js'
import {maxLevels} from './two-waves.js'
import {passLevels} from './double-pass.js'

const roots=[247,403,469,566],tips=[1068,1067,1240,1493]
export function tipLevels(high,mask){
 const levels=passLevels(high,mask&4?2:0,mask&8?2:0)
 levels[2]=mask===null||mask===12?1:2+(mask&3)
 return levels
}
const $=id=>document.getElementById(id)
const slots=(sheet,labels)=>labels.map(v=>sheet.ids.indexOf(v)).filter(i=>i>=0)
export function cornerPanel(book,full,first,reload){
 const high=maxLevels(book),buttons=$('cornerControls').querySelectorAll('button')
 let mask=15,focus=0,mode='view',step=0
 const sheet=()=>chooseSheet(book,tipLevels(high,mask),full,first)
 const layers=()=>book.corner[tips[focus]]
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
 for(const b of buttons)b.onclick=()=>{
  const {switchTip,combo,follow,advance,holes}=b.dataset
  if(advance)step+=Number(advance)
  else{
   mode='view';step=0
   if(switchTip!==undefined){
    focus=+switchTip;mask=(mask??0)^(1<<focus)
   }else if(follow!==undefined){
    focus=+follow;mode='trace';mask=12|(1<<focus)
   }else if(holes!==undefined){mode='gaps';mask=15}
   else{mask=combo==='base'?null:+combo;focus=mask===12?2:0}
  }
  update()
 }
 function sites(sheet){
  if(mode==='gaps')return slots(sheet,Object.keys(sheet.holes).map(Number))
  if(mode==='trace')return slots(sheet,layers().slice(0,step+1).flat())
  return slots(sheet,[...roots,657,...tips])
 }
 function trace(sheet,model){
  const all=new Set(slots(sheet,layers().flat())),on=new Set(sites(sheet))
  const T=model.T.filter(t=>t.some(i=>all.has(i)))
  const stable=[...new Set(T.flat())].map(i=>model.stable[i])
  const colors=T.map(t=>t.some(i=>on.has(i))?[255,154,51]:[142,174,198])
  return {surface:{...model,T,stable,colors},count:'R'+roots[focus]+' · '+(on.size-1)+' of 23 changes forced'}
 }
 function hint(sheet){
  if(mode==='gaps')return 'Eight parents each need one more tip. Select a label and isolate the star to see its five existing faces.'
  if(mode==='trace'){
   const radius=focus===0?'0.001':'0.0005'
   const next=step===0?'Start with tip R'+tips[focus]+'.':'Unit edges force '+layers()[step].map(v=>'R'+v).join(', ')+'.'
   return next+' Keep the tip within '+radius+' of its new position and the other 23 sites within that distance of either fit. R'+roots[1-focus]+' stays open.'
  }
  if(mask===null)return 'The 373-star starting fit. Tap R247 or R403 to switch the shared R657 neighborhood and add that tip.'
  if(!mask)return 'The 23 sites around R657 have moved. All four tips are out. Tap any parent in the first row to add its tip.'
  if(mask===15)return 'All four stars close together. Tap a parent in the first row to remove its tip, or compare the two pairs.'
  return (385-Object.keys(sheet.holes).length)+' stars. '+roots.flatMap((v,i)=>mask&(1<<i)?['R'+tips[i]+' closes R'+v]:[]).join(' · ')+'.'
 }
 function reset(){mask=15;focus=0;step=0;mode='view';update()}
 return {reset,sheet,sites,trace,hint}
}
