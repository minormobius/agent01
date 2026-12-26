// Morphyx 12-25: wider rescreen of stored epmc-search files. Usage: node wide.mjs ../sources/epmc-search-*.json
import fs from 'fs';
const old=s=>/(extend|increas|prolong)\w*.{0,60}(life ?span|longevity|survival)|(life ?span|longevity).{0,40}(extend|increas|prolong)/i.test(s);
// wide: same sentence, any distance; plus senescence/mean life/survival time
const wide=s=>/(extend|increas|prolong|lengthen|delay|retard|longer)/i.test(s)&&/(life ?span|longevity|survival|life ?time|mean life|senescence|ag(e)?ing)/i.test(s);
for(const f of process.argv.slice(2)){
  const j=JSON.parse(fs.readFileSync(f));const rs=j.resultList?.result||[];
  console.log('\n##',f.split('/').pop(),'hits',j.hitCount,'n',rs.length);
  for(const r of rs){const ab=(r.abstractText||'').replace(/<[^>]+>/g,'');
    const ss=ab.split(/(?<=[.!?])\s+/).filter(s=>wide(s)&&!old(s));
    const oldHit=ab.split(/(?<=[.!?])\s+/).some(old);
    if(ss.length&&!oldHit) console.log(r.pmid,r.pubYear,(r.title||'').slice(0,90),'\n   >',ss[0].slice(0,220));}
}
