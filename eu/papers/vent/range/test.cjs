const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  for(const w of [1330,375,768,991,320]){
   const p=await b.newPage({viewport:{width:w,height:960},hasTouch:w<600});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.context().setOffline(true);
   await p.setContent(fs.readFileSync(process.argv[2],'utf8'));
   const text=a=>p.textContent('#'+a);
   assert.deepEqual(errors,[]);assert.equal(await text('terraces'),'1,000');
   if(process.argv[3]&&[1330,375].includes(w))await p.screenshot({path:process.argv[3]+'/app'+w+'.png',fullPage:true});
   const layout=async()=>assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&!/NaN|undefined/.test(document.body.innerText)),w+'px');
   for(let i=0;i<7;i++){
    const el=p.locator('nav button').nth(i);
    if(w<600)await el.tap();else await el.click();
    if(w===1330)console.log(i,await text('total'),await text('near'),await text('available'),await text('need'));
    await layout()
   }
   await p.click('#reroll');assert.equal(await text('seed'),'Map 8895');
   await p.locator('#range').fill('4537');assert.equal(await text('total'),await text('catch'));
   await p.selectOption('#target','1000');
   await p.selectOption('#fraction','100');await p.selectOption('#group','1');
   assert.equal(await text('near'),'1,000,000 / 1,000,000');await layout();
   if(w===1330){
    for(let i=0;i<21;i++){await p.selectOption('#design',String(i));await layout()}
    await p.selectOption('#fraction','1');await p.selectOption('#group','400');
    await p.selectOption('#design','0');await p.locator('#range').fill('100');
    assert(await p.evaluate(()=>{
     for(const [n,m] of [[1000,400],[47,5],[100,1],[1999,10],[100,100]]){
      const g=mapData(n,m);
      if(g.inside(1)!==n||g.need(n)>Math.PI*R||g.inside(0)<1)return false;
      for(let i=1;i<=n;i+=Math.max(1,Math.round(n/32))){
       const t=g.need(i);
       if(g.inside(Math.min(1,Math.sin(t/km)**2+1e-9))<i)return false;
       if(t>0&&g.inside(Math.sin(t/km)**2-1e-9)>=i)return false
      }
     }return true
    }))
   }
   await layout();assert.deepEqual(errors,[]);console.log(w,'passed');await p.close()
  }
 }finally{await b.close()}
})()
