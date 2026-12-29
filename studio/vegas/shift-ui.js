import {stages,chapters} from './shift-engine.js'
import {slot,Conflict} from './shift-store.js'
import {releasePointers} from './input.js'
export const $=id=>document.getElementById(id)
export const number=n=>String(n).padStart(2,'0')
const ink={June:'#ff82b0',Vale:'#e1b2ff',Nova:'#68f9ee'}
const hair={
 June:'M12 82Q9 51 13 37C7 14 39 -3 65 10Q84 15 87 46L92 83L70 72L74 38Q46 44 32 25L26 62L36 75Z',
 Nova:'M16 54Q6 15 41 12L81 3L74 18L92 13Q83 36 57 38L68 26L29 43L26 61Z',
 Vale:'M20 56Q7 29 21 16C34 4 75 7 84 19L78 54L70 29L30 28L27 53Z'
}
export function portrait(who){
 const c=ink[who]
 return `<svg class="portrait" viewBox="0 0 100 100" aria-hidden="true">
 <path fill="${c}" d="M0 100Q1 81 39 75V63H61V75Q99 81 100 100Z"/>
 <path fill="#27192f" d="M30 74L50 91 70 74 80 100H20Z"/>
 <path fill="#f9be98" d="M24 34Q49 1 75 32L73 56Q52 98 29 60Z"/>
 <path fill="#b26769" d="M51 24L76 31 73 56 61 73 50 78 50 64 57 58 51 57Z"/>
 <path fill="#27192f" d="M30 43L45 44 44 48 34 47ZM57 44L68 42 65 47 57 48ZM41 62H59L49 66Z"/>
 <path fill="${c}" stroke="#291731" stroke-width="2" d="${hair[who]}"/>
 ${who==='June'?'<path fill="#ffe296" d="M25 46l5 11-5 12-5-12zM72 46l5 11-5 12-5-12z"/>':who==='Nova'?'<path fill="#18172c" stroke="#68f9ee" stroke-width="2" d="M24 42H76L69 54H33Z"/><path stroke="#68f9ee" stroke-width="2" d="M32 45H69"/>':'<path fill="#27192f" d="M30 60L49 69 70 58 62 75 50 80 38 75Z"/><path fill="none" stroke="#231632" stroke-width="3" d="M29 41H46V51H29ZM54 41H71V51H54Z"/>'}
 </svg>`
}
export const title=s=>chapters[stages[s.step][0]-1]
export function summary(s){
 return `<div class="manifest"><span>Lap <b>${s.lap}</b></span><span>${s.cargo||'Empty hands'}</span><span class="attention">Heat <b>${'◆'.repeat(s.heat)+'◇'.repeat(2-s.heat)}</b></span></div>`
}
export function line(who,text){
 return `<div class="dispatch"><div style="--speaker:${ink[who]}">${portrait(who)}<strong>${who}</strong></div><p>${text}</p></div>`
}
export function record(s){
 return `<div class="punch">${chapters.slice(0,8).map((name,i)=>`<i class="${s.paid||i<stages[s.step][0]-1?'hit':i===stages[s.step][0]-1?'now':''}">${number(i+1)}</i>`).join('')}</div>`
}
export function actions(parent,list){
 const group=document.createElement('div')
 group.className='shiftChoices'
 for(const [label,fn,kind,id] of list){
  if(!label)continue
  const b=document.createElement('button')
  b.textContent=label;b.className=kind||''
  if(id)b.id=id
  b.onclick=fn;group.append(b)
 }
 parent.append(group)
}
export function dialog(){
 let book=$('casebook')
 if(!book){book=document.createElement('dialog');book.id='casebook';document.body.append(book)}
 return book
}
export function card(tag,heading,content,buttons,dismiss=true){
 const d=dialog()
 releasePointers()
 d.innerHTML=`<div class="caseInner"><div class="ticker">${tag}</div><h2>${heading}</h2>${content}</div>`
 actions(d.firstChild,buttons)
 d.oncancel=e=>{if(!dismiss)e.preventDefault()}
 if(!d.open)d.showModal()
 d.scrollTop=0
}
export const close=()=>dialog().close()
export const menu=()=>location.href='shift.html'
export function failure(err){
 const stale=err instanceof Conflict
 card('Double Entry',stale?'Newer checkpoint':'Can’t save here',`<p>${stale?'Another tab moved this shift forward. Resume the latest checkpoint.':'Allow storage for this site to play the campaign. Free Roam is always available.'}</p>`,[['Shift menu',menu],['Free Roam',()=>location.href='./']],false)
}
export async function openShift(page){
 const args=new URLSearchParams(location.search)
 if(args.get('shift')!=='play')return null
 document.body.classList.add('onShift',page+'Shift')
 let db
 const leave=url=>{location.replace(url);return new Promise(()=>{})}
 try{db=await slot(args.has('replay'))}catch(e){failure(e);return new Promise(()=>{})}
 if(!db.state)return leave('shift.html')
 const expected=new URL(db.url(),location.href)
 if(stages[db.state.step][1]!==page||['heist','hotel','risk','lap','act'].some(k=>expected.searchParams.get(k)!==args.get(k)))return leave(expected.href)
 const replay=args.has('replay')
 let busy=false
 const chip=document.createElement('button')
 chip.id='shiftChip';document.body.append(chip)
 const hud=document.createElement('button')
 hud.id='shiftAction';hud.hidden=true;document.body.append(hud)
 const c={db,chip,hud,replay,get state(){return db.state},get busy(){return busy},
  async write(data,step=db.state.step){
   const evt={...data,id:crypto.randomUUID(),step}
   try{return await db.send(evt)}catch(e){failure(e);throw e}
  },
  async finish(event){
   if(busy)return
   busy=true
   const before=db.state.step
   try{
    const updated=await c.write(event)
    if(updated.step===before){busy=false;return}
    c.next()
   }catch{busy=false}
  },
  next(){location.replace(db.url())},
  objective(text,detail){
   if(chip.firstChild?.textContent!==text||chip.lastChild?.textContent!==detail){
    chip.replaceChildren(document.createElement('b'),document.createElement('span'))
    chip.firstChild.textContent=text;chip.lastChild.textContent=detail
   }
  },
  action(label,fn){
   hud.hidden=!label
   if(label&&hud.textContent!==label)hud.textContent=label
   hud.onclick=fn
  },
  book(extra=[],content=''){
   const s=db.state,[n,,name,who,msg]=stages[s.step]
   card((replay?'Rehearsal':'Double Entry')+' &nbsp;/&nbsp; '+number(n)+' · '+title(s),name,
    record(s)+summary(s)+line(who,msg)+content+
    `<details><summary>Evidence &amp; radio log</summary><p>${s.evidence.join(' · ')||'No evidence yet'}</p>
    <p>${s.rewards.join(' · ')}</p>${s.log.slice().reverse().map(v=>'<p>'+number(v.job)+' / '+v.entry+'</p>').join('')}</details>`,
    [...extra,['Resume',close,'mainAction'],['Shift menu',menu]])
  }}
 chip.onclick=()=>c.book()
 c.objective(stages[db.state.step][2],'Job '+number(stages[db.state.step][0])+' · Casebook')
 addEventListener('pageshow',async e=>{if(e.persisted&&(await db.latest())?.revision!==db.state.revision)location.replace('shift.html')})
 return c
}
