// Integration check via public controls. Step game clocks and skip GPU draws
// in this logic test. The regular browser smoke covers the visual passes.
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright-core')
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3769/'
const p=await b.newPage({viewport:{width:390,height:820},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
p.setDefaultTimeout(24000)
const errors=[]
p.on('pageerror',e=>{console.log('page',e.stack);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,240));errors.push(m.text())}})
await p.addInitScript(()=>{
 const raf=requestAnimationFrame
 let clock=0,frame
 performance.now=()=>clock
 window.requestAnimationFrame=f=>{
  if(['animate','frame'].includes(f.name)){frame=f;return}
  return raf(f)
 }
 window.nextFrame=(n=1,ms=180)=>{
  for(let i=0;i<n;i++)frame(clock+=ms)
 }
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','generateMipmap'])WebGL2RenderingContext.prototype[k]=()=>{}
})
const tick=(n=1,ms=180)=>p.evaluate(([n,ms])=>nextFrame(n,ms),[n,ms])
const tap=s=>p.locator(s).first().tap()
const say=s=>p.locator('button:visible').filter({hasText:s}).first().tap()
const wait=s=>p.waitForSelector(s)
const story=()=>p.waitForFunction(()=>document.querySelector('#casebook[open] .ticker'))
async function race(miss=false){
 await wait('.nightAssist')
 console.log('race',await p.innerText('#roadInvite h2'))
 await tap('.nightAssist')
 if(miss){
  // Spend time recovering at the grid to deliberately miss the real tape.
  await tick(12,300)
  for(let i=0;i<6;i++){await p.keyboard.press('r');await tick(8,300)}
 }
 await tick(480,300)
 await wait('#roadFinish')
 console.log(await p.innerText('#roadVerdict'))
 await tap('#replayRoad')
}
async function travel(){
 await p.waitForSelector('#casebook[open] button:text("Ride the express")')
 console.log('travel',await p.innerText('#casebook h2'))
 await say('Ride the express')
 await tick(210,300)
 await wait('#shiftAction')
 await tap('#shiftAction')
}
async function walk(id){
 for(let i=0;i<6;i++){
  await tap('[data-case="'+id+'"]')
  const state=await p.evaluate(()=>{
   for(let n=0;n<300;n++){
    nextFrame()
    const el=document.querySelector('#do'),v=el.innerText
    if(document.querySelector('dialog[open]'))return 'caught'
    if(/Open case|Make getaway|Take lift|Read the pass/.test(v))return 'here'
    if(v.startsWith('Cross'))el.click()
    if(v==='Tagged'){nextFrame(9);return 'retry'}
    if(v==='Tap the plan to walk')return 'retry'
   }
   return 'timeout'
  })
  if(state==='here')return
  if(state==='caught')throw Error('caught on '+id)
 }
 throw Error('walk failed '+id)
}
async function heist(count,pulse=false){
 await story()
 console.log('heist',await p.innerText('#casebook h2'))
 await say('Enter floor')
 await tick(2)
 if(pulse){await say('Pulse · 1');await say('Fire pulse');await tick()}
 for(let i=0;i<count;i++){
  await tap('#hint')
  await tick()
  const id=await p.locator('#markers .marked').textContent()
  console.log('leg',i,id)
  await walk(id);await tap('#do');await tick()
  if(i===0&&count===2&&await p.isVisible('#shiftAction')){await say('Staff lift');await say('Take lift');await tick();continue}
  if(pulse&&i===2)await tick(14)
  await walk(i===count-1?'OUT':'LIFT');await tap('#do')
  if(await p.isVisible('.fragment'))await tap('[data-room="3"]')
  if(pulse&&i===1){
   await p.waitForFunction(async()=>{
    const {slot}=await import('./shift-store.js')
    const floor=(await slot()).state.floor
    return floor?.index===2&&floor.pulse
   })
   await p.reload()
   await say('Enter floor')
   assert(!await p.isVisible('#shiftAction'))
  }
  if(i<count-1)await tick()
 }
 await story()
 await say(pulse?'Street exit':'Carry ')
}
try{
 await p.goto(base+'shift.html')
 await p.evaluate(async()=>{
  const {wallet}=await import('./casino-rules.js')
  localStorage.setItem('vegas.flamingo.table.1',JSON.stringify({...wallet(),cash:0}))
 })
 await tap('#nightStart')
 await story()
 assert.equal(await p.innerText('#cash'),'$0')
 await say('Print a free receipt')
 await say('Pocket the envelope')
 await race()
 await story()
 await say('On my own');await tick()
 await tap('#shiftAction');await tick()
 if(await p.isVisible('#shiftAction'))await tap('#shiftAction')
 await say('Sign and head backstage')
 await story()
 await say('Show the matching still');await tick()
 await say('Stamp the copy')
 await say('Head outside')
 await travel()
 await heist(1)
 await race();await travel()
 await say('B  /  reprint')
 await say('Call a witness')
 await heist(2)
 await race()
 await say('Wing jump')
 await tick(123,100)
 assert.match(await p.innerText('#shiftChip'),/Pull your chute/)
 await tap('#pull')
 await tick(230,160)
 await wait('#shiftAction')
 await tap('#shiftAction')
 console.log('MGM rim flight and manual pull')
 await heist(3,true)
 await travel()
 await say('Load the tape')
 await race()
 await travel()
 await say('Broadcast with witness')
 await say('Clock out')
 await wait('#recap')
 assert.equal(errors.length,0)
 console.log('PASS Double Entry, full night with witness and clean intercept')
 await say('Night jobs')
 await say('Replay a job')
 await say('08 / Double entry')
 await travel()
 await say('Load the tape')
 await race(true)
 await heist(1)
 await travel()
 await say('Private reversal')
 await wait('#recap')
 assert.match(await p.innerText('#recap'),/Recovered/)
 const saves=await p.evaluate(async()=>{
  const {slot,Conflict}=await import('./shift-store.js')
  const main=await slot(),a=await slot(true),b=await slot(true)
  const result=[main.state.ending,main.state.paid,a.state.ending,a.state.paid]
  await a.begin()
  try{await b.begin()}catch(e){result.push(e instanceof Conflict)}
  return result
 })
 assert.deepEqual(saves,['broadcast',1,'private',1,true])
 assert.equal(errors.length,0)
 console.log('PASS Late intercept, recovery job, private ending, isolated replay, stale tab')
 await say('Night jobs')
 await say('Take a night contract')
 await say('Scout')
 await heist(1)
 await travel()
 await wait('#recap')
 const check=await p.evaluate(async()=>{
  const {slot}=await import('./shift-store.js')
  const {paid,deliveries,lap}= (await slot()).state
  return [paid,deliveries,lap,JSON.parse(localStorage.getItem('vegas.flamingo.table.1')).cash]
 })
 assert.deepEqual(check,[1,1,'A',0]);assert.equal(errors.length,0)
 console.log('PASS Night contract to A, empty wallet still intact')
}catch(e){
 console.error('FAIL',p.url(),(await p.innerText('body')).slice(-800));throw e
}finally{await b.close()}
