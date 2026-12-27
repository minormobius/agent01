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
const gaps={
 565:{tip:1490,ends:[918,1491],tests:[[1491,128,212,347],[918,7,13,27]]},
 566:{tip:1494,ends:[921,1493],tests:[[921,212,347,566],[921,347,919,1492]]},
 567:{tip:1496,ends:[922,1495],tests:[[922,212,213,348],[567,346,918,1489]]}
}
export function tipTrial(sheet,model,side,root=565){
 const slot=v=>sheet.ids.indexOf(v)
 const {ends,tests}=gaps[root],P=model.P.slice(),o=P[slot(root)]
 const [a,b]=ends.map(v=>minus(P[slot(v)],o))
 const h=1+a.reduce((s,x,i)=>s+x*b[i],0)
 const scale=side*Math.sqrt((4*h-2)/(2-h))
 const tip=P.push(o.map((x,i)=>{
  const j=(i+1)%3,k=(i+2)%3
  return x+(a[i]+b[i]+scale*(a[j]*b[k]-a[k]*b[j]))/(2*h)
 }))-1
 const [endpoint,...face]=tests[side===1?0:1]
 const T=[[slot(endpoint===root?ends[0]:root),slot(endpoint),tip],face.map(slot)]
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

export function frontierPanel(full,reload,seek,open566,open567){
 const fits={565:full,566:open566,567:open567}
 let root=565
 const buttons=document.querySelectorAll('#frontierControls button')
 let mask=31,side=0,fold=0
 function update(site){
  for(const b of buttons){
   const {omit,trial,whole,stack}=b.dataset
   const on=b.dataset.gap!==undefined?root===+b.dataset.gap:stack!==undefined?fold===+stack:omit!==undefined?!!(mask&(1<<+omit)):trial!==undefined?side===+trial:!fold&&side===0&&mask===+whole
   b.setAttribute('aria-pressed',on)
  }
  document.getElementById('foldControls').hidden=root!==565
  document.getElementById('compareFolds').hidden=!fold
  reload(fold||side?'relay':'corner',false,site)
 }
 for(const b of buttons)b.onclick=()=>{
  const {omit,trial,whole,stack}=b.dataset
  fold=Number(stack||0)
  side=Number(trial||0)
  if(b.dataset.gap!==undefined){root=+b.dataset.gap;mask=31}
  else if(omit!==undefined)mask^=1<<+omit
  else mask=side||fold?31:+whole
  update(fold||(omit===undefined?root:parents[+omit]))
  if(fold)seek(100)
 }
 return {
  reset(){fold=0;mask=31;side=0;update(root)},
  gap:()=>root,
  sheet:()=>frontierSheet(fits[root],mask),
  sites(sheet){
   const list=fold?[fold,...runs[fold]]:side?[root,...gaps[root].tests[side===1?0:1]]:[565,566,567,...parents]
   return [...new Set(list)].map(v=>sheet.ids.indexOf(v))
  },
  trace(sheet,model){
   if(fold){
    const a=doubleFold(sheet,model,534),b=doubleFold(sheet,model,566)
    document.getElementById('compareFolds').textContent='R534   '+a.size.toFixed(5)+'     /     R566   '+b.size.toFixed(5)
    return {surface:(fold===534?a:b).surface,count:'R'+fold+' · three faces'}
   }
   return {surface:tipTrial(sheet,model,side,root),count:'R'+gaps[root].tip+' · crossing '+(side===1?1:2)+' of 2'}
  },
  hint(){
   if(fold)return 'Smaller is tighter. Compare the larger of the two chords across each pair of folds. R534 takes the lead between C and D, then gives it back.'
   if(side){
    const [end,a,b,c]=gaps[root].tests[side===1?0:1]
    return 'The pink edge R'+end+'–R'+gaps[root].tip+' pierces the teal triangle R'+a+', R'+b+', R'+c+'. '+(side===1?'All three first choices hit a face at R212.':'Try the other tip position or change the open star.')
   }
   return mask===31?'R'+root+' has five faces. The other two stars have seven each. Choose another gap to load a different fit.':'Each switch removes one tip and two faces. The refitted positions stay in place.'
  }
 }
}
