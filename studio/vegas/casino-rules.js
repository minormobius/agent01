// Single-player entertainment. All stakes are virtual dollars in half-dollar units.
// Both games sample uniformly without rounding fractional random numbers.
export function randomIndex(n){
 const value=new Uint32Array(1),end=2**32-(2**32%n)
 do {crypto.getRandomValues(value)} while(value[0]>=end)
 return value[0]%n
}
export function shuffle(draw=randomIndex){
 const deck=Array.from({length:312},(_,i)=>i%52)
 for(let i=deck.length-1;i>0;i--){
  const j=draw(i+1)
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck
}
export const rank=c=>Math.min(10,c%13+1)
export function count(cards){
 let points=0,aces=0
 for(const c of cards){
  points+=rank(c)
  if(rank(c)===1)aces++
 }
 const soft=aces>0&&points<=11
 return {soft,total:points+(soft?10:0)}
}
export function natural(h){
 return h.cards.length===2&&!h.split&&count(h.cards).total===21
}
export function options(h,n,available){
 const {cards,bet}=h
 if(h.done||count(cards).total>=21)return []
 const a=['hit','stand']
 if(cards.length===2&&available>=bet){
  a.push('double')
  if(n<4&&rank(cards[0])===rank(cards[1]))a.push('split')
 }
 return a
}
// Six-deck S17 basic strategy with double after split. Only the upcard is visible.
export function strategy(hand,n,upcard){
 const up=rank(upcard)===1?11:rank(upcard)
 const {total:t,soft}=count(hand.cards)
 const a=options(hand,n,Infinity)
 if(a.includes('split')){
  const pair=rank(hand.cards[0])
  if(pair===1||pair===8||pair===9&&up<=9&&up!==7||
    (pair===2||pair===3||pair===7)&&up<=7||pair===4&&[5,6].includes(up)||pair===6&&up<=6)return 'split'
 }
 if(soft){
  if(a.includes('double')&&up<=6&&((t<=14&&up>=5)||(t>=15&&t<=16&&up>=4)||(t>=17&&t<=18&&up>=3)))return 'double'
  return t>=19||t===18&&up<=8?'stand':'hit'
 }
 if(a.includes('double')&&(t===11&&up<=10||t===10&&up<=9||t===9&&up>=3&&up<=6))return 'double'
 return t>=17||t>=13&&up<=6||t===12&&up>=4&&up<=6?'stand':'hit'
}
const player=(bet,cards=[],split=false)=>({bet,cards,split,done:false,action:'',net:null})
export const wallet=()=>({cash:1000,shoe:[],round:null,results:[],last:[],hands:0,spins:0})
export function deal(w,bet,draw=randomIndex){
 if(w.round&&!finished(w.round)||!Number.isInteger(bet)||bet<5||bet>500||bet%5!==0||w.cash<bet)throw Error('Invalid wager')
 const fresh=w.shoe.length<104
 if(fresh)w.shoe=shuffle(draw)
 w.cash-=bet;w.hands++
 const r=w.round={seats:[[player(25)],[player(bet)],[player(50)]],dealer:[],hole:true,
  phase:'deal',at:0,index:0,insurance:0,dealIndex:0,fresh,net:0}
 return r
}
export const finished=r=>r.phase==='over'
export const active=r=>r.seats[r.at]?.[r.index]
export const committed=r=>r.seats[1].reduce((v,h)=>v+h.bet,0)+r.insurance
export function choices(w){
 const r=w.round
 if(r.phase==='insurance')return w.cash>=active(r).bet/2?['insure','decline']:['decline']
 if(r.phase!=='turn'||r.at!==1)return []
 return options(active(r),r.seats[1].length,w.cash)
}
function score(w){
 const r=w.round,d=count(r.dealer).total,bj=d===21&&r.dealer.length===2
 r.hole=false
 r.net=bj?r.insurance*2:-r.insurance
 if(bj)w.cash+=r.insurance*3
 for(const [i,seat] of r.seats.entries()){
  for(const h of seat){
   const t=count(h.cards).total
   const factor=natural(h)?(bj?0:1.5):bj||t>21?-1:d>21||t>d?1:t===d?0:-1
   h.net=factor*h.bet
   h.action=t>21?'Bust':factor===0?'Push':factor<0?'Lost':natural(h)?'Blackjack':'Won'
   if(i===1){w.cash+=h.bet+h.net;r.net+=h.net}
  }
 }
 r.phase='over'
}
function peek(w){
 const r=w.round
 if(count(r.dealer).total===21){score(w);return}
 r.index=0;r.at=0;r.phase='turn'
 focus(w)
}
function focus(w){
 const r=w.round
 while(r.at<3){
  const h=active(r)
  if(h.cards.length===1){r.phase='split card';return}
  const t=count(h.cards).total
  if(!h.done&&t<21){r.phase='turn';return}
  if(t>21)h.action='Bust'
  else if(natural(h))h.action='Blackjack'
  else if(t===21)h.action='21'
  h.done=true
  if(++r.index===r.seats[r.at].length){r.at++;r.index=0}
 }
 r.phase='reveal'
}
function playHand(w,action){
 const r=w.round,h=active(r)
 if((action==='double'||action==='split')&&r.at===1)w.cash-=h.bet
 if(action==='split'){
  const next=player(h.bet,[h.cards.pop()],true)
  h.split=true;h.action='Split'
  r.seats[r.at].splice(r.index+1,0,next)
  r.phase='split card'
  return
 }
 if(action==='double'){h.bet*=2;h.doubled=true}
 if(action!=='stand')h.cards.push(w.shoe.pop())
 h.action=action==='stand'?'Stand':action==='double'?'Double':'Hit'
 h.done=action!=='hit'
 focus(w)
}
// Advance exactly one event. Timers and rendering live outside the game engine.
export function step(w,action){
 const r=w.round
 if(!r||finished(r))throw Error('No active hand')
 const legal=choices(w)
 if(action?!legal.includes(action):legal.length)throw Error('Illegal action')
 switch(r.phase){
  case 'deal':{
   const i=r.dealIndex++%4
   const cards=i===3?r.dealer:r.seats[i][0].cards
   cards.push(w.shoe.pop())
   if(r.dealIndex===8){
    if(rank(r.dealer[0])===1){r.phase='insurance';r.at=1}
    else peek(w)
   }
   break
  }
  case 'insurance':
   if(action==='insure'){r.insurance=active(r).bet/2;w.cash-=r.insurance}
   peek(w)
   break
  case 'turn':
   playHand(w,action||strategy(active(r),r.seats[r.at].length,r.dealer[0]))
   break
  case 'split card':{
   const h=active(r)
   h.cards.push(w.shoe.pop())
   h.done=rank(h.cards[0])===1
   h.action=h.done?'Split aces':''
   focus(w)
   break
  }
  case 'reveal':
   r.hole=false
   if(r.seats.flat().some(h=>!natural(h)&&count(h.cards).total<=21))r.phase='dealer'
   else score(w)
   break
  case 'dealer':
   if(count(r.dealer).total<17)r.dealer.push(w.shoe.pop())
   else score(w)
   break
 }
 return r
}

export const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
export const red=n=>[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n)
export const shade=n=>!n?'green':red(n)?'red':'black'
export const spots=new Map()
const all=Array.from({length:36},(_,i)=>i+1)
const spot=(id,nums,title)=>spots.set(String(id),{nums,title,odds:36/nums.length-1})
for(let n=0;n<=36;n++)spot(n,[n],String(n))
for(const [title,filter] of [['1–18',n=>n<=18],['Even',n=>n%2===0],['Red',red],['Black',n=>!red(n)],['Odd',n=>n%2===1],['19–36',n=>n>=19]])spot(title,all.filter(filter),title)
for(let i=0;i<3;i++){
 spot('col'+i,all.filter(n=>(n-1)%3===i),'Column '+(i+1))
 spot('doz'+i,all.slice(12*i,12*i+12),['1st 12','2nd 12','3rd 12'][i])
}
function inside(nums){const k=nums.join('/');spot(k,nums,k)}
for(let i=1;i<=3;i++)inside([0,i])
inside([0,1,2]);inside([0,2,3]);inside([0,1,2,3])
for(let n=1;n<=36;n++){
 if(n<=33)inside([n,n+3])
 if(n%3){
  inside([n,n+1])
  if(n<=33)inside([n,n+1,n+3,n+4])
 }
 if(n%3===1){
  inside([n,n+1,n+2])
  if(n<=31)inside([n,n+1,n+2,n+3,n+4,n+5])
 }
}
export const sum=bets=>bets.reduce((a,b)=>a+b.amount,0)
export function spin(w,bets,draw=randomIndex){
 const stake=sum(bets)
 if(w.round&&!finished(w.round)||!stake||stake>Math.min(500,w.cash)||
  bets.some(b=>!spots.has(b.id)||![5,25,100,500].includes(b.amount)))throw Error('Invalid roulette bets')
 const pocket=draw(37),number=wheel[pocket]
 let returned=0
 for(const b of bets){
  const a=spots.get(b.id)
  if(a.nums.includes(number))returned+=b.amount*(a.odds+1)
 }
 w.cash+=returned-stake;w.last=bets.slice();w.spins++
 w.results=[number,...w.results].slice(0,10)
 return {number,pocket,net:returned-stake,stake,returned}
}
