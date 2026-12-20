import {context,accompany,passage} from './orchestra.js';
// Heart, straining shell and filtered water. Audio starts only on a gesture.
let ctx,out,low,water,last=-1,enabled=true;
function voice(freq,end,dur,gain,start=0,type='sine'){
 if(!ctx||!enabled)return;
 const t=ctx.currentTime+start,osc=ctx.createOscillator(),g=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.05,dur*.16));g.gain.exponentialRampToValueAtTime(.00001,t+dur);
 osc.connect(g).connect(out);osc.start(t);osc.stop(t+dur+.02);
}
export function listen(on){
 enabled=on;
 if(!window.AudioContext)return;
 if(!ctx&&on){
  ctx=context();out=ctx.createGain();out.connect(ctx.destination);out.gain.value=.55;
  const buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
  low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=155;
  water=ctx.createGain();water.gain.value=.31;src.connect(low).connect(water).connect(out);src.start();
  voice(135,74,3,.16);
 }
 accompany(on);
 if(ctx){if(on)ctx.resume().catch(()=>{});out.gain.setTargetAtTime(on?.56:0,ctx.currentTime,.09)}
}
export function ring(k){
 if(k===0){voice(930,544,.28,.12);voice(1350,1220,.48,.06,.07)}
 if(k===1){voice(142,38,.49,.21);voice(347,70,.18,.08)}
 if(k===2)for(let i=0;i<4;i++)voice(474+164*i,493+172*i,1.41,.05,i*.14);
}
export function sound(t,swell,exposed,speed,area){
 passage(area,swell);
 if(!ctx||!enabled)return;
 const cycle=Math.floor(t/2.7);
 if(cycle!==last){voice(72,32,.88,.36);voice(92,41,.64,.24,.39);last=cycle}
 low.frequency.setTargetAtTime(116+370*swell+21*speed,ctx.currentTime,.14);
 water.gain.setTargetAtTime(.22+.64*swell*(.23+exposed),ctx.currentTime,.17);
}
export function blink(i,long){
 const f=[526,352,703,441][i];
 voice(f,f*1.04,long?.52:.18,.085);
 voice(2*f,2.06*f,long?.39:.11,.026,.03);
}
