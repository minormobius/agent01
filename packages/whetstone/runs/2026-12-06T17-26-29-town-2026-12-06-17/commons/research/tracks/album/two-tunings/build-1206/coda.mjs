// Pass 12: the coda cell, pair (piano just) against a control with the piano's coda cell in equal.
// Goertzel envelope at the guitar's pitch over each 0.3 s cell note, 40 ms frames, 10 ms hop: dB range.
import fs from 'node:fs';
const [pf, cf, scf] = process.argv.slice(2);
function load(f){const b=fs.readFileSync(f);let o=12,fmt,data;while(o<b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')fmt={ch:b.readUInt16LE(o+10),sr:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22),fl:b.readUInt16LE(o+8)};if(id==='data')data=b.subarray(o+8,o+8+n);o+=8+n+(n&1);}const N=data.length/(fmt.bits/8)/fmt.ch,x=new Float64Array(N);for(let i=0;i<N;i++)x[i]=fmt.fl===3?data.readFloatLE(i*4*fmt.ch):fmt.bits===16?data.readInt16LE(i*2*fmt.ch)/32768:data.readInt32LE(i*4*fmt.ch)/2**31;return{x,sr:fmt.sr};}
function env({x,sr},at,dur,midi){const f=440*2**((midi-69)/12),L=Math.round(0.04*sr),o=[];for(let t=at;t+0.04<=at+dur;t+=0.01){const s0=Math.round(t*sr);let re=0,im=0;for(let k=0;k<L;k++){const w=0.5-0.5*Math.cos(2*Math.PI*k/(L-1));re+=x[s0+k]*w*Math.cos(2*Math.PI*f*k/sr);im+=x[s0+k]*w*Math.sin(2*Math.PI*f*k/sr);}o.push(10*Math.log10(re*re+im*im+1e-20));}return o;}
const P=load(pf),C=load(cf),sc=JSON.parse(fs.readFileSync(scf));
const g=sc.parts.filter(p=>p.instrument==='guitar').at(-1).events.slice(1,5);
const pn=sc.parts.filter(p=>p.instrument==='piano').at(-1).events.slice(1,5);
g.forEach((e,i)=>{const a=env(P,e.at,e.dur,e.midi),b=env(C,e.at,e.dur,e.midi);const r=v=>(Math.max(...v)-Math.min(...v)).toFixed(1);const miss=((pn[i]?.midi??e.midi)-e.midi)*100;console.log(`coda cell ${i+1} midi ${e.midi} miss ${miss.toFixed(1)} c: pair range ${r(a)} dB, ctrl range ${r(b)} dB, pair peak ${Math.max(...a).toFixed(1)}, ctrl peak ${Math.max(...b).toFixed(1)}`);});
