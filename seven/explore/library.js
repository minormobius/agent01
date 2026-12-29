// The list is also the route inventory for the release check.
const route=(n,anchor='figure')=>'../papers/p'+n+'/paper.html#'+anchor
export const groups={
 'Motion':[
 ['tips.html','One weak neighbor','Five two-ring templates · Test all six tips under one cap and see how one neighbor can cover a deficit'],
 ['returns.html#eleven','Eleven sites, one crossing','Tilt the two fans · All 22 cases fail · Why nine steps are excluded in the binary law'],
 ['returns.html','The three-step return','Two paths rule out a second flat zigzag in a many-copy limit · Seven sectors become five'],
 ['contact.html','Two touching pleats','Four independent flaps · Turn each one and compare three limits on stacking'],
 ['layers.html','How many layers?','Sharp limits of six and four · Calculate how often a stack must break'],
 ['gaps.html','Sixteen gaps','167 of 199 faces · Try both ways to close each gap in the fifth band'],
 ['pulse.html','A traveling reversal','18 of 34 stars · Send a pulse along the infinite strip or choose a pattern'],
 ['screw.html','The screw strip','Four complete rings along an infinite spine · 15 of 34 stars into a fifth'],
 ['pleat.html','The infinite pleat','A two-ended strip · Two complete rings · Two separate repairs on the million-face sheet'],
 ['accordion.html','The closing fold','One blocked pair on three sheets · Four ways to free R921'],
 ['#frontier','Three ways to reach 384','Move the gap between R565, R566 and R567 · Inspect six blocked tips'],
 ['#six-tips','Six new tips together','R561 and R562 join the four earlier tips · 379 stars · 6 gaps left'],
 ['#four-tips','Four new stars together','R247, R403, R469 and R566 · 377 stars · 8 gaps left'],
 ['#double-pass','Two crossings between A and B','R469 and R566 · 375 stars · 10 gaps left'],
 ['#return-fold','A local repair and a jump across a fold','R560 and R415 · 373 stars · 12 gaps left'],
 ['#two-waves','Two more stars across the folds','R468 and R450 · 371 stars · 14 gaps left'],
 ['#r326','R326 across a fold','369 stars · 11 steps · 16 gaps left'],
 ['#mix','Mix 21 patches','991 rim sites · 368 stars · 4,423,680 combinations'],
 ['#wave','Changes across the folds','963 rim sites · 341 complete stars · Three reflections'],
 ['#regrown','Six blocked fans reopened','946 rim sites · 325 complete stars · 62 sites left'],
 ['#rim','The earlier sixth ring','838 rim sites · 17 fans added · fixed inner fit ruled out'],
 ['#five','Five rings in motion','Paper 22 · 847 faces · 24 new fourth-ring changes'],
 ['#fourth','Can the fourth ring stay quiet?','Paper 22 · Radius test · 22 blocked parents'],
 ['#nine','Nine paths through four poses','Paper 22 · All nine ways to return · 29 pins'],
 ['#four','Four visits, one connected sweep','Paper 22 · Quartic obstruction · R39 and R67'],
 ['#triple','Three poses, 43 shared sites','Paper 22 · The cubic obstruction'],
 ['#short','The minimum of 14 returns','Paper 22 · Short sweep · R60'],
 ['#wide','Seven pins and 36 returns','Paper 22 · Wide sweep · Vertex 931'],
 [route(21,'candidate'),'Grow the five-rule pattern','Paper 21 · Third ring and beyond'],
 [route(21,'lock'),'The blocked triangle','Paper 21 · Test the first pattern'],
 [route(21,'pattern'),'The three-rule pattern','Paper 21 · Growth on the graph'],
 [route(21),'The two shared tips','Paper 21 · D130 star repair'],
 [route(20),'Five complete levels','Paper 20 · D130 cover'],
 [route(19,'escape'),'Escaping on the cover','Paper 19 · Follow a bridge word'],
 [route(18),'Shrinking branches','Paper 18 · Moving boundaries']
 ],
 'Frames':[
 ['../frame/complete.html#c-1','Six rings with bridges · C','2,240 faces · 73 bridges'],
 ['../frame/complete.html#d-1','Six rings with bridges · D','2,240 faces · 72 bridges'],
 ['../frame/growth.html','Grow the sixth ring','Compare the bridge fits and rim'],
 ['../frame/bridges.html','Bridges on five rings','Inspect each end of a bridge'],
 ['../frame/','Disk 1094 · All 385 sites','Linked fans, folds and extensions'],
 ['../frame/#crossing-251','The two collisions at site 251','Disk 1094 · Compare crossings'],
 [route(3,'lab'),'Refit the sixth ring','Paper 3 · Site 297 and 69 bridges'],
 ['reach.html','A million triangles','A partial disk to ring 43 · Seven complete rings · Growth and depth'],
 ['growth.html','Eight layers in space','Seven complete layers and a partial eighth'],
 ['../','Seven at a corner','Fold rules, surfaces, the mason and 4D'],
 ['../circle/','The sheet on 24 circles','Rotating a four-dimensional construction']
 ],
 'Lattices':[
 ['lattice/','Generate and grow a lattice','Lattice Lab · Cells and lock detector'],
 ['lattice/stars.html','The stars of disk 1094','Spin the disk and inspect the fans'],
 ['lattice/separation.html','Separation on the rim','Follow the outer ring of disk 1094'],
 ['lattice/crystals.html','Build a crystal','Test periodic combinations of cells'],
 ['lattice/islands.html','Crystal islands','Inspect connected patches'],
 ['lattice/pairs.html','Pair two cells','Test cell pairs for locks'],
 ['lattice/flex.html','Follow a flex','Explore four paths through a cell'],
 ['lattice/folds.html','The escape star','Fold angles and the power law']
 ],
 'Bounds':[
 [route(17),'Whole balls of shrinking gaps','Paper 17 · Compare the two frames'],
 [route(16),'The 32 forced speeds','Paper 16 · Fourth-ring bound'],
 [route(15),'Three sharp ring bounds','Paper 15 · Compare the three tests'],
 [route(14),'Five rings and two bounds','Paper 14 · Inspect the fitted disk'],
 [route(13),'A two-ring test','Paper 13 · Shrinking gaps'],
 [route(12),'How fast can the gaps shrink?','Paper 12 · Compare disk sizes'],
 [route(11),'A sharper packing bound','Paper 11 · Separation limits'],
 [route(10),'How far can one face go?','Paper 10 · Follow one face'],
 [route(9),'The limit of a single face','Paper 9 · Local constraints'],
 [route(8),'When a corner touches itself','Paper 8 · Corner geometry'],
 [route(7),'Packing seven triangles','Paper 7 · Packing bound'],
 [route(6),'Edge balance and escaping paths','Paper 6 · Slow and fast paths'],
 [route(5),'How fast must layers separate?','Paper 5 · Rates of separation'],
 [route(4),'Infinitely many fold angles','Paper 4 · Fold restrictions'],
 [route(2),'The obstruction to periodic folds','Paper 2 · Interactive sheet'],
 [route(1,'fig1'),'The four-dimensional proof','Paper 1 · Original figures']
 ],
 'History':[
 ['history/2105.html','Through site 409','Disk 1094 · 2,105 faces'],
 ['history/2085.html','Moving the anchors','Disk 1094 · 2,085 faces'],
 ['history/2065.html','Building the sixth ring','Disk 1094 · 2,065 faces'],
 ['history/2022.html','New closures on disk 1094','Disk 1094 · 2,022 faces'],
 ['history/return/','Five rings on a repeating frame','Earlier construction'],
 ['history/loop/','Twelve routes through one sheet','Earlier construction'],
 ['history/peak/','Three stars close together','Earlier construction'],
 ['history/crest/','The last eight faces','Earlier construction'],
 ['history/breakthrough/','Six overlapping disks','Earlier construction']
 ]
}
const byId=id=>document.getElementById(id)
const colors=['#047a75','#3e5990','#b45929','#75609b','#62767c']
function icon(n){
 const r=[17,18,17,15,17,18,16]
 const points=r.map((v,i)=>[21+v*Math.cos(i*.8976-.65),21+v*Math.sin(i*.8976-.65)].join(','))
 return '<svg aria-hidden="true" viewBox="0 0 42 42" fill="'+colors[n]+'">'+points.map((p,i)=>'<polygon points="21,21 '+p+' '+points[(i+1)%7]+'" opacity="'+(.35+((3*i+n)%7)/10)+'" stroke="#fff" stroke-width=".8"/>').join('')+'</svg>'
}
let group='All'
function filter(){
 const query=byId('query').value.toLowerCase().trim().split(/\s+/)
 const box=byId('results')
 box.replaceChildren()
 Object.entries(groups).forEach(([category,links],i)=>{
  if(group!=='All'&&category!==group)return
  for(const [href,name,detail] of links){
   if(!query.every(q=>(category+' '+name+' '+detail+' '+href).toLowerCase().includes(q)))continue
   const a=document.createElement('a')
   a.className='entry';a.href=href
   a.innerHTML=icon(i)+'<span>'+name+'<span class="kind">'+detail+'</span></span>'
   box.append(a)
  }
 })
 for(const b of byId('filters').children)b.setAttribute('aria-pressed',b.textContent===group)
 byId('total').textContent=box.children.length
 byId('none').hidden=!!box.children.length
}
if(typeof document!=='undefined'){
 for(const name of ['All',...Object.keys(groups)]){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{group=name;filter()}
  byId('filters').append(b)
 }
 byId('query').oninput=filter
 byId('clear').onclick=()=>{byId('query').value='';group='All';filter()}
 filter()
}
