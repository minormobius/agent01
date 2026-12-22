// Smoke tests with a running server, or a network-isolated bundle.
const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const bundle=process.argv[2]==='--bundle'?fs.readFileSync(process.argv[3]):null;
const url=bundle?'http://localhost/tree.html':process.argv[2]||'http://127.0.0.1:3000/vent/descent/';
async function check(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox',process.env.NO_GL?'--disable-webgl':'--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1370,height:915}});
  const issues=[];
  p.on('request',r=>{if(r.url().endsWith('.dat'))issues.push('Saved history fetched')});
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
  p.on('pageerror',e=>issues.push(e.message));
  p.on('response',r=>{if(r.status()>=400)issues.push(r.url())});
  if(bundle)await p.route('**/*',route=>{
    if(route.request().isNavigationRequest()&&route.request().url().startsWith(url))return route.fulfill({contentType:'text/html',body:bundle});
    issues.push(route.request().url().slice(0,100));return route.abort()
  });
  async function ready(){await p.waitForSelector('#export:enabled',{timeout:40000});assert.deepEqual(issues,[])}
  const text=id=>p.textContent('#'+id);
  const scrub=g=>p.locator('#time').evaluate((e,g)=>{e.value=g;e.dispatchEvent(new Event('input'))},g);
  const take=async id=>{
    const [file]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
    return fs.readFileSync(await file.path(),'utf8')
  };
  const day=t=>p.locator('#day').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t);
  await p.goto(url);await p.waitForSelector('#wait',{state:'hidden'});await day(-1);
  assert.equal(await text('live'),'0');
  assert.equal(await p.isVisible(process.env.NO_GL?'#unrolled':'#chimney'),true);
  await day(0);assert.equal(await text('live'),'1');
  await day(50);assert.equal(await text('live'),'214');
  await day(128);assert.equal(await text('live'),'930');
  await ready();await day(50);assert.equal(await text('live'),'214');
  if(!process.env.NO_GL){await p.click('#cut');await p.click('#flat')}
  await p.selectOption('#layer','heat');await p.click('#unrolled');
  assert.ok((await text('sample')).includes('Patch'));
  await p.click('#dismiss');await p.selectOption('#layer','life');
  await day(128);await p.click('#play');
  await p.waitForFunction(()=>document.querySelector('#gen').textContent==='1');
  await day(0);assert.equal(await text('live'),'16');
  await p.selectOption('#where','5');assert.equal(await p.inputValue('#where'),'5');
  await p.click('#loop');await day(64);await p.click('#play');
  await p.waitForFunction(()=>document.querySelector('#day').value==='-1');
  assert.equal(await text('gen'),'1');await p.click('#loop');
  await scrub(84);await p.selectOption('#where','0');await day(64);
  assert.equal(await text('live'),'416');
  await p.locator('#population button').first().click();await p.click('#inspectOwner');
  assert.equal(await text('colName'),'C7969');
  await p.click('#followLine');await scrub(83);
  assert.ok((await text('relative')).includes('C7969'));
  await p.click('#next');assert.equal(await p.inputValue('#where'),'0');
  await p.click('#toTree');
  assert.deepEqual(await Promise.all(['births','tips','founders'].map(text)),['8,065','88','5']);
  assert.equal(await p.locator('#families .clade').count(),5);
  await p.click('#inspect');assert.equal(await text('colName'),'C2169');
  assert.equal(await p.locator('#splits .clade').count(),2);
  await p.locator('#splits .clade').first().click();
  assert.equal(await text('colName'),'C2261');
  await p.click('#parent');assert.equal(await text('colName'),'C2169');
  await p.click('#trace');await p.click('#exit');await p.locator('.vent').first().click();
  assert.equal(await text('colName'),'C7982');assert.equal(await p.locator('#path button').count(),85);
  await p.click('#parent');const parent=await text('colName');await p.click('#daughter');
  await p.click('#whole');await p.selectOption('#color','family');
  await p.click('#in');await p.click('#center');await p.click('#export');
  const data=JSON.parse(await take('save'));
  assert.equal(+parent.slice(1),data.colonies[7982][1]);
  assert.equal(data.reefs.length,505);
  assert.equal((await take('newick')).match(/:1/g).length,8064);
  assert.ok((await take('survivors')).includes('C7982:1'));
  const svg=await take('svg');
  assert.ok(svg.endsWith('</svg>'));
  assert.ok(await p.evaluate(s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror'),svg));
  await p.keyboard.press('Escape');await scrub(23);await p.click('#export');
  const rows=(await take('csv')).trim().split('\n').slice(1);
  assert.equal(rows.length,1+96*23);
  assert.equal(rows.reduce((n,r)=>n+Number(r.split(',')[5]),0),rows.length-1);
  assert.equal((await take('environment')).trim().split('\n').length,2+6*23);
  await p.keyboard.press('Escape');await scrub(0);
  assert.equal(await text('births'),'1');
  await p.click('#play');await p.waitForFunction(()=>Number(document.querySelector('#gen').textContent)>=2);
  await p.click('#play');await scrub(84);
  await p.click('[data-tab=study]');await p.locator('#outcomes button').nth(1).click();await ready();
  assert.equal(await p.inputValue('#treatment'),'reversal');
  await p.setViewportSize({width:320,height:640});
  const pos=await p.locator('#tree').boundingBox();
  await p.locator('.vent').last().click();await p.click('#root');
  assert.equal(await text('colName'),'Founder');
  assert.deepEqual(await p.locator('#tree').boundingBox(),pos);
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=320&&document.querySelector('#panel').scrollWidth<=320));
  await p.click('#methods');await p.click('#guide .close');
  await p.click('#edit');await p.click('#restore');await p.click('#knobs .primary');await ready();
  assert.equal(await p.inputValue('#treatment'),'diverse');
  await p.goto(url+'?id=2169&focus=1');await ready();assert.equal(await text('colName'),'C2169');
  assert.equal(await p.getAttribute('#trace','aria-pressed'),'true');
  await p.click('[data-tab=study]');await p.click('#rescueCase');await ready();assert.equal(await text('colName'),'C4801');
  assert.equal(await p.inputValue('#seed'),'32652');await scrub(48);assert.equal(await text('gen'),'48');
  await p.click('#toLife');await p.selectOption('#where','5');await day(64);
  assert.equal(await text('live'),'0');await scrub(51);await day(64);
  assert.equal(await text('live'),'33');
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=320&&document.querySelector('#panel').scrollWidth<=320));
  await p.goto(url+'?view=tree&seed=8895');await ready();
  assert.equal(await text('tips'),'82');assert.deepEqual(issues,[]);
  console.log(bundle?'Offline':'Server','passed local growth, extinctions, turnover, looping, lineage tracking, mobile scroll, presets, exports, deep link, new seed in WASM');
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
