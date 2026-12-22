// Print and timelapse directly from the recorded tree. No network or running server.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const site=path.resolve(__dirname,'../../../public/vent/descent');
const folder=path.resolve(process.argv[2]||'cache');
const name='Europa-976-vent-tree';
const run=(cmd,args,opt={})=>execFileSync(cmd,args,{cwd:site,...opt});
const tmp=path.join(__dirname,'cache');
fs.mkdirSync(folder,{recursive:true});fs.mkdirSync(tmp,{recursive:true});
async function output(){
 const lib=run(process.env.ESBUILD||'esbuild',['--bundle','--format=iife','--global-name=treeLib'],{input:"export * from './lineage.mjs'; export * from './art.mjs'"}).toString();
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1400,height:1400}});
  await p.addScriptTag({content:lib});
  const svg=await p.evaluate(binary=>{
   const {layout,unpack,art,pen,svgTree,colors,palette}=treeLib;
   const vals=new Float64Array(Uint8Array.from(atob(binary),s=>s.charCodeAt(0)).buffer),tree=unpack(vals.subarray(4),vals[0]);
   const canvas=document.createElement('canvas'),ct=canvas.getContext('2d');
   canvas.width=canvas.height=1440;
   window.frame=(g,print=false)=>{
    const s=layout(tree,g);
    const label=(txt,x,y,size,color,align='left',type='sans-serif')=>{
     ct.font=size+'px '+type;ct.textAlign=align;ct.fillStyle=color;ct.fillText(txt,x,y)
    };
    ct.fillStyle='#06171e';ct.fillRect(0,0,1440,1440);
    ct.save();ct.translate(720,720);ct.lineCap=ct.lineJoin='round';
    const scale=print?1.44:1.248;ct.scale(scale,scale);
    art(pen(ct),tree,s,'shift');ct.restore();
    if(!print){
     label('EUROPA 976    /    SPECULATIVE EVOLUTION',55,55,22,'#8adfc2','left','monospace');
     label('The vent tree',52,123,60,'#fff6db','left','serif');
     label('GENERATION',1380,55,22,'#8adfc2','right','monospace');
     label(String(g).padStart(2,'0')+' / 84',1384,123,53,'#fff6db','right','serif');
     label(s.tips+' living '+(s.tips===1?'colony':'colonies'),55,1336,34,'#fff6db');
     label(g?s.clades+' founding families':'One founder',55,1386,29,'#93c4bf');
     label('Inherited thermal shift',1380,1323,26,'#bdd5d2','right');
     palette.forEach((c,i)=>{ct.fillStyle=c;ct.fillRect(1123+i,1340,1,9)});
     label('−16 °C',1122,1386,24,'#b2d1e6');label('+16 °C',1380,1386,24,'#ffd2dd','right');
    }
    return canvas.toDataURL('image/png').split(',')[1]
   };
   return svgTree(tree,layout(tree,84),'shift','Six vents  /  Seed 976')
  },zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'fixtures/diverse.dat'))).toString('base64'));
  fs.writeFileSync(path.join(folder,name+'.svg'),svg);
  fs.writeFileSync(path.join(tmp,'tree.png'),Buffer.from(await p.evaluate(()=>frame(84,true)),'base64'));
  if(process.argv.includes('--movie')){
   const dir=fs.mkdtempSync(path.join(tmp,'frames-'));
   try{
    for(let g=0;g<=84;g++)fs.writeFileSync(path.join(dir,g+'.png'),Buffer.from(await p.evaluate(j=>frame(j),g),'base64'));
    run('ffmpeg',['-loglevel','error','-y','-framerate','5','-i',dir+'/%d.png','-vf','tpad=start_mode=clone:start_duration=1:stop_mode=clone:stop_duration=4,fps=30,format=yuv420p','-c:v','libx264','-threads','3','-crf','15','-movflags','+faststart',path.join(folder,name+'.mp4')]);
   }finally{fs.rmSync(dir,{recursive:true,force:true})}
  }
 }finally{await b.close()}
}
output().catch(e=>{console.error(e);process.exitCode=1});
