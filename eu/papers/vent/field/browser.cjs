// Playwright coverage for the served lab and the offline HTML build.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const url=process.argv[2]||'http://127.0.0.1:4321/vent/field/';
 const offline=!url.startsWith('http'),phone=process.argv.includes('--phone');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:phone?['--disable-webgl']:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({reducedMotion:'reduce',hasTouch:phone,viewport:phone?{width:360,height:740}:{width:1334,height:860}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const click=sel=>phone?p.tap(sel):p.click(sel),t=sel=>p.textContent(sel);
  async function wait(){
   await p.waitForSelector('#status[hidden]',{state:'attached',timeout:20000});
   assert.deepEqual(await p.evaluate(()=>['body','main','#scroll','aside','.tool'].filter(i=>{
    const u=document.querySelector(i);return u.scrollWidth>u.clientWidth+1
   })),[]);
   assert.deepEqual(errors,[])
  }
  if(offline){await p.context().setOffline(true);await p.setContent(fs.readFileSync(url,'utf8'))}
  else await p.goto(url);
  await wait();assert.equal(await t('#population'),'6 / 96');assert.equal(await p.locator('#gl').isVisible(),!phone);
  if(!phone){
    await click('#plus');await click('#fit');
    await click('[data-layer=map]')
  }
  await click('#play');await p.waitForFunction(()=>+document.querySelector('#year').value>0);await click('#play');
  await p.locator('#year').fill('35');
  assert.match(await t('#readout'),/40.4 g/);await click('#close');await wait();
  assert.match(await t('#difference'),/50.7%/);
  await click('[data-layer=flow]');await click('#undo');await wait();
  await click('#visit');await wait();assert.match(await t('#life'),/Spire/);
  await click('#follow');assert.equal(await t('#date'),'Year 53');assert.match(await t('#life'),/Relict/);
  await click('#follow');assert.equal(await t('#date'),'Year 57');assert.match(await t('#life'),/Crown/);
  await click('#parent');assert.equal(await p.inputValue('#site'),'32');
  await click('[data-layer=history]');await click('#map');assert(+await p.inputValue('#year')>100);
  await click('[data-tab=compare]');await p.waitForSelector('#comparison table');assert.match(await t('#comparison'),/827/);await wait();
  await click('[data-tab=trial]');await p.locator('#plumbing').selectOption('independent');await p.locator('#seed').fill('1234');
  await click('#run');await wait();await click('#close');await wait();assert.match(await t('#difference'),/No other patch/);
  await click('[data-tab=trial]');await p.locator('#plumbing').selectOption('sealed');await click('#run');await wait();
  await p.locator('#year').fill('300');assert.equal(await t('#population'),'0 / 96');
  await click('#save');const [file]=await Promise.all([p.waitForEvent('download'),click('#csv')]);
  assert.equal(fs.readFileSync(await file.path(),'utf8').split('\n').length,302);
  await click('#export form button');await click('#guide');await click('#methods form button');
  await click('[data-tab=trial]');await click('#reset');await wait();
  await click('[data-tab=grazers]');await click('#introduce');await wait();
  assert.equal(await t('#herd'),'2,000');
  await p.locator('#year').fill('90');assert.equal(await t('#herd'),'10,479');
  await click('#find');assert.match(await t('#patch'),/B01/);
  assert.match(await t('#budget'),/24.8%/);
  await click('#adjust summary');await p.locator('#oxygen').fill('0');
  await click('#introduce');await wait();assert.equal(await t('#herd'),'0');
  await click('#remove');await wait();assert.equal(await t('#herd'),'0');
  if(phone)for(const [width,height] of [[320,600],[390,844],[800,400]]){await p.setViewportSize({width,height});await wait()}
  console.log('Field lab passed',offline?'offline':'served',phone?'touch / fallback':'WebGL')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
