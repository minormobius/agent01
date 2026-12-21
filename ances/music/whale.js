// The Rattle voice runs at sample rate. The host keeps the integrator
// continuous between blocks, and supplies oscillators and filtered breath.
const tau=2*Math.PI;
export class Whale {
 constructor(score,rate){
  this.score=score;this.rate=rate;this.age=-1;this.phase=0;
  this.seed=92831;this.breath=0;this.flutter=0;this.pitch=0;
 }
 sing(kind,seconds){
  this.kind=kind;this.length=Math.round(seconds*this.rate);
  this.age=0;this.phase=0;
 }
 next(wave){
  if(this.age<0)return 0;
  const u=this.age/this.length,t=this.age/this.rate;
  const noise=(this.seed=Math.imul(this.seed,1664525)+1013904223>>>0)/2147483648-1;
  this.breath+=.093*(noise-this.breath);
  this.flutter+=.0018*(noise-this.flutter);
  const wobble=.77*Math.sin(14*t+1.6*Math.sin(3*t))+.55*Math.sin(33*t)+this.flutter*9;
  this.pitch=this.score.whale_pitch(u,this.kind,wave,wobble);
  this.phase+=tau*this.pitch/this.rate;
  // As the breath catches, the low register splits into a rough subharmonic.
  const catchInThroat=.09+.42*Math.sin(Math.PI*u*1.6)**4;
  const p=this.phase+.105*Math.sin(this.phase*2.014)+this.breath*.105+catchInThroat*Math.sin(this.phase*.5);
  const formant=.66*Math.sin(p*3)+.29*Math.sin(p*4+.53*Math.sin(t*3))+.13*Math.sin(p*6);
  const value=this.score.whale_sample(u,wave,Math.sin(p),Math.sin(2*p+.22),formant,this.breath*(1+Math.sin(4*p)));
  if(++this.age>=this.length){this.age=-1;this.pitch=0}
  return value;
 }
}
