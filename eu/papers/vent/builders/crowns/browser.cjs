const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:3000/vent/descent/builders/crowns/';
const offline=url.startsWith('file:'),phone=process.argv.includes('--phone');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[phone?'--disable-webgl':'--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:phone?{width:360,height:715}:{width:1230,height:785},hasTouch:phone,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const click=q=>phone?p.tap(q):p.click(q);
  const done=async()=>{
    await p.waitForSelector('#status[hidden]',{state:'attached',timeout:90000});
    const overflow=await p.evaluate(()=>['aside','body','main'].filter(s=>{
      const a=document.querySelector(s);return a.scrollWidth>a.clientWidth+2
    }));
    assert.deepEqual(overflow,[])
  };
  const download=async selector=>{
    const [file]=await Promise.all([p.waitForEvent('download'),click(selector)]);
    return fs.readFileSync(await file.path(),'utf8')
  };
  if(offline){await p.context().setOffline(true);await p.setContent(fs.readFileSync(new URL(url),'utf8'))}
  else await p.goto(url);
  await done();assert.equal(await p.textContent('#links'),'9');
  await click('[data-layer=joins]');await click('[data-tab=inspect]');
  assert.equal(await p.locator('#bridges button').count(),9);
  await click('#bridges button:first-child');assert.match(await p.textContent('#readout'),/Flow|Reversed/);
  await click('#start');assert.equal(await p.textContent('#links'),'0');
  await click('#play');await p.waitForFunction(()=>+document.querySelector('#now').textContent>=10);
  await click('#play');await click('#fate');
  await click('#milestones button:nth-child(2)');assert.equal(await p.textContent('#now'),'420');
  await click('[data-layer=stress]');await p.selectOption('#site','surge');await done();
  assert.equal(await p.textContent('#now'),'708');assert.ok(await p.isVisible('#failed'));
  await click('#failed');await done();
  await click('[data-tab=grow]');await p.selectOption('#site','lattice');await p.selectOption('#years','3650');await done();
  assert.equal(await p.textContent('#alive'),'79');await click('#reset');await done();
  await click('[data-tab=evolve]');await click('#compare');
  await p.waitForSelector('#ranking button:nth-child(5)',{timeout:60000});
  if(process.argv.includes('--search')){
    await click('#race');await p.waitForSelector('#adopt:visible',{timeout:150000});
    assert.equal(await p.locator('#treeplot button').count(),48);
    await click('#treeplot button:nth-of-type(12)');await click('#adopt');await done();
    await p.waitForFunction(()=>+document.getElementById('now').textContent>2)
  }
  await click('#save');
  const data=JSON.parse(await download('#json'));
  assert.equal(data.links.length,data.totals.joins);
  assert.equal(data.bands.length,data.totals.rings);
  const trial=JSON.parse(await download('#trials'));
  assert.equal(trial.paired.length,4);
  if(process.argv.includes('--search'))assert.equal(trial.progress.length,6);
  assert.ok((await download('#csv')).includes('stressKPa'));
  await click('#downloads form button');
  if(!offline){
    await p.goto(new URL('../',url).href+'?seed=8895&ca=4');
    await p.waitForSelector('#status[hidden]',{state:'attached'});
    const next=new URL(await p.getAttribute('#crown','href'));
    await p.goto(url+next.search);await done();assert.equal(await p.inputValue('#ca'),'4');
    assert.equal(await p.inputValue('#seed'),'8895')
  }
  assert.deepEqual(errors,[]);console.log(url,phone?'touch canvas':'WebGL','links, timeline, fracture, reruns, export and design transfer passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
