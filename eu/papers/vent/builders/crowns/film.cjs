// Use the browser's solver and renderer to record a paired time series.
const {chromium}=require('playwright'),fs=require('node:fs');
const {resolve,join}=require('node:path'),{execFileSync}=require('node:child_process');
(async()=>{
 const root=resolve(process.argv[2]||'frames');fs.mkdirSync(root,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1152,height:728},reducedMotion:'reduce'});
  await p.goto('http://127.0.0.1:'+(process.env.PORT||3000)+'/vent/descent/builders/crowns/movie.mjs');
  await p.setContent(`<link rel="stylesheet" href="../wall.css"><style>
    body{width:1152px;height:728px;background:#071722;color:#f4f5e9}h1{font:43px Georgia;letter-spacing:-1.2px}
    #banner{display:flex;align-items:center;justify-content:space-between;padding:22px 40px 13px}
    #panes{display:flex;border-block:1px solid #2a3d46}
    article{position:relative;width:576px;height:552px;background:radial-gradient(ellipse at 50% 43%,#123c49,#061622)}
    canvas{position:absolute;left:0;top:34px;width:576px;height:496px}
    article+article{border-left:1px solid #2a3d46}
    h2{font:500 19px Inter;margin:19px 0 0;text-align:center;color:#aaf4da}
    footer{margin:23px 40px;color:#b1c9cc;display:flex;justify-content:space-between;font:17px Plex}
    #date{font:21px Plex;color:#f4ca94}em{position:absolute;bottom:14px;left:0;width:100%;font:17px Plex;text-align:center;color:#c3dadb}
    </style><div id="banner"><h1>Living lattice</h1><span id="date"></span></div>
    <div id="panes"><article><h2>No steering or fusion</h2><canvas></canvas><em></em></article>
    <article><h2>Cooler turns and fusion</h2><canvas></canvas><em></em></article></div>
    <footer><span>Europa 976 · Hypothetical surge of 30 cm/s</span><span id="legend"></span></footer>`);
  await p.evaluate(async()=>{
    const {reef}=await import('../reef.mjs'),{fields}=await import('./life.mjs'),{record,frame}=await import('./movie.mjs');
    const movie=[record({...fields.storm,turn:0,join:0}),record(fields.storm)];
    const screens=[...document.querySelectorAll('article')].map(a=>reef(a.querySelector('canvas'),()=>{}));
    await document.fonts.ready;
    window.go=async(d,layer)=>{
      document.querySelector('#date').textContent='Day '+d+' / 1095';
      document.querySelector('#legend').textContent=layer==='living'?'Surface  ·  Living tissue in turquoise':layer==='stress'?'Load  ·  Blue to red, 0–50 kPa':'Fused passages in gold';
      movie.forEach((m,i)=>{
        const v=frame(m,Math.min(m.frames.length-1,Math.round(d/2)));
        const stopped=m.final.breakDay&&d>=m.final.breakDay;
        screens[i].update(v,stopped?'stress':layer,stopped?v.now.index:-1,true);
        const el=document.querySelectorAll('em')[i];
        el.style.color=stopped?'#ffad7e':'#c3dadb';
        el.textContent=stopped?'Failure limit at day '+m.final.day+' · Run stopped':v.totals.living+' live bands  ·  '+v.links.length+' joins  ·  '+v.now.worst.toFixed(1)+' kPa'
      });
      await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
    }
  });
  for(const [day,layer] of [[480,'living'],[700,'joins'],[1095,'stress'],[1095,'living'],[1095,'joins']]){
    await p.evaluate(([d,k])=>go(d,k),[day,layer]);await p.screenshot({path:join(root,layer+day+'.jpg'),quality:96})
  }
  if(process.argv.includes('--stills'))return;
  for(let i=0;i<190;i++){
    const day=Math.min(1095,i*8),layer=i<66?'living':i<86?'joins':i<105?'stress':i<154?'living':i<172?'joins':'stress';
    const path=join(root,'f'+i+'.jpg');
    if(day>=1095)fs.copyFileSync(join(root,layer+'1095.jpg'),path);
    else{
      await p.evaluate(([d,k])=>go(d,k),[day,layer]);await p.screenshot({path,quality:94})
    }
  }
 }finally{await b.close()}
 execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','12','-i',join(root,'f%d.jpg'),'-vcodec','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',resolve(root,'../Europa-976-living-lattice.mp4')])
})().catch(e=>{console.error(e);process.exitCode=1});
