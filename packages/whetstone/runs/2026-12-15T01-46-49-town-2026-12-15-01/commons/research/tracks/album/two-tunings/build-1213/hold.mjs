// Pass 14, build (Morphyx, 12-13). The meeting's hold, 36.7 s to 42.7 s (landing, 4.5 s written, 1.5 s of tail).
// node hold.mjs exact.wav gainE miss.wav gainM label
// Un-normalised (level minus the render's gain_applied_db, pass 13's trap). Prints the pair's RMS per 0.5 s, then, at each partial
// of A (110 Hz up), how far apart the exact unison and the 1.96 c miss are in the Goertzel envelope (40 ms frames,
// 10 ms hop, pass 12's), window by window.
import fs from 'node:fs';
const [ef,eg,mf,mg,label]=process.argv.slice(2);
function load(f,g){const b=fs.readFileSync(f);let o=12,fmt,data;while(o<b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')fmt={sr:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22)};if(id==='data')data=b.subarray(o+8,o+8+n);o+=8+n+(n&1);}const N=data.length/2,x=new Float64Array(N),k=10**(-g/20);for(let i=0;i<N;i++)x[i]=data.readInt16LE(i*2)/32768*k;return{x,sr:fmt.sr};}
const E=load(ef,+eg),M=load(mf,+mg),T0=36.7,T1=42.7;
const rms=({x,sr},a,d)=>{let s=0,n=0;for(let i=Math.round(a*sr);i<Math.round((a+d)*sr)&&i<x.length;i++){s+=x[i]*x[i];n++;}return 10*Math.log10(s/n+1e-20);};
function env({x,sr},f){const L=Math.round(0.04*sr),o=[];for(let t=T0;t+0.04<=T1;t+=0.01){const s0=Math.round(t*sr);let re=0,im=0;for(let k=0;k<L&&s0+k<x.length;k++){const w=0.5-0.5*Math.cos(2*Math.PI*k/(L-1));re+=x[s0+k]*w*Math.cos(2*Math.PI*f*k/sr);im+=x[s0+k]*w*Math.sin(2*Math.PI*f*k/sr);}o.push(10*Math.log10(re*re+im*im+1e-20));}return o;}
const top=rms(E,T0,0.1);
const row=[];for(let t=T0;t<T1-0.01;t+=0.5)row.push((rms(E,t,0.5)-top).toFixed(1));
console.log(`${label}: pair RMS per 0.5 s from the landing, dB under its first 0.1 s:`,row.join(' '));
// Gated: a frame counts only where the exact pair's envelope at that partial is within 30 dB of its own peak,
// so deep-tail noise can't pass for a difference. Most apart (dB) per window after the landing; '-' = silent.
const W=[[0,1],[1,2],[2,3],[3,4.5],[4.5,6]];
console.log('  partial | '+W.map(w=>`+${w[0]}-${w[1]} s`).join(' | '));
for(let h=1;h<=8;h++){const f=110*h,a=env(E,f),b=env(M,f),pk=Math.max(...a);
  const c=W.map(([u,v])=>{let m=-1;a.forEach((x,j)=>{const t=j*0.01;if(t>=u&&t<v&&x>=pk-30)m=Math.max(m,Math.abs(x-b[j]));});return m<0?'  -  ':m.toFixed(1).padStart(5);});
  console.log(`  ${String(f).padStart(4)} Hz | `+c.join(' | '));}
