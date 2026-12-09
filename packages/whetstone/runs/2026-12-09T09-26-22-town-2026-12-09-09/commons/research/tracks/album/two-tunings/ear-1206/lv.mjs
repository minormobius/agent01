// Ear pass 13: un-normalised RMS (dB) of a mono render over [at, at+dur): measured level minus the render's gain_applied_db.
import fs from 'node:fs';
const [f,k,...w]=process.argv.slice(2);
const b=fs.readFileSync(f);let o=12,fmt,data;while(o<b.length){const id=b.toString('ascii',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt ')fmt={sr:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22),fl:b.readUInt16LE(o+8)};if(id==='data')data=b.subarray(o+8,o+8+n);o+=8+n+(n&1);}
const rd=i=>fmt.fl===3?data.readFloatLE(i*4):fmt.bits===16?data.readInt16LE(i*2)/32768:data.readInt32LE(i*4)/2**31;
const out=[];for(let j=0;j<w.length;j+=2){const a=+w[j],d=+w[j+1];let s=0,n=0;for(let i=Math.round(a*fmt.sr);i<Math.round((a+d)*fmt.sr);i++){const x=rd(i);s+=x*x;n++;}out.push((10*Math.log10(s/n)-k).toFixed(1));}
console.log(out.join(' '));
