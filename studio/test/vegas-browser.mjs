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

const readBalance=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('vegas.flamingo.table.1'))?.cash)
for (const [width,height] of [[375,667],[320,568],[844,390],[390,844],[1280,800]]){
 const p=await open(width,height,'casino.html',width<1000)
 const hit=sel=>p.locator(sel).click()
 const action=k=>hit('[data-action="'+k+'"]')
 const choose=(v)=>hit('[data-id="'+v+'"]')
 if(width===375)await p.emulateMedia({reducedMotion:'no-preference'})
 if(width===390){
  await frame(p,'foyer')
  await p.keyboard.down('w')
  await p.waitForTimeout(3200)
  await p.keyboard.up('w')
  await frame(p,'aisle')
  await hit('#center')
 }
 await hit('[data-table="01"]')
 await hit('[data-chip="25"]')
 await action('start')
 await p.waitForTimeout(width===375?3100:470)
 if(width===375||width===320)await frame(p,'hand'+width)
 if(width===320){
  await hit('#back')
  await p.reload()
  await hit('[data-table="01"]')
 }
 for(let i=0;i<32;i++){
  const options=await p.locator('[data-action]').evaluateAll(list=>list.map(b=>b.dataset.action))
  if(options.includes('repeat'))break
  if(options.includes('stand'))await action('stand')
  if(options.includes('decline'))await action('decline')
  await p.waitForTimeout(260)
 }
 await p.waitForSelector('[data-action="repeat"]')
 const cash=await readBalance(p)
 assert.ok([975,1000,1025,1037.5].includes(cash))
 await hit('#back')
 await hit('[data-table="02"]')
 await hit('[data-chip="25"]')
 await choose('Red')
 await choose(23)
 for(const [type,nums] of [['split',[1,4]],['corner',[2,6]],['six',[1,6]],['street',[22]],['trio',[1]],['corner',[0]]]){
  await p.selectOption('#inside',type)
  for(const n of nums)await choose(n)
 }
 assert.equal((await p.textContent('.stake')),'Bet $200')
 await action('undo')
 await action('clear')
 await p.selectOption('#inside','single')
 await choose('Even')
 await choose('Odd')
 if(width!==1280)await frame(p,'wheel'+width)
 await action('start')
 if(width===375){
  await p.waitForTimeout(900)
  await hit('#back')
  assert.ok(await p.locator('#seat').isVisible())
 }
 await p.waitForSelector('[data-action="repeat"]')
 const after=await readBalance(p)
 assert.ok(after===cash||after===cash-50)
 await action('repeat')
 assert.equal(await p.textContent('.stake'),'Bet $50')
 await hit('#purse')
 await hit('#again')
 await hit('#reset')
 assert.equal(await readBalance(p),1000)
 await hit('#back')
 await p.close()
 console.log('PASS both tables '+width)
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

 await p.click('#back')
 await p.waitForURL(/place=flamingo/)
 if(m)assert.match(p.url(),/lap=2/)
 await p.close()
 console.log('PASS exit '+width)
}
await browser.close()
assert.deepEqual(errors,[])
