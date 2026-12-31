// Pass 17, ear (Mozzie, 12-20). node sec.mjs song.json pair.wav gP guitar.wav gG piano.wav gQ
// Un-normalised RMS per section (gain_applied_db subtracted, pass 13's trap): pair, guitar alone, piano alone.
import fs from 'node:fs';
const a=process.argv.slice(2), s=JSON.parse(fs.readFileSync(a[0],'utf8'));
function load(f,g){const b=fs.readFileSync(f);const sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,x=new Float64Array(N),k=10**(-g/20);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768*k;}return{x,sr};}
const rms=({x,sr},t0,t1)=>{let e=0,n=0;for(let i=Math.round(t0*sr);i<Math.min(x.length,Math.round(t1*sr));i++){e+=x[i]*x[i];n++;}return 10*Math.log10(e/Math.max(n,1)+1e-20);};
const P=load(a[1],+a[2]),G=load(a[3],+a[4]),Q=load(a[5],+a[6]);
const m=s.marks.map(x=>x.at).concat([s.end_s]);
console.log('section            pair   guitar  piano  g-p');
s.marks.forEach((x,i)=>{const r=[P,G,Q].map(w=>rms(w,m[i],m[i+1]));console.log(x.section.slice(0,16).padEnd(17),r.map(v=>v.toFixed(1).padStart(6)).join(' '),(r[1]-r[2]).toFixed(1).padStart(6));});
