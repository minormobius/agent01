import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
const errors=[]
async function open(width,height,url='casino.html',mobile=false){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile})
 page.on('pageerror',e=>{errors.push(e.message);console.warn('ERROR',e.stack)})
 page.on('console',m=>{if(m.type()==='error')console.warn('CONSOLE',m.text().slice(0,500))})
 page.setDefaultTimeout(9500)
 await page.goto('http://127.0.0.1:3617/'+url)
 await page.waitForTimeout(470)
 return page
}
async function frame(p,tag){
 const src=(await p.screenshot({type:'jpeg',quality:72})).toString('base64')
 for(const s of src.match(/.{1,3400}/g))console.log('STILL-'+tag+' '+s)
}

for(const [w,h] of [[1050,687],[390,830],[740,360]]){
 const p=await open(w,h,'casino.html',w<740)
 const hit=sel=>p.locator(sel).click()
 const action=a=>hit('[data-action="'+a+'"]')
 await hit('[data-table="01"]')
 await p.waitForSelector('[data-chip="25"]')
 if(w===1050)await frame(p,'bet')
 await hit('[data-chip="25"]')
 await action('start')
 await p.waitForTimeout(580)
 await frame(p,'hand'+w)
 for(let n=0;n<10;n++){
  const a=await p.evaluate(()=>[...document.querySelectorAll('[data-action]')].map(b=>b.dataset.action))
  if(a.includes('repeat'))break
  if(a.includes('stand'))await action('stand')
  if(a.includes('decline'))await action('decline')
  await p.waitForTimeout(300)
 }
 await p.waitForSelector('[data-action="repeat"]')
 if(w===390)await frame(p,'end')
 await hit('#back')
 await hit('[data-table="02"]')
 await hit('[data-chip="25"]')
 await hit('[data-id="Red"]')
 await hit('[data-id="29"]')
 await frame(p,'wheel'+w)
 await action('start')
 await p.waitForSelector('[data-action="repeat"]')
 if(w===390)await frame(p,'land')
 await p.close()
 console.log('PASS '+w)
}
await browser.close()
assert.deepEqual(errors,[])
