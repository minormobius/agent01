// Exercise the deployed UI using real touch events. Advance game time between
// rendered frames for headless machines without hardware WebGL.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3764/'
try{
 const page=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(65000)
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame
  let draw,now=0
  performance.now=()=>now
  window.requestAnimationFrame=f=>{if(f.name==='animate'){draw=f;return}return raf(f)}
  window.travel=ms=>{
   while(ms>200){
    now+=200
    for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyZ'}))
    ms-=200
   }
   now+=ms;draw()
  }
 })
 const open=async query=>{
  await page.goto(base+query)
  await page.waitForSelector('#loading[hidden]',{state:'attached'})
 }
 const text=selector=>page.textContent(selector)
 const visible=async selector=>assert.ok(await page.isVisible(selector),selector)
 const travel=ms=>page.evaluate(ms=>travel(ms),ms)
 const tap=async selector=>{await page.tap(selector);await travel(1)}
 const closeMap=()=>tap('#stripAtlas .title button')
 const boost=async()=>{
  const rect=await page.locator('#throttle .rail').boundingBox()
  await page.touchscreen.tap(rect.x+rect.width/2,rect.y+2)
  assert.equal(await page.getAttribute('#throttle','aria-valuenow'),'110')
 }
 await open('?map')
 await visible('#stripAtlas')
 await tap('#mapModes button:last-child')
 assert.match(await text('#atlasStatus'),/Face 2/)
 await tap('#mapZoom button:first-child')
 await closeMap()
 await tap('#races')
 await tap('#dragMap')
 assert.match(await text('#mapKey'),/Charge/)
 await closeMap()
 await tap('#toStreet')
 await visible('#roadInvite')
 console.log('Strip map, both faces and drag charge strips passed')
 await tap('[data-road=alley]')
 await tap('#meetMap')
 assert.match(await text('#atlasStatus'),/Alley Cat/)
 assert.match(await text('#mapKey'),/Cut/)
 await closeMap()
 await tap('[data-road=sky]')
 await tap('#startRoad')
 await boost()
 await travel(7870)
 assert.match(await text('#gateNow'),/2 \/ 4/)
 await tap('#raceRadar')
 const at=await text('#roadClock')
 await travel(5000)
 assert.equal(await text('#roadClock'),at)
 await closeMap()
 await tap('#meetPause')
 await visible('#roadFinish')
 assert.equal(await page.locator('#roadBoard div').count(),6)
 await tap('#replayRoad')
 await boost()
 await travel(9500)
 await visible('#roadFinish')
 assert.equal(await text('#roadVerdict'),'You win')
 assert.match(await text('#roadFinishLabel'),/New best/)
 console.log('Air Mail',await text('#roadBoard .mine span'))
 await tap('#roadQuit')
 await travel(1200)
 await visible('#out')
 await tap('#fix')
 await tap('#radar')
 await tap('#viewAtlas')
 await visible('#stripAtlas')
 await closeMap()
 await tap('#ramps')
 await visible('#jumpMenu')
 await page.keyboard.press('Escape')
 await page.waitForSelector('#jumpMenu',{state:'hidden'})
 console.log('Free drive, repair, map and ramp menus passed')
 await page.setViewportSize({width:1150,height:740})
 await open('?race=street')
 await tap('#startRoad')
 await page.keyboard.down('Shift')
 await travel(9900)
 await page.keyboard.up('Shift')
 assert.doesNotMatch(await text('#gateNow'),/^Gate 1 /)
 await page.keyboard.press('r')
 await travel(100)
 assert.match(await text('#roadNote'),/Recovered/)
 await page.keyboard.press('m')
 await visible('#stripAtlas')
 await page.keyboard.press('Escape')
 await page.waitForSelector('#stripAtlas',{state:'hidden'})
 await page.keyboard.press('Space')
 await tap('#roadRestart')
 assert.equal(await text('#roadClock'),'0:00.000')
 await tap('#meetPause')
 await tap('#switchRoad')
 await tap('[data-road=both]')
 assert.match(await text('#roadDetail'),/28 gates/)
 await tap('#backDrive')
 await visible('#raceOffer')
 assert.deepEqual(errors,[])
 console.log('Traffic, keyboard control, recovery, restart and course selection passed')
}finally{await browser.close()}
