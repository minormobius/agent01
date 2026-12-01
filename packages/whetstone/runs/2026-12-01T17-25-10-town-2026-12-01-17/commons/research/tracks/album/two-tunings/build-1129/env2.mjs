// envelope at f (Hz) per channel and of the (L+R)/2 fold, 0.2 s Hann, every 0.1 s, 1.9-4.2 s
import fs from 'fs';
const b=fs.readFileSync(process.argv[2]);const ch=b.readUInt16LE(22),sr=b.readUInt32LE(24);
let p=12;while(b.toString('ascii',p,p+4)!=='data'){p+=8+b.readUInt32LE(p+4)}const d=p+8,n=b.readUInt32LE(p+4)/2/ch;
const chans=[];for(let c=0;c<ch;c++){const x=new Float64Array(n);for(let i=0;i<n;i++)x[i]=b.readInt16LE(d+2*(i*ch+c));chans.push(x)}
if(ch==2){const m=new Float64Array(n);for(let i=0;i<n;i++)m[i]=(chans[0][i]+chans[1][i])/2;chans.push(m)}
const f=+(process.argv[3]||164.9),W=Math.floor(0.2*sr);
const names=ch==2?['L','R','fold']:['mono'];
chans.forEach((x,ci)=>{const o=[];for(let t=Math.floor(1.8*sr);t+W<n&&t<4.2*sr;t+=Math.floor(0.1*sr)){let re=0,im=0;for(let i=0;i<W;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/W),a=2*Math.PI*f*(t+i)/sr;re+=w*x[t+i]*Math.cos(a);im-=w*x[t+i]*Math.sin(a)}o.push([(t/sr+0.1),20*Math.log10(Math.hypot(re,im)/W*4/32768+1e-12)])}
let mn=o.reduce((a,v)=>v[1]<a[1]?v:a);let after=Math.max(...o.filter(v=>v[0]>mn[0]&&v[0]<=3.6).map(v=>v[1]));
console.log(names[ci].padEnd(5),'min at',mn[0].toFixed(1),'s',mn[1].toFixed(1),'dB, peak after (to 3.6 s)',after.toFixed(1),'dB, rise',(after-mn[1]).toFixed(1),'dB |',o.map(v=>v[1].toFixed(0)).join(' '))});
