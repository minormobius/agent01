import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {streetMap} from '../vegas/streets.js'
import {massing,roofMap} from '../vegas/rooftops.js'
import {initial,closest,indoor,roofId,links,propertyAt,floors,plan,altitude,walkFloor} from '../vegas/interiors.js'
import {inventory} from '../vegas/mapped.js'
import {build} from '../vegas/floors.js'
import {Group} from '../vegas/three.js'
const read=f=>JSON.parse(readFileSync(new URL('../vegas/assets/'+f+'.json',import.meta.url)))
const sites=read('addresses'),lookup=k=>sites.find(v=>v.key===k),units=read('rooms')
test('every address is distinct, has a walkable entrance and retains its lap',()=>{
 const city={...read('city'),names:read('streets'),clearance:read('clearance')}
 city.buildings.push(...read('airfield').hangars)
 const streets=streetMap(city),roofs=roofMap()
 for(const base of [0,7890])city.buildings.forEach(([h,w],i)=>{
  const b=massing(w,h,.5,base);if(b)roofs.add(b,base,i)
 })
 assert.equal(sites.length,687)
 assert.equal(new Set(sites.map(r=>r.key)).size,sites.length)
 for(const site of sites){
  const {s,x,top,key}=site
  assert.ok(!streets.solid(s,x)&&!streets.obstacle(s,x,.46),key)
  assert.equal(closest(sites,s,x),site)
  assert.ok(indoor(key,2,initial(site)).endsWith('lap=2'))
  if(top)for(const lap of [1,2]){
   const floor=roofs.sample(top.s+(lap-1)*7890,top.x)
   assert.equal(floor.id,roofId(site,lap),key+' '+lap)
   assert.ok(floor.h>3)
  }
 }
 for(const pair of links)for(const key of pair)assert.ok(lookup(key),key)
})
test('all furnished floor types have a free arrival point and a route to the central aisle',()=>{
 const k=new Proxy({},{get:()=>()=>{}})
 const g=new Group()
 for(const r of sites){
  const levels=floors(r)
  for(const f of new Set([1,Math.min(2,levels.length),levels.length])){
   const m=plan(r,f)
   if(m.canal)continue
   build(g,k,m)
   const p={...m.spawn}
   assert.ok(m.open(p.x,p.z),r.key+' '+f)
   walkFloor(m,p,-p.x,0)
   assert.ok(Math.abs(p.x)<.1,r.key+' '+f)
   g.clear()
  }
 }
})
test('canal banks stop walkers, arches carry them and the far promenade opens into Palazzo',()=>{
 const m=plan(lookup('venetian'),2),p={...m.spawn}
 walkFloor(m,p,0,-12)
 assert.ok(p.z>=30.5)
 walkFloor(m,p,5.5,0)
 walkFloor(m,p,0,16-p.z)
 assert.ok(Math.abs(p.z-16)<.01)
 let max=0
 for(let i=0;i<110;i++){
  const a=altitude(p.x,p.z)
  walkFloor(m,p,-.1,0)
  max=Math.max(max,a)
  assert.ok(Math.abs(altitude(p.x,p.z)-a)<.06)
 }
 assert.ok(max>1.9&&p.x<-5)
 walkFloor(m,p,0,-44)
 assert.equal(propertyAt('venetian',2,p.z),'palazzo')
 assert.equal(propertyAt('palazzo',1,12),'venetian')
 assert.equal(propertyAt('palazzo',9,12),'palazzo')
})
test('every mapped room has walkable bounds matching its rendered floor',()=>{
 const k=new Proxy({},{get:()=>()=>{}}),g=new Group()
 for(const [key,rows] of Object.entries(units)){
  for(const i of floors(lookup(key)).keys()){
   const room=inventory(rows,i+1)
   assert.ok(room.length,key+' '+i)
   for(const unit of room){
    const {dims}=unit
    assert.ok(dims[1]>=dims[0]&&dims[0]>0)
    const m=plan(lookup(key),i+1,unit)
    build(g,k,m)
    const p={...m.spawn}
    assert.ok(m.open(p.x,p.z),key+' '+unit.name)
    walkFloor(m,p,0,-2*m.l)
    assert.ok(Math.abs(p.z+m.l)<.6)
    assert.ok(!m.open(0,m.l)&&!m.open(m.w,0))
    g.clear()
   }
  }
 }
})
