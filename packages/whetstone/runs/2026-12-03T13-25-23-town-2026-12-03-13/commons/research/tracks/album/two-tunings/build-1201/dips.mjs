// usage: node dips.mjs file.wav t0 t1 ; broadband RMS (0.1 s Hann, 0.025 s hop) per channel L,R,fold,
// detrended by a straight line in dB over [t0,t1]; prints the residual's deepest dip (peak-to-trough between neighbouring maxima) and count of dips >= 3 dB
import fs from 'fs';
const [,,file,a='0.3',z='1.8']=process.argv;
const b=fs.readFileSync(file);const ch=b.readUInt16LE(22),sr=b.readUInt32LE(24);
let p=12;while(b.toString('ascii',p,p+4)!=='data'){p+=8+b.readUInt32LE(p+4)}const d=p+8,n=b.readUInt32LE(p+4)/2/ch;
const S={L:new Float64Array(n),R:new Float64Array(n),fold:new Float64Array(n)};
for(let i=0;i<n;i++){S.L[i]=b.readInt16LE(d+2*i*ch)/32768;S.R[i]=b.readInt16LE(d+2*(i*ch+ch-1))/32768;S.fold[i]=(S.L[i]+S.R[i])/2}
const W=Math.floor(0.1*sr),H=Math.floor(0.025*sr);
for(const [k,x] of Object.entries(S)){const T=[],V=[];
 for(let t=Math.floor(+a*sr);t+W<n&&t<+z*sr;t+=H){let s=0,ws=0;for(let i=0;i<W;i++){const w=0.5-0.5*Math.cos(2*Math.PI*i/W);s+=w*x[t+i]**2;ws+=w}T.push(t/sr+0.05);V.push(10*Math.log10(s/ws+1e-20))}
 const m=T.length,mt=T.reduce((q,v)=>q+v)/m,mv=V.reduce((q,v)=>q+v)/m;let sxy=0,sxx=0;for(let i=0;i<m;i++){sxy+=(T[i]-mt)*(V[i]-mv);sxx+=(T[i]-mt)**2}
 const sl=sxy/sxx,r=V.map((v,i)=>v-(mv+sl*(T[i]-mt)));
 const dips=[];for(let i=1;i<m-1;i++)if(r[i]<r[i-1]&&r[i]<=r[i+1]){let l=Math.max(...r.slice(0,i)),h=Math.max(...r.slice(i+1));dips.push([T[i],Math.min(l,h)-r[i]])}
 dips.sort((p,q)=>q[1]-p[1]);
 console.log(k.padEnd(5),'slope',sl.toFixed(1),'dB/s  dips>=3dB:',dips.filter(q=>q[1]>=3).length,' deepest:',dips.slice(0,3).map(q=>q[0].toFixed(2)+'s '+q[1].toFixed(1)+'dB').join(', '))}
