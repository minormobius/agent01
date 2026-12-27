// sweep raw piano gain and guitar onset in ONE score; mono and stereo-L/R null depth (3.6 s window)
import {execFileSync} from 'child_process';import fs from 'fs';
const R='../../../../../engines/instruments/render.mjs';
const rows=[];
for(const g of (process.argv[2]||'1,1.5,2,3').split(',').map(Number))for(const ms of (process.argv[3]||'0.6,1.2,1.8,2.4').split(',').map(Number)){
 const sc={parts:[{instrument:'piano',events:[{at:0,dur:8,midi:52.01955,velocity:0.6}],gain:g},{instrument:'guitar',events:[{at:ms/1000,dur:8,midi:52,velocity:0.6}]}]};
 fs.writeFileSync('_s.json',JSON.stringify(sc));
 const mode=process.argv[4]||'mono';
 execFileSync('node',[R,'_s.json','--out','_s.wav',...(mode=='mono'?['--mono']:[])]);
 const out=execFileSync('node',['env2.mjs','_s.wav']).toString().trim().split('\n').map(l=>{const m=l.match(/^(\S+)\s+min at (\S+) s (\S+) dB.*rise (\S+) dB/);return m[1]+' '+m[2]+'s '+m[3]+' rise '+m[4]});
 console.log('gain',g,'onset +'+ms+'ms |',out.join(' | '));
}
fs.rmSync('_s.json');fs.rmSync('_s.wav');
