import test from 'node:test'
import assert from 'node:assert/strict'
import {wallet,shuffle,deal,choices,step,finished,active,strategy,committed,count,spin,wheel,spots} from '../vegas/casino-rules.js'

// Seat neighbors start on 20. Supply the human's cards, dealer's cards, then draws.
function table(player,dealer,...draws){
 const w=wallet()
 w.shoe=[...Array(150).fill(9),...[9,player[0],22,dealer[0],35,player[1],48,dealer[1],...draws].reverse()]
 deal(w,25)
 return advance(w)
}
function advance(w,action){
 if(action)step(w,action)
 while(!finished(w.round)&&!choices(w).length)step(w)
 return w
}
test('naturals pay 3:2, push against blackjack, and beat drawn 21',()=>{
 assert.equal(table([0,12],[9,8]).cash,1037.5)
 assert.equal(table([0,12],[9,0]).cash,1000)
 assert.equal(table([0,12],[5,9],4).cash,1037.5)
 const w=table([4,5],[9,0])
 assert.equal(w.cash,975)
 assert.ok(finished(w.round))
})
test('insurance, an unseen hole card, dealer stands on soft 17',()=>{
 const w=table([9,8],[0,12])
 assert.ok(w.round.hole)
 assert.deepEqual(choices(w),['insure','decline'])
 assert.equal(advance(w,'insure').cash,1000)
 assert.equal(w.round.insurance,12.5)
 const v=advance(table([9,8],[0,5]),'insure')
 assert.equal(advance(v,'stand').cash,1012.5)
 assert.deepEqual(v.round.dealer,[0,5])
 assert.deepEqual(count([0,13,5,12]),{soft:false,total:18})
})
test('double, split aces, double after split, and four hand limit',()=>{
 const w=advance(table([4,5],[9,7],9),'double')
 assert.equal(w.cash,1050)
 assert.equal(committed(w.round),50)
 const split=advance(table([0,13],[9,7],11,12),'split')
 assert.equal(split.cash,1050)
 assert.equal(split.round.seats[1].length,2)
 const four=table([7,20],[9,7],7,7,7,2,9,9,9)
 for(let i=0;i<3;i++)advance(four,'split')
 assert.equal(four.cash,900)
 assert.ok(!choices(four).includes('split'))
 assert.throws(()=>step(four,'split'))
 advance(four,'stand')
 assert.ok(choices(four).includes('double'))
 advance(four,'double')
 assert.equal(four.cash,875)
 advance(four,'stand')
 advance(four,'stand')
 assert.equal(four.cash,1025)
})
test('a live wager remains committed on save and resume, and bounds further play',()=>{
 const w=wallet()
 w.cash=25
 assert.throws(()=>deal(w,30))
 w.shoe=Array(150).fill(9)
 deal(w,25)
 advance(w)
 assert.deepEqual(choices(w),['hit','stand'])
 assert.throws(()=>step(w,'double'))
 assert.throws(()=>deal(w,5))
 assert.throws(()=>spin(w,[{id:'0',amount:5}],()=>0))
 const copy=JSON.parse(JSON.stringify(w))
 advance(copy,'stand')
 assert.equal(copy.cash,25)
 assert.throws(()=>step(copy,'stand'))
})
test('shoe has six copies of every card, simulated rounds reconcile with the wallet',()=>{
 let seed=21
 const draw=n=>Math.floor(n*((seed=seed*16807%2147483647)/2147483647))
 const shoe=shuffle(draw)
 assert.equal(shoe.length,312)
 for(let i=0;i<52;i++)assert.equal(shoe.filter(c=>c===i).length,6)
 const w=wallet()
 for(let i=0;i<2500;i++){
  if(w.cash<25)w.cash=1000
  const start=w.cash,r=deal(w,25,draw)
  for(let j=0;j<100&&!finished(r);j++){
   const options=choices(w)
   let move
   if(options.length){
    move=r.phase==='insurance'?'decline':strategy(active(r),r.seats[1].length,r.dealer[0])
    if(!options.includes(move))move='hit'
   }
   step(w,move)
  }
  assert.ok(finished(r))
  assert.equal(w.cash,start+r.net)
  assert.ok(w.cash>=0)
 }
})
test('all standard single-zero bets pay the correct return, alone and stacked',()=>{
 assert.deepEqual([...wheel].sort((a,b)=>a-b),Array.from({length:37},(_,i)=>i))
 assert.equal(spots.size,157)
 for(const [id,{nums}] of spots){
  const w=wallet()
  for(let i=0;i<37;i++){
   const {returned,number}=spin(w,[{id,amount:5}],()=>i)
   assert.equal(returned,nums.includes(number)?180/nums.length:0,id)
  }
  assert.equal(w.cash,995,id)
 }
 const w=wallet()
 const stack=['Red','Odd','1–18','doz0','col0','1','1/2','1/2/3','1/2/4/5','1/2/3/4/5/6'].map(id=>({id,amount:5}))
 assert.equal(spin(w,stack,()=>0).net,-50)
 assert.equal(spin(w,stack,()=>wheel.indexOf(1)).returned,5*(2*3+3*2+36+18+12+9+6))
 assert.throws(()=>spin(w,[{id:'00',amount:5}]))
 assert.throws(()=>spin(w,[{id:'3',amount:500},{id:'4',amount:5}]))
})
