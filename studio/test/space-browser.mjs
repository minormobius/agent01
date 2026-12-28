// Chromium smoke tests for both vehicles. Use the same BASE and CHROME
// environment variables as drive-browser.mjs. Render at the checkpoints
// while the physics and input handlers run on the regular game clock.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3721/'
const errors=[]
try{
 for(const mobile of [true,false]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:820}:{width:976,height:620},isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(65000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame
   let draw,clock=0
   performance.now=()=>clock
   window.requestAnimationFrame=f=>{if(f.name==='animate'){draw=f;return}return raf(f)}
   window.progress=seconds=>{
    for(let i=0;i<Math.round(10*seconds);i++){
     clock+=100
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ'}))
    }
    draw(clock)
   }
  })
  const advance=seconds=>page.evaluate(t=>progress(t),seconds)
  const course=name=>'[data-course="'+name+'"]'
  const choose=async name=>{
   const buttons={free:'g',cross:'x',orbit:'o',land:'l'}
   if(mobile)await page.tap(course(name))
   else await page.keyboard.press(buttons[name])
   await advance(.1)
   assert.equal(await page.getAttribute(course(name),'aria-pressed'),'true')
  }
  async function checkTargets(){
   const misses=await page.locator('#cockpit button,#throttle,#yoke').evaluateAll(buttons=>buttons.filter(b=>{
    const r=b.getBoundingClientRect()
    return r.width&&r.height&&!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   }).map(b=>b.id||b.dataset.course))
   assert.deepEqual(misses,[])
  }
  await page.goto(base+'?drive')
  await page.waitForSelector('#cockpit')
  await checkTargets()
  await choose('cross')
  await advance(8)
  await checkTargets()
  assert.equal(await page.innerText('#spaceMap span'),'Crossing')
  await advance(15)
  assert.equal(await page.locator('#spaceMap').isVisible(),false)
  await choose('free')
  await advance(2)
  assert.equal(await page.innerText('#spaceMap span'),'Free flight')
  if(mobile){
   const client=await page.context().newCDPSession(page)
   const stick=await page.locator('#yoke').boundingBox(),rail=await page.locator('#throttle .rail').boundingBox()
   const pitch={x:stick.x+stick.width/2,y:stick.y+15,id:1},boost={x:rail.x+rail.width/2,y:rail.y,id:2}
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pitch]})
   await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pitch,boost]})
   await advance(.7)
   assert.equal(await page.locator('#throttle.active,#yoke.active').count(),2)
   await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
   assert.equal(await page.locator('#throttle.active,#yoke.active').count(),0)
  }
  await page.keyboard.press('r')
  await advance(.1)
  assert.equal(await page.innerText('#digits'),'000')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#walkbar')
  console.log('PASS',mobile?'touch':'keys','vehicle jump, crossing, touchdown, reset and exit')
  await page.goto(base+'?fly&orbit')
  await page.waitForSelector('#courseStats')
  await advance(21)
  assert.match(await page.innerText('#courseStats'),/300 m radius/)
  await checkTargets()
  const {width,height}=page.viewportSize()
  if(mobile)await page.touchscreen.tap(width*.49,height*.41)
  else await page.mouse.click(width*.49,height*.41)
  await advance(.2)
  assert.equal(await page.innerText('#spaceMap span'),'Point orbit')
  await advance(28)
  assert.match(await page.innerText('#courseStats'),/radius/)
  await page.keyboard.down('d')
  await advance(.25)
  await page.keyboard.up('d')
  assert.equal(await page.innerText('#spaceMap span'),'Free flight')
  await choose('land')
  await advance(32)
  assert.equal(await page.locator('#spaceMap').isVisible(),false)
  assert.equal(await page.innerText('#sector'),'Landed')
  console.log('PASS',mobile?'touch':'keys','helicopter orbit, point selection, manual override and landing')
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
