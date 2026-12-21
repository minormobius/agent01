// Shared browser/Node instrument host. The score owns note choices, string
// assignment and touch. Studio models the strings, soundboard and body.
import {NOTE_BYTES,PIANO_GAIN,GUITAR_GAIN,StereoConvolver,resample,convolveOnce,roomImpulse,parseWav} from '../../studio/cycle/music.js';
import {Whale} from './whale.js';

export const rate=44100;
export const movements=['The jaw','The cuts','The lower sea'];
export const mix={piano:.93,guitar:.65,whale:.8};
const wasm=bytes=>new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
export function openBand(score,duo,body){
 return new Band(wasm(score),wasm(duo),parseWav(body.buffer.slice(body.byteOffset,body.byteOffset+body.byteLength)));
}
export function phrase(score,index,scene,wave){
 const bar=index%16,turn=Math.floor(index/16)%3,c=score.chord(bar);
 const time=index*score.bar_seconds(),notes=[];
 for(let n=0;n<6;n++){
  const midi=score.piano_pitch(bar,n,scene,turn);
  if(midi)notes.push({at:time+score.piano_time(n,turn),dur:score.piano_hold(n),midi,vel:score.hammer(n,scene,wave),inst:0});
 }
 for(let n=0;n<7;n++){
  const string=score.guitar_string(c,n,scene,turn);
  if(!string)continue;
  const midi=score.guitar_pitch(c,string);
  // A pluck ends before the next attack on that particular string.
  const at=time+.5*n+.013*Math.sin(index*19+n*12.3)+.014;
  for(const prev of notes)if(prev.string===string)prev.dur=Math.min(prev.dur,at-prev.at-.035);
  notes.push({at,dur:Math.min(2.86,time+score.bar_seconds()-at-.018),midi,vel:score.pluck(n,scene,wave),inst:1,string});
 }
 return notes.sort((a,b)=>a.at-b.at);
}
function stage(X,notes){
 if(X.ps_note_bytes()!==NOTE_BYTES||X.ps_stage_max()<notes.length)throw Error('Incompatible Studio note layout');
 const view=new DataView(X.memory.buffer);
 notes.forEach(({at,dur,midi,vel,inst,string},i)=>{
  const p=X.ps_stage_ptr()+i*NOTE_BYTES;
  view.setFloat64(p,Math.round(at*rate),true);
  view.setFloat64(p+8,Math.round((at+dur)*rate),true);
  view.setFloat32(p+16,midi,true);view.setFloat32(p+20,vel,true);
  view.setInt32(p+24,inst,true);view.setInt32(p+28,string||0,true);
  view.setInt32(p+32,0,true);view.setFloat32(p+36,0,true);
 });
 X.ps_push(notes.length);
}
class Band {
 constructor(score,X,body){
  this.score=score;this.X=X;this.bar=0;this.frame=0;this.call=null;this.reply=false;
  this.voice=new Whale(score,rate);
  X.ps_begin(rate,PIANO_GAIN);
  const B=this.B=X.ps_block();
  const b=resample(body.x,body.rate,rate);
  const norm=Math.sqrt(b.reduce((sum,v)=>sum+v*v,0));
  const responses=roomImpulse(.5,.3,.25,rate).map(ir=>convolveOnce(b.map(v=>v/norm),ir));
  this.body=new StereoConvolver(...responses,B);
  const chamber=roomImpulse(2.8,1.18,1,rate);
  for(const ir of chamber)ir.fill(0,0,Math.round(.024*rate));
  this.room=new StereoConvolver(...chamber,B);
  this.mono=new Float32Array(B);this.guitar=new Float32Array(B*2);
  this.previous=null;this.lastScene=-1;
 }
 render(blocks,{scene=0,wave=0,levels=mix,until=Infinity}={}){
  const {score,X,B,mono,guitar,voice}=this;
  const pcm=new Float32Array(blocks*B*2),events=[],start=this.frame/rate;
  if(scene===2&&this.lastScene!==2)this.reply=true;
  this.lastScene=scene;
  const gain={...levels,wave,whale:levels.whale*[.06,.091,.14][scene]};
  for(let j=0;j<blocks;j++){
   const t=this.frame/rate;
   if(this.bar*score.bar_seconds()<(this.frame+B)/rate&&this.bar*score.bar_seconds()<until){
    const bar=this.bar++,at=bar*score.bar_seconds();
    const notes=phrase(score,bar,scene,wave);
    stage(X,notes);events.push(...notes);
    // Leave room for the whale to finish a call across a bar line.
    if(bar%4===2||scene===2&&bar%4===0)this.call={at:at+.22,kind:Math.floor(bar/2)%3};
   }
   if(this.reply&&voice.age<0&&t<until){this.call={at:t,kind:0};this.reply=false}
   X.ps_render(B);
   const piano=new Float32Array(X.memory.buffer,X.ps_piano_ptr(),B*2);
   const force=new Float32Array(X.memory.buffer,X.ps_guitar_ptr(),B);
   guitar.fill(0);this.body.process(force,guitar,0,GUITAR_GAIN*.8,GUITAR_GAIN);
   const old=this.previous||gain;
   const offset=j*B;
   let first=0,last=0;
   for(let i=0;i<B;i++){
    if(this.call&&this.frame+i>=this.call.at*rate){
     if(voice.age<0)voice.sing(this.call.kind,scene===2?5.8:4.4);
     this.call=null;
    }
    const f=i/B,keys=old.piano+f*(levels.piano-old.piano),strings=old.guitar+f*(levels.guitar-old.guitar);
    const whale=(old.whale+f*(gain.whale-old.whale))*voice.next(old.wave+f*(wave-old.wave));
    if(!first)first=voice.pitch;
    last=voice.pitch;
    const l=keys*piano[i*2]+strings*guitar[i*2]+whale;
    const r=keys*piano[i*2+1]*.82+strings*guitar[i*2+1]+.94*whale;
    pcm[(offset+i)*2]=l;pcm[(offset+i)*2+1]=r;mono[i]=.5*(l+r);
   }
   if(first)events.push({at:t,dur:B/rate,inst:2,hz:first,end:last||first});
   this.previous=gain;
   const air=.18+.102*scene;
   this.room.process(mono,pcm,offset,air,air);
   this.frame+=B;
  }
  // Keep the three stems additive up to Studio's soft ceiling.
  for(let i=0;i<pcm.length;i++){
   const v=pcm[i];
   if(Math.abs(v)>.6)pcm[i]=Math.sign(v)*(.6+.4*Math.tanh((Math.abs(v)-.6)/.4));
  }
  return {pcm,events,start};
 }
}
