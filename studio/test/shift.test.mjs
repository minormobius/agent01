import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRun} from '../vegas/motor.js'
import {streetRace,coursePlan} from '../vegas/street-race.js'
import {streetMap} from '../vegas/streets.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {length as L} from '../vegas/ribbon.js'

const read=name=>JSON.parse(readFileSync(new URL('../vegas/assets/'+name+'.json',import.meta.url)))
const city=read('city'),streets=streetMap({...city,names:read('streets'),clearance:read('clearance')}),roofs=roofMap()
for(const base of [0,L])city.buildings.forEach(([h,w],i)=>{
 const r=massing(w,h,.5,base)
 if(r)roofs.add(r,base,i)
})
function go(r){
 r.accept()
 for(let i=0;i<12;i++)r.tick(.25,{boost:true})
 assert.equal(r.phase,'running')
}
import {copilot,recorder,echoAt} from '../vegas/shift-race.js'
import {fresh,transition,face,target,arrived,assignment,dispatch,heists,separation,scene} from '../vegas/shift-engine.js'
function navigate(id,story,base){
 const sim=createRun(3280,732,roofs,streets)
 const r=streetRace(sim,id,base,story)
 if(story==='alley')r.recording=recorder(r)
 r.navigator=copilot(r,story==='echo')
 go(r)
 for(let k=0;k<900&&r.phase==='running';k++)r.tick(.16,{})
 assert.equal(r.phase,'result',JSON.stringify([story,r.time,r.you.next,sim.car.x,sim.car.s]))
 return {course:id,pose:sim.car,time:r.you.finish,place:r.place,trace:r.recording?.points,splits:r.recording?.splits}
}
for(const [id,story,base] of [['alley','alley',0],['alley','echo',L],['street','freight',0],['sky','sky',L]]){
 test('Night assist finishes '+story,()=>{const r=navigate(id,story,base);assert(r.time>0)})
}

import {plan} from '../vegas/interiors.js'
import {contract,prepare,distance} from '../vegas/heist-engine.js'
import {build} from '../vegas/floors.js'
import {Group} from '../vegas/three.js'
import {governor} from '../vegas/quality.js'

const sites=read('addresses'),rooms=read('rooms')
const noPaint=new Proxy({},{get:()=>()=>{}})
for(const [hotel,seed,risk] of [...Object.values(heists),...dispatch.flat()]){
 test('Furnished paths and wall boundaries · '+hotel+' '+seed,()=>{
  const job=contract(sites.find(v=>v.key===hotel),risk,seed,rooms)
  assert.equal(job.legs.length,1+risk)
  for(const [i,{level,unit}] of job.legs.entries()){
   const m=plan(job.site,level,unit)
   if(!m.canal)build(new Group(),noPaint,m)
   const open=m.open
   const {nav,start,drop,target,cases}=prepare(job,i,m)
   if(m.canal)assert.equal(open,m.open)
   for(const c of cases){
    const path=nav.path(start,c)
    assert(path.length&&distance(c,path.at(-1))<1.32)
   }
   const back=nav.path(target,drop)
   assert(back.length&&distance(drop,back.at(-1))<1.32)
   // Include exact boundaries, just inside and outside, and cell edges.
   for(const [a,b,c,d] of [...m.walls,[-m.w,-m.l,m.w,m.l]]){
    for(const x of [a-.26,(a+c)/2,c+.26])for(const z of [b-.26,(b+d)/2,d+.26]){
     for(const eps of [-1e-7,0,1e-7])assert.equal(m.open(x+eps,z-eps),open(x+eps,z-eps))
    }
   }
   for(let x=-m.w;x<=m.w;x+=4)for(let z=-m.l;z<=m.l;z+=.5)assert.equal(m.open(x,z),open(x,z))
  }
 })
}
let receipt=0
const send=(s,e)=>transition(s,{step:s.step,id:String(++receipt),...e})
test('The first signed run becomes the exact ghost one winding over',()=>{
 const s=send(fresh(),{stamp:'reprint'})
 const race=navigate('alley','alley',0)
 const r=send(s,race),record=r.record
 assert.equal(record.splits.length,5)
 assert.equal(record.splits[4],record.time)
 assert.equal(record.points.at(-1)[0],record.time)
 for(const [time,z,x] of record.points){
  const sample=echoAt(record.points,time)
  assert(Math.abs(sample.s-z-L)<.00001&&Math.abs(sample.x-x)<.00001)
 }
 const echo=navigate('alley','echo',L)
 assert(echo.time<record.time)
 const back={...r,step:'echo',lap:'B'}
 assert.equal(send(back,echo).step,'hand')
 assert.equal(send(back,{...echo,time:record.time+1}).step,'locker')
 assert.equal(coursePlan('both').gates.length,28)
})
test('Mirrored addresses refuse a wrong prop, winding, vehicle or airborne arrival',()=>{
 assert.equal(face(-1),'B');assert.equal(face(L),'B');assert.equal(face(2*L),'A')
 assert.equal(separation(1,2*L-1),2);assert.equal(separation(2*L-1,1),-2)
 const s={...fresh(),step:'return',cargo:'Master spool'}
 const pose=target(s),item=s.cargo
 const e={pose,item,onFoot:true,pursued:true,id:'hand1'}
 assert(arrived(pose,pose))
 for(const p of [{air:true},{glide:true},{roof:true},{ramp:true},{space:true},{h:8},{s:pose.s-L}]){
  assert.equal(send(s,{...e,pose:{...pose,...p}}),s)
 }
 assert.equal(send(s,{...e,item:'Carbon'}),s)
 assert.equal(send(s,{...e,onFoot:false}),s)
 const b=send(s,e)
 assert.equal(b.step,'echo');assert.equal(b.delay,5);assert.equal(b.lap,'B')
 assert.equal(send(b,e),b)
 const landing=send(s,{landing:{s:L+200,x:40,h:53,roof:{id:84},yaw:.1}})
 assert.equal(landing.lap,'B')
 assert.equal(landing.landing.roof,84);assert.equal(landing.cargo,item)
 assert.equal(landing.step,s.step)
})
test('Reprints, stage cue, matching testimony and a single signed payout',()=>{
 const a=send(fresh(),{stamp:'reprint'})
 const b={...a,step:'dance'}
 assert.equal(send(b,{act:2,phase:.22}),b)
 assert.equal(send(b,{act:2,phase:.5}).step,'canal')
 const r={...b,step:'register',lap:'B'}
 assert.equal(send(r,{match:'blackjack',choice:'quiet'}),r)
 const quiet=send(r,{match:'reprint',choice:'quiet'})
 assert(quiet.rewards.includes('Nova’s favor'));assert(!quiet.witness)
 const late={...quiet,step:'sign'}
 assert.equal(send(late,{choice:'broadcast'}),late)
 const sworn=send(late,{testimony:true})
 const show=send(sworn,{choice:'broadcast',id:'endorsement'})
 assert.equal(show.paid,1);assert.equal(show.step,'show')
 assert.equal(send(show,{id:'endorsement'}),show)
 const done=send(show,{})
 assert.equal(done.step,'done')
 assert.equal(send(done,{step:'sign',choice:'private'}),done)
 assert.equal(send(late,{choice:'private'}).step,'done')
 const extra=send(done,{contract:dispatch[0][0]})
 assert.equal(extra.step,'extra')
 const courier=send(extra,{hotel:'venetian',seed:27601,leg:0,alarms:0,won:true,lap:'B'})
 assert.equal(target(courier).face,'A')
 const paid=send(courier,{pose:target(courier),onFoot:true,item:courier.cargo})
 assert.equal(paid.deliveries,1);assert.equal(paid.paid,1)
})
test('Seeded floor recovery, last leg and pressure follow the evidence',()=>{
 const s={...fresh(),step:'vault',cargo:'Roster'}
 const [hotel,seed]=assignment(s)
 const e={hotel,seed,lap:'A',leg:2,won:true,alarms:0}
 const floor={index:1,alarms:1,time:48,pulse:true}
 const r=send(s,{...e,floor})
 assert.deepEqual(r.floor,floor);assert.equal(scene(r),scene(s))
 for(const bad of [{hotel:''},{seed:23},{lap:'B'},{leg:1},{alarms:3},{won:false}]){
  assert.equal(send(r,{...e,...bad}),r)
 }
 const t=send(r,{...e,pulse:true,terrace:true})
 assert.equal(t.step,'return');assert.equal(t.floor,undefined)
 assert.equal(t.heat,2);assert(t.terrace)
})
test('Resolution adapts to sustained misses, ignores idle menus and restores quality',()=>{
 const next=governor()
 let t=0
 for(let i=0;i<90;i++){next(t+=200,false);assert.equal(next(t+=100),1)}
 for(let i=0;i<80;i++)next(t+=65)
 assert.equal(next(t+=50),.55)
 for(let i=0;i<860;i++)next(t+=16)
 assert.equal(next(t+=16),1)
})

import {restoreTape} from '../vegas/shift-engine.js'
test('Damaged recordings get a labeled house line without changing the payout',()=>{
 const lost={...fresh(),step:'return',record:{time:0,points:[]}}
 const backup=restoreTape(lost)
 assert(backup.record.fallback)
 assert.equal(restoreTape(backup),backup)
 assert.equal(backup.paid,0)
 const end=echoAt(backup.record.points,60)
 assert(Math.hypot(end.x-390,end.s-L-3990)<16)
})

import {wingHeading} from '../vegas/shift-engine.js'
import {leap,glide,pull,edgeDistance,stand} from '../vegas/parachute.js'
import {jumps} from '../vegas/flight.js'
test('A straight wing jump around the MGM rim allows a manual pull and delivery on A',()=>{
 const world={streets,roofs}
 for(const dt of [1/60,.1,.25]){
  const j=jumps.find(j=>j.id==='mgm'),c={s:j.s+L,x:j.x,yaw:wingHeading,suitReady:true}
  stand(c,roofs.sample(c.s,c.x))
  const d=Math.max(0,edgeDistance(c,roofs)-2)
  c.s+=d*Math.cos(c.yaw);c.x+=d*Math.sin(c.yaw)
  stand(c,roofs.sample(c.s,c.x))
  leap(c,world)
  const g=c.glide
  for(let n=0;c.glide&&!g.impact&&n*dt<65;n++){
   if(g.wraps&&!g.side&&g.clearance<50)pull(g)
   glide(c,world,dt)
  }
  assert.equal(g.wraps,1);assert(!g.impact)
  assert(arrived(target({step:'beacon'}),c))
 }
})
