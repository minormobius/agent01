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

for (const [width,height,m] of [[1090,714,false],[390,824,true]]){
 const p=await open(width,height,m?'?place=flamingo&lap=2':'',m)
 p.setDefaultTimeout(30000)
 await p.waitForSelector('#loading',{state:'hidden'})
 if(!m)await p.click('#casino')
 await p.waitForSelector('#entry')
 await p.waitForTimeout(1800)
 await frame(p,'door'+width)
 if(!m){
   await p.keyboard.down('Shift')
   await p.keyboard.down('w')
 }else await p.tap('#entry')
 await p.waitForURL(/casino\.html/)
 await p.keyboard.up('w')
 await p.keyboard.up('Shift')
 if(m)assert.match(p.url(),/lap=2/)
 await p.waitForSelector('[data-table="01"]')
 await p.evaluate(async()=>{
   const {wallet}=await import('./casino-rules.js')
   const w=wallet()
   w.shoe=[...Array(180).fill(9),...[9,7,9,5,9,20,9,9,7,7,1,2,3,4].reverse()]
   localStorage.setItem('vegas.flamingo.table.1',JSON.stringify(w))
 })
 await p.reload()
 await p.click('[data-table="01"]')
 await p.click('[data-chip="25"]')
 await p.click('[data-action="start"]')
 for(let i=0;i<3;i++)await p.click('[data-action="split"]',{timeout:5000})
 await frame(p,'split'+width)
 console.log('PASS approach and splits '+width)
 await p.close()
}
await browser.close()
assert.deepEqual(errors,[])
