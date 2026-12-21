import test from 'node:test';
import assert from 'node:assert/strict';
import {instrument} from './music/render.mjs';
import {phrase,rate,mix} from './music/perform.js';
import {take} from './music/take.js';
import {Whale} from './music/whale.js';

const {score}=instrument();
test('Four bars fit one contraction. Miri opens with two short knocks and a long one',()=>{
 assert.equal(4*score.bar_seconds(),14);
 const knocks=phrase(score,0,0,0).filter(n=>n.inst===0&&n.midi>60);
 assert.deepEqual(knocks.map(n=>n.midi),[74,76,77]);
 assert(knocks[0].dur<.5&&knocks[1].dur<.5&&knocks[2].dur>1.5);
 assert.equal(score.piano_pitch(0,0,1,0),62);
 assert(score.hammer(0,1,1)>score.hammer(0,1,0));
 assert(phrase(score,0,2,0).length<phrase(score,0,0,0).length);
});

test('All three turns on both banks and in the channel fit the keyboard and real guitar strings',()=>{
 const open=[0,64,59,55,50,45,40];
 for(let scene=0;scene<3;scene++){
  const ends=open.map(()=>0);
  for(let bar=0;bar<48;bar++){
   const notes=phrase(score,bar,scene,bar%2);
   let at=score.bar_seconds()*bar;
   for(const n of notes){
    assert(n.at>=at&&n.at<(bar+1)*score.bar_seconds());
    at=n.at;
    assert(n.dur>.05&&Number.isInteger(n.midi)&&n.midi>=21&&n.midi<=108);
    if(n.inst===0){assert(n.vel>0&&n.vel<=1);continue}
    assert(n.string>=1&&n.string<=6);
    const fret=n.midi-open[n.string];
    assert(fret>=0&&fret<=19);
    assert(n.vel>=20&&n.vel<=220);
    assert(n.at>=ends[n.string]);ends[n.string]=n.at+n.dur;
   }
  }
 }
});

test('Three whale calls, pressure bend, continuous phase and a return to silence',()=>{
 const a=new Whale(score,rate);
 assert.equal(a.next(0),0);
 assert.equal(new Set([0,1,2].map(k=>score.whale_pitch(.15,k,0,0))).size,3);
 for(let k=0;k<3;k++){
  assert(score.whale_pitch(.34,k,1,0)>score.whale_pitch(.34,k,0,0));
  a.sing(k,.4);let power=0,previous=0;
  for(let i=0;i<rate*.4;i++){
   const v=a.next(.6);
   assert(Math.abs(v-previous)<.21);previous=v;power+=v*v;
  }
  assert(power>1&&Math.abs(previous)<.0001);
  assert.equal(a.pitch,0);assert.equal(a.next(.6),0);
 }
});

test('Studio streams both instruments. A reply starts in the next block. Muting all three leaves silence',()=>{
 for(const k of Object.keys(mix).concat('mute')){
  const band=instrument(),levels={piano:0,guitar:0,whale:0};
  if(k!=='mute')levels[k]=1;
  band.reply=true;
  const {pcm,events}=band.render(14,{levels});
  assert(events.some(n=>n.inst===2&&n.at===0&&n.hz>60));
  assert(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
  assert.equal(pcm.some(v=>Math.abs(v)>.001),k!=='mute');
 }
});
test('The worker and the offline renderer agree down to the sample across block boundaries',()=>{
 const a=instrument(),b=instrument(),opts={scene:2,wave:.7};
 const {pcm}=a.render(5,opts);
 for(let block=0;block<5;block++){
  const packet=b.render(1,opts);
  assert.equal(packet.start,block*b.B/rate);
  assert.deepEqual(packet.pcm,pcm.subarray(block*2*b.B,(block+1)*2*b.B));
 }
});
test('A mixdown includes a five-second tail and a valid stereo 16-bit WAV header',()=>{
 const {wav,seconds,peak,rms}=take(instrument(),{scene:0,bars:1});
 const file=Buffer.from(wav);
 assert.equal(seconds,8.5);assert.equal(wav.length,44+4*8.5*rate);
 assert.equal(file.toString('ascii',0,4),'RIFF');assert.equal(file.toString('ascii',8,12),'WAVE');
 assert.equal(file.readUInt32LE(24),rate);assert.equal(file.readUInt16LE(22),2);
 assert.equal(file.readUInt16LE(34),16);assert.equal(file.readUInt32LE(40),file.length-44);
 assert(peak<1&&rms>.001);
 assert.equal(file.readInt32LE(file.length-4),0);
});
