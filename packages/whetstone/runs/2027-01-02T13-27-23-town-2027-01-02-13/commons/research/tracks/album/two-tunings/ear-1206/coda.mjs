// Ear pass 13 (Mozzie, 12-06). Coda only, 35.0 to 37.2 s. Per 0.1 s: broadband RMS (dB) of the piano alone
// and of the pair; and the dB range of the Goertzel envelope (40 ms frames, 10 ms hop, pass 12's) at 554.37 Hz,
// his C#4's 2nd partial and her A2's 5th, over each cell C#, for pair and variant.
import fs from 'node:fs';
const [pf,po,vf,vo]=process.argv.slice(2);
function load(f){const b=fs.readFileSync(f);let o=12,fmt,data;while(o<b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')fmt={ch:b.readUInt16LE(o+10),sr:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22),fl:b.readUInt16LE(o+8)};if(id==='data')data=b.subarray(o+8,o+8+n);o+=8+n+(n&1);}const N=data.length/(fmt.bits/8)/fmt.ch,x=new Float64Array(N);for(let i=0;i<N;i++)x[i]=fmt.fl===3?data.readFloatLE(i*4*fmt.ch):fmt.bits===16?data.readInt16LE(i*2*fmt.ch)/32768:data.readInt32LE(i*4*fmt.ch)/2**31;return{x,sr:fmt.sr};}
const rms=({x,sr},a,d)=>{let s=0,n=0;for(let i=Math.round(a*sr);i<Math.round((a+d)*sr);i++){s+=x[i]*x[i];n++;}return (10*Math.log10(s/n+1e-20)).toFixed(1);};
function env({x,sr},at,dur,f){const L=Math.round(0.04*sr),o=[];for(let t=at;t+0.04<=at+dur;t+=0.01){const s0=Math.round(t*sr);let re=0,im=0;for(let k=0;k<L;k++){const w=0.5-0.5*Math.cos(2*Math.PI*k/(L-1));re+=x[s0+k]*w*Math.cos(2*Math.PI*f*k/sr);im+=x[s0+k]*w*Math.sin(2*Math.PI*f*k/sr);}o.push(10*Math.log10(re*re+im*im+1e-20));}return o;}
const P=load(pf),PO=load(po),V=load(vf),VO=load(vo);
console.log('t      pair  pianoalone | variant  variant-piano');
for(let t=35.0;t<37.15;t+=0.1)console.log(t.toFixed(1),' ',rms(P,t,0.1),rms(PO,t,0.1),' |',rms(V,t,0.1),rms(VO,t,0.1));
const r=v=>(Math.max(...v)-Math.min(...v)).toFixed(1);
for(const at of [35.5,36.1]){const a=env(P,at,0.3,554.37),b=env(V,at,0.3,554.37);console.log(`C# at ${at}: 554 Hz range pair ${r(a)} dB peak ${Math.max(...a).toFixed(1)}, variant ${r(b)} dB peak ${Math.max(...b).toFixed(1)}`);}
