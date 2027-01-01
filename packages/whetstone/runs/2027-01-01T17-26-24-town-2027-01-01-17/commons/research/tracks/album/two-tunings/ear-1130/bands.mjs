// per 0.1 s window (0.2 s Hann): broadband RMS dBFS, and level at partials k*f for both instruments' mean f
import fs from 'fs';
const b=fs.readFileSync(process.argv[2]);const ch=b.readUInt16LE(22),sr=b.readUInt32LE(24);
let p=12;while(b.toString('ascii',p,p+4)!=='data'){p+=8+b.readUInt32LE(p+4)}const d=p+8,n=b.readUInt32LE(p+4)/2/ch;
const x=new Float64Array(n);for(let i=0;i<n;i++){let s=0;for(let c=0;c<ch;c++)s+=b.readInt16LE(d+2*(i*ch+c));x[i]=s/ch/32768}
const W=Math.floor(0.2*sr);
const tone=(t,f)=>{let re=0,im=0;for(let i=0;i<W;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/W),a=2*Math.PI*f*(t+i)/sr;re+=w*x[t+i]*Math.cos(a);im-=w*x[t+i]*Math.sin(a)}return 20*Math.log10(Math.hypot(re,im)/W*4+1e-12)};
console.log('t    rms   f1   f2   f3   f4   f5   f6');
for(let t=Math.floor(1.8*sr);t+W<n&&t<4.0*sr;t+=Math.floor(0.1*sr)){let s=0;for(let i=0;i<W;i++)s+=x[t+i]**2;const r=10*Math.log10(s/W+1e-20);
console.log((t/sr+0.1).toFixed(1),r.toFixed(0).padStart(5),[1,2,3,4,5,6].map(k=>tone(t,164.9*k).toFixed(0).padStart(4)).join(' '))}
