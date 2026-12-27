// Optional Chrome tests. Install playwright-core and serve vegas/ on 3617.
// CHROME may point at Chromium. BASE can select the deployed site.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const errors=[]
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const base=process.env.BASE||'http://127.0.0.1:3617/'
for(const mobile of [true,false]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:810}:{width:905,height:615},hasTouch:mobile,isMobile:mobile})
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,500));errors.push(m.text().slice(0,200))}})
 await p.goto(base+(mobile?'?drive&lap=2':''))
 if(!mobile)await p.click('#drive')
 await p.waitForSelector('#cockpit')
 const client=await p.context().newCDPSession(p)
 const touch=async(type,...points)=>client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points})
 const point=async (s,id)=>{const r=await p.locator('[data-hold="'+s+'"]').boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2,id}}
 if(mobile){
  assert.match(await p.innerText('#driveLap'),/2 \/ 2/)
  const boost=await point('boost',1),left=await point('left',2)
  await touch('Start',boost)
  await touch('Start',boost,left)
  await p.waitForFunction(()=>Number(document.getElementById('digits').textContent)>35)
  assert.equal(await p.locator('[data-hold].down').count(),2)
  await touch('End')
  await p.tap('#freeze');await p.waitForSelector('#pit')
  console.log('PASS simultaneous steering and boost',await p.innerText('#results'))
  await p.tap('#restore')
  await p.waitForFunction(()=>document.getElementById('digits').textContent==='000')
  assert.equal(await p.innerText('#health'),'100%')
  await p.tap('#switchView')
  await p.waitForFunction(()=>document.getElementById('feedback').textContent.includes('Bumper view'))
  await p.tap('#out')
  await p.waitForSelector('#walkbar')
  await p.tap('#drive')
  await p.waitForSelector('#cockpit')
  await p.tap('#out')
  console.log('PASS mobile repair, camera, parked car and return')
 }else{
  await p.keyboard.down('Shift')
  await p.waitForFunction(()=>Number.parseInt(document.getElementById('health').textContent)<100)
  await p.keyboard.up('Shift')
  await p.keyboard.press('Space')
  await p.waitForSelector('#pit')
  const health=await p.innerText('#health')
  console.log('PASS crash',health,await p.innerText('#results'))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#walkbar')
  await p.click('#drive')
  await p.waitForSelector('#cockpit')
  assert.equal(await p.innerText('#health'),health)
  await p.keyboard.press('r')
  await p.waitForFunction(()=>document.getElementById('health').textContent==='100%')
  await p.keyboard.press('Escape')
  await p.click('#orbit')
  await p.waitForSelector('#casino')
  console.log('PASS desktop reset, exit and orbit')
 }
 await p.close()
}
await browser.close()
assert.deepEqual(errors,[])
