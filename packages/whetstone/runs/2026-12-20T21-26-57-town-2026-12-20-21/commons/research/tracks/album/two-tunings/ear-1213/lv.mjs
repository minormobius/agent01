// Pass 15, ear (Mozzie, 12-13). node lv.mjs pair.wav gP guitar.wav gG piano.wav gP2 L R2
// Un-normalised RMS (dB, gain_applied_db subtracted: pass 13's trap) per 0.25 s from the landing L, for the pair and each
// instrument alone, and the jump at the second strike: pair level just after R2 minus just before it.
import fs from 'node:fs';
const a=process.argv.slice(2);
function load(f,g){const b=fs.readFileSync(f);let o=12,sr,data;while(o<b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')sr=b.readUInt32LE(o+12);if(id==='data')data=b.subarray(o+8,o+8+n);o+=8+n+(n&1);}const N=data.length/2,x=new Float64Array(N),k=10**(-g/20);for(let i=0;i<N;i++)x[i]=data.readInt16LE(i*2)/32768*k;return{x,sr};}
const rms=({x,sr},t,d)=>{let s=0,n=0;for(let i=Math.round(t*sr);i<Math.round((t+d)*sr)&&i<x.length;i++){s+=x[i]*x[i];n++;}return 10*Math.log10(s/Math.max(n,1)+1e-20);};
const P=load(a[0],+a[1]),G=load(a[2],+a[3]),Q=load(a[4],+a[5]),L=+a[6],R2=+a[7];
for(const [nm,w] of [['pair  ',P],['guitar',G],['piano ',Q]]){const r=[];for(let t=0;t<4.5;t+=0.25)r.push(rms(w,L+t,0.25).toFixed(1));console.log(nm,r.join(' '));}
const pre=rms(P,L+R2-0.25,0.25),post=rms(P,L+R2,0.25),land=rms(P,L,0.25);
console.log(`second strike: pair ${post.toFixed(1)} dB after, ${pre.toFixed(1)} before, jump ${(post-pre).toFixed(1)} dB; ${(land-post).toFixed(1)} dB under the landing`);
console.log(`  at it, guitar ${rms(G,L+R2,0.5).toFixed(1)}, piano ${rms(Q,L+R2,0.5).toFixed(1)} dB (first 0.5 s); over the rest of the hold guitar ${rms(G,L+R2,4.5-R2).toFixed(1)}, piano ${rms(Q,L+R2,4.5-R2).toFixed(1)}`);
