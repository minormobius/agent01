// Use the public HUD. Step the animation clock between rendered frames for
// repeatable input and laser timing on hardware and software WebGL.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.BASE||'http://127.0.0.1:3748/'
const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:822},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
 p.setDefaultTimeout(35000)
 await p.addInitScript(()=>{
  const raf=window.requestAnimationFrame
  let draw,now=0
  performance.now=()=>now
  window.requestAnimationFrame=f=>{if(f.name==='frame'){draw=f;return}return raf(f)}
  window.tick=async(count=1)=>{
   for(let i=0;i<count;i++){
    draw(now+=180)
    if(document.querySelector('dialog').open)break
   }
  }
 })
 const tap=id=>p.tap('#'+id)
 const ready=()=>p.waitForSelector('#loading',{state:'hidden'})
 const tick=(count=1)=>p.evaluate(count=>window.tick(count),count)
 const action=()=>p.innerText('#do')
 const pick=async id=>{
  await p.tap('[data-case="'+id+'"]')
  await tick()
 }
 const walk=async id=>{
  for(let j=0;j<4;j++){
   await pick(id)
   for(let i=0;i<40;i++){
    const name=await action()
    if(name==='Stop')await tick(6)
    else if(name.startsWith('Cross')){await tap('do');await tick()}
    else if(name.includes('Wait'))await tick(2)
    else break
   }
   if(await p.isVisible('dialog'))throw Error(await p.innerText('dialog'))
   if(await action()==='Tagged')await tick(8)
   if(/Open case|Make getaway|Take lift|Read the pass/.test(await action()))return
  }
  throw Error('Did not reach '+id+' '+await action())
 }
 const open=async args=>{
  await p.goto(base+'inside.html?heist='+args)
  await ready();await p.waitForSelector('#plan')
 }
 await open('17628&hotel=venetian&lap=2')
 assert.match(await p.innerText('#clue'),/west bank/)
 await tap('expand');await p.waitForSelector('main.full')
 await tap('fold')
 await pick('C');await tap('do');await tick()
 assert.notEqual(await action(),'Stop')
 await walk('C');await tap('do');await tick()
 assert.match(await p.innerText('#clue'),/OUT/)
 await walk('OUT');await tap('do')
 await p.waitForSelector('dialog[open] .reward')
 console.log('PASS split and full views, stop, canal case, prize, extraction and collection')
 await p.getByText('Replay this job').tap();await tick()
 assert.match(p.url(),/lap=2/)
 await walk('B');await tap('do');await tick()
 assert.match(await p.innerText('#toast'),/Decoy/)
 await tick(8)
 await tap('hint');await tick()
 assert.equal(await p.locator('#markers .marked').textContent(),'C')
 await tap('pause')
 await p.getByText('Restart this job').tap();await tick()
 assert.match(await p.innerText('#alarms'),/0 \/ 3/)
 await tap('jobs')
 await p.getByText('High stakes').tap()
 await p.tap('[data-hotel="bellagio"]')
 await tick()
 assert.match(await p.innerText('#task'),/1\/3/)
 assert.match(p.url(),/risk=2/)
 console.log('PASS replay, decoy, hint, pause, restart and job selection')
 await open('9037&hotel=forum&risk=1')
 await tap('hint');await tick()
 await walk(await p.locator('#markers .marked').textContent())
 await tap('do');await tick()
 await walk('LIFT');await tap('do');await tick()
 await p.waitForSelector('.fragment')
 await p.tap('.location')
 assert.match(await p.innerText('.location'),/westernmost/)
 await p.tap('[data-room="3"]')
 await tick()
 assert.match(await p.innerText('#task'),/2\/2/)
 await p.setViewportSize({width:820,height:390})
 await tick()
 await tap('pause')
 await p.getByText('Free roam this floor').tap()
 await p.waitForSelector('#places');await ready()
 assert.match(await p.innerText('h1'),/Caesars Forum/)
 console.log('PASS mapped floor, pass, room change, rotation and free roam')
 assert.deepEqual(errors,[])
}finally{await b.close()}
