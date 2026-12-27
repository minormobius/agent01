// The R566 stage changes the R409 rim with the far bank.
import {chooseSheet,legal} from './mix.js'
import {maxLevels} from './two-waves.js'

export function passLevels(levels,a,b){
 const next=levels.slice()
 if(a!=null)next[8]=3+a
 if(b!=null){
  next[3]=b?3:2
  next[16]=1+b
 }
 return next
}

const $=id=>document.getElementById(id)
const slots=(sheet,labels)=>labels.map(v=>sheet.ids.indexOf(v)).filter(i=>i>=0)
export function passPanel(book,full,first,reload,seek){
 const high=maxLevels(book),buttons=$('passControls').querySelectorAll('button')
 let levels=high.slice(),focus=566,mode='sheet',step=0
 const layers=book.waves
 const stage=i=>i===469?levels[8]-3:levels[16]-1
 const sheet=()=>chooseSheet(book,levels,full,first)
 const timing=()=>mode==='old'||mode==='fixed'
 function update(){
  for(const b of buttons){
   const {root,phase,pass,hop}=b.dataset
   if(hop){
    b.disabled=!layers[step+Number(hop)]
    continue
   }
   if(b.dataset.seek!==undefined)continue
   const down=phase!==undefined?stage(+root)===+phase:pass?pass===mode:+root===focus
   b.setAttribute('aria-pressed',down)
  }
  $('passTrace').hidden=mode!=='trace'
  $('passTime').hidden=!timing()
  if(mode==='trace'){
   $('passStep').textContent='Step '+(step+1)+' of '+layers.length
   reload('relay',false,layers[step][0])
  }else if(mode==='cross'||mode==='clear'){
   reload('jump'+focus,mode==='cross',focus===469?470:566)
  }else if(timing())reload('pass409',mode==='old',568)
  else reload('double',false,mode==='gaps'?247:focus)
 }
 for(const b of buttons)b.onclick=()=>{
  const {root,phase,pass,hop}=b.dataset
  if(b.dataset.seek!==undefined){seek(+b.dataset.seek);return}
  if(hop)step+=Number(hop)
  else{
   step=0
   if(root)focus=+root
   mode=pass||'sheet'
   if(phase!==undefined){
    levels=focus===469?passLevels(levels,+phase,null):passLevels(levels,null,+phase)
   }else if(mode==='shuffle'){
    do levels=high.map(n=>Math.floor(Math.random()*(n+1)))
    while(!legal(book,levels))
    mode='sheet'
   }else if(pass)levels=high.slice()
  }
  update()
 }
 function sites(sheet){
  if(mode==='trace')return slots(sheet,layers.slice(0,step+1).flat())
  if(mode==='gaps')return slots(sheet,Object.keys(sheet.holes).map(Number))
  if(timing())return slots(sheet,[568,1499,1082,1083])
  return slots(sheet,focus===469?[469,566,470,1240,1241,1242,296,786,483]:
   [566,469,1493,1494,212,213,596,366,568,1499,409,1082,1083])
 }
 function trace(sheet,model){
  const all=new Set(slots(sheet,layers.flat())),on=new Set(sites(sheet))
  const T=model.T.filter(t=>t.some(i=>all.has(i)))
  const stable=[...new Set(T.flat())].map(i=>model.stable[i])
  const colors=T.map(t=>t.some(i=>on.has(i))?[255,154,51]:[142,174,198])
  return {surface:{...model,T,stable,colors},count:'R566 · '+(on.size-1)+' of 47 changes forced'}
 }
 function hint(sheet){
  if(mode==='gaps')return 'Ten gaps, each missing one tip. Tap a label to inspect the two missing faces.'
  if(mode==='trace'){
   const labels=layers[step].map(v=>'R'+v).join(', ')
   const why=step===0?'Start at the new tip R1493.':step===8?'The old edge from R366 would pierce the new face at R566. This forces R596 nine steps away.':
    'Unit lengths force '+labels+'.'
   return why+' Keep R366 and the tip within 0.001 of this fit and traced sites within 0.001 of either fit.'
  }
  if(mode==='cross')return focus===469?'R296–R786 pierces the green face at R470. The crossing survives shifts of 0.03 at all five points.':'R366–R596 pierces the green face at R566. The crossing survives shifts of 0.0035 at all five points.'
  if(mode==='clear')return focus===469?'The orange face near R483 moved. Its outer vertices are seven steps from R469.':'R596 moved more than 0.041. The orange face now clears the new tip.'
  if(timing())return mode==='old'?'Pink is the old R1082–R1083 edge. It crosses green R568–R1499 between frames 13 and 14, then again between 35 and 37. Tap the frame numbers to compare signs.':'The orange edge replaces the pink one. Both endpoints moved, eleven steps from R566. All nine paths now keep more than 0.002 clearance.'
  const notes=focus===469?['R1240 is missing. The repair reaches across a fold to R483.','The far side near R483 has moved. R469 still needs R1240.','R1240 closes R469. Tap Crossing to see why the opposite bank must move.']:
    ['R1493 is missing. The repair reaches inward to ring four.','The far bank and R409 rim have moved. R566 still needs R1493.','R1493 closes R566. Try Old R409 to catch two crossings between poses A and B.']
  return (385-Object.keys(sheet.holes).length)+' stars. '+(notes[stage(focus)]||'Choose Before or Closed to restore this patch.')
 }
 function reset(){levels=high.slice();mode='sheet';focus=566;step=0;update()}
 return {reset,sheet,sites,trace,hint}
}
