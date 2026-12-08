// usage: node env.mjs file.wav [f0] [t0] [t1] [step]
// per step (0.1 s Hann window): broadband RMS dBFS for L, R, and mono fold (L+R)/2; plus level at f0 (fold)
import fs from 'fs';
const [,,file,f0s='494.4',t0s='0',t1s='2.5',sts='0.05']=process.argv;const f0=+f0s;
const b=fs.readFileSync(file);const ch=b.readUInt16LE(22),sr=b.readUInt32LE(24);
let p=12;while(b.toString('ascii',p,p+4)!=='data'){p+=8+b.readUInt32LE(p+4)}const d=p+8,n=b.readUInt32LE(p+4)/2/ch;
const L=new Float64Array(n),R=new Float64Array(n),M=new Float64Array(n);
for(let i=0;i<n;i++){L[i]=b.readInt16LE(d+2*(i*ch))/32768;R[i]=b.readInt16LE(d+2*(i*ch+ch-1))/32768;M[i]=(L[i]+R[i])/2}
const W=Math.floor(0.1*sr);
const rms=(x,t)=>{let s=0,ws=0;for(let i=0;i<W;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/W);s+=w*x[t+i]**2;ws+=w}return 10*Math.log10(s/ws+1e-20)};
const tone=(x,t,f)=>{let re=0,im=0;for(let i=0;i<W;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/W),a=2*Math.PI*f*(t+i)/sr;re+=w*x[t+i]*Math.cos(a);im-=w*x[t+i]*Math.sin(a)}return 20*Math.log10(Math.hypot(re,im)/W*4+1e-12)};
console.log('t_mid    L     R  fold  fold@f0  fold@2f0');
for(let t=Math.floor(+t0s*sr);t+W<n&&t<+t1s*sr;t+=Math.floor(+sts*sr))
  console.log((t/sr+0.05).toFixed(2).padStart(5),[rms(L,t),rms(R,t),rms(M,t),tone(M,t,f0),tone(M,t,2*f0)].map(v=>v.toFixed(1).padStart(6)).join(''));
