const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:3000/vent/descent/builders/';
const flat=process.argv.includes('--flat');
const offline=base.startsWith('file:');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:flat?{width:375,height:700}:{width:1160,height:766},hasTouch:flat,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',x=>{if(x.status()>=400)errors.push(x.url()+' '+x.status())});
  if(offline)await p.context().setOffline(true);
  const click=s=>flat?p.tap(s):p.click(s);
  const settle=async()=>{await p.waitForSelector('#status[hidden]',{state:'attached'});await p.waitForSelector('.rank',{state:'attached'})};
  const download=async selector=>{
    const [f]=await Promise.all([p.waitForEvent('download'),click(selector)]);
    return readFileSync(await f.path(),'utf8')
  };
  const overflow=()=>p.evaluate(()=>[document.body,document.querySelector('main'),document.querySelector('aside')].some(a=>a.scrollWidth>a.clientWidth+1));
  if(offline)await p.setContent(readFileSync(new URL(base),'utf8'));
  else await p.goto(base);
  await settle();
  assert.equal(await p.textContent('#forks'),'7');
  assert.equal(await p.textContent('#tips'),'8');
  assert.equal(await p.textContent('#surplus'),'1304.18');
  assert.equal(await overflow(),false);
  await click('#start');assert.equal(await p.textContent('#height'),'9');
  await click('#play');await p.waitForFunction(()=>+document.querySelector('#now').textContent>0);
  await click('#play');
  const move=async (s,v)=>p.locator(s).evaluate((a,v)=>{a.value=v;a.dispatchEvent(new Event('input'))},v);
  await move('#day',720);await click('[data-view=channel]');await click('[data-tab=probe]');
  assert.equal(await p.inputValue('#piece'),'70');await click('#parent');assert.ok(+await p.inputValue('#piece')<70);
  assert.equal(await overflow(),false);
  await click('[data-view=heat]');await click('#spin');await click('#fit');await click('#spin');
  await click('[data-tab=build]');await move('#fork',0);await settle();assert.equal(await p.textContent('#forks'),'0');
  await click('#equal');await settle();assert.equal(await p.isChecked('#equal'),true);
  await click('#freeze');await settle();assert.equal(await p.textContent('#height'),'9');
  await click('#bare');await settle();assert.equal(await p.textContent('#tips'),'0');
  await click('#reset');await settle();
  await p.selectOption('#site','lean');await settle();
  await click('[data-tab=compare]');assert.equal(await p.locator('#winners button').count(),3);
  await click('#winners button:nth-child(2)');await settle();
  assert.ok(+await p.inputValue('#taper')>0);
  assert.equal(await overflow(),false);
  await click('#evolve');await p.waitForSelector('#adopt:visible',{timeout:90000});
  assert.equal(await p.locator('#rounds button').count(),8);
  await click('#rounds button:nth-child(3)');await click('#adopt');await settle();
  await click('#save');
  const a=JSON.parse(await download('#json'));
  assert.equal(a.totals.rings,a.bands.length);
  const rows=(await download('#csv')).trim().split('\n');
  assert.equal(rows.length,722);
  const trials=JSON.parse(await download('#results'));
  assert.equal(trials.history.length,8);
  assert.equal(trials.history[2][0].genes.depth,a.settings.depth);
  await click('#downloads form button');
  if(!offline){
    const link=p.url();
    await p.goto(link);await settle();
    assert.equal(+await p.textContent('#surplus'),+(a.totals.harvest/1000).toFixed(2));
    await p.goto(new URL('../',base).href);
    await click('#toTree');await click('[data-tab=colony]');
    await p.waitForSelector('#buildWith[href]');
    const href=await p.locator('#buildWith').getAttribute('href');
    const params=new URL(href).search;
    assert.ok(!/undefined|NaN/.test(params),params);
    await p.goto(base+params);await settle();
    assert.match(await p.textContent('#origin'),/Generation/);
    assert.equal(await overflow(),false)
  }
  assert.deepEqual(errors,[]);
  console.log(base,flat?'touch / canvas':'WebGL','replay, controls, pressure network, evolution, exports and links passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
