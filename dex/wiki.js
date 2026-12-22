const $=s=>document.querySelector(s)
const svg={
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.01M16 16h.01M12 12h.01M8 16h.01M16 8h.01"/>',
 bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 git:'<circle cx="12" cy="12" r="5"/><path d="M2 12h5m10 0h5"/>',
 chat:'<path d="M21 11.5a9 9 0 0 1-13.5 8L2 21l1.5-5.5A9 9 0 1 1 21 11.5Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
 sort:'<path d="M4 6h16M4 12h11M4 18h6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
 heart:'<path d="M12 21 4 13C-3 5 7 0 12 7 17 0 27 5 20 13Z"/>',
 link:'<path d="m9 15 6-6M8 9l-4 4a5 5 0 0 0 7 7l4-4M16 15l4-4a5 5 0 0 0-7-7l-4 4"/>'
}
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+svg[n]+'</svg>'
const e=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const enc=encodeURIComponent,n=x=>x.toLocaleString('en-US')
const format=(s,long=false)=>new Date(s+'T00:00:00Z').toLocaleDateString('en-US',{month:long?'long':'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const dt=s=>'<time datetime="'+s+'">'+format(s)+'</time>'
const repo='https://github.com/minormobius/agent01', revision='4a10c71b6e06ba77a5b63ea931faef5440cefade'
const external=(url,txt,cl='')=>'<a class="'+cl+'" target="_blank" rel="noopener noreferrer" href="'+e(url)+'">'+txt+'</a>'
const navs={'':'Index',timeline:'Timeline',subjects:'Subjects',commits:'Commits',social:'Social'}
const main=$('main')
let sites,logs,posts,byID,subjects,months,route,key,params,view='grid',saved=new Set(),pageSize=24,num=24
try{saved=new Set(JSON.parse(localStorage.saved||'[]'));view=localStorage.layout||view}catch{}
function init(data){
 ;({sites,logs,posts}=data)
 byID=new Map(sites.map(a=>[a.id,a]))
 subjects=[...new Set(sites.map(a=>a.subject))].sort()
 months=[...new Set(sites.concat(logs,posts).map(a=>a.date.slice(0,7)))].sort().reverse()
 for(let a of sites){
  a.posts=[];a.commits=[]
  a.query=[a.name,a.id,a.info,a.subject,a.kind,a.group,a.intro,...a.more,...a.tags].join(' ').toLowerCase()
 }
 for(let [arr,field] of [[posts,'posts'],[logs,'commits']])for(let entry of arr)for(let id of entry.sites)byID.get(id)?.[field].push(entry)
 window.addEventListener('hashchange',render)
 render()
}
const palette={
 'Bluesky':['e5f1ff','215ea0'],'Science':['eee9fd','6942a4'],'Literature':['fcebd7','934718'],'Art & sound':['ffe4ed','a12f5c'],'Generative':['d9f4f0','08675f'],'Simulation':['e1f2dc','326934'],'Meta':['f9eacb','795319'],'Games':['ffe8dd','99381c'],'Site Factory':['e7ebf4','454e77'],'Mathematics':['e8e9ff','43479a'],'Tools':['e4edf2','345569'],'Space habitats':['ebe4f6','604485'],'Learning':['ffead2','824419']}
const pill=sub=>'<a class="pill" href="#/?subject='+enc(sub)+'" style="--tint:#'+palette[sub][0]+';--tone:#'+palette[sub][1]+'">'+e(sub)+'</a>'
const article=a=>'#/site/'+enc(a.id)
const art=i=>'<div aria-hidden="true" class="art" style="background-image:url(art/'+(i<12?'scenes':'places')+'.webp);--x:'+(i%2?90.6:9.4)+'%;--y:'+(.65+Math.floor(i%12/2)*19.74)+'%"></div>'
const save=(a,big=false)=>'<button class="save '+(big?'btn':'')+'" aria-pressed="'+saved.has(a.id)+'" data-save="'+e(a.id)+'" title="'+(saved.has(a.id)?'Remove bookmark':'Bookmark article')+'" aria-label="Bookmark '+e(a.name)+'">'+ico('bookmark')+(big?(saved.has(a.id)?'Saved':'Save'):'')+'</button>'
const card=a=>'<article class="card">'+art(a.art)+'<div class="cardbody"><div class="rowtitle"><h3><a href="'+article(a)+'">'+e(a.name)+'</a></h3>'+save(a)+'</div><p>'+e(a.intro)+'</p><div class="cardfoot">'+pill(a.subject)+dt(a.date)+'</div></div></article>'
const search=(hint='Search sites, subjects, and more…')=>'<label class="search">'+ico('search')+'<input id="query" type="search" autocomplete="off" spellcheck="false" placeholder="'+hint+'" aria-label="'+hint+'" value="'+e(params.get('q'))+'"><kbd>/</kbd></label>'
const hero=()=>`<section class="hero"><div class="wrap heroIn"><h1>The <em>mino.mobi</em> wiki<span>.</span></h1><div class="stats"><a href="#/timeline">${ico('book')} <b>${n(sites.length)}</b> articles</a><i></i><a href="#/commits">${ico('git')} <b>${n(logs.length)}</b> commits</a><i></i><a href="#/social">${ico('chat')} <b>${n(posts.length)}</b> posts</a></div>${search()}</div></section>`
const opts=(key,arr,icon='filter')=>'<label class="select">'+ico(icon)+'<select aria-label="'+key+'" data-key="'+key+'">'+arr.map(([v,title])=>'<option value="'+e(v)+'" '+(params.get(key)===v?'selected':'')+'>'+e(title)+'</option>').join('')+'</select>'+ico('down')+'</label>'
const subj=()=>opts('subject',[['','All subjects'],...subjects.map(s=>[s,s])])
const sort=()=>opts('sort',[['','Featured'],['new','Newest first'],['old','Oldest first'],['az','A to Z'],['commits','Most commits'],['posts','Most posts']],'sort')
const layout=()=>'<div class="view">'+['grid','list'].map(m=>'<button aria-label="'+m+' view" aria-pressed="'+(m===view)+'" class="'+(m===view?'on':'')+'" data-view="'+m+'">'+ico(m)+'</button>').join('')+'</div>'
function heading(title,desc,extra=''){return '<div class="pageHead"><h1>'+title+'</h1><p>'+desc+'</p>'+extra+'</div>'}
function render(){
 const [base,q='']=location.hash.slice(2).split('?')
 ;[route,key]=base.split('/')
 params=new URLSearchParams(q);num=+(params.get('show'))||pageSize
 $('nav').innerHTML=Object.entries(navs).map(([id,l])=>'<a href="#/'+id+'" '+(route===id?'aria-current="page"':'')+'>'+l+'</a>').join('')
 $('#tools').innerHTML='<button data-random class="btn">'+ico('dice')+'<span>Random site</span></button><a href="#/saved" title="Saved articles" aria-label="Saved articles" '+(route==='saved'?'aria-current="page"':'')+'>'+ico('bookmark')+'</a>'
 let title=navs[route]||'Minodex'
 if(route==='site'){
  let a;try{a=byID.get(decodeURIComponent(key||''))}catch{}
  if(!a){main.innerHTML=empty('Article not found');return}
  title=a.name;main.innerHTML=articlePage(a)
 }else if(route==='subjects')main.innerHTML=subjectPage()
 else if(route==='about'){title='About';main.innerHTML=about()}
 else{
  let content='',filters='',label=''
  if(route==='saved'){title='Saved articles';content=heading(title,'Your bookmarks on this device.',search('Search saved articles…'));label='Bookmarks';filters=subj()+sort()+layout()}
  else if(route==='timeline'){
   content=heading('Timeline','Browse the collection by the month each site first appeared in the record.',search('Search the timeline…'))+'<div id="chart">'+histogram()+'</div>'
   label='Articles';filters=subj()+monthSelect()+opts('sort',[['','Newest first'],['old','Oldest first']],'sort')
  }else if(route==='commits'||route==='social'){
   const git=route==='commits'
   content=heading(git?'Commit history':'Social history',git?'Non-merge commits on the main branch of '+external(repo,'minormobius/agent01')+'.':'Public Bluesky posts by '+external('https://bsky.app/profile/minormobius.bsky.social','@minormobius.bsky.social')+' linking to the collection.',search(git?'Search messages, hashes, or sites…':'Search posts and sites…'))
   label=git?'Commits':'Posts';filters=subj()+monthSelect()+opts('sort',[['','Newest first'],['old','Oldest first'],...(!git?[['likes','Most liked']]:[])],'sort')
  }else{route='';filters=subj()+sort()+layout()}
  main.innerHTML=(route?'':hero())+'<div class="wrap">'+content+'<div class="bar"><h2><span id="label">'+label+'</span><span class="count" aria-live="polite"></span></h2><div class="filters">'+filters+'</div></div><div id="results"></div></div>'
  update()
 }
 document.title=title==='Minodex'||!route?'Minodex — The mino.mobi wiki':title+' · Minodex'
 if(params.get('focus'))document.getElementById(params.get('focus'))?.scrollIntoView()
 else if(!history.state?.scroll)scrollTo(0,0)
 else scrollTo(0,history.state.scroll)
}
const monthName=m=>new Date(m+'-01T00:00:00Z').toLocaleString('en-US',{timeZone:'UTC',month:'long',year:'numeric'})
const monthSelect=()=>opts('month',[['','All months'],...months.filter(m=>(route==='timeline'?sites:route==='social'?posts:logs).some(a=>a.date.startsWith(m))).map(m=>[m,monthName(m)])],'book')
function histogram(){
 let all=months.filter(m=>sites.some(a=>a.date.startsWith(m))).reverse()
 let counts=all.map(m=>sites.filter(a=>a.date.startsWith(m)&&(!params.get('subject')||params.get('subject')===a.subject)).length)
 let max=Math.max(...counts,1)
 return '<div class="histogram" aria-label="Articles per month">'+all.map((m,i)=>'<button data-month="'+m+'" aria-label="'+monthName(m)+', '+counts[i]+' articles" aria-pressed="'+(params.get('month')===m)+'"><b>'+counts[i]+'</b><i style="height:'+Math.max(3,counts[i]*75/max)+'px"></i><span>'+monthName(m).slice(0,3)+'</span></button>').join('')+'</div>'
}
const empty=msg=>'<div class="empty"><h2>'+msg+'</h2><p>Try another search or explore the full index.</p><a class="btn" href="#/">All sites</a></div>'
const compare={az:(a,b)=>a.name.localeCompare(b.name),new:(a,b)=>b.date.localeCompare(a.date),old:(a,b)=>a.date.localeCompare(b.date),commits:(a,b)=>b.commits.length-a.commits.length,posts:(a,b)=>b.posts.length-a.posts.length,likes:(a,b)=>b.likes-a.likes}
function update(){
 let term=(params.get('q')||'').toLowerCase().trim(),sub=params.get('subject'),order=params.get('sort'),month=params.get('month')
 let match=s=>term.split(/\s+/).every(word=>s.includes(word))
 let git=route==='commits', stream=git||route==='social',timeline=route==='timeline'
 let result=(git?logs:route==='social'?posts:sites).filter(a=>{
  if(month&&!a.date.startsWith(month))return false
  if(stream)return (!sub||a.sites.some(id=>byID.get(id)?.subject===sub))&&(!term||match([a.text,a.hash,...a.sites.map(id=>id+' '+byID.get(id)?.name)].join(' ').toLowerCase()))
  return (!sub||sub===a.subject)&&match(a.query)&&(route!=='saved'||saved.has(a.id))
 })
 if(!route)$('#label').textContent=term?'Search results':sub||'All sites'
 if(timeline)$('#chart').innerHTML=histogram()
 if(timeline&&!order)order='new'
 if(compare[order])result.sort(compare[order])
 $('.count').textContent=n(result.length)
 let out=result.slice(0,num), html=''
 if(!out.length)html=empty(route==='saved'&&!saved.size?'No saved articles yet':'No matches')
 else if(stream)html='<div class="events">'+out.map(eventRow).join('')+'</div>'
 else if(timeline){
  let last=''
  for(let a of out){
   let m=a.date.slice(0,7)
   if(last!==m){html+='<h3 class="month">'+monthName(m)+'</h3>';last=m}
   html+='<div class="timeline">'+dt(a.date)+'<a href="'+article(a)+'">'+art(a.art)+'<div><h4>'+e(a.name)+'</h4><p>'+e(a.intro)+'</p></div></a>'+pill(a.subject)+'</div>'
  }
 }else html='<div class="grid '+(view==='list'?'list':'')+'">'+out.map(card).join('')+'</div>'
 $('#results').innerHTML=html+'<div class="end">'+(result.length>num?'<button class="btn" data-more>Show more '+ico('down')+'</button>':'')+'<span>'+n(out.length)+' of '+n(result.length)+'</span></div>'
}
function setParam(k,v){
 if(v)params.set(k,v);else params.delete(k)
 if(k!=='show'){num=pageSize;params.delete('show')}
 history.replaceState(null,'','#/'+route+(params.size?'?'+params:''))
 update()
}
document.addEventListener('input',ev=>{if(ev.target.id==='query')setParam('q',ev.target.value)})
document.addEventListener('change',ev=>{if(ev.target.dataset.key)setParam(ev.target.dataset.key,ev.target.value)})
document.addEventListener('keydown',ev=>{
 if(ev.key==='/'&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!ev.target.matches('input,select')){
  ev.preventDefault()
  if(!$('#query')){location.hash='#/';window.addEventListener('hashchange',()=>$('#query')?.focus(),{once:true})}
  else $('#query').focus()
 }
})
document.addEventListener('click',ev=>{
 let a=ev.target.closest('a'),b=ev.target.closest('button')
 if(a&&a.hash&&a.getAttribute('href')?.startsWith('#/')){
  history.replaceState({scroll:scrollY},'')
  if(a.hash===location.hash)scrollTo(0,0)
 }
 if(!b)return
 let d=b.dataset
 if('random' in d){history.replaceState({scroll:scrollY},'');let list=sites.filter(a=>a.id!==decodeURIComponent(key||''));location.hash=article(list[Math.floor(Math.random()*list.length)])}
 if(d.month){let m=params.get('month')===d.month?'':d.month;$('[data-key=month]').value=m;setParam('month',m)}
 if('top' in d)scrollTo(0,0)
 if('more' in d){num+=route==='commits'?60:24;setParam('show',String(num))}
 if(d.view){view=d.view;try{localStorage.layout=view}catch{};$('.view').outerHTML=layout();update()}
 if(d.save){
  if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save)
  try{localStorage.saved=JSON.stringify([...saved])}catch{}
  if(route==='saved')update()
  else b.outerHTML=save(byID.get(d.save),b.classList.contains('btn'))
 }
})
function eventRow(row){
 let git=!!row.hash
 let url=git?repo+'/commit/'+row.hash:row.url
 let articles=row.sites.map(id=>byID.get(id)).filter(Boolean)
 let links=articles.map(a=>'<a title="'+e(a.id)+'" href="'+article(a)+'">'+e(a.name)+'</a>')
 return '<div class="event"><div class="heading">'+external(url,git?ico('git')+'<code>'+row.hash.slice(0,8)+'</code>':ico('chat')+' Bluesky','flex')+dt(row.date)+'</div><p>'+e(row.text)+'</p>'+
 (git?'':'<div class="meta">'+n(row.likes)+' likes · '+n(row.reposts)+' reposts · '+n(row.replies)+' replies · '+n(row.quotes)+' quotes</div>')+
 (links.length?'<div class="references">'+links.slice(0,5).join('')+(links.length>5?'<details><summary>'+n(links.length-5)+' more</summary>'+links.slice(5).join(' ')+'</details>':'')+'</div>':'')+'</div>'
}
const topics={
 'Bluesky':'Feeds, network maps and tools for reading the social web.',
 'Science':'Biology, physics and experiments in four dimensions.',
 'Literature':'Medieval tales, translation, reading and storytelling.',
 'Art & sound':'Photography, synthesis, visual art and music.',
 'Generative':'Organisms, worlds and stories grown from seeds.',
 'Simulation':'Interactive models of motion, matter and space.',
 'Games':'Cards, strategy, drawing challenges and arcade games.',
 'Mathematics':'Proofs, geometry and open questions made visual.',
 'Space habitats':'Life and engineering inside an O’Neill cylinder.',
 'Tools':'Practical workbenches, finance and collaboration.',
 'Learning':'Courses, demonstrations and interactive explainers.',
 'Meta':'The sites that build, study and organize the collection.',
 'Site Factory':'Sites built in response to requests on Bluesky.'}
function subjectPage(){
 return '<div class="wrap">'+heading('Subjects','Explore the collection by theme.')+'<div class="grid subjects">'+Object.entries(topics).map(([s,desc])=>{
 let items=sites.filter(a=>a.subject===s)
 return '<a class="subject" href="#/?subject='+enc(s)+'">'+art(items[0].art)+'<div class="cardbody"><h3>'+e(s)+'</h3><p>'+desc+'</p><b>'+items.length+' articles</b></div></a>'
 }).join('')+'</div></div>'
}
function articlePage(a){
 const c=a.commits,p=a.posts
 const linked=a.links.map(id=>byID.get(id)).filter(Boolean),incoming=sites.filter(b=>b.links.includes(a.id))
 const indexLinks=(label,list)=>list.length?'<details class="see"><summary>'+label+' ('+list.length+')</summary><div class="references">'+list.map(b=>'<a href="'+article(b)+'" title="'+e(b.id)+'">'+e(b.name)+'</a>').join('')+'</div></details>':''
 const peers=sites.filter(b=>b!==a&&(a.group&&a.group===b.group||a.subject===b.subject))
 const score=b=>(a.links.includes(b.id)?3:0)+(b.links.includes(a.id)?3:0)+(b.group&&a.group===b.group?4:0)+(b.id.startsWith(a.id+'/')||a.id.startsWith(b.id+'/')?6:0)+b.tags.filter(t=>a.tags.includes(t)).length+(b.subject===a.subject?2:0)
 peers.sort((x,y)=>score(y)-score(x))
 const anchor=(tab,label)=>'<a href="'+article(a)+'?focus='+tab+'">'+label+'</a>'
 const relative=b=>'<a class="peer" href="'+article(b)+'">'+art(b.art)+'<span>'+e(b.name)+'<small>'+e(b.id)+'</small></span></a>'
 const first=c.at(-1),last=c[0],earliest=p.at(-1)
 const many=(arr,limit)=>arr.slice(0,limit).map(eventRow).join('')+(arr.length>limit?'<details><summary>Show '+n(arr.length-limit)+' more</summary>'+arr.slice(limit).map(eventRow).join('')+'</details>':'')
 const source=a.path?repo+(a.path.endsWith('.html')?'/blob/':'/tree/')+revision+'/'+a.path:null
 const facts=[['Subject',pill(a.subject)],['First recorded',dt(a.date)],['Commits',anchor('history',n(c.length))],['Social posts',anchor('social',n(p.length))]]
 if(a.tags.length)facts.push(['Technology',e(a.tags.join(', '))])
 if(a.info&&a.info.toLowerCase()!==a.name.toLowerCase()&&a.info.length<120)facts.push(['Page title',e(a.info)])
 const story=c.length>1?'The '+n(c.length)+' commits linked to this project span '+new Set(c.map(l=>l.date)).size+' active '+(first.date===last.date?'day':'days')+'. '+(first.date===last.date?'All were recorded on '+format(first.date,true)+'.':'The earliest change in this path dates to '+format(first.date,true)+', and the latest to '+format(last.date,true)+'.'):first?'The main branch records one change at this path, on '+format(first.date,true)+'.':'No commits were matched to this site’s path in the main branch.'
 const historical=a.scene?.first_post&&a.scene.first_post.startsWith('2026')&&a.scene.crowd!=null&&a.scene.first_post_url
 return `<div class="wrap detail">
 <div class="trail"><a href="#/">Index</a>${ico('right')}<a href="#/?subject=${enc(a.subject)}">${e(a.subject)}</a></div>
 <div class="columns">
 <article>
 <div class="heading"><h1>${e(a.name)}</h1>${save(a,true)}</div>
 <p class="lead">${e(a.intro)}</p>
 <div class="compactFacts">${pill(a.subject)}${dt(a.date)}<span>${c.length} commits</span><span>${p.length} posts</span></div>
 <div class="toc">${anchor('history','Development')}${anchor('social','Social history')}${anchor('related','See also')}${anchor('sources','Sources')}</div>
 ${a.more.map(x=>'<p>'+e(x)+'</p>').join('')}
 ${a.pages.length?'<details><summary>Inside this site ('+a.pages.length+')</summary><div class="references">'+a.pages.map(([l,u])=>external(u,e(l))).join('')+'</div></details>':''}
 <section id="history"><h2>Development</h2><p>${story}</p>
 ${c.length>3?'<p>The earliest linked commit is '+external(repo+'/commit/'+first.hash,'“'+e(first.text)+'”')+'.</p>':''}
 <div class="events">${many(c,3)}</div></section>
 <section id="social"><h2>Social history</h2>
 <p>${earliest?(p.length===1?'The only matched post appeared on ':'The first of '+n(p.length)+' matched posts appeared on ')+format(earliest.date,true)+'. '+(p.length>1?'Together they received '+n(p.reduce((s,r)=>s+r.likes,0))+' likes and '+n(p.reduce((s,r)=>s+r.replies,0))+' replies in the December snapshot.':''):'The Bluesky archive contains no direct matches for this address.'}</p>
 ${historical?'<p class="asideNote">'+external('https://judge.mino.mobi/scene/','Judgment')+' measured '+external(a.scene.first_post_url,'its first matched post')+' at <strong>'+a.scene.crowd+'×</strong> the author’s median likes for that month. Its matching method also considers site names.</p>':''}
 <div class="events">${many(p,3)}</div></section>
 <section id="related"><h2>See also</h2><div class="peers">${peers.slice(0,6).map(relative).join('')}</div>${indexLinks('Links from this site',linked)}${indexLinks('Sites linking here',incoming)}</section>
 <section id="sources"><h2>Sources</h2><ul>
 ${source?'<li>'+external(source,'Project files at '+e(a.path))+'</li>':''}
 ${!a.extra?'<li>'+external(repo+'/blob/'+revision+'/rethink/data.js','mino.mobi catalogue and site map')+'</li>':''}
 ${a.scene?'<li>'+external('https://judge.mino.mobi/scene/','Judgment · The scene as judge')+'</li>':''}
 ${earliest?'<li>'+external(earliest.url,'Earliest matched Bluesky post')+'</li>':''}
 <li><a href="#/about">How Minodex dates and connects sites</a></li></ul></section>
 </article>
 <aside class="panel">${art(a.art)}<div class="info"><h3>${e(a.name)}</h3><small>${e(a.id)}</small>
 ${a.url?external(a.url,ico('globe')+' Visit site','btn go'):'<p>Historical address</p>'}
 <dl>${facts.map(([key,val])=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>').join('')}</dl>
 <div class="dateline">${a.inferred?(first?'Dated by first matching commit.':'Dated by first matched post.'):'Date from the site catalogue.'} ${c.length?'Commit counts include subdirectories.':''}</div>
 </div></aside></div></div>`
}
function about(){
 return `<article class="wrap prose">${heading('About Minodex','A field guide to the websites of mino.mobi.')}
 <h2>What’s included</h2><p>This edition follows the December 21, 2026 snapshot of ${external(repo+'/tree/'+revision,'minormobius/agent01')}. It includes all 555 entries in the ${external(repo+'/blob/'+revision+'/rethink/data.js','Rethink inventory')}, including projects folded into other sites, and 124 sites from ${external('https://minomobi.com','the site factory')}. Additional articles cover individual experiments, historical addresses and companion pages found in the repository and in Judgment. Chapters, snapshots and individual poll links can live under a parent article.</p>
 <p>Article descriptions draw on the catalogue, page metadata and development records. Entries range from short references to longer articles. The subjects and pixel illustrations are editorial. The artwork is original to this wiki and represents themes shared by many projects. The links in “See also” include related subjects. The two link lists below them come from anchors in the original HTML, so dynamically generated links can be missing. Historical addresses may have moved or stopped responding.</p>
 <h2>Reading the timeline</h2><p>The main date is the first commit date recorded by the catalogue. If that’s missing, Minodex uses the earliest matching main-branch commit, then the earliest matched post. A public mention can predate a merge. “First recorded” is an index date, and actual launches can differ.</p>
 <h2>Commit history</h2><p>Each record links to the original Git commit. The index contains ${n(logs.length)} non-merge commits reachable from the snapshot, including maintenance and automated updates. A commit can touch several sites. Article counts follow source paths including subdirectories and some known historical names. Shared directories, moves and squashed changes can obscure individual histories. A shared commit is counted only once on the main Commits page.</p>
 <h2>Social history</h2><p>The ${posts.length} public posts from ${external('https://bsky.app/profile/minormobius.bsky.social','@minormobius.bsky.social')} span February 20 to December 21, 2026. They were matched using links, embedded cards, domain mentions and site factory requests. Deep links can appear under the nearest parent site. Counts were captured on December 22. This record excludes deleted posts and mentions identifiable only by a screenshot or a name.</p>
 <p>${external('https://judge.mino.mobi/scene/','Judgment’s Scene')} supplied addresses, moves and a separate measure of first-post reception. Its December 1 snapshot also uses name matches. Its comparison divides likes on the first matched post by median likes on other top-level posts that month. These matches can differ from the directly linked posts above.</p>
 <h2>Using the wiki</h2><p>Press <kbd>/</kbd> to search. Search results, subject filters and articles have shareable addresses. Saved articles and the grid or list preference stay in this browser. This is a read-only edition. ${external('archive.json','Download the archive data')}.</p></article>`
}
fetch('archive.json').then(r=>r.json()).then(init).catch(err=>{console.error(err);main.innerHTML='<div class="empty">The archive couldn’t open. <button onclick="location.reload()">Try again</button></div>'})
