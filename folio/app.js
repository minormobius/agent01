'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('#main'), drawer=$('#drawer'), pop=$('#pop'), noteBox=$('#notice')
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const icons={
 board:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v5H3z M14 15h7v5h-7z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 threads:'M3 4h4v4H3z M17 16h4v4h-4z M3 16h4v4H3z M17 4h4v4h-4z M7 6c7 0 3 12 10 12M7 18c7 0 3-12 10-12',
 book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
 notes:'M6 19l-3 2V5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H8z M7 8h10M7 12h7',
 bubble:'M8 18l-5 3V6a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2Z',
 down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M6 15l6-6 6 6',
 save:'M4 13l5 5L20 6',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',upload:'M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4',
 plus:'M5 12h14M12 5v14',undo:'M9 5L3 11l6 6M4 11h9q7 0 7 8',redo:'M15 5l6 6-6 6M20 11h-9q-7 0-7 8',
 edit:'M15 5l4 4M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
 dots:'M5 12h.1M12 12h.1M19 12h.1',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
 x:'M6 6l12 12M6 18L18 6',grip:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',
 link:'M9 15l6-6M13 16l-3 3a5 5 0 0 1-7-7l3-3M11 8l3-3a5 5 0 0 1 7 7l-3 3',
 out:'M9 5h10v10M4 20L19 5',cut:'M8 10l12-7M8 14l12 7M9 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M8 9l4 3-4 3',
 copy:'M8 8h12v13H8z M15 5V3H4v13h1',archive:'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
 cloud:'M6 18a4 4 0 0 1-1-8 7 7 0 0 1 13-1 4.6 4.6 0 0 1 0 9M9 15l3 3 5-6',
 filter:'M4 7h5M13 7h7M4 17h9M17 17h3M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
}
const icon=(k,w=17)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="${['grip','dots'].includes(k)?3.2:1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const btn=(act,label,id='',cls='',extra='')=>`<button class="${cls}" data-do="${act}" data-id="${esc(id)}" ${extra}>${label}</button>`
const ib=(act,k,label,id='',cls='',sz=18)=>btn(act,icon(k,sz),id,'ico '+cls,`aria-label="${esc(label)}" title="${esc(label)}"`)
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36)
const num=x=>String(x).padStart(2,'0'), parts=['','Experience','Theory']
const fields=[{}, {a:'Opening',b:'Turn',c:'Exit',q:'Open question'}, {a:'Proposition',b:'Objection',c:'Reader experiment',q:'Open question'}]
const tabs={board:'Storyboard',threads:'Threads',book:'Bibliography',notes:'Notes'}
let initial,book,rev,view='board',part=1,style='grid',mode='active',collection='Theory',marked='All',needle='',showFind=false,focusId,kind='All',noteMode='Open',stack=[],undo=[],redo=[],dragId,toastTime
let busy=false,dirty=false,conflict=false,err=false
const card=id=>book.cards.find(c=>c.id===id),source=id=>book.refs.find(r=>r.id===id),cut=id=>book.cut.includes(id)
const active=(p,park=false)=>book.cards.filter(c=>c.part===p&&cut(c.id)===park)
const pos=c=>num(active(c.part,cut(c.id)).indexOf(c)+1)
const links=c=>c.part===1?book.cards.filter(d=>c.links.includes(d.id)):book.cards.filter(d=>d.links.includes(c.id))
const notes=(id,f)=>book.notes.filter(n=>!n.done&&n.id===id&&(!f||f===n.f))
const asset=c=>'./art/'+(/^[a-z]+$/.test(c.art)?c.art:'book')+'.svg'
const safe=u=>/^https?:\/\//i.test(u)?esc(u):'#'
const has=(...s)=>s.join(' ').toLowerCase().includes(needle.toLowerCase().trim())
function notify(msg){noteBox.textContent=msg;noteBox.classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>noteBox.classList.remove('show'),2400)}
function saveStatus(){
 $('#saved').innerHTML=(err||conflict?'!':icon('save',15))+' '+(conflict?'Conflict':err?'Unsaved':'On device')
 $('#warn').innerHTML=conflict?'A different tab saved a newer copy. Export your changes before reloading. '+btn('export','Export')+btn('reload','Reload'):err?'Browser storage unavailable. Export to keep changes. '+btn('export','Export')+btn('retry','Retry'):''
 $('[data-do=undo]').disabled=!undo.length;$('[data-do=redo]').disabled=!redo.length
}
const key='folio:how-i-website:1'
function localCopy(){
 const data=JSON.parse(localStorage.getItem(key)||'null')
 if(data && (!valid(data.book)||!Number.isSafeInteger(data.rev)))throw Error('Invalid local copy')
 return data
}
function valid(o){
 const ident=s=>typeof s==='string'&&/^[a-z0-9_-]+$/.test(s)
 const strings=(x,ks)=>ks.every(k=>typeof x[k]==='string')
 const seq=z=>Array.isArray(z)&&z.every(ident)
 return o&&typeof o.title==='string'&&Array.isArray(o.notes)&&seq(o.cut)&&o.reading&&typeof o.reading==='object'&&Array.isArray(o.cards)&&Array.isArray(o.refs)&&
 o.cards.every(c=>ident(c.id)&&[1,2].includes(c.part)&&seq(c.refs)&&seq(c.links)&&strings(c,['title','date','teaser','a','b','c','q','art']))&&
 o.refs.every(r=>ident(r.id)&&strings(r,['title','collection','author','year','url','kind','take','limit','venue']))&&
 o.notes.every(n=>ident(n.key)&&ident(n.id)&&['general','a','b','c','q'].includes(n.f)&&strings(n,['time','body']))&&
 new Set(o.cards.map(c=>c.id)).size===o.cards.length&&new Set(o.refs.map(r=>r.id)).size===o.refs.length
}
function write(){
 dirty=true
 try{
  if((localCopy()?.rev||0)!==rev){conflict=true;return}
  localStorage.setItem(key,JSON.stringify({rev:rev+1,book}))
  rev++;err=dirty=false
 }catch{err=true}finally{saveStatus()}
}
window.addEventListener('beforeunload',e=>{if(busy||dirty){e.preventDefault();e.returnValue=true}})
window.addEventListener('online',()=>{if(err)write()})
function change(fn,msg){undo.push(JSON.stringify(book));if(undo.length>40)undo.shift();redo=[];fn();write();render();if(msg&&!err&&!conflict)notify(msg)}
function travel(back){
 const from=back?undo:redo,to=back?redo:undo
 if(!from.length)return
 to.push(JSON.stringify(book));book=JSON.parse(from.pop());write();closeAll();render();notify(back?'Change undone':'Change restored')
}
function switchView(v){
 view=v;needle='';showFind=false;mode='active';marked='All';kind='All';closeAll();render();window.scrollTo(0,0)
}
function header(){
 $('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>btn('view',icon(k,18)+`<span>${v}</span>`+(k==='notes'&&book.notes.some(n=>!n.done)?`<em>${book.notes.filter(n=>!n.done).length}</em>`:''),k,view===k?'on':'',view===k?'aria-current="page"':'')).join('')
 saveStatus()
}
function title(){
 let t=esc(book.title),head=t.endsWith('and So Can You')?t.slice(0,-14)+'<i>and So Can You</i>':t
 return `<div class="mast"><div><div class="eyebrow"><span></span>${view==='board'?'minormobius · Draft':esc(book.title)}</div><h1>${view==='board'?head:tabs[view]}</h1>${view==='board'?ib('rename','edit','Edit book title','','pencil'):''}</div>
 ${view==='board'?btn('new',icon('plus',19)+'Add card','','primary'):view==='book'?btn('newRef',icon('plus',18)+'Add source','','primary'):view==='notes'?btn('note',icon('plus',18)+'Add note','book:general','primary'):btn('how',icon('link')+'How it works','','outline')}</div>`
}
function tab(act,key,label,on,count){return btn(act,esc(label)+(count==null?'':`<span class="count">${count}</span>`),key,on?'chosen':'','aria-pressed="'+on+'"')}
function tools(){
 let left='',right='',input=''
 if(view==='board'){
  left=parts.slice(1).map((x,i)=>tab('part',i+1,'Part '+(i?'II':'I')+' · '+x,part===i+1&&mode!=='cut',active(i+1).length)).join('')
  right=ib('find',showFind?'x':'find','Search cards')+ib('filters','filter','Filter cards','',mode!=='active'?'lit':'')+`<div class="segments">${ib('grid','grid','Card view','',style==='grid'?'chosen':'')}${ib('list','list','Outline view','',style==='list'?'chosen':'')}</div>`
  if(showFind)input=search('Search titles, beats or connected cards')
  if(mode!=='active')input+=btn('clear',({cut:'Cut cards · both parts',notes:'With open notes',question:'Open research'})[mode]+icon('x',15),'','chip')
 }else if(view==='book'){
  left=['Theory','Archive'].map(x=>tab('collection',x,x==='Theory'?'Theory shelf':'Story archive',collection===x,book.refs.filter(r=>r.collection===x).length)).join('')
  right=btn('method','Method','','plain')
  input=search('Search author, title, topic or year')+drop('kind',['All',...new Set(book.refs.filter(r=>r.collection===collection).map(r=>r.kind))],kind,'All roles')+drop('marked',['All','Queue','Reading','Read','Set aside'],marked,'All reading states')
 }else if(view==='notes'){
  left=['Open','Resolved'].map(x=>tab('notes',x,x,noteMode===x,book.notes.filter(n=>n.done===(x==='Resolved')).length)).join('')
  right=btn('copy',icon('copy')+'Copy notes','','plain')
 }
 if(view==='threads')return ''
 return `<div class="toolbar"><div class="tabs">${left}</div><div class="right">${right}</div></div>`+(input?`<div class="filters">${input}</div>`:'')
}
function search(placeholder){return `<label class="search">${icon('find')}<input type="search" id="query" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(needle)}"></label>`}
function drop(id,values,current,all){return `<select aria-label="${all}" id="${id}">${values.map(x=>`<option value="${esc(x)}" ${current===x?'selected':''}>${esc(x==='All'?all:x)}</option>`).join('')}</select>`}
function render(){header();main.innerHTML=title()+tools()+'<section id="content"></section>';paint()}
function paint(){
 const cont=$('#content')
 if(view==='board'){
  const rows=book.cards.filter(c=>(mode==='cut'?cut(c.id):c.part===part&&!cut(c.id))&&(mode!=='notes'||notes(c.id).length)&&(mode!=='question'||c.date==='Missing scene'||c.date.includes('progress'))&&has(c.title,c.teaser,c.a,c.b,c.c,c.q,c.date,...links(c).map(d=>d.title)))
  cont.innerHTML=rows.length?`<div class="story ${style}">${rows.map(tile).join('')}</div>`:empty('No cards here yet',mode==='cut'?'Cut cards stay here until you restore them.':'Try clearing the filters or add a new card.',btn('clear','Show all cards','','outline'))
 }
 if(view==='threads')mapView(cont)
 if(view==='book'){
  const entries=book.refs.filter(r=>r.collection===collection&&(kind==='All'||kind===r.kind)&&(marked==='All'||marked===book.reading[r.id])&&has(r.title,r.author,r.take,r.year,r.limit,r.venue,r.kind,r.doi))
  cont.innerHTML=`<div class="shelf">${entries.map(r=>`<button class="reference" data-do="ref" data-id="${r.id}"><span class="kind ${r.kind==='Challenge'?'counter':''}">${esc(r.kind)}</span><span><strong>${esc(r.title)}</strong><span class="by">${esc(r.author)} · ${esc(r.year)}</span><span class="take">${esc(r.take)}</span></span><span class="readstate">${esc(book.reading[r.id]||r.access)}</span>${icon('right')}</button>`).join('')}</div>`+(entries.length?'':empty('No matching sources','Try a wider search.',btn('clear','Clear filters','','outline')))
 }
 if(view==='notes'){
  const list=book.notes.filter(n=>n.done===(noteMode==='Resolved'))
  cont.innerHTML=`<div class="inbox">${list.map(n=>noteHTML(n,true)).join('')}</div>`+(list.length?'':empty(noteMode==='Open'?'A clean margin':'Nothing resolved yet','Tap a comment icon on a card, a beat or a source to leave a note.',btn('view','Go to storyboard','board','outline')))
 }
}
function empty(h,t,actions){return `<div class="empty"><h2>${h}</h2><p>${t}</p>${actions}</div>`}
function tile(c){
 const n=notes(c.id).length, missing=c.date==='Missing scene', l=links(c).filter(d=>!cut(d.id)).length
 return `<article class="tile ${c.part===2?'blue':''}" data-card="${c.id}" draggable="${mode!=='cut'}">
 <button class="tileOpen" data-do="card" data-id="${c.id}" aria-label="Open ${esc(c.title)}"></button>
 <div class="picture"><img src="${asset(c)}" alt="" draggable="false"><div class="folio">${icon('grip',15)} ${cut(c.id)?'CUT':pos(c)}</div>${ib('more','dots','Options for '+c.title,c.id,'options')}</div>
 <div class="caption"><h2>${esc(c.title)}</h2><p>${esc(c.teaser)}</p></div>
 <footer>${missing?'<span class="gap">Missing scene</span>':btn('rel',icon('threads',15)+l+`<span> ${l===1?'thread':'threads'}</span>`,c.id,'tally')}${btn('cite',icon('book',15)+c.refs.length+`<span> ${c.refs.length===1?'source':'sources'}</span>`,c.id,'tally')}${btn(n?'showNotes':'note',icon(n?'notes':'bubble',16)+(n||''),n?c.id:c.id+':general','addnote '+(n?'noted':''),'aria-label="'+(n?'Open notes':'Add a note to '+esc(c.title))+'"')}</footer></article>`
}
function mapView(cont){
 const a=active(1),b=active(2)
 if(!a.concat(b).some(c=>c.id===focusId))focusId=b[1]?.id||a[0]?.id||b[0]?.id
 const c=card(focusId)
 if(!c){cont.innerHTML=empty('No active cards','Restore a card first.',btn('view','Storyboard','board','outline'));return}
 const targets=links(c).filter(d=>!cut(d.id)).map(d=>d.id)
 const col=(list,label)=>`<div class="mapcol"><div class="micro">${label}</div>${list.map(d=>`<button data-do="focus" data-id="${d.id}" class="mapitem ${d.id===c.id?'focus':targets.includes(d.id)?'linked':''}"><small>${pos(d)}</small><span>${esc(d.title)}</span></button>`).join('')}</div>`
 cont.innerHTML=`<div class="mapbar"><div><p class="micro">${c.part===1?'Scene':'Essay'} ${pos(c)} · ${targets.length} connections</p><h2>${esc(c.title)}</h2></div>${btn('rel','Edit links',c.id,'plain')}${btn('card','Open '+icon('right',15),c.id,'outline')}</div><div class="map">${col(a,'I · Experience')}<svg id="paths" aria-hidden="true"></svg>${col(b,'II · Theory')}</div>`
 requestAnimationFrame(drawPaths)
}
function drawPaths(){
 const svg=$('#paths');if(!svg)return
 const box=svg.getBoundingClientRect(), w=box.width, cy=x=>{let b=x.getBoundingClientRect();return b.top-box.top+b.height*.5}
 const lines=[]
 for(let a of $$('.mapcol:first-child .mapitem')){
  for(let d of card(a.dataset.id).links){
   let b=$('.mapcol:last-child [data-id="'+d+'"]');if(!b)continue
   let on=a.dataset.id===focusId||d===focusId
   let x=cy(a),y=cy(b)
   lines.push([on,`<path d="M0 ${x} C${w*.52} ${x} ${w*.48} ${y} ${w} ${y}" fill="none" stroke="${on?'#da4929':'#cec9c0'}" stroke-width="${on?2:1}" opacity="${on?1:.62}"/>`])
  }
 }
 svg.innerHTML=lines.sort((a,b)=>a[0]-b[0]).map(l=>l[1]).join('')
}
window.addEventListener('resize',drawPaths);document.fonts.ready.then(drawPaths)
function openPanel(type,id='',f=''){
 if(stack.length)stack.at(-1).scroll=$('.inside')?.scrollTop||0
 stack.push({type,id,f});panel()
}
function closeAll(){stack=[];drawer.close();drawer.innerHTML='';document.body.classList.remove('locked')}
function back(){stack.pop();if(stack.length)panel();else closeAll()}
function redraw(){if(stack.length)panel()}
function panel(){
 let {type,id,f,scroll}=stack.at(-1),c=card(id),r=source(id),x=c||r
 const editing=type==='edit', title=type==='card'&&c?'Part '+(c.part===1?'I':'II')+' / '+(cut(id)?'Cut':pos(c)):''
 let top=title||({ref:'Bibliography',editRef:'Edit source',newRef:'New source',new:'New card',edit:'Edit card',note:'Margin note',export:'Export & backup',method:'Reading method',how:'Threads',rename:'Working title',saveInfo:'On this device'})[type]
 let html='',extra=''
 if(type==='card'&&c){
  const near=active(c.part,cut(id)),idx=near.indexOf(c)
  extra=ib('step','left','Previous card',near[(idx+near.length-1)%near.length].id)+ib('step','right','Next card',near[(idx+1)%near.length].id)
  html=`<div class="hero"><img alt="" src="${asset(c)}"></div>
   <div class="detail"><div class="micro row">${esc(c.date)}${ib('edit','edit','Edit card',id)}</div>
   <h2>${esc(c.title)}</h2><p class="lead">${esc(c.teaser)}</p>
   <div class="actions">${btn('note',icon('plus')+'Note',id+':general','outline')}${btn('edit','Edit',id,'outline')}${btn('more',icon('dots'),'','outline','aria-label="Card options" data-owner="'+id+'"')}</div>
   ${noteList(id,'general')}
   ${Object.entries(fields[c.part]).map(([k,v])=>`<section class="beat" id="beat-${k}"><div class="row micro">${v}${ib('note','bubble','Comment on '+v,id+':'+k)}</div><p>${esc(c[k])||'<i>Open for suggestions.</i>'}</p>${noteList(id,k)}</section>`).join('')}
   <section class="beat" id="rel"><div class="row micro">Linked ${c.part===1?'essays':'scenes'}${ib('connect','edit','Change links',id)}</div>
   ${links(c).map(d=>related(d)).join('')||btn('connect','Choose cards',id,'plain')}</section>
   <section class="beat" id="cite"><div class="row micro">Sources${ib('sourceEdit','edit','Choose sources',id)}</div>
   ${c.refs.map(source).filter(Boolean).map(e=>btn('ref',`<span><small>${esc(e.author)} · ${esc(e.year)}</small>${esc(e.title)}</span>`+icon('right',14),e.id,'related')).join('')||btn('sourceEdit','Choose sources',id,'plain')}</section>
   <section class="beat" id="cardnotes"><div class="row micro">All open notes${ib('note','plus','Add note',id+':general')}</div>${notes(id).map(n=>noteHTML(n,false)).join('')||'<p>No open notes.</p>'}</section>
   </div>`
 }else if(editing||type==='new'){
  const p=c?.part||part
  html=form('card',input('title','Title',c?.title,true)+input('date',p===1?'When':'Type of claim',c?.date||(p===1?'Undated':'Proposition'))+area('teaser','Card summary',c?.teaser,2)+Object.entries(fields[p]).map(([k,label])=>area(k,label,c?.[k],3)).join(''),editing?'Save changes':'Add to Part '+(p===1?'I':'II'))
 }else if(type==='connect'||type==='sourceEdit'){
  const con=type==='connect'
  top=con?'Link cards':'Link sources'
  const choices=con?book.cards.filter(d=>d.part!==c.part):book.refs, chosen=con?links(c).map(d=>d.id):c.refs
  html=form(type,`<h3>${esc(c.title)}</h3><input type="search" id="narrow" aria-label="Filter options" placeholder="Find ${con?'a card':'a source'}…">`+choices.map(d=>`<label class="check"><input type="checkbox" name="chosen" value="${d.id}" ${chosen.includes(d.id)?'checked':''}><span><small>${con?(cut(d.id)?'Cut':pos(d)):esc(d.author)+' · '+esc(d.year)}</small>${esc(d.title)}</span></label>`).join(''),'Save links')
 }else if(type==='ref'&&r){
  html=`<div class="detail"><div class="micro row">${esc(r.kind)} · ${esc(r.collection)}${ib('editRef','edit','Edit source',r.id)}</div><h2>${esc(r.title)}</h2><p class="lead">${esc(r.author)} (${esc(r.year)})</p><p>${esc(r.venue)}</p>
   <div class="actions">${r.url?`<a class="primary" target="_blank" rel="noopener noreferrer" href="${safe(r.url)}">Open source ${icon('out')}</a>`:''}${r.alt?`<a class="outline" target="_blank" rel="noopener noreferrer" href="${safe(r.alt)}">Alternate ${icon('out')}</a>`:''}${btn('note',icon('bubble')+'Note',id+':general','outline')}</div>
   ${noteList(id,'general')}
   <label class="row">My reading ${drop('readstatus',['Unmarked','Queue','Reading','Read','Set aside'],book.reading[id]||'Unmarked','Reading status')}</label>
   <section class="beat"><p class="micro">Use in the book</p><p>${esc(r.take)}</p></section>
   <section class="beat"><p class="micro">Limit</p><p>${esc(r.limit)}</p></section>
   <section class="beat"><p class="micro">Source check</p><p>${esc(r.access)} · ${esc(r.checked)}<br>${esc(r.doi)}</p>${btn('method','Research method','','plain')}</section>
   <section class="beat"><div class="micro row">Linked cards${ib('attach','edit','Choose cards',id)}</div>${book.cards.filter(d=>d.refs.includes(id)).map(related).join('')||btn('attach','Choose cards',id,'plain')}</section></div>`
 }else if(type==='attach'){
  top='Link to cards';html=form(type,'<h3>'+esc(r.title)+'</h3>'+book.cards.map(d=>`<label class="check"><input type="checkbox" name="chosen" value="${d.id}" ${d.refs.includes(id)?'checked':''}><span><small>${parts[d.part]} · ${pos(d)}</small>${esc(d.title)}</span></label>`).join(''),'Save links')
 }else if(type==='newRef'||type==='editRef'){
  html=form(type,input('title','Title',r?.title,true)+input('author','Author',r?.author)+input('year','Year',r?.year)+input('url','Source link',r?.url,false,'url')+input('doi','DOI',r?.doi)+input('alt','Additional link',r?.alt,false,'url')+input('venue','Journal or publisher',r?.venue)+area('take','Use in the book',r?.take,3)+area('limit','Limit',r?.limit,2)+input('kind','Role',r?.kind||(collection==='Theory'?'To review':'Record'))+input('access','Material checked',r?.access||'Added by reader'),r?'Save changes':'Add to '+collection)
 }else if(type==='note'){
  const n=book.notes.find(o=>o.key===f),field=n?.f||f,which=field==='general'?'General':fields[c?.part]?.[field]||''
  html=form('note',`<div class="micro">${esc(which)}</div><h3>${esc(x?.title||book.title)}</h3>`+(c&&field!=='general'?`<blockquote>${esc(n?.quote||c[field])}</blockquote>`:'')+area('body','Your note',n?.body,6,true),n?'Update note':'Save note')
 }else if(type==='rename')html=form('rename',input('title','Book title',book.title,true),'Apply title')
 else if(type==='changes'){
  top='Review changes'
  html='<div class="detail"><h2>Changes to this draft</h2><p>Review before copying. This includes open notes, card edits, and any changes to the sources. Nothing is sent automatically.</p><textarea id="summary" rows="14" aria-label="Changes to copy">'+esc(report())+'</textarea><div class="actions">'+btn('copyChanges',icon('copy')+'Copy text','','primary')+'</div></div>'
 }else if(type==='export'){
  html=`<div class="detail"><h2>Take a copy</h2><p>Your notes and edits stay in this browser. Copy changes to review them as text, or export a backup to open on another device.</p>`+
   btn('changes',icon('copy')+'<span>Review changes<small>Preview edits and open notes, then copy as text</small></span>','','related')+[['json','Full local copy','Restorable JSON with all changes'],['md','Manuscript plan','Markdown with beats, notes and sources'],['notes','Editorial notes','Markdown with context and status'],['csv','Research catalogue','Annotated CSV for both shelves'],['bib','Theory bibliography','BibTeX with links and reading notes']].map(([k,t,s])=>btn('download',icon('download')+`<span>${t}<small>${s}</small></span>`,k,'related')).join('')+btn('import',icon('upload')+'Restore from JSON','','plain')+'</div>'
 }else if(type==='method'||type==='how'||type==='saveInfo'){
  html='<div class="detail prose">'+({method:`<h2>How to read this shelf</h2><p>The theory shelf holds precedents, mechanisms and objections. The story archive dates scenes with public traces. A link to a public account can identify its owner.</p><h3>Selection</h3><p>Start at a scene. State a claim it tempts us to make and look for a source that narrows it. The initial set draws on the author’s Judgment reading list, works cited in public posts and a targeted search of research on learning, creativity and motivation.</p><h3>Checks</h3><p>Each entry names the material checked. Abstracts came from Crossref, Europe PMC, OpenAlex or the authors. A text entry means selected passages were checked. Your reading status is separate.</p><p>Archive dates use UTC. A post can date a statement. Machine-written project histories can document decisions but cannot establish motives or who conceived an idea. The scenes are editorial proposals. Confirm recollections, direct quotations and permissions before publication.</p>`,
  how:`<h2>Read across the split</h2><p>Select a scene on the left to see which essays draw on it. Select an essay to see the experiences available to support it or get in its way.</p><p>Use Edit links to change the connections. Unconnected cards can stand on their own. An unearned conclusion deserves a note.</p>`,
  saveInfo:`<h2>Your working copy</h2><p>The starting draft by minormobius is public. Changes, including notes, stay in this browser on this device. Other readers and the author cannot see them. Anyone using this browser profile may be able to see them.</p><p>Use Export → Review changes to copy your feedback into a message. Use a full backup to move your edits across devices. Clearing site data or closing a private tab can erase your changes.</p><h3>Editing</h3><p>Drag cards on desktop. On a phone, use the three dots to move or cut a card. Find cut cards under the filter icon. The comment icon pins notes to individual beats.</p><h3>Published draft</h3><p>Once you’ve made changes, this browser opens your local copy. To start again from the published draft, back up your edits first.</p>${btn('resetDraft','Load published draft','','outline')}`})[type]+'</div>'
 }else return back()
 drawer.innerHTML=`<div class="drawerbar">${stack.length>1?ib('back','left','Back'):''}<strong>${top}</strong><div class="spacer"></div>${extra}${ib('close','x','Close')}</div><div class="inside">${html}</div>`
 drawer.setAttribute('aria-label',top);if(!drawer.open)drawer.showModal()
 document.body.classList.add('locked');$('.inside').scrollTop=scroll||0
 if(type==='card'&&f){$('#'+f)?.scrollIntoView({block:'start'});stack.at(-1).f=''}
 if(type==='note'||type==='new')drawer.querySelector('textarea,input')?.focus()
 if($('#narrow'))$('#narrow').oninput=e=>$$('.check').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
}
function related(d){return btn('card',`<span>${cut(d.id)?'Cut':pos(d)}　${esc(d.title)}</span>`+icon('right',15),d.id,'related')}
function form(type,markup,submit){return `<form data-kind="${type}"><div class="detail">${markup}</div><div class="formbar">${btn('back','Cancel','','plain','type="button"')}<button class="primary" type="submit">${submit}</button></div></form>`}
function input(key,label,v='',required=false,type='text'){return `<label class="field">${label}<input type="${type}" name="${key}" value="${esc(v)}" ${required?'required':''}></label>`}
function area(key,label,v='',rows=4,required=false){return `<label class="field">${label}<textarea name="${key}" rows="${rows}" ${required?'required':''}>${esc(v)}</textarea></label>`}
function noteList(id,f){return notes(id,f).map(n=>noteHTML(n,false)).join('')}
function context(n){
 let c=card(n.id);return (c?.title||source(n.id)?.title||book.title)+(n.f!=='general'&&c?' / '+fields[c.part][n.f]:'')
}
function noteHTML(n,inbox){
 return `<div class="annotation">${inbox?btn('jump',esc(context(n))+' '+icon('right',14),n.key,'jump'):''}${n.quote&&(inbox||card(n.id)?.[n.f]!==n.quote)?`<blockquote>${esc(n.quote)}</blockquote>`:''}<p>${esc(n.body)}</p><div class="row"><small>${esc(n.time.slice(0,10))}</small><span>${btn('editnote','Edit',n.key,'plain')}${btn('resolve',n.done?'Reopen':icon('save',14)+'Resolve',n.key,'plain')}</span></div></div>`
}
drawer.onsubmit=e=>{
 e.preventDefault();let form=e.target,t=form.dataset.kind,{id,f}=stack.at(-1),c=card(id),fd=new FormData(form),o=Object.fromEntries([...fd].map(([k,v])=>[k,v.trim()])),chosen=fd.getAll('chosen')
 if(('body'in o&&!o.body)||('title'in o&&!o.title))return notify('Please enter text.')
 let added
 change(()=>{
  switch(t){
   case 'card':
    if(c)Object.assign(c,o)
    else {added=uid();book.cards.push({...o,id:added,art:part===1?'club':'why',part,refs:[],links:[]});needle='';mode='active'}
    break
   case 'connect':
    if(c.part===1)c.links=chosen
    else book.cards.filter(z=>z.part===1).forEach(z=>toggleId(z.links,id,chosen.includes(z.id)))
    break
   case 'sourceEdit':c.refs=chosen;break
   case 'attach':book.cards.forEach(z=>toggleId(z.refs,id,chosen.includes(z.id)));break
   case 'rename':book.title=o.title;break
   case 'editRef':Object.assign(source(id),o);break
   case 'newRef':
    added=uid();book.refs.unshift({...o,id:added,author:o.author||'Unknown',year:o.year||'n.d.',kind:o.kind||'To review',collection,checked:new Date().toISOString().slice(0,10)});kind=marked='All';needle='';break
   case 'note':{
    const existing=book.notes.find(n=>n.key===f)
    if(existing)existing.body=o.body
    else book.notes.unshift({...o,id,key:uid(),time:new Date().toISOString(),f,quote:c?.[f]||'',done:false})
    break
   }
  }
 },t==='note'?'Note added':'Updated')
 back();if(added)openPanel(t==='newRef'?'ref':'card',added)
}
function toggleId(arr,id,on){let idx=arr.indexOf(id);if(on&&idx===-1)arr.push(id);if(!on&&idx!==-1)arr.splice(idx,1)}
function move(id,target){
 const from=book.cards.indexOf(card(id)),to=book.cards.indexOf(card(target))
 if(from===to||to<0)return
 change(()=>book.cards.splice(to,0,...book.cards.splice(from,1)),'Card moved');redraw()
}
function menu(b,c){
 let parent=drawer.open?drawer:document.body
 parent.append(pop)
 let h
 if(c){
  let rows=active(c.part),idx=rows.indexOf(c)
  h=btn('edit',icon('edit')+'Edit card',c.id)+btn('note',icon('bubble')+'Add note',c.id+':general')
  if(!cut(c.id))h+=btn('move',icon('left')+'Move earlier',rows[idx-1]?.id||'','',idx<=0?'disabled':'')+btn('move',icon('right')+'Move later',rows[idx+1]?.id||'','',idx===rows.length-1?'disabled':'')+btn('move',icon('up')+'Move to start',rows[0]?.id||'','',idx<=0?'disabled':'')+btn('move',icon('down')+'Move to end',rows.at(-1)?.id||'','',idx===rows.length-1?'disabled':'')
  h+=btn('cut',icon(cut(c.id)?'undo':'cut')+(cut(c.id)?'Restore card':'Cut from board'),c.id)
  pop.dataset.card=c.id
 }else h=[['active','All active cards'],['notes','With open notes'],['question','Open research'],['cut','Cut cards']].map(([k,v])=>btn('filter',(mode===k?icon('save'):icon(k==='cut'?'archive':'filter'))+v,k)).join('')
 pop.innerHTML=h;pop.hidden=false
 let rect=b.getBoundingClientRect(),dw=drawer.open?drawer.getBoundingClientRect().left:0
 pop.style.left=Math.max(8,Math.min(rect.right-dw-pop.offsetWidth,innerWidth-dw-pop.offsetWidth-10))+'px'
 pop.style.top=Math.max(8,Math.min(rect.bottom+3,innerHeight-pop.offsetHeight-12))+'px'
}
function noteText(list=book.notes){return list.map(n=>`## ${context(n)} [${n.done?'resolved':'open'}]\n\n${n.quote?'> '+n.quote+'\n\n':''}${n.body}\n\n${n.time}`).join('\n\n')}
async function awaitCopy(out){
 const b=$('[data-do=copyChanges]')
 try{await navigator.clipboard.writeText(out.value);b.textContent='Copied'}
 catch{out.focus();out.select();b.textContent='Copy the selected text'}
}
function report(){
 let changes=[]
 if(initial.title!==book.title)changes.push('Working title — '+book.title)
 for(let p of [1,2]){
  let list=active(p)
  if(list.map(c=>c.id).join()!==initial.cards.filter(c=>c.part===p).map(c=>c.id).join())
   changes.push(parts[p]+' order — '+list.map(c=>c.title).join(' → '))
 }
 if(book.cut.length)changes.push('Cut — '+book.cut.map(i=>card(i)?.title).join(', '))
 for(let row of [...book.cards,...book.refs]){
  const old=(row.part?initial.cards:initial.refs).find(x=>x.id===row.id)
  let lines=[]
  for(let k of Object.keys(row)){
   if(['art','id','part','checked'].includes(k)||JSON.stringify(old?.[k])===JSON.stringify(row[k]))continue
   let v=row[k]
   if(k==='links'||k==='refs')v=v.map(i=>(k==='links'?card(i):source(i))?.title||i).join(', ')
   lines.push((fields[row.part]?.[k]||k)+' — '+v)
  }
  if(lines.length)changes.push((old?.title||'Added '+row.title)+'\n'+lines.join('\n'))
 }
 if(book.notes.some(n=>!n.done))changes.push(noteText(book.notes.filter(n=>!n.done)))
 return changes.length?[book.title,...changes].join('\n\n'):'No edits or open notes yet.'
}
function download(k){
 let text,name='Folio-',type='text/plain'
 if(k==='json'){text=JSON.stringify(book,null,2);name+='backup.json';type='application/json'}
 if(k==='notes'){text='# Editorial notes\n\n'+noteText();name+='notes.md'}
 if(k==='md'){
  text='# '+book.title+'\n\n'
  for(let p of [1,2]) for(let c of [...active(p),...active(p,true)]){
   text+=`## ${parts[p]} · ${cut(c.id)?'CUT':pos(c)} · ${c.title}\n\n${c.date}\n\n${c.teaser}\n\n`
   for(let [f,label] of Object.entries(fields[p]))text+='### '+label+'\n\n'+c[f]+'\n\n'
   text+='Connected to '+(links(c).map(z=>z.title).join(', ')||'—')+'\n\n'+c.refs.map(source).filter(Boolean).map(r=>`- [${r.title}](${r.url})`).join('\n')+'\n\n'
  }
  text+='# Notes\n\n'+noteText();name+='plan.md'
 }
 if(k==='csv'){
  let keys=['id','collection','author','year','title','venue','kind','url','doi','alt','checked','access','take','limit','reading','cards']
  const cell=s=>'"'+String(s??'').replace(/^[=+@-]/,x=>"'"+x).replaceAll('"','""')+'"'
  text=[keys,...book.refs.map(r=>keys.map(key=>key==='cards'?book.cards.filter(c=>c.refs.includes(r.id)).map(c=>c.title).join(' | '):key==='reading'?book.reading[r.id]:r[key]))].map(row=>row.map(cell).join(',')).join('\r\n');name+='catalogue.csv';type='text/csv'
 }
 if(k==='bib'){
  const clean=s=>s.replace(/[{}]/g,'').replace(/([&%#_])/g,'\\$1')
  text=book.refs.filter(r=>r.collection==='Theory').map(r=>'@misc{'+r.id+',\n  author = {'+clean(r.author.replace('et al.','and others'))+'},\n  title = {{'+clean(r.title)+'}},\n  year = {'+clean(r.year)+'},\n  howpublished = {'+clean(r.venue)+'},\n'+(r.doi?'  doi = {'+r.doi+'},\n':'')+'  url = {'+r.url+'},\n  note = {'+clean(r.take+' '+r.limit)+'}\n}').join('\n\n');name+='theory.bib'
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('#file').onchange=async e=>{
 try{
  let o=JSON.parse(await e.target.files[0].text());if(o.book)o=o.book
  if(!valid(o))throw Error()
  if(confirm('Replace the current board with this backup? You can undo this in the current session.')){closeAll();change(()=>{book=o},'Backup restored')}
 }catch{notify('Choose a Folio JSON backup.')}finally{e.target.value=''}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]'),a=b?.dataset.do,id=b?.dataset.id||b?.dataset.owner
 const open=!pop.hidden;pop.hidden=true
 if(!a){if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)back();return}
 const c=card(id),n=book.notes.find(t=>t.key===id)
 switch(a){
  case 'home':return switchView('board')
  case 'view':return switchView(id)
  case 'part':part=Number(id);needle='';mode='active';break
  case 'notes':noteMode=id;break
  case 'collection':collection=id;kind=marked='All';needle='';break
  case 'filters':case 'more':if(!open||id!==pop.dataset.card)menu(b,c);return
  case 'filter':mode=id;break
  case 'clear':mode='active';marked=kind='All';needle='';break
  case 'list':case 'grid':style=a;break
  case 'find':showFind=!showFind;needle='';render();$('#query')?.focus();return
  case 'new':case 'card':case 'ref':case 'edit':case 'newRef':case 'editRef':case 'export':case 'method':case 'saveInfo':case 'how':case 'rename':case 'connect':case 'sourceEdit':case 'attach':return openPanel(a,id)
  case 'note':return openPanel('note',...id.split(':'))
  case 'editnote':return openPanel('note',n.id,n.key)
  case 'jump':if(n.id==='book')return openPanel('note',n.id,n.key)
   return openPanel(card(n.id)?'card':'ref',n.id,card(n.id)&&n.f!=='general'?'beat-'+n.f:'')
  case 'resolve':change(()=>n.done=!n.done,n.done?'Reopened':'Resolved');return redraw()
  case 'rel':if(view==='threads')return openPanel('connect',id)
   return openPanel('card',id,'rel')
  case 'cite':return openPanel('card',id,'cite')
  case 'showNotes':return openPanel('card',id,'cardnotes')
  case 'focus':focusId=id;return paint()
  case 'step':stack.pop();return openPanel('card',id)
  case 'back':return back()
  case 'close':return closeAll()
  case 'cut':change(()=>toggleId(book.cut,id,!cut(id)),cut(id)?'Restored to '+parts[c.part]:'Moved to cut cards');return closeAll()
  case 'move':return move(pop.dataset.card,id)
  case 'undo':case 'redo':return travel(a==='undo')
  case 'retry':return write()
  case 'reload':return location.reload()
  case 'resetDraft':{
   if(confirm('Replace this local copy, including notes, with the published draft? Undo is available until you reload.')){
    closeAll()
    change(()=>{book=JSON.parse(JSON.stringify(initial))},'Loaded published draft')
    switchView('board')
   }
   return
  }
  case 'download':return download(id)
  case 'changes':return openPanel('changes')
  case 'copyChanges':return awaitCopy($('#summary'))
  case 'import':return $('#file').click()
  case 'copy':{
   const t=noteText(book.notes.filter(n=>n.done===(noteMode==='Resolved')))
   if(!t)return notify('No notes to copy')
   if(!navigator.clipboard)return openPanel('changes')
   return navigator.clipboard.writeText(t).then(()=>notify('Copied notes'),()=>openPanel('changes'))
  }
  default:return
 }
 render()
})
document.addEventListener('input',e=>{if(e.target.id==='query'){needle=e.target.value;paint()}})
document.addEventListener('change',e=>{
 const v=e.target.value
 if(e.target.id==='kind'){kind=v;paint()}
 if(e.target.id==='marked'){marked=v;paint()}
 if(e.target.id==='readstatus')change(()=>{book.reading[stack.at(-1).id]=v==='Unmarked'?'':v})
})
drawer.addEventListener('cancel',e=>{e.preventDefault();if(!pop.hidden)pop.hidden=true;else back()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!drawer.open)pop.hidden=true
 if(e.target.matches('input,textarea,select'))return
 if(!drawer.open&&e.key==='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();travel(!e.shiftKey)}
 if(stack.at(-1)?.type==='card'&&['ArrowLeft','ArrowRight'].includes(e.key))$$('[data-do=step]')[e.key==='ArrowLeft'?0:1]?.click()
})
main.addEventListener('dragstart',e=>{
 let row=e.target.closest('[data-card]');if(!row||mode==='cut')return
 dragId=row.dataset.card;e.dataTransfer.setData('text/plain',dragId);row.classList.add('lifting')
})
function dragEnd(){$$('.dest,.lifting').forEach(z=>z.classList.remove('dest','lifting'));dragId=null}
main.addEventListener('dragover',e=>{
 if(!dragId)return
 e.preventDefault();let to=e.target.closest('[data-card]')
 $$('.dest').forEach(z=>z.classList.remove('dest'));if(to)to.classList.add('dest')
})
main.addEventListener('drop',e=>{if(!dragId)return;e.preventDefault();let to=e.target.closest('[data-card]');if(to)move(dragId,to.dataset.card);dragEnd()})
main.addEventListener('dragend',dragEnd)
document.addEventListener('scroll',()=>pop.hidden=true,true)
async function load(){
 if(location.hostname==='mino.mobi'||location.hostname==='www.mino.mobi'){
  location.replace('https://folio.mino.mobi/')
  return
 }
 const q=await fetch('./book.json',{credentials:'omit'}),data=await q.json()
 if(!q.ok)throw Error()
 if(!valid(data))throw Error('Bad edition')
 initial=data
 let local
 try{local=localCopy()}catch{err=true}
 book=local?.book||JSON.parse(JSON.stringify(initial));rev=local?.rev||0
 $('[data-do=undo]').innerHTML=icon('undo',18);$('[data-do=redo]').innerHTML=icon('redo',18)
 $('[data-do=export]').innerHTML=icon('download',17)+' Export '+icon('down',13)
 render()
}
load().catch(()=>main.innerHTML=empty('Couldn’t open the board','Check the connection and reload this page.',btn('reload','Retry','','outline')))
window.addEventListener('storage',e=>{
 if(!book||e.key!==key||dirty)return
 try{
  const data=localCopy()
  if(data && data.rev>rev&&!stack.length){
   rev=data.rev;book=data.book;undo=[];redo=[];render();notify('Loaded changes from another tab')
  }
 }catch{}
})
