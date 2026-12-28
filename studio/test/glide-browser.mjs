// Like space-browser.mjs, use real pointer events but step simulation time
// between renders, so the same scenarios work on software-rendered WebGL.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3723/'
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(65000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame
  let draw,now=0
  performance.now=()=>now
  window.requestAnimationFrame=f=>{if(f.name==='animate'){draw=f;return}return raf(f)}
  window.travel=t=>{
   for(let i=0;i<Math.round(t*10);i++){
    now+=100
    const code=document.body.classList.contains('driving')?'KeyZ':'ShiftRight'
    for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
   }
   now+=1;draw(now)
  }
 })
 const travel=t=>page.evaluate(t=>travel(t),t)
 const go=async query=>{
  await page.goto(base+'?'+query)
  await page.waitForSelector('#loading[hidden]',{state:'attached'})
  await travel(0)
 }
 const tap=async id=>{await page.tap('#'+id);await travel(.1)}
 const visible=async id=>assert.ok(await page.isVisible('#'+id),id)
 const alt=async()=>parseInt(await page.innerText('#altitude'))
 await go('jump=mgm&lap=2')
 await page.keyboard.down('Shift')
 await travel(16)
 await page.keyboard.up('Shift')
 await visible('jumpInfo')
 await tap('out')
 await visible('leap')
 assert.match(await page.innerText('#distance'),/90 m up/)
 await tap('board')
 await visible('cockpit')
 await tap('out')
 await page.keyboard.down('w')
 await travel(.6)
 await page.keyboard.up('w')
 await visible('leap')
 await tap('leap')
 await travel(4)
 await visible('glideHUD')
 assert.match(await page.innerText('#wingStatus'),/Lap 2/)
 const height=await alt()
 assert.ok(height>0&&height<100)
 await tap('glidePause')
 const paused=await alt()
 await travel(2)
 assert.equal(await alt(),paused)
 await tap('glidePause')
 await tap('glideView')
 assert.equal(await page.innerText('#glideView'),'Chase view')
 const client=await page.context().newCDPSession(page)
 const touch=(kind,...points)=>client.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints:points})
 const r=await page.locator('#joystick').boundingBox()
 const stick={x:r.x+r.width*.74,y:r.y+r.height*.5,id:1},look={x:175,y:290,id:2}
 await touch('Start',stick)
 await touch('Start',stick,look)
 await touch('Move',stick,{...look,x:228})
 await travel(.5)
 await touch('End')
 await tap('dive')
 assert.equal(await page.getAttribute('#dive','aria-pressed'),'true')
 await travel(11)
 await visible('walkbar')
 console.log('PASS ramp to roof, exit, reboard, walk, leap, pause, look and steer, dive and land')
 await go('roof=encore')
 await tap('fly')
 assert.match(await page.innerText('#telemetry'),/19\d m/)
 await tap('out')
 await visible('leap')
 assert.equal(await page.innerText('#board'),'Board heli')
 await tap('board')
 assert.match(await page.innerText('#telemetry'),/19\d m/)
 await page.keyboard.down('e')
 await travel(1)
 await page.keyboard.up('e')
 assert.match(await page.innerText('#out'),/Bail out/)
 await tap('out')
 await visible('glideHUD')
 await tap('glideReset')
 await visible('walkbar')
 console.log('PASS board helicopter on roof, return, take off, bail out and reset')
 await go('roof=encore')
 await page.keyboard.down('w')
 await travel(1.6)
 await page.keyboard.up('w')
 await visible('glideHUD')
 await travel(50)
 await visible('walkbar')
 await go('rim')
 await tap('leap')
 await travel(6)
 await visible('glideHUD')
 assert.match(await page.innerText('#wingStatus'),/Lap 2/)
 await travel(20)
 await visible('walkbar')
 assert.match(await page.innerText('#lap'),/Lap 2/)
 console.log('PASS walk off a roof, glide around the rim and land on the opposite face')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
