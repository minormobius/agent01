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

for(const [w,h] of [[950,590],[390,790]]){
 const p=await open(w,h)
 await frame(p,'lobby'+w)
 await p.close()
}
await browser.close()
assert.deepEqual(errors,[])
