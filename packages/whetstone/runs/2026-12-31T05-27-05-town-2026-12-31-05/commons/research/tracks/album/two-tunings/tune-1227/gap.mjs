// Pass 20, tune (Modulo, 12-27). node gap.mjs song.json piano.wav gain_db
// Does she drop out? Piano rendered alone, un-normalised (pass 13's trap). For each phrase, from her pickup to her
// landing: RMS in 50 ms frames, relative to her loudest frame in that phrase. Reports the longest run of frames under
// -20 dB and under -30 dB. A run there is a stretch where, inside her own phrase, she has gone.
import fs from 'node:fs';
const a=process.argv.slice(2), s=JSON.parse(fs.readFileSync(a[0],'utf8'));
const b=fs.readFileSync(a[1]),sr=b.readUInt32LE(24),ch=b.readUInt16LE(22),N=(b.length-44)/2/ch,k=10**(-(+a[2])/20);
const x=new Float64Array(N);for(let i=0;i<N;i++){let v=0;for(let j=0;j<ch;j++)v+=b.readInt16LE(44+2*(i*ch+j));x[i]=v/ch/32768*k;}
const F=0.05,db=t=>{let e=0,n=0;for(let i=Math.round(t*sr);i<Math.round((t+F)*sr)&&i<N;i++){e+=x[i]*x[i];n++;}return 10*Math.log10(e/Math.max(n,1)+1e-20);};
const pianos=s.parts.filter(p=>p.instrument==='piano');
console.log('phrase  from    to     longest run < -20 dB   < -30 dB   (re her loudest 50 ms in the phrase)');
pianos.forEach((p,vi)=>{const ev=p.events;let st=0;
  for(let i=0;i<ev.length;i++){ if(ev[i].dur<2)continue; // a landing ends a phrase
    const t0=ev[st].at,t1=ev[i].at,f=[];for(let t=t0;t<t1-1e-9;t+=F)f.push(db(t));const pk=Math.max(...f);
    const run=th=>{let r=0,c=0;for(const v of f){c=v<pk+th?c+1:0;r=Math.max(r,c);}return (r*F).toFixed(2);};
    console.log(`${vi+1}.${i}`.padEnd(7),t0.toFixed(2).padStart(6),t1.toFixed(2).padStart(6),run(-20).padStart(14),'s',run(-30).padStart(12),'s');
    st=i+1;}});
