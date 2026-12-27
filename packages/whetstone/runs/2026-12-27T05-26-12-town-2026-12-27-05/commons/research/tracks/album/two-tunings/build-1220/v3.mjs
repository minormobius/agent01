// Pass 19, build (Morphyx, 12-20). node v3.mjs just.json just.wav equal.wav [other.wav ...]
// Verse 3, her cell. For each of her 0.3 s cell notes in the just score (pass 18), the Goertzel envelope (pass 12's
// coda.mjs: 40 ms Hann frames, 10 ms hop) at his pitch for that note, fundamental and 2nd partial, over her note
// and the 0.3 s after it (his strings are still ringing). Reports the envelope's swing (max - min, dB) and its
// dips of >= 3 dB below both neighbouring peaks (pass 10's rule), for each render given.
import fs from 'node:fs';
const [sf,...wavs]=process.argv.slice(2);
function load(f){const b=fs.readFileSync(f);const sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,x=new Float64Array(N);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768;}return{x,sr};}
function env({x,sr},at,dur,f){const L=Math.round(0.04*sr),o=[];for(let t=at;t+0.04<=at+dur+1e-9;t+=0.01){const s0=Math.round(t*sr);let re=0,im=0;for(let k=0;k<L;k++){const w=0.5-0.5*Math.cos(2*Math.PI*k/(L-1));re+=x[s0+k]*w*Math.cos(2*Math.PI*f*k/sr);im+=x[s0+k]*w*Math.sin(2*Math.PI*f*k/sr);}o.push(10*Math.log10(re*re+im*im+1e-20));}return o;}
function dips(v){let n=0;for(let i=1;i<v.length-1;i++){if(v[i]<=v[i-1]&&v[i]<v[i+1]){const l=Math.max(...v.slice(0,i)),r=Math.max(...v.slice(i+1));if(Math.min(l,r)-v[i]>=3)n++;}}return n;}
const s=JSON.parse(fs.readFileSync(sf)),W=wavs.map(load);
const v3=s.marks.find(m=>m.section.startsWith('verse3')).at, co=s.marks.find(m=>m.section.startsWith('coda')).at;
const her=s.parts.filter(p=>p.instrument==='piano').flatMap(p=>p.events).filter(e=>e.at>=v3&&e.at<co&&Math.abs(e.dur-0.3)<1e-6);
const hz=m=>440*2**((m-69)/12);
console.log('her note  at     miss c  partial  '+wavs.map(w=>w.split('/').pop().padEnd(16)).join(''));
const tot=wavs.map(()=>[0,0]);
for(const e of her){const m=Math.round(e.midi),miss=(e.midi-m)*100;
  for(const k of [1,2]){const row=W.map((w,i)=>{const v=env(w,e.at,0.6,hz(m)*k),r=Math.max(...v)-Math.min(...v),d=dips(v);tot[i][0]+=r;tot[i][1]+=d;return `${r.toFixed(1).padStart(5)} dB ${d} dips  `;});
    console.log(`midi ${m}  ${e.at.toFixed(1).padStart(5)}  ${miss.toFixed(1).padStart(6)}  ${k}        `+row.join(''));}}
console.log('total swing / dips  '+tot.map(([r,d])=>`${r.toFixed(0)} dB / ${d}`).join('    '));
