// Print a performance from bar one into a portable stereo PCM file. Both the
// phone's listening room and the Node command use this writer.
import {rate,mix} from './perform.js';

export function take(band,{scene='suite',bars=16,levels=mix}={},progress=()=>{}){
 const until=bars*band.score.bar_seconds(),frames=Math.ceil((until+5)*rate);
 const wav=new Uint8Array(44+frames*4),view=new DataView(wav.buffer);
 const text=(offset,s)=>wav.set(new TextEncoder().encode(s),offset);
 const u32=(offset,n)=>view.setUint32(offset,n,true);
 const u16=(offset,n)=>view.setUint16(offset,n,true);
 text(0,'RIFF');u32(4,wav.length-8);text(8,'WAVEfmt ');u32(16,16);
 u16(20,1);u16(22,2);u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);
 text(36,'data');u32(40,frames*4);
 let peak=0,power=0,previous=0;
 while(band.frame<frames){
  const offset=band.frame,t=(offset+band.B-1)/rate;
  // Select the bank for the block containing the next downbeat.
  const area=scene==='suite'?(t<14?0:t<28?1:t<49?2:0):Number(scene);
  const wave=1/(1+(((t+6)%14-10.85)/1.07)**4);
  const {pcm}=band.render(1,{scene:area,wave,levels,until});
  for(let i=0;i<band.B&&offset+i<frames;i++){
   const frame=offset+i,left=frames-1-frame;
   const fade=left<rate*2?Math.sin(left*Math.PI/(4*rate))**2:1;
   for(let ch=0;ch<2;ch++){
    const v=pcm[i*2+ch]*fade;
    if(!Number.isFinite(v)||Math.abs(v)>1)throw Error('Bad sample at frame '+frame);
    peak=Math.max(peak,Math.abs(v));power+=v*v;
    view.setInt16(44+4*frame+2*ch,Math.round(v*32767),true);
   }
  }
  const percent=Math.min(100,Math.floor(100*band.frame/frames));
  if(percent>previous){progress(percent);previous=percent}
 }
 return {wav,peak,rms:Math.sqrt(power/(2*frames)),seconds:frames/rate};
}
