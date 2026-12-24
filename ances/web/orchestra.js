import {mix,rate} from '../music/perform.js';
// The game and listening room share one instrument bank and audio clock.
// Only the worker synthesizes samples. Keep less than a second in flight.
let ctx,worker,bus,timer,sleep,busy=false,next=0,origin=0,playing=false;
let swim=false,preview=false,room=false,fault='',wave=0,scene=0,arrangement=0,answer=false;
const levels={...mix},notes=[];
try{
 const stored=JSON.parse(localStorage.getItem('ances:mix:v1'));
 for(const k in levels)if(Number.isFinite(stored?.[k]))levels[k]=Math.min(1,Math.max(0,stored[k]));
}catch{}
function problem(){
 fault='Couldn’t start the instruments. Try Play again.';
 worker?.terminate();worker=null;busy=false;playing=false;
 clearInterval(timer);preview=false;
 if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.06);
}
function pump(){
 if(!playing||busy||!worker||next>ctx.currentTime+.56)return;
 busy=true;
 const phase=(Math.max(0,next-origin)+6)%14;
 worker.postMessage({scene:room?arrangement:scene,wave:room?1/(1+((phase-10.85)/1.07)**4):wave,answer,levels});
 answer=false;
}
function schedule({data:{pcm,events,start}}){
 busy=false;
 const buffer=ctx.createBuffer(2,pcm.length/2,rate);
 for(let ch=0;ch<2;ch++){
  const data=buffer.getChannelData(ch);
  for(let i=0;i<data.length;i++)data[i]=pcm[2*i+ch];
 }
 const source=ctx.createBufferSource();
 source.buffer=buffer;source.connect(bus);
 const time=Math.max(next,ctx.currentTime+.035);
 origin=time-start;
 source.start(time);next=time+buffer.duration;
 notes.push(...events);
 while(notes.length&&notes[0].at<start-12)notes.shift();
 pump();
}
export function startWorker(){
 const src=document.getElementById('instruments').textContent;
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
function update(){
 const want=(room?preview:swim)&&!document.hidden;
 if(!ctx||want===playing)return;
 playing=want;clearTimeout(sleep);clearInterval(timer);
 if(!want){
  bus.gain.setTargetAtTime(0,ctx.currentTime,.026);
  sleep=setTimeout(()=>ctx.suspend().catch(()=>{}),180);
  return;
 }
 ctx.resume().catch(()=>{});
 if(!worker){
  try{
   worker=startWorker();worker.onmessage=schedule;worker.onerror=problem;
   notes.length=0;next=origin=ctx.currentTime;fault='';
  }catch{return problem()}
 }
 bus.gain.setTargetAtTime(room?.94:.55,ctx.currentTime,.08);
 timer=setInterval(pump,78);pump();
}
export function context(){
 if(!ctx&&window.AudioContext){
  ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
 }
 return ctx;
}
export function accompany(on){swim=on;update()}
export function passage(area,pressure){scene=area;wave=pressure}
export function singBack(){if(swim||preview)answer=true}
export function desk(open){
 room=open;preview=false;update();
}
export function audition(on){
 if(!context()){fault='Audio is unavailable in this browser.';return}
 preview=on;update();
}
export function choose(i){arrangement=i}
export function volume(k,v){
 levels[k]=Math.max(0,Math.min(1,v));
 try{localStorage.setItem('ances:mix:v1',JSON.stringify(levels))}catch{}
}
export function performanceState(){
 return {notes,time:ctx?Math.max(0,ctx.currentTime-origin):0,levels,arrangement,preview,fault,ready:notes.length>0};
}
document.addEventListener('visibilitychange',update);
