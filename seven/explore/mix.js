// Each patch uses one set of calculation slots throughout a motion.
export function legal(book,levels){
 return levels.length===book.groups.length&&levels.every((k,i)=>Number.isInteger(k)&&!!book.groups[i].variants[k])&&
  book.conflicts.every(pair=>pair.some(([i,k])=>levels[i]!==k))
}
export function changePatch(book,levels,i,k){
 const next=levels.slice()
 next[i]=k
 for(const pair of book.conflicts){
  if(pair.every(([j,l])=>next[j]===l)){
   // The three implications have disjoint endpoints. Preserve the user's choice.
   const [j,l]=pair.find(([j])=>j!==i)
   next[j]=l===0?1:l-1
  }
 }
 if(!legal(book,next))throw new Error('Incompatible patches')
 return next
}
export function chooseSheet(book,levels,full,first){
 if(!legal(book,levels))throw new Error('Incompatible patches')
 const slots=new Map(full.ids.map((v,i)=>[v,full.keep[i]]))
 for(const [i,g] of book.groups.entries()){
  for(const v of Object.keys(g.variants.at(-1)))slots.delete(+v)
  for(const [v,s] of Object.entries(g.variants[levels[i]]))slots.set(+v,s)
 }
 const ids=full.ids.filter(v=>slots.has(v)),keep=ids.map(v=>slots.get(v))
 const pos=new Map(ids.map((v,i)=>[v,i]))
 const T=full.T.filter(t=>t.every(i=>slots.has(full.ids[i]))).map(t=>t.map(i=>pos.get(full.ids[i])))
 const holes={}
 for(const [parent,sites] of Object.entries(first.holes)){
  const missing=sites.filter(v=>!slots.has(v))
  if(missing.length)holes[parent]=missing
 }
 return {...full,ids,keep,T,holes}
}

export function patchPanel(book,full,first,extended,reload){
 const el=id=>document.getElementById(id)
 const all=book.groups.map(g=>g.variants.length-1)
 let extra=false,levels=all.slice(),focus=10,gaps=false,message=''
 const labels=sites=>sites.map(v=>'R'+v).join(' + ')
 const labelsFor=i=>labels(book.groups[i].gains.at(-1))
 const selected=()=>book.groups[focus]
 const sites=()=>gaps?Object.keys(full.holes).map(Number):selected().gains.at(-1)
 const dropdown=el('patchChoice')
 for(const [i,g] of book.groups.entries())dropdown.add(new Option(labelsFor(i),i))
 function refresh(){
  el('with326').setAttribute('aria-pressed',extra)
  el('with326').textContent=extra?'Remove R326 from this combination':'Add R326 to this combination'
  el('with326').hidden=gaps
  dropdown.value=focus
  for(const [i,o] of [...dropdown.options].entries())o.textContent=labelsFor(i)+'  ·  '+book.groups[i].gains[levels[i]].length+'/'+book.groups[i].gains.at(-1).length
  el('patchLevels').replaceChildren()
  for(const [k,gains] of selected().gains.entries()){
   const b=document.createElement('button')
   b.textContent=k?'+'+gains.length:'Original'
   b.setAttribute('aria-label',k?'Close '+labels(gains):'Restore patch')
   b.setAttribute('aria-pressed',k===levels[focus])
   b.onclick=()=>{
    const next=changePatch(book,levels,focus,k)
    const j=levels.findIndex((v,i)=>i!==focus&&next[i]!==v)
    message=j===-1?'':'Also adjusted '+labelsFor(j)+' to avoid a crossing. '
    levels=next
    refresh()
   }
   el('patchLevels').append(b)
  }
  el('patchTools').hidden=gaps
  el('mixGaps').setAttribute('aria-pressed',gaps)
  el('mixGaps').textContent=gaps?'Edit patches':'17 gaps'
  reload(sites()[0])
 }
 dropdown.onchange=()=>{focus=+dropdown.value;message='';refresh()}
 el('with326').onclick=()=>{extra=!extra;message='';refresh()}
 el('mixGaps').onclick=()=>{extra=false;gaps=!gaps;levels=all.slice();message='';refresh()}
 for(const action of ['start','finish','shuffle'])el(action+'Mix').onclick=()=>{
  if(action!=='shuffle')extra=false
  gaps=false;message=''
  levels=all.map(k=>action==='finish'?k:0)
  if(action==='shuffle'){
   do levels=all.map(k=>Math.floor(Math.random()*(k+1)))
   while(!legal(book,levels))
  }
  refresh()
 }
 function hint(n){
  if(gaps)return 'All 17 gaps stay blocked. Any completion must move at least 17 existing sites by more than 0.00001 edge lengths.'
  const gains=selected().gains[levels[focus]]
  const changes=gains.length?'Closed '+labels(gains)+'. ':'Original positions. '
  if(extra)return message+changes+'R326 is also closed. '+n+' stars in this fit.'
  return message+changes+book.counts[n].toLocaleString('en-US')+(book.counts[n]===1?' fit has ':' fits have ')+n+' stars.'
 }
 return {sites,hint,refresh,sheet:()=>chooseSheet(book,levels,extra?extended:full,first)}
}
