// An optional nondiegetic sound bed. The energy envelope follows the clock.
let ctx,bus,bass,wind,cut,active=false
export function sound(t,playing){
 if(!ctx)return
 const x=ctx.currentTime
 const impact=t>=0?Math.exp(-t/29):0
 const rise=t<0?Math.exp(t/9):0
 const rain=Math.exp(-Math.abs(t-2200)/1500)
 bus.gain.setTargetAtTime(active&&playing?.49:0,x,.14)
 bass.gain.setTargetAtTime(.04+.1*rise+.44*impact+.03*rain,x,.09)
 wind.gain.setTargetAtTime(.29+rise*.6+impact*1.9+rain*.55,x,.06)
 cut.frequency.setTargetAtTime(135+rise*900+impact*580+rain*260,x,.11)
}
export function toggle(t,playing){
 if(!ctx){
  ctx=new AudioContext()
  bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
  bass=ctx.createGain();bass.connect(bus)
  for(let f of [36.71,55.05,73.56,110.2,146.7]){
   let o=ctx.createOscillator(),gain=ctx.createGain()
   gain.gain.value=30/f;o.frequency.value=f;o.connect(gain);gain.connect(bass);o.start()
  }
  const b=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate)
  for(let c=0;c<2;c++){
   let a=b.getChannelData(c)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  wind=ctx.createGain();wind.connect(bus)
  cut=ctx.createBiquadFilter();cut.type='lowpass';cut.connect(wind)
  const n=ctx.createBufferSource()
  n.buffer=b;n.loop=true;n.connect(cut);n.start()
 }
 ctx.resume();active=!active;sound(t,playing)
 return active
}
