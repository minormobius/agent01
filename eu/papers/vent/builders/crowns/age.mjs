import {writeFileSync} from 'node:fs';
import {life,nursery} from '../../../../public/vent/descent/builders/crowns/life.mjs';
import {stress} from '../../../../public/vent/descent/builders/crowns/loads.mjs';
const {floor,max}=Math;
const programs={
  old:{turn:0,join:0},
  warm:{turn:-.55,join:.85},
  cross:nursery,
  inward:{...nursery,inlay:1},
  tower:{turn:0,join:0,fork:0,taper:.055}
};
const rows=[],key=process.argv[2];
for(let i=0;i<12;i++){
  const seed=976+i*7919;
  let normal=0,gravity=0,storm=0,wind=0,first=0,firstStorm=0,unbraced=0,firstWeak=0;
  const series=[];
  const out=life({...programs[key],seed,days:3650,stress:1e9,surge:0,stride:365},(w,day,q,h)=>{
    const living=w.bands.filter(x=>x.carbon);
    series.push([day,w.bands.length,living.length,living.filter(x=>!x.kids.length).length,w.q,w.credit,normal])
  },(w,day,q)=>{
    normal=max(normal,q.worst);
    const still=stress(w,0).worst,peak=stress(w,.30).worst;
    storm=max(storm,peak,q.worst);gravity=max(gravity,still);
    unbraced=max(unbraced,stress(w,.30,false).worst,stress(w,.01*w.p.current,false).worst);
    if(!first&&normal>=50)first=day;
    if(!firstWeak&&normal>=10)firstWeak=day;
    if(!firstStorm&&storm>=50)firstStorm=day
  });
  rows.push({key,seed,...out,gravity,normal,storm,first,firstWeak,firstStorm,unbraced});
  if(!i)console.log(key,series);
}
writeFileSync('age-'+key+'.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(x=>x.join(',')).join('\n')+'\n')
