// Local or deployed Vegas entry point. Exercise touch and keyboard using a
// deterministic game clock for software WebGL, including both Möbius faces.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3753/'
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(65000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame
  let draw,now=0
  performance.now=()=>now
  window.requestAnimationFrame=f=>{if(f.name==='animate'){draw=f;return}return raf(f)}
  window.key=code=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))}
  window.travel=(ms,render=true)=>{
   while(ms>250){now+=250;key('KeyZ');ms-=250}
   now+=ms
   if(render)draw()
   else key('KeyZ')
  }
  window.raceFor=ms=>{
   const el=id=>document.getElementById(id)
   for(let t=0;t<ms&&el('ticket').hidden;){
    const top=el('raceGear').textContent==='6'
    if(top?el('powerShift').textContent==='Boost':parseFloat(el('dragMeter').style.getPropertyValue('--rpm'))>=83)key('KeyW')
    key(el('padNav').textContent.includes('Right')?'ArrowRight':'ArrowLeft')
    const dt=top?200:50
    travel(dt,false);t+=dt
   }
   draw()
  }
 })
 const open=async route=>{
  await page.goto(base+route)
  await page.waitForSelector('#loading[hidden]',{state:'attached'})
 }
 const travel=t=>page.evaluate(t=>travel(t),t)
 const raceFor=t=>page.evaluate(t=>raceFor(t),t)
 const text=id=>page.textContent('#'+id)
 const tap=async id=>{await page.tap('#'+id);await travel(0)}
 const visible=async id=>assert.ok(await page.isVisible('#'+id),id)
 await open('')
 await tap('races')
 await visible('invitation')
 assert.match(await text('raceDetail'),/opposite face/)
 await page.tap('[data-length=quarter]')
 await tap('acceptRace')
 await travel(2990)
 assert.equal(await text('starter'),'1')
 await travel(270)
 await tap('powerShift')
 await travel(900)
 assert.equal(await text('powerShift'),'Shift up')
 await tap('powerShift')
 await travel(40)
 assert.equal(await text('raceGear'),'2')
 await raceFor(10000)
 await visible('ticket')
 assert.equal(await text('raceTitle'),'You win')
 assert.match(await text('raceStats'),/5 \/ 5/)
 const time=await text('elapsed')
 console.log('Quarter mile',time)
 await tap('again')
 await tap('powerShift')
 await travel(3210)
 assert.match(await text('callout'),/Jump start/)
 await travel(12000)
 await visible('ticket')
 assert.equal(await text('raceTitle'),'Nova wins')
 assert.ok((await text('raceStats')).includes(time))
 await tap('quitRace')
 await visible('raceOffer')
 await visible('throttle')
 await tap('raceOffer')
 await tap('leaveRace')
 await page.keyboard.press('t')
 await travel(0)
 await visible('invitation')
 await tap('acceptRace')
 await travel(3220)
 await tap('powerShift')
 await tap('dragRight')
 assert.equal(await page.getAttribute('#dragRight','aria-pressed'),'true')
 await raceFor(17000)
 await tap('holdRace')
 const frozen=await text('dragTime')
 await travel(15000)
 assert.equal(await text('dragTime'),frozen)
 await tap('again')
 await raceFor(60000)
 await visible('ticket')
 assert.equal(await text('raceTitle'),'You win')
 console.log('Opposite face',await text('elapsed'))
 await tap('quitRace')
 assert.match(await text('driveLap'),/2\s*\/\s*2/)
 await tap('out')
 await visible('drive')
 await page.setViewportSize({width:1090,height:720})
 await open('?race=loop')
 await visible('acceptRace')
 assert.match(await text('raceDetail'),/15.78/)
 await page.keyboard.press('Space')
 await travel(3260)
 await page.keyboard.press('w')
 await raceFor(76000)
 assert.equal(await text('dragLap'),'Lap 2 / 2')
 await page.keyboard.press('c')
 await travel(400)
 await page.keyboard.press('c')
 await raceFor(75000)
 await visible('ticket')
 assert.equal(await text('raceTitle'),'You win')
 assert.match(await text('raceStats'),/32 \/ 32/)
 console.log('Full loop',await text('elapsed'))
 await tap('otherRace')
 await tap('leaveRace')
 await visible('out')
 assert.deepEqual(errors,[])
 console.log('Touch, keyboard, pause, rematch, race entry / exit and personal best passed.')
}finally{await browser.close()}
