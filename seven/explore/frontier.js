// The five refits stay installed. Only the private tips are optional.
export const parents=[534,295,535,582,483],tips=[1410,1272,1412,1534,1276]
export function frontierSheet(full,mask){
 const holes={...full.holes},absent=new Set()
 tips.forEach((v,i)=>{
  if(!(mask&(1<<i))){absent.add(v);holes[parents[i]]=[v]}
 })
 if(!absent.size)return full
 const ids=[],keep=[]
 const map=full.ids.map((v,i)=>{
  if(absent.has(v))return -1
  keep.push(full.keep[i])
  return ids.push(v)-1
 })
 const T=full.T.filter(t=>t.every(i=>map[i]>=0)).map(t=>t.map(i=>map[i]))
 return {...full,ids,keep,T,holes}
}

const minus=(a,b)=>a.map((x,i)=>x-b[i])
export function tipTrial(sheet,model,side){
 const slot=v=>sheet.ids.indexOf(v)
 const P=model.P.slice(),o=P[slot(565)]
 const a=minus(P[slot(918)],o),b=minus(P[slot(1491)],o)
 const h=1+a.reduce((s,x,i)=>s+x*b[i],0)
 const scale=side*Math.sqrt((4*h-2)/(2-h))
 const tip=P.push(o.map((x,i)=>{
  const j=(i+1)%3,k=(i+2)%3
  return x+(a[i]+b[i]+scale*(a[j]*b[k]-a[k]*b[j]))/(2*h)
 }))-1
 const T=[[slot(565),slot(side===1?1491:918),tip],(side===1?[128,212,347]:[7,13,27]).map(slot)]
 return {...model,P,T,center:o,stable:T.flat().map(i=>P[i]),colors:[[255,77,124],[70,187,176]]}
}

const runs={534:[1409,1410,869,535],566:[1493,1494,921,567]}
export function doubleFold(sheet,model,root){
 const slot=v=>sheet.ids.indexOf(v)
 const chain=runs[root].map(slot),o=slot(root)
 const T=chain.slice(1).map((v,i)=>[o,chain[i],v])
 const size=Math.max(...chain.slice(0,2).map((v,i)=>Math.hypot(...minus(model.P[v],model.P[chain[i+2]]))))
 const stable=[o,...chain].map(v=>model.P[v])
 return {size,surface:{...model,center:model.P[o],T,stable,colors:[[245,156,61],[112,151,235],[76,200,179]]}}
}

export function frontierPanel(full,reload,seek){
 const buttons=document.querySelectorAll('#frontierControls button')
 let mask=31,side=0,fold=0
 function update(site){
  for(const b of buttons){
   const {omit,trial,whole,stack}=b.dataset
   const on=stack!==undefined?fold===+stack:omit!==undefined?!!(mask&(1<<+omit)):trial!==undefined?side===+trial:!fold&&side===0&&mask===+whole
   b.setAttribute('aria-pressed',on)
  }
  document.getElementById('compareFolds').hidden=!fold
  reload(fold||side?'relay':'corner',false,site)
 }
 for(const b of buttons)b.onclick=()=>{
  const {omit,trial,whole,stack}=b.dataset
  fold=Number(stack||0)
  side=Number(trial||0)
  if(omit!==undefined)mask^=1<<+omit
  else mask=side||fold?31:+whole
  update(fold||(omit===undefined?565:parents[+omit]))
  if(fold)seek(100)
 }
 return {
  reset(){fold=0;mask=31;side=0;update(565)},
  sheet:()=>frontierSheet(full,mask),
  sites(sheet){
   const list=fold?[fold,...runs[fold]]:side===1?[565,1491,128,212,347]:side===-1?[565,918,7,13,27]:[565,...parents]
   return list.map(v=>sheet.ids.indexOf(v))
  },
  trace(sheet,model){
   if(fold){
    const a=doubleFold(sheet,model,534),b=doubleFold(sheet,model,566)
    document.getElementById('compareFolds').textContent='R534   '+a.size.toFixed(5)+'     /     R566   '+b.size.toFixed(5)
    return {surface:(fold===534?a:b).surface,count:'R'+fold+' · three faces'}
   }
   return {surface:tipTrial(sheet,model,side),count:'R1490 · crossing '+(side===1?1:2)+' of 2'}
  },
  hint(){
   if(fold)return 'Smaller is tighter. Compare the larger of the two chords across each pair of folds. R534 takes the lead between C and D, then gives it back.'
   if(side)return 'The proposed pink triangle cuts the teal face. '+(side===1?'R1490–R1491 pierces R128, R212, R347.':'R918–R1490 pierces R7, R13, R27.')
   return mask===31?'R565 still has five faces. Inspect both possible positions of its missing tip R1490 or switch off any of the five new tips.':'Each switch removes one tip and two faces. The refitted positions stay in place.'
  }
 }
}
