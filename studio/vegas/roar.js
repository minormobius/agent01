// A swept exhaust pulse, filtered road noise and one-shot collision transients.
export function soundKit(){
 let ctx,master,osc,drive,filter,air,noise,wind
 let on=true
 function noiseSource(){
  const source=ctx.createBufferSource()
  source.buffer=noise;source.loop=true
  return source
 }
 function unlock(){
  if(!on)return
  if(!ctx)try{
   ctx=new AudioContext()
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=2.4
   drive=ctx.createGain()
   drive.connect(filter).connect(master)
   osc=[1,1.014,2.002,.504].map((ratio,i)=>{
    const pulse=ctx.createOscillator()
    pulse.type=i%2?'triangle':'sawtooth'
    pulse.connect(drive);pulse.start()
    return {pulse,ratio}
   })
   const road=noiseSource()
   wind=ctx.createBiquadFilter();wind.type='lowpass'
   air=ctx.createGain()
   road.connect(wind).connect(air).connect(master);road.start()
  }catch{on=false;return}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function crash(force){
  if(!on||!ctx)return
  const t=ctx.currentTime,hit=noiseSource(),body=ctx.createBiquadFilter(),gain=ctx.createGain()
  body.type='lowpass';body.frequency.setValueAtTime(4700,t);body.frequency.exponentialRampToValueAtTime(150,t+.47)
  gain.gain.setValueAtTime(Math.min(.61,force/28),t);gain.gain.exponentialRampToValueAtTime(.002,t+.59)
  hit.connect(body).connect(gain).connect(master);hit.start();hit.stop(t+.63)
  const thud=ctx.createOscillator(),amp=ctx.createGain()
  thud.frequency.setValueAtTime(113,t);thud.frequency.exponentialRampToValueAtTime(28,t+.32)
  amp.gain.setValueAtTime(Math.min(.51,force*.02),t);amp.gain.exponentialRampToValueAtTime(.001,t+.39)
  thud.connect(amp).connect(master);thud.start();thud.stop(t+.42)
 }
 function update(active,gas,rpm,speed,boost){
  if(!ctx)return
  const to=(p,v,t=.064)=>p.setTargetAtTime(v,ctx.currentTime,t)
  to(master.gain,on&&active?.66:0,.03)
  to(filter.frequency,115+rpm*(gas?740:340))
  to(drive.gain,gas?.065:.027)
  for(const {pulse,ratio} of osc)to(pulse.frequency,ratio*(38+rpm*151))
  to(air.gain,.012+speed*.0014+(boost?.095:0))
  to(wind.frequency,410+speed*9+(boost?1700:0))
 }
 function signal(green){
  if(!ctx||!on)return
  const beep=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
  beep.frequency.value=green?1100:550
  const end=t+(green?.32:.13)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.18,t+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,end)
  beep.connect(gain).connect(master);beep.start(t);beep.stop(end)
 }
 return {unlock,crash,update,signal,get on(){return on},mute(){if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.02)},
  toggle(){on=!on;unlock();return on},dispose(){if(ctx)ctx.close().catch(()=>{})}}
}

// Band-limited airflow pulsed at blade-pass frequency. A separate, wider
// band models the wind past the windshield as airspeed increases.
export function rotorSound(){
 let ctx,master,noise,rotor,blade,wind,gust,enabled=true
 function unlock(){
  if(!enabled)return
  if(!ctx)try{
   ctx=new AudioContext()
   const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
   const samples=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true
   rotor=ctx.createBiquadFilter();rotor.type='lowpass';rotor.frequency.value=135;rotor.Q.value=5
   const chops=ctx.createGain();chops.gain.value=.46
   const pulse=ctx.createGain();pulse.gain.value=.42
   blade=ctx.createOscillator();blade.type='triangle';blade.frequency.value=14.6
   blade.connect(pulse).connect(chops.gain);blade.start()
   noise.connect(rotor).connect(chops).connect(master)
   wind=ctx.createBiquadFilter();wind.type='lowpass';wind.frequency.value=650
   gust=ctx.createGain();gust.gain.value=.025
   noise.connect(wind).connect(gust).connect(master)
   noise.start()
  }catch{enabled=false;return}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function update(c,paused){
  if(!master)return
  const to=(p,v)=>p.setTargetAtTime(v,ctx.currentTime,.08)
  const speed=Math.hypot(c.vs,c.vx)/92,lift=Math.abs(c.vh)/27
  to(master.gain,enabled&&!paused?.68:0)
  to(blade.frequency,14.64+1.52*lift+.67*speed)
  to(rotor.frequency,137+88*lift+45*speed)
  to(wind.frequency,610+1460*speed)
  to(gust.gain,.033+.116*speed)
 }
 return {unlock,update,toggle(){enabled=!enabled;unlock();return enabled},dispose(){ctx?.close().catch(()=>{})}}
}

// Free air rushing past the helmet, then the short pressure pulse of
// the lines taking the load. Only create audio after an explicit tap.
export function windSound(){
 let ctx,filter,gain,enabled=false
 function update(g){
  if(!ctx)return
  const active=enabled&&g&&!g.paused&&!g.impact
  const speed=active?Math.min(1,g.speed/65):0
  const snap=active?4*g.opening*(1-g.opening):0
  const flutter=active?1+.08*Math.sin(14*g.time)+.05*Math.sin(23*g.time):1
  filter.frequency.setTargetAtTime(260+1750*speed*speed+420*snap,ctx.currentTime,.09)
  gain.gain.setTargetAtTime((.19*speed*speed+.24*snap)*flutter,ctx.currentTime,.045)
 }
 function toggle(g){
  if(!ctx)try{
   ctx=new AudioContext()
   const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   const wind=ctx.createBufferSource()
   wind.buffer=noise;wind.loop=true
   filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.3
   gain=ctx.createGain();gain.gain.value=0
   wind.connect(filter).connect(gain).connect(ctx.destination)
   wind.start()
  }catch{ctx=null;return false}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  enabled=!enabled
  update(g)
  return enabled
 }
 return {toggle,update}
}
