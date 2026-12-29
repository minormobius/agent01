import {card,close,line,menu,openShift} from './shift-ui.js'

export async function floorShift(w,sit){
 const c=await openShift('casino')
 if(!c)return
 const s=c.state,hands=w.hands-(w.round&&w.round.phase!=='over'?1:0),spins=w.spins
 const exit=()=>c.book([['Exit to menu',menu]])
 const finish=event=>()=>c.finish(event)
 function register(){
  const types=['roulette','blackjack','reprint']
  function check(type){
   if(type!==s.stamp){
    card('Slip 02 B','Wrong stamp',line('June','Look at the original. The stamp says '+s.stamp+'. Try the matching line.'),[['Compare again',register]])
    return
   }
   card('The wager','Who else should know?',line('Vale','I can give your friend a garage key. Or I can put an extra guard on that floor.'),
    [['Call a witness · +1 heat',finish({match:type,choice:'public'})],['Keep quiet · Nova owes you',finish({match:type,choice:'quiet'})]])
  }
  card('Flamingo · Register B','Match your receipt',line('June','There’s our missing money, under your signature. Pick the entry that matches our first table stamp.')+
   '<div class="slip">A &nbsp; 02 &nbsp; / &nbsp; '+s.stamp+' &nbsp; ♦</div>',
   types.map(k=>['B  /  '+k,()=>check(k)]))
 }
 function sign(){
  card('Pay order · Both shifts','Put it in writing',line('June','Reverse the payment quietly and Nova keeps her garage. Go public and the names go up tonight.')+
   '<div class="slip">Crew payroll &nbsp; × 2 &nbsp; / &nbsp; due</div>',[
    ['Private reversal · Keep the keys',finish({choice:'private'})],
    [s.witness?'Broadcast with witness':'',finish({choice:'broadcast'})],
    [!s.witness?'Get a witness at the office':'',witness],
    ['Check the casebook',()=>c.book()]])
 }
 function witness(){
  const proof=s.record.splits
  card('Late testimony','Find the right reel',line('June','The clerk needs the number of checkpoints on the first signed run. Count the punch marks.')+
   '<div class="slip">'+proof.map(()=>'◆').join('  ')+'</div>',[4,5,7].map(k=>[k+' checkpoints',async()=>{
    if(k!==5){witness();document.querySelector('#casebook .ticker').textContent='No match · count again';return}
    await c.write({testimony:true});s.witness=true;sign()
   }]))
 }
 function options(){
  if(s.step==='sign')return sign()
  if(s.step==='register')return register()
  const stamp=w.spins>spins?'roulette':w.hands>hands&&w.round?.phase==='over'?'blackjack':null
  if(stamp)return stampCard(stamp)
  card('01  /  The carbon copy','June’s envelope',line('June','This is a payroll run. Take the red envelope. A round at either table stamps it, win or lose. I can print you one for free.'),[
   ['Sit at blackjack',()=>{close();sit(0)}],['Play roulette',()=>{close();sit(1)}],
   ['Print a free receipt',()=>stampCard('reprint')],['Walk the floor',close],['Shift menu',menu]])
 }
 function stampCard(stamp){
  card('Flamingo · A','Receipt stamped',line('Nova','My car’s outside. Sign at the High Roller after the race. I’ll show you the way.')+
   '<div class="slip">02 A &nbsp; / &nbsp; '+stamp+' &nbsp; ♦</div>',[['Pocket the envelope →',finish({stamp})],['Stay on the floor',close]])
 }
 c.action(s.step==='clock'?'Talk to June':s.step==='sign'?'Sign with June':'Compare receipts',options)
 options()
 return {exit,back:completed=>{
  if(s.step!=='clock')return
  if(w.spins>spins)stampCard('roulette')
  else if(w.hands>hands&&completed)stampCard('blackjack')
 }}
}

export function marquee(){
 const sign=document.createElement('div');sign.id='crewNames'
 sign.textContent='★   JUNE   ·   NOVA   ·   EZRA   ·   MIRA   ·   BOTH SHIFTS PAID   ★'
 document.body.append(sign)
}
export async function stageShift(state,play,still){
 const c=await openShift('club')
 if(!c)return
 if(c.state.step==='show'){
  marquee()
  c.action('Clock out →',()=>c.finish({}))
  return
 }

 const marks=document.createElement('div')
 marks.id='carbonMarks'
 marks.innerHTML='<b>02 A &nbsp; ▪ ▪ ▪</b><b>▪ ▪ ▪ &nbsp; 02 B</b>'
 document.body.append(marks)
 const collect=()=>c.finish({act:state.act,phase:state.phase})
 const hint=()=>{close();play(false);still()}
 function punch(){
  play(false)
  if(state.act===2&&Math.abs(state.phase-.5)<=.062){
   card('Punch 02 · Both edges','West bank',line('June','The two halves line up. West bank of the Grand Canal. Look for the canceled slips.')+
   '<div class="slip">W &nbsp; / &nbsp; VENETIAN · A</div>',[['Head outside →',collect]],false)
  }else{

   card('Half turn','Try the other edge',line('June','Select Möbius. Drag the timeline to eighteen seconds, halfway through the turn. Then stamp the copy.'),[['Scrub the timeline',close],['Show the matching still',hint]])
  }
 }
 c.action('Stamp the copy',punch)
 c.chip.onclick=()=>c.book([['Show the matching still',hint]])
 card('02  /  The missing beat','The Knot Room',line('June','The crew sends messages in the dance. On the Möbius act, line up the two edges at exactly half a turn. Use the timeline or ask for the still.'),[['Watch the figure',close],['Show the matching still',hint],['Shift menu',menu]])
 return ()=>{
  const match=state.act===2&&Math.abs(state.phase-.5)<=.062
  c.objective(match?'◆ Edges aligned ◆':'Match the punch marks',state.act!==2?'Select Möbius':Math.floor(state.phase*36)+' / 36 s · Aim for 18 s')
  c.hud.classList.toggle('aligned',match)
  marks.hidden=state.act!==2
  marks.style.setProperty('--misalign',Math.min(65,Math.abs(state.phase-.5)*160)+'px')
  marks.classList.toggle('aligned',match)
 }
}
