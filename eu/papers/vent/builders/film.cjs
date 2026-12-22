// Render the same simulated time series used by the browser. Requires a local
// static server rooted in eu/public, Chromium, Playwright and ffmpeg.
const {chromium}=require('playwright'),{execFileSync}=require('node:child_process');
const {resolve,join}=require('node:path'),fs=require('node:fs');
(async()=>{
 const root=resolve(process.argv[2]||'frames');
 const port=process.env.PORT||3000;
 fs.mkdirSync(root,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:960,height:768},reducedMotion:'reduce'});
  await p.goto('http://127.0.0.1:'+port+'/vent/descent/builders/network.mjs');
  await p.setContent(`<link rel="stylesheet" href="wall.css"><style>body{background:radial-gradient(ellipse at 55% 36%,#174552,#031018 80%);width:960px;height:768px}canvas{position:absolute;width:760px;height:730px;right:21px;top:8px}section{position:absolute;left:38px;top:31px}h1{font-size:46px;margin-top:13px}em,small{display:block;margin-top:25px;font-style:normal;color:#b6d6d7;font:15px Plex}b{color:#94f0c5;font:26px Plex}footer{position:absolute;left:38px;bottom:29px;font:16px Plex;color:#ffcf94}#line{position:absolute;bottom:0;background:#96eccb;height:6px}</style>
    <canvas></canvas><section><div class="tag">Europa 976 &nbsp; / &nbsp; Speculative evolution</div><h1>The living wall</h1><em>Day</em><b id="day"></b><em>Height</em><b id="height"></b><em>Live tips</em><b id="tips"></b><em>Hot flow</em><b id="flow"></b></section><footer></footer><div id="line"></div>`);
  await p.evaluate(async()=>{
    const {reef}=await import('./reef.mjs'),{record,frame}=await import('./movie.mjs'),{base}=await import('./network.mjs');
    const scene=reef(document.querySelector('canvas'),()=>{}),m=record(base);
    const el=id=>document.getElementById(id);
    await document.fonts.ready;
    window.go=async(d,layer='living')=>{
      const a=frame(m,d),v=a.totals;
      scene.update(a,layer,-1,true);
      el('day').textContent=d;
      el('height').textContent=v.height.toFixed(1)+' mm';
      el('tips').textContent=v.tips;
      el('flow').textContent=v.flow.toFixed(3)+' g/s';
      el('line').style.width=d/7.2+'%';
      document.querySelector('footer').textContent=layer==='channel'?'Hot channels  ·  Inlet temperature falls from base to tips':'Warm spring  ·  Seed 976';
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    }
  });
  const overlay=await p.addStyleTag({content:'section,footer{visibility:hidden}'});
  for(const [d,k] of [[0,'living'],[420,'living'],[720,'living'],[720,'channel']]){
    await p.evaluate(([d,k])=>go(d,k),[d,k]);
    await p.locator('canvas').screenshot({path:join(root,k+d+'.png')})
  }
  if(process.argv.includes('--stills'))return;
  await overlay.evaluate(s=>s.remove());
  for(let i=0;i<=240;i++){
    const d=Math.min(720,Math.max(0,(i-12)*4));
    const layer=i>210?'channel':'living';
    const file=j=>join(root,'f'+j+'.jpg');
    if(i>0&&i<=12||i>192&&i<=210||i>211)fs.copyFileSync(file(i-1),file(i));
    else{
      await p.evaluate(([d,k])=>go(d,k),[d,layer]);
      await p.screenshot({path:file(i),quality:95})
    }
  }
 }finally{await b.close()}
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','15','-i',join(root,'f%d.jpg'),'-vcodec','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',resolve(root,'../Europa-976-living-wall.mp4')])
})().catch(e=>{console.error(e);process.exitCode=1});
