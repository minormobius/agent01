// Pass 18, tune (Modulo, 12-20). node cells.mjs song.json guitar.wav gG piano.wav gQ
// For every cell note: un-normalised RMS of each instrument alone over that note's 0.3 s, and the
// Goertzel level at the cell note's own fundamental. "him" = whose cell it is, "other" = what sounds under it.
import fs from 'node:fs';
const a=process.argv.slice(2), s=JSON.parse(fs.readFileSync(a[0],'utf8'));
function load(f,g){const b=fs.readFileSync(f);const sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,x=new Float64Array(N),k=10**(-g/20);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768*k;}return{x,sr};}
const db=v=>10*Math.log10(v+1e-20);
const rms=({x,sr},t0,t1)=>{let e=0,n=0;for(let i=Math.round(t0*sr);i<Math.min(x.length,Math.round(t1*sr));i++){e+=x[i]*x[i];n++;}return db(e/Math.max(n,1));};
const gz=({x,sr},t0,t1,f)=>{const i0=Math.round(t0*sr),i1=Math.min(x.length,Math.round(t1*sr)),w=2*Math.PI*f/sr;let re=0,im=0,n=0;for(let i=i0;i<i1;i++){const h=0.5-0.5*Math.cos(2*Math.PI*(i-i0)/(i1-i0));re+=x[i]*h*Math.cos(w*i);im+=x[i]*h*Math.sin(w*i);n++;}return db((re*re+im*im)/(n*n));};
const W={guitar:load(a[1],+a[2]),piano:load(a[3],+a[4])};
const hz=m=>440*2**((m-69)/12);
const marks=s.marks.map(m=>m.at);
const sec=t=>marks.filter(m=>m<=t+1e-9).length;
console.log('v  who     at     midi    rms own/other  diff   f0 own/other  diff');
const rows={};
for(const p of s.parts){const o=p.instrument==='guitar'?'piano':'guitar';
  for(const e of p.events){if(Math.abs(e.dur-0.3)>1e-6)continue; const v=sec(e.at); if(v>3)continue; // verses only; coda has no echo
    const r1=rms(W[p.instrument],e.at,e.at+0.3),r2=rms(W[o],e.at,e.at+0.3),g1=gz(W[p.instrument],e.at,e.at+0.3,hz(e.midi)),g2=gz(W[o],e.at,e.at+0.3,hz(e.midi));
    (rows[v+p.instrument]??=[]).push(r1-r2);
    console.log(v,p.instrument.padEnd(6),e.at.toFixed(1).padStart(5),e.midi.toFixed(2).padStart(7),r1.toFixed(1).padStart(7),r2.toFixed(1).padStart(6),(r1-r2).toFixed(1).padStart(6),g1.toFixed(1).padStart(7),g2.toFixed(1).padStart(6),(g1-g2).toFixed(1).padStart(6));}}
console.log('mean (own - other) rms over each verse\'s cell notes:');
for(const k of Object.keys(rows).sort()){const r=rows[k];console.log(' verse',k[0],k.slice(1).padEnd(6),(r.reduce((x,y)=>x+y,0)/r.length).toFixed(1),'dB, min',Math.min(...r).toFixed(1));}
