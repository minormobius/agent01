import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from '../vegas/three.js'
import {build} from '../vegas/floors.js'
import {plan} from '../vegas/interiors.js'
import {inventory} from '../vegas/mapped.js'
import {fragment} from '../vegas/heist-fragment.js'
import {contract,distance,prepare,run} from '../vegas/heist-engine.js'
import {sample} from '../vegas/heist-security.js'
const read=f=>JSON.parse(readFileSync(new URL('../vegas/assets/'+f+'.json',import.meta.url)))
const sites=read('addresses'),get=k=>sites.find(r=>r.key===k),rooms=read('rooms')
const noPaint=new Proxy({},{get:()=>()=>{}})
function floor(job,i){
 const {level,unit}=job.legs[i],map=plan(job.site,level,unit)
 if(!map.canal)build(new Group(),noPaint,map)
 return prepare(job,i,map)
}
function ready(key='venetian',risk=0,seed=17669){
 const job=contract(get(key),risk,seed,rooms),game=run(job)
 game.load(floor(job,0))
 return game
}
test('each job board venue has a reachable drop and cases in the furnished room',()=>{
 for(const site of sites.filter(v=>v.type==='resort'&&v.source||rooms[v.key]||v.type==='arcade')){
  const risk=site.type==='resort'?2:site.type==='arcade'?0:1
  const job=contract(site,risk,site.osm>>>0,rooms)
  assert.equal(job.legs.length,risk+1)
  for(let i=0;i<job.legs.length;i++){
   const l=floor(job,i)
   assert.ok(l.cases.includes(l.target)&&l.clue)
   for(const c of [...l.cases,l.drop]){
    const path=l.nav.path(l.start,c)
    assert.ok(path.length&&distance(path.at(-1),c)<.01,site.key+' '+c.id)
    assert.ok(l.map.open(c.x,c.z))
    assert.ok(!l.hazards.some(v=>v.type==='pulse'&&Math.abs(v.z-c.z)<2))
    let prev=l.start
    for(const p of path){assert.ok(l.nav.clear(prev,p));prev=p}
   }
  }
 }
})
test('a shared seed is stable, including the clue, cases and security',()=>{
 const a=ready().s.leg,b=ready().s.leg,c=ready('venetian',0,122).s.leg
 assert.equal(a.clue,b.clue);assert.deepEqual(a.cases,b.cases)
 assert.deepEqual(a.hazards,b.hazards)
 assert.notDeepEqual(a.cases,c.cases)
 assert.equal(a.target.id,'B')
 assert.ok(a.target.x<0&&a.cases.filter(v=>v.x<0).length===1)
})
test('plotted walks stop at a laser, can reroute, and require an explicit pickup and drop',()=>{
 const game=ready(),{s}=game,{leg}=s
 game.step(1.5)
 game.select(leg.target)
 for(let i=0;i<60&&!s.hold;i++)game.step(.1)
 assert.ok(s.hold)
 const at={...s.p}
 game.step(.56)
 assert.deepEqual(at,s.p)
 game.cancel()
 assert.equal(s.hold,null)
 game.select(leg.target)
 game.step(.15)
 assert.ok(s.hold)
 for(let i=0;i<70&&sample(s.hold,s.time,false).hot;i++)game.step(.1)
 game.cross();game.step(6)
 assert.equal(game.nearby(),leg.target)
 assert.equal(s.phase,'search')
 game.use()
 assert.equal(s.phase,'carry')
 game.use()
 assert.equal(s.phase,'carry')
 game.select(leg.drop);game.step(9)
 assert.equal(game.nearby(),leg.drop)
 game.use()
 assert.equal(s.phase,'won');assert.equal(s.alarms,0)
 assert.ok(s.meters>48)
})
test('a pulse counts only once per contact and three separate alarms end a run',()=>{
 const game=ready(),{s}=game
 const beam=s.leg.hazards[0]
 s.p.x=-5.5;s.p.z=beam.z
 beam.offset=0
 game.step(2)
 assert.equal(s.alarms,1)
 for(let i=0;i<2;i++){
  s.p.z=beam.z+1;game.step(.1)
  s.time=beam.period*(i+1);s.p.z=beam.z;game.step(1.5)
 }
 assert.equal(s.phase,'caught');assert.equal(s.alarms,3)
 game.select(s.leg.target)
 assert.ok(!s.route.length)
})
test('a decoy has a cost and cannot pay out, and a hint cannot grant an item',()=>{
 const game=ready(),{s}=game
 const decoy=s.leg.cases.find(c=>c!==s.leg.target)
 game.hint();game.hint()
 assert.equal(s.hints,1)
 Object.assign(s.p,decoy);game.use()
 assert.ok(decoy.empty);assert.equal(s.alarms,1)
 assert.equal(s.phase,'search');assert.equal(s.scans,0)
 assert.equal(game.nearby(),undefined)
})
test('a high stakes run carries alarms between levels and ends in the correct suite',()=>{
 const game=ready('bellagio',2,93977),{s}=game
 for(let i=0;i<3;i++){
  if(i)game.load(floor(s.job,i))
  const {target,drop,hazards}=s.leg
  if(!i){
   const eye=hazards.find(v=>v.type==='eye')
   Object.assign(s.p,sample(eye,s.time))
   game.step(.44);assert.equal(s.alarms,1)
   game.step(1.2)
  }
  if(i===2){
   assert.equal(s.leg.map.kind,'suite')
   assert.match(s.leg.clue,new RegExp(target.number+(target.x<0?1:-1)+'\\.'))
  }
  Object.assign(s.p,target);game.use();assert.equal(s.phase,'carry')
  Object.assign(s.p,drop);game.use()
  assert.equal(s.phase,i===2?'won':'transfer')
 }
 assert.equal(s.alarms,1);assert.equal(s.scans,3)
})
test('fragment targets come from the same level as all three candidates',()=>{
 for(const [key,rows] of Object.entries(rooms)){
  for(let level=1;level<=4;level++)for(const unit of inventory(rows,level)){
   if(unit.dims[0]<12||unit.dims[1]<24)continue
   const quiz=fragment(rows,{unit,level,seed:552})
   assert.equal(quiz.marked[quiz.pos].p,unit.p,key)
   assert.equal(new Set(quiz.marked).size,3)
   assert.ok(quiz.marked.every(m=>quiz.units.includes(m)))
  }
 }
})
