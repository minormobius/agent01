// Pass 20, tune (Modulo, 12-27). node curve.mjs piano.wav gain_db t0 t1: her RMS per 50 ms, dB un-normalised.
import fs from 'node:fs';const a=process.argv.slice(2);
const b=fs.readFileSync(a[0]),sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,k=10**(-(+a[1])/20);
const x=new Float64Array(N);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768*k;}
const r=[];for(let t=+a[2];t<+a[3]-1e-9;t+=0.05){let e=0,n=0;for(let i=Math.round(t*sr);i<Math.round((t+0.05)*sr);i++){e+=x[i]*x[i];n++;}r.push(t.toFixed(2)+' '+(10*Math.log10(e/n+1e-20)).toFixed(1));}
console.log(r.join('  '));
