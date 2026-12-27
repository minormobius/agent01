import {choices,step,deal,active,committed,count,natural,finished,sum,spots,spin,wheel,shade} from './casino-rules.js'
const faces=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
const suits=['♣','♦','♥','♠']
const ranks=['clubs','diamonds','hearts','spades']
const names=['Ezra','You','Lina']
const chipColor={5:'#bc2f48',25:'#108964',100:'#29283e',500:'#8042a8'}
const chip=(n,kind='span')=>'<'+kind+' class="chip" style="--ink:'+chipColor[n]+'" '+(kind==='button'?'data-chip="'+n+'" aria-label="$'+n+' chip"':'')+'><i>'+n+'</i></'+kind+'>'
const button=(id,title,cls='glass',disabled=false)=>'<button data-action="'+id+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
const signed=(v,money)=>(v<0?'−':v>0?'+':'')+money(Math.abs(v))
function card(c,animate){
 const s=Math.floor(c/13),symbol=suits[s],value=faces[c%13]
 const corner='<b>'+value+'<i>'+symbol+'</i></b>'
 const img=c===null?'<em>✦</em>':corner+'<strong>'+symbol+'</strong>'+corner
 return '<span class="card '+(c===null?'back':s===1||s===2?'red':'')+(animate?' send':'')+'" aria-label="'+(c===null?'Face down':value+' of '+ranks[s])+'">'+img+'</span>'
}
const labels={hit:'Hit',stand:'Stand',double:'Double',split:'Split',insure:'Insurance',decline:'No thanks'}
const TAU=Math.PI*2,sector=TAU/37
const inks={black:'#191825',red:'#c33145',green:'#027d57'}
// The rotor is cached. Separate angular positions keep the ball and wheel
// independent until the ball drops into the drawn pocket.
function rouletteWheel(canvas){
 const g=canvas.getContext('2d')
 const rotor=document.createElement('canvas')
 canvas.width=canvas.height=rotor.width=rotor.height=920
 const c=rotor.getContext('2d')
 c.translate(460,460);g.translate(460,460)
 function circle(ctx,r,fill,x=0,y=0){
  ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
 }
 function gradient(ctx,r,stops){
  const q=ctx.createRadialGradient(0,0,0,0,0,r)
  stops.forEach(([d,color])=>q.addColorStop(d,color))
  return q
 }
 const gold=c.createLinearGradient(-190,-200,140,230)
 ;['#c47838','#ffe1a5','#976124','#ffe8a2','#a95725'].forEach((s,i)=>gold.addColorStop(i/4,s))
 circle(c,458,gradient(c,458,[[0,'#372119'],[.63,'#592712'],[.77,'#100e0e'],[.8,'#c7934d'],[.81,'#321817'],[.85,'#502323'],[.86,'#fdc875'],[.869,'#733412'],[.91,'#38142a'],[.96,'#9b4723'],[.98,'#f9ba62'],[.988,'#fbe3a1'],[1,'#603117']]))
 circle(c,359,gold)
 for(let i=0;i<37;i++){
  const n=wheel[i]
  c.save();c.rotate(i*sector)
  c.beginPath();c.moveTo(0,0);c.arc(0,0,353,-Math.PI/2-sector/2,-Math.PI/2+sector/2);c.closePath()
  c.fillStyle=inks[shade(n)];c.fill()
  c.strokeStyle='#ffd385';c.lineWidth=2;c.stroke()
  c.fillStyle='#fff5e0';c.font='bold 33px Georgia,serif';c.textAlign='center';c.fillText(String(n),0,-310)
  c.rotate(sector/2);c.fillStyle=gold;c.fillRect(-3,-287,6,63)
  c.restore()
 }
 for(const a of [293,222,211,196]){
  c.beginPath();c.arc(0,0,a,0,TAU);c.lineWidth=a===222?9:4;c.strokeStyle=gold;c.stroke()
 }
 circle(c,215,gradient(c,216,[[0,'#3e2716'],[.19,'#ae542d'],[.45,'#893b1b'],[.57,'#622213'],[.88,'#3e1513'],[.94,'#231420'],[1,'#8b5b25']]))
 for(const a of [203,192,174,86,64]){
  c.beginPath();c.arc(0,0,a,0,TAU);c.lineWidth=3;c.strokeStyle=gold;c.stroke()
 }
 circle(c,67,gold);circle(c,53,'#5e2a19')
 c.shadowColor='#0e090b';c.shadowOffsetY=9;c.shadowBlur=8
 for(let i=0;i<4;i++){
  c.fillStyle=gold;c.fillRect(-9,-139,18,145);circle(c,19,gold,0,-137)
  c.rotate(TAU/4)
 }
 circle(c,46,gold);circle(c,24,'#814320');circle(c,15,'#fbd987')
 function paint(angle,phase,r){
  g.clearRect(-460,-460,920,920);g.save();g.rotate(angle);g.drawImage(rotor,-460,-460);g.restore()
  const x=r*Math.sin(phase),y=-r*Math.cos(phase)
  circle(g,20,'#12102188',x+2,y+6)
  const b=g.createRadialGradient(x-6,y-9,0,x,y,19)
  b.addColorStop(0,'#ffffff');b.addColorStop(.55,'#fff5db');b.addColorStop(1,'#ad9373')
  circle(g,18,b,x,y)
 }
 return paint
}
export function mountGame({root,table,w,save,balance,fx,notice,info,session,money,reduce}){
 const bj=table.game==='blackjack'
 let selected=5,bets=[],timeout,animation,rolling=false,alive=true,previous=[],winner=null
 const title=bj?'Blackjack':'Roulette'
 root.className=bj?'bj':'rou'
 const felt='<div class="cloth"></div>'
 const dealer='<img src="assets/croupier.svg" alt="Mia, your dealer" id="mia">'
 root.innerHTML='<div class="backdrop"></div>'+dealer+felt+
  (bj?'<div id="baize"><div id="inscription"><div>BLACKJACK</div><small>PAYS 3 TO 2</small></div><div id="cards"></div></div>':
   '<div id="layout"><section id="rotor"><canvas id="wheel" aria-label="European roulette wheel"></canvas><div id="history"></div></section><section id="board" aria-label="Roulette betting layout"></section></div>')+
  '<section id="console"><div id="status" aria-live="polite"></div><div id="buttons"></div></section>'
 const $=id=>root.querySelector('#'+id)
 const btns=$('buttons')
 const status=(msg,stake,net)=>{$('status').innerHTML='<span class="stake">Bet <b>'+money(stake)+'</b></span><strong>'+msg+'</strong>'+(net===undefined?'':'<b class="net '+(net>=0?'good':'bad')+'">'+signed(net,money)+'</b>')}
 function later(fn,t){clearTimeout(timeout);timeout=setTimeout(()=>{if(alive)fn()},reduce?18:t)}
 const pending=()=>sum(bets)
 function error(){notice(pending()>=500?'The table limit is $500':'Choose a smaller chip or undo a bet')}
 function betButtons(){
  let a=pending()
  if(w.cash<5){
   btns.innerHTML=button('reset','New play session','primary')
   return
  }
  const repeat=bj?(w.round?.seats[1][0].bet/(w.round?.seats[1][0].doubled?2:1)):sum(w.last)
  const rack=[5,25,100,500].map(n=>chip(n,'button')).join('')
  btns.innerHTML='<div class="rack">'+rack+'</div><div class="actions">'+button('undo','Undo','quiet',!a)+
   (a?button('clear','Clear','quiet'):button('repeat','Rebet','quiet',!repeat||repeat>w.cash))+
   button('start',bj?'Deal':'Spin','primary',!a)+'</div>'
  for(const b of btns.querySelectorAll('[data-chip]')){
   b.disabled=+b.dataset.chip>Math.min(500,w.cash)-a
   if(!bj)b.setAttribute('aria-pressed',+b.dataset.chip===selected)
  }
  balance(w.cash-a)
 }
 function cards(batched=false){
  const r=w.round,area=$('cards')
  if(!r){area.innerHTML='<div class="bet-circle">'+(pending()?chip(bets[bets.length-1].amount):'✦')+'</div>';return}
  const next=[]
  function hand(h,key,player,focus,hidden=false){
   const cs=h.cards
   let total='',shapes=''
   const shown=hidden?cs.slice(0,1):cs
   if(shown.length){
    const a=count(shown)
    total=hidden?a.total+' + ?':a.total>21?'Bust':natural(h)?'BJ':(a.soft&&a.total!==21?'Soft ':'')+a.total
   }
   let i=0
   for(const c of cs){
    const val=i===1&&hidden?null:c,token=key+':'+i+':'+val
    shapes+=card(val,!batched&&!previous.includes(token))
    next.push(token);i++
   }
   const amount=h.bet?money(h.bet):''
   const note=h.net!=null?h.action+' '+signed(h.net,money):h.action||''
   return '<div class="hand '+(focus?'active':'')+'"><div class="name">'+player+(total?'<b>'+total+'</b>':'')+'</div>'+
    '<div class="fan" style="--overlap:'+Math.min(.78,cs.length<4?.41:1-1.37/cs.length)+'">'+shapes+'</div>'+
    '<div class="wager">'+(note?'<span>'+note+'</span>':'')+(h.net==null?amount:'')+'</div></div>'
  }
  let result='<div class="dealer">'+hand({cards:r.dealer},'d','Dealer',r.phase==='dealer',r.hole)+'</div>'
  for(const [i,seat] of r.seats.entries()){
   result+='<div class="player pos'+i+'" data-hands="'+seat.length+'">'
   for(const [k,h] of seat.entries()){
    result+=hand(h,i+'-'+k,names[i]+(seat.length>1?' '+(k+1):''),r.at===i&&r.index===k&&!finished(r)&&r.phase!=='deal')
   }
   result+='</div>'
  }
  area.innerHTML=result;previous=next
 }
 function blackjack(batched=false){
  const r=w.round,open=r&&!finished(r),a=pending()
  balance()
  if(open||r&&!a)cards(batched)
  else{
   previous=[]
   $('cards').innerHTML='<div class="bet-circle">'+(a?chip(bets[bets.length-1].amount):'✦')+'</div>'+
    '<div id="seatmates">Ezra <i>✦</i> Your seat <i>✦</i> Lina</div>'
  }
  if(!open){
   betButtons()
   if(w.cash<5&&!r){status('No playable chips left',0);return}
   if(!a&&r){
    const label=r.net===0?(r.insurance||r.seats[1].length>1?'Even':'Push'):r.net>0?(natural(r.seats[1][0])?'Blackjack!':'You won'):'House wins'
    const extra=r.insurance?' · Insurance '+(natural({cards:r.dealer})?'won':'lost'):''
    status(label+extra,committed(r),r.net)
   }else status(a?'Deal when ready':'Tap chips to bet · $5–$500',a)
   return
  }
  const legal=choices(w)
  if(legal.length){
   const ins=r.phase==='insurance'
   status(ins?'Dealer shows an ace':r.seats[1].length>1?'Your turn · Hand '+(r.index+1):'Your turn',committed(r))
   btns.innerHTML='<div class="actions">'+legal.map(k=>button(k,labels[k]+(k==='insure'?' '+money(active(r).bet/2):''),k==='hit'?'primary':'glass')).join('')+'</div>'
   return
  }
  const dealing=r.phase==='deal'
  const message=dealing?(r.fresh?'Dealing a fresh shoe':'Dealing…'):r.at===3?'Dealer plays':names[r.at]+' plays'
  status(message,committed(r))
  btns.innerHTML='<small>SIX DECKS · DEALER STANDS ON 17</small>'
  later(()=>act(),dealing?210:550)
 }
 function act(action){
  const n=w.shoe.length
  step(w,action);save()
  if(n!==w.shoe.length)fx('card')
  else if(finished(w.round))fx('chip')
  blackjack()
 }
 let paint,angle=0,ball=0,mode='single',first=null
 const guides={single:'Tap a number or outside bet',split:'Pick two adjacent numbers',street:'Tap a row to cover three',corner:'Opposite corners · 0 covers 0–3',six:'Pick two adjacent streets',trio:'Pick 1 or 3 with zero and 2'}
 function setupWheel(){
  const last=w.results[0]
  paint=rouletteWheel($('wheel'));angle=-Math.max(0,wheel.indexOf(last))*sector;paint(angle,0,last===undefined?388:257)
  const cell=(id,x,y,wide=1,tall=1)=>{
   const n=Number(id),color=Number.isInteger(n)?shade(n):id==='Red'||id==='Black'?id.toLowerCase():''
   const caption=String(id).startsWith('col')?'2:1':spots.get(String(id)).title
   return '<button class="cell '+color+'" data-id="'+id+'" aria-label="'+spots.get(String(id)).title+'" style="grid-column:'+x+' / span '+wide+';grid-row:'+y+' / span '+tall+'"><span>'+caption+'</span></button>'
  }
  let grid=cell(0,1,1,1,3)
  for(let n=1;n<=36;n++)grid+=cell(n,2+Math.floor((n-1)/3),3-((n-1)%3))
  for(let i=0;i<3;i++)grid+=cell('col'+i,14,3-i)+cell('doz'+i,2+i*4,4,4)
  ;['1–18','Even','Red','Black','Odd','19–36'].forEach((id,i)=>grid+=cell(id,2+2*i,5,2))
  $('board').innerHTML='<div class="rail"><label><select id="inside" aria-label="Inside bet type">'+
   [['single','Straight · 35 to 1'],['split','Split · 17 to 1'],['street','Street · 11 to 1'],['corner','Corner · 8 to 1'],['six','Six line · 5 to 1'],['trio','Trio · 11 to 1']].map(([v,title])=>'<option value="'+v+'">'+title+'</option>').join('')+
   '</select></label><span id="hint"></span></div><div id="grid">'+grid+'</div>'
  $('inside').onchange=e=>{mode=e.target.value;first=null;roulette()}
 }
 function roulette(){
  $('inside').disabled=rolling
  $('hint').textContent=rolling?'No more bets':first!==null?'Selected '+first+' · Pick the second':guides[mode]
  const summary=new Map()
  for(const b of bets)for(const num of Number.isInteger(+b.id)||b.id.includes('/')?b.id.split('/'):[b.id]){
   if(!summary.has(num))summary.set(num,[])
   summary.get(num).push(b)
  }
  for(const b of $('board').querySelectorAll('.cell')){
   const id=b.dataset.id
   b.disabled=rolling
   b.classList.toggle('chosen',first!==null&&String(first)===id)
   b.classList.toggle('landed',!!winner&&!rolling&&winner.number===+id)
   b.querySelector('i')?.remove()
   b.title=spots.get(id).title+' · pays '+spots.get(id).odds+' to 1'
   if(summary.has(id)){
    const s=summary.get(id)
    const token=document.createElement('i')
    token.textContent=s.every(k=>k.id===id)?sum(s):'•'
    token.style.background=chipColor[s.at(-1).amount]
    b.append(token)
    b.title=s.map(a=>a.id+' '+money(a.amount)).join(', ')
   }
  }
  $('history').innerHTML=(rolling?w.results.slice(1):w.results).slice(0,6).map(n=>'<span class="'+shade(n)+'">'+n+'</span>').join('')||'<small>EUROPEAN · SINGLE ZERO</small>'
  if(rolling){
   status('No more bets',pending());btns.innerHTML='<small>GOOD LUCK</small>';return
  }
  const a=pending()
  if(winner)status(winner.number+' '+shade(winner.number),winner.stake,winner.net)
  else status(w.cash<5?'No playable chips left':a?bets.at(-1).id+' · '+money(bets.at(-1).amount):'Place your bets · $5–$500',a)
  betButtons()
 }
 function add(id,amount){
  if(pending()+amount>Math.min(500,w.cash)){error();return}
  bets.push({id,amount});winner=null;fx('chip')
  if(!bj&&selected>Math.min(w.cash,500)-pending())selected=5
  if(bj)blackjack()
  else roulette()
 }
 function pick(id){
  let n=Number(id)
  if(!Number.isInteger(n)||mode==='single'){first=null;add(id,selected);return}
  const row=n=>n-(n-1)%3
  let nums
  if(mode==='street'){
   if(!n){notice('Use Trio or Corner for bets with zero');return}
   nums=[row(n),row(n)+1,row(n)+2]
  }else if(mode==='corner'&&!n){first=null;nums=[0,1,2,3]}
  else if(mode==='trio'){
   if(n!==1&&n!==3){notice('Tap 1 for 0/1/2 or 3 for 0/2/3');return}
   nums=n===1?[0,1,2]:[0,2,3]
  }else if(first===null){first=n;roulette();return}
  else{
   const lo=Math.min(n,first),hi=Math.max(n,first)
   if(mode==='split')nums=[lo,hi]
   if(mode==='corner'&&lo>0&&row(hi)===row(lo)+3&&(hi-lo===2||hi-lo===4)){
    const k=hi-lo===2?lo-1:lo
    nums=[k,k+1,k+3,k+4]
   }
   if(mode==='six'&&lo>0&&row(hi)===row(lo)+3)nums=Array.from({length:6},(_,i)=>row(lo)+i)
   first=null
  }
  const key=nums?.join('/')
  if(!spots.has(key)){notice('Not a valid '+mode+' bet');roulette();return}
  add(key,selected)
 }
 function roll(){
  const outcome=spin(w,bets)
  save();rolling=true;first=null;roulette()
  const begin=performance.now(),startAngle=angle,startBall=ball
  const turns=TAU*2.5
  const endAngle=startAngle+turns
  // The ball turns the other way, then rides with the selected pocket.
  const drop=endAngle+outcome.pocket*sector
  const delta=(drop-startBall+TAU*10)%TAU-TAU*7
  let old=-1
  function animate(now){
   const f=reduce?1:Math.min(1,(now-begin)/5050),t=Math.min(1,f/.925)
   const progress=1-(1-f)**2.27
   angle=startAngle+turns*progress
   ball=startBall+delta*(1-(1-t)**2.05)
   const bounce=Math.min(1,Math.max(0,(f-.53)/.395))
   ball+=(angle-endAngle)*bounce
   const r=389-132*bounce+Math.sin(bounce*Math.PI*7)*29*Math.sin(bounce*Math.PI)
   paint(angle,ball,r)
   const tick=Math.floor((angle-ball)/sector)
   if(tick!==old&&f>.45){old=tick;fx('tick')}
   if(f<1){animation=requestAnimationFrame(animate);return}
   rolling=false;winner=outcome
   angle%=TAU;ball=angle+outcome.pocket*sector
   bets=[];fx('chip');balance();roulette()
  }
  animation=requestAnimationFrame(animate)
 }
 function click(e){
  const target=e.target.closest('button')
  if(!target||target.disabled||rolling)return
  const {id,chip:amount,action}=target.dataset
  if(amount){
   if(bj)add('main',+amount)
   else{selected=+amount;fx('chip');roulette()}
  }else if(id!==undefined)pick(id)
  else if(action==='start'&&pending()){
   fx('chip')
   if(bj){
    const stake=pending();bets=[];previous=[]
    deal(w,stake);save();blackjack()
   }else roll()
  }else if(action==='reset')session()
  else if(['undo','clear','repeat'].includes(action)){
   winner=null;first=null
   if(action==='undo')bets.pop()
   if(action==='clear')bets=[]
   if(action==='repeat'){
    if(bj){
     const h=w.round.seats[1][0],n=h.bet/(h.doubled?2:1)
     bets=Array.from({length:n/5},()=>({amount:5,id:'main'}))
    }else{
     bets=w.last.slice()
     if(selected>Math.min(w.cash,500)-pending())selected=5
    }
   }
   fx('chip')
   if(bj)blackjack()
   else roulette()
  }else if(bj&&choices(w).includes(action))act(action)
 }
 function help(){
  const intro=bj?
   '<p>Tap chips to build a bet, then Deal. Beat the dealer without going over 21. Face cards count as ten. An ace counts as 1 or 11. Hit draws a card. Stand keeps your total.</p>'+
   '<h3>House rules</h3><p>Six decks, shuffled again below two decks. The dealer peeks for blackjack with an ace or ten showing and stands on all 17s. A natural pays 3 to 2. Other wins pay even money. Ties return the bet.</p>'+
   '<h3>Decisions</h3><p>Double on your first two cards to match your bet and draw once. Split equal values into up to four hands. Double after splitting is allowed. Split aces draw one card each. A split 21 pays even money.</p>'+
   '<p>With an ace showing, insurance costs half the opening bet and pays 2 to 1 if the dealer has blackjack. Ezra and Lina use basic strategy. They play from the same shoe and see only the upcard.</p><p>'+w.shoe.length+' cards left · '+w.hands+' rounds dealt</p>':
   '<p>Choose a chip and tap the layout to place it. You can stack bets. The European wheel has 37 equally likely pockets, including one zero. Bets close when you tap Spin.</p>'+
   '<h3>Inside bets</h3><p>Use the selector above the numbers. A straight pays 35 to 1, split 17, street or trio 11, corner 8, six line 5. In Corner mode, tap 0 for the first four numbers at 8 to 1. A dot marks each number covered by a shared bet.</p>'+
   '<h3>Outside bets</h3><p>Columns and dozens pay 2 to 1. Color, parity and low or high pay even money. Zero loses all outside bets. Winning stakes return with the prize.</p>'+
   '<h3>'+(bets.length?'Current bets':'Last bets')+'</h3><p>'+((bets.length?bets:w.last).map(b=>spots.get(b.id).title+' · '+money(b.amount)).join(' / ')||'No bets yet')+'</p>'
  info(title,intro+'<p>Table stakes $5 to $500 per round before splits and doubles. Play chips only.</p>')
 }
 root.onclick=click
 if(bj)blackjack(true)
 else{setupWheel();roulette()}
 return {help,busy:()=>rolling,destroy(){
  alive=false;clearTimeout(timeout);cancelAnimationFrame(animation);root.onclick=null
 }}
}
