// Render actual snapshots from the client data and 3-D scene, then encode locally.
const {chromium}=require('playwright'),fs=require('fs'),{join,resolve}=require('path'),{execFileSync}=require('child_process');
(async()=>{
 const dir=resolve(process.argv[2]||'frames');fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 await p.goto('http://127.0.0.1:'+(process.env.PORT||4321)+'/vent/field/field.mjs');
 await p.setContent('<link rel="stylesheet" href="field.css"><style>body{margin:0}canvas{position:absolute;top:0;left:0}#sea{width:864px;height:486px}#plan{width:1170px;height:563px}#rows{width:1170px;height:300px}</style><canvas id="sea"></canvas><canvas id="plan"></canvas><canvas id="rows"></canvas><canvas id="out" width="1280" height="720"></canvas>');
 p.on('pageerror',e=>console.log(e.message));
 await p.evaluate(async()=>{
   const {simulate}=await import('./field.mjs'),{reef,colors}=await import('./reef.mjs'),{chart}=await import('./chart.mjs'),{history}=await import('./history.mjs');
   await Promise.all([document.fonts.load('20px Inter'),document.fonts.load('20px Plex')]);
   const run=simulate(),gl=reef(sea,()=>{}),map=chart(plan,()=>{}),tracks=history(rows,()=>{}),ctx=out.getContext('2d');
   rows.width=1170;rows.height=300;
   map.resize();map.set(run);
   gl.resize();gl.set(run);gl.update(0,49);gl.focus(49);gl.orbit(-.32);
   const white='#f1f8f3',orange='#ffbe72',mint='#85efce',gray='#aec9cc',bg='#06161e';
   function label(x,y,txt,size=22,tone=white,font='Inter',a='left'){
    ctx.font=size+'px '+font;ctx.textAlign=a;ctx.fillStyle=tone;ctx.fillText(txt,x,y)
   }
   function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   function banner(y,title){
    label(50,46,'EUROPA 976    /    HYPOTHETICAL FIELD    ·    600 × 200 m',17,mint,'Plex');
    label(50,100,title,39,white,'Inter');label(1220,95,'YEAR '+String(y).padStart(3,'0'),28,orange,'Plex','right')
   }
   function footer(y){
    const r=run.sample[y];rect(52,627,1176,2,'#254958');rect(52,627,1176*y/300,3,mint);
    const arr=['Crown','Veil','Spire'];
    for(let k=0;k<3;k++)label(51+185*k,679,arr[k]+'  '+r.live[k],22,colors[k]);
    label(1225,679,r.occupied+' of 96 patches occupied',22,white,'Inter','right')
   }
   window.film=n=>{
    rect(0,0,1280,720,bg);
    if(n<93||n>=237){
      const y=n<93?Math.min(52,Math.floor(53*(n/93)**1.65)):Math.min(300,57+Math.floor((n-237)*.92));
      banner(y,n<93?'Six founders on a fractured terrace':'Three centuries of settlement');
      map.paint(y,49,'map',n/12);
      ctx.drawImage(plan,47,82,1186,562);
      label(54,576,n<93?'Each dot is a patch. Lines trace the last four years of settlement.':y<300?'Open patches can change hands as the mineral builds up or breaks away.':'88 patches hosted a colony. The field saw 827 returns after local losses.',22,gray);
      footer(y)
    }else{
      const y=n<132?52:n<174?53:n<202?57:57+Math.floor((n-202)/2);
      gl.update(y,49);gl.orbit(.0045);gl.paint(n/12);ctx.drawImage(sea,0,0,1280,720);
      const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,'#03141beb');g.addColorStop(.4,'#03141b00');g.addColorStop(.61,'#03141b00');g.addColorStop(1,'#03141bff');rect(0,0,1280,720,g);
      label(50,52,'EUROPA 976    /    SPLIT ROCK    ·    D02',19,mint,'Plex');label(1225,52,'YEAR '+y,24,orange,'Plex','right');
      label(50,595,y<53?'The original Spire colony':y<57?'The chimney sheds 168 kg of mineral':'A Crown settles here from 105 m away',38);
      label(50,642,y<53?'One of six introductions has persisted for 52 years.':y<57?'The colony dies. A channel remains open.':'Its parent lives at C01, in the next cluster to the west.',24,white);
      label(50,688,'Simulated patch  ·  Living tips enlarged for visibility',16,gray,'Plex')
    }
    return out.toDataURL('image/jpeg',.92).split(',')[1]
   };
   window.poster=()=>{
     gl.update(40,16);gl.focus(16);gl.paint(5);
     ctx.drawImage(sea,0,0,1280,720);
     return out.toDataURL('image/jpeg',.97).split(',')[1]
   }
 });
 for(let n=0;n<546;n++){
  const f=join(dir,String(n).padStart(4,'0')+'.jpg');
  const data=await p.evaluate(i=>window.film(i),n);fs.writeFileSync(f,Buffer.from(data,'base64'));
  if(n%50===0)console.log(n)
 }
 fs.writeFileSync(join(dir,'poster.jpg'),Buffer.from(await p.evaluate(()=>window.poster()),'base64'));
 }finally{await b.close()}
 execFileSync('ffmpeg',['-nostdin','-v','error','-y','-framerate','12','-i',join(dir,'%04d.jpg'),'-vf','fps=24,format=yuv420p','-c:v','libx264','-threads','3','-crf','18','-movflags','+faststart',resolve(process.argv[3]||'Europa-976-vent-field.mp4')])
})()
