(()=>{
 const el=id=>document.getElementById(id)
 const data=JSON.parse(el('data').textContent)
 const lam=(3+Math.sqrt(5))/2, rho=lam-2, limit=lam**-4
 const pressed=(b,x)=>b.setAttribute('aria-pressed',String(x))
 const round=x=>Math.floor(x*1e6)/1e6
 const green='#12665f',red='#913b20',ink='#282c29'
 const txt=(x,y,word,color=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'">'+word+'</text>'
 let disk=0, index=0
 const analyze=q=>{
   const p=q.map(x=>round((x/1000)**.25)), a=p.concat(p)
   let scores=[]
   for(let i=0;i<7;i++){
     const [r,s,t,u]=a.slice(i,i+4)
     scores.push({i,k:4,val:(r+u)*round(rho)/2+s+t},{i,k:3,val:(r+t)/2+s*round(1/rho)})
   }
   scores.sort((a,b)=>a.val-b.val)
   const low=Math.min(...q),best=scores[0],above=scores.filter(x=>x.val>1+1e-10).length
   return {q,low,best,above,kind:low>1000*limit?'all':above===14?'fans':''}
 }
 const rows=data.map(d=>d.map(analyze))
 function show(i){
   index=(i+85)%85
   const {q,low,best,above,kind}=rows[disk][index]
   el('which').textContent='Center '+index
   el('low').textContent=(low/10).toFixed(1)+'%'
   el('score').textContent=best.val.toFixed(4)
   el('above').textContent=above+' / 14'
   el('comment').textContent=kind==='all'?'Every certified edge bound here clears the threshold. Other centers may behave differently.':kind==='fans'?'A weak edge is offset by other children. Every group still clears one.':'The certificates leave at least one possible group. A sharper bound could change this result.'
   const polar=(j,r)=>[r*Math.sin(2*Math.PI*j/7),-r*Math.cos(2*Math.PI*j/7)]
   let svg='<circle r="69" fill="none" stroke="#d6cdbc" stroke-dasharray="3 3"/>'
   for(let j=0;j<7;j++){
     const active=(j-best.i+7)%7<best.k, col=active?red:green
     const [x,y]=polar(j,69),[u,v]=polar(j,98)
     svg+='<path d="M0 0L'+x+' '+y+'" stroke="'+col+'" stroke-width="'+(active?3.3:1.2)+'"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+col+'"/>'
     svg+=txt(u,v+4,(q[j]/10).toFixed(1)+'%',col)
   }
   el('star').innerHTML=svg+'<circle r="21" fill="#f4f1e9" stroke="#ccc2b0"/>'+txt(0,5,index)
   for(const b of el('grid').children)pressed(b,Number(b.textContent)===index)
 }
 function frame(d){
   disk=d
   for(let i=0;i<2;i++)pressed(el('disk'+i),i===disk)
   el('grid').replaceChildren()
   el('total').textContent=rows[d].filter(r=>r.kind).length+' of 85 clear all fans'
   rows[d].forEach(({kind,above},i)=>{
     const b=document.createElement('button')
     b.className=kind;b.textContent=i;b.title='Center '+i+' · '+above+' of 14 fans'
     b.setAttribute('aria-label',b.title);b.onclick=()=>show(i)
     el('grid').append(b)
   })
   show(index)
 }
 function chart(){
   const r=Number(el('retain').value)/10000
   const x=t=>39+t*7840, y=d=>179-d*466, bound=t=>Math.log(lam)/Math.log(1/t)
   const s=bound(r),collides=r>=limit
   el('retention').textContent=(r*100).toFixed(2)+'%'
   let svg='<path fill="#f3e2d7" d="M39 9H431V'+y(.25)+'H39Z"/>'
   for(const d of [.1,.2,.25,.3]){
     svg+='<path d="M39 '+y(d)+'H431" stroke="'+(d===.25?red:'#d6cdbc')+'"/>'
     svg+=txt(32,y(d)+5,d,ink,'end')
   }
   for(let i=0;i<=5;i++)svg+=txt(x(i/100),199,i+'%')
   let path='M39 179'
   for(let i=1;i<=500;i++)path+='L'+x(i/10000)+' '+y(bound(i/10000))
   svg+='<path d="'+path+'" fill="none" stroke="'+green+'" stroke-width="3"/>'
   svg+='<path d="M'+x(limit)+' '+y(.25)+'V179" stroke="'+red+'" stroke-dasharray="3 3"/>'
   svg+=txt(48,y(.25)-10,'Upper cutoff',red,'start')+txt(421,159,'Lower estimate',green,'end')
   svg+='<circle cx="'+x(r)+'" cy="'+y(s)+'" r="6" fill="'+(collides?red:green)+'" stroke="#fffdf8" stroke-width="2"/>'
   el('curve').innerHTML=svg
   el('verdict').textContent='d ≥ '+s.toFixed(5)+'. '+(collides?'This conflicts with the draft upper bound of ¼.':'This leaves room below the draft upper bound of ¼.')
 }
 function mode(isTheory){
   el('estimate').hidden=!isTheory;el('disks').hidden=isTheory
   pressed(el('tests'),!isTheory);pressed(el('theory'),isTheory)
   el('caption').innerHTML=isTheory?'<strong>Figure 1.</strong> The lower estimate reaches ¼ at about 2.1286% retention. This is a hypothetical uniform fraction across a whole sheet.':caption
 }
 const caption=el('caption').innerHTML
 el('tests').onclick=()=>mode(false);el('theory').onclick=()=>mode(true)
 el('disk0').onclick=()=>frame(0);el('disk1').onclick=()=>frame(1)
 el('prev').onclick=()=>show(index-1);el('next').onclick=()=>show(index+1)
 el('retain').oninput=chart
 for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>{el('retain').value=b.dataset.v;chart()}
 frame(0);chart()
})()
