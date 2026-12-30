// Pass 19, build (Morphyx, 12-20). node dev.mjs just.json pair.wav ctrl.wav
// Pass 19, build (Morphyx, 12-20). node dev.mjs just.json pair.wav ctrl.wav [window s, default 0.6]
// same score except for her cell's tuning, so frame by frame (pass 12's envelope, 40 ms / 10 ms) the difference
// pair - control at his pitch is what the miss does. For each of her verse 3 cell notes, over her 0.3 s and the 0.3 s
// after: the largest |pair - ctrl| in dB at partials 1-3, and the mean. Her E (3/2, 2 c) and A (2/1, 0 c) are the nulls.
import fs from 'node:fs';
const [sf,pf,cf,ws]=process.argv.slice(2); const WIN=+(ws??0.6);
function load(f){const b=fs.readFileSync(f);const sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,x=new Float64Array(N);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768;}return{x,sr};}
function env({x,sr},at,dur,f){const L=Math.round(0.04*sr),o=[];for(let t=at;t+0.04<=at+dur+1e-9;t+=0.01){const s0=Math.round(t*sr);let re=0,im=0;for(let k=0;k<L;k++){const w=0.5-0.5*Math.cos(2*Math.PI*k/(L-1));re+=x[s0+k]*w*Math.cos(2*Math.PI*f*k/sr);im+=x[s0+k]*w*Math.sin(2*Math.PI*f*k/sr);}o.push(10*Math.log10(re*re+im*im+1e-20));}return o;}
const s=JSON.parse(fs.readFileSync(sf)),P=load(pf),C=load(cf);
const v3=s.marks.find(m=>m.section.startsWith('verse3')).at, co=s.marks.find(m=>m.section.startsWith('coda')).at;
const her=s.parts.filter(p=>p.instrument==='piano').flatMap(p=>p.events).filter(e=>e.at>=v3&&e.at<co&&Math.abs(e.dur-0.3)<1e-6);
const hz=m=>440*2**((m-69)/12);
console.log('her note   at    miss c   |pair-ctrl| max / mean dB at partial 1, 2, 3');
for(const e of her){const m=Math.round(e.midi),miss=(e.midi-m)*100;
  const r=[1,2,3].map(k=>{const a=env(P,e.at,WIN,hz(m)*k),b=env(C,e.at,WIN,hz(m)*k),d=a.map((v,i)=>Math.abs(v-b[i]));return `${Math.max(...d).toFixed(1).padStart(5)} / ${(d.reduce((x,y)=>x+y,0)/d.length).toFixed(1).padStart(4)}`;});
  console.log(`midi ${m} ${e.at.toFixed(1).padStart(5)}  ${miss.toFixed(1).padStart(6)}    ${r.join('    ')}`);}
