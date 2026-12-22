import {writeFileSync} from 'node:fs';
import {life,nursery} from '../../../../public/vent/descent/builders/crowns/life.mjs';
const plans={cross:nursery,old:{turn:0,join:0},tower:{turn:0,join:0,fork:0,taper:.055},inward:{...nursery,inlay:1},open:{...nursery,inlay:0}};
const rows=[],plan=process.argv[2];
const out=life({...plans[plan],days:36500,stride:365,stress:1e9,surge:0},(w,day,q,h)=>{
  const all=w.bands,live=all.filter(s=>s.carbon),lost=all.filter(s=>!s.carbon);
  rows.push({plan,day,total:all.length,living:live.length,open:h.growing,tips:live.filter(s=>!s.kids.length).length,
    cold:lost.filter(s=>s.deathT<20).length,warm:lost.filter(s=>s.deathT>=20&&s.deathT<52).length,hot:lost.filter(s=>s.deathT>=52).length,
    inlet:w.q,baseRadius:all[0].r,peak:h.peak,surplus:w.credit,joins:w.links.length});
});
console.log(plan,out.day,out.reason,out.living,out.peak,out.carbonError);
writeFileSync('century-'+plan+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n');
