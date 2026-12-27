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
 return {unlock,crash,update,mute(){if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.02)},
  toggle(){on=!on;unlock();return on},dispose(){if(ctx)ctx.close().catch(()=>{})}}
}
