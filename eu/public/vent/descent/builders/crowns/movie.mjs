import {life} from './life.mjs';
import {state,defaults} from './growth.mjs';
const columns=['r','R','inlet','out','T','flow','carbon','power','work','load','reverse'];
export function record(params){
  const settings={...defaults,...params};
  const frames=[];
  let last;
  const stride=Math.max(1,Math.ceil(settings.days/730));
  const final=life({...settings,stride},(w,day,now,hist)=>{
    last=w;
    const buffer=new Float32Array(w.bands.length*columns.length);
    let k=0;
    for(const s of w.bands)for(const c of columns)buffer[k++]=s[c]||0;
    frames.push({day,now,totals:{...state(w),...hist},buffer,links:w.links.map(l=>({...l}))})
  });
  const skeleton=last.bands.map(({i,key,parent,kids,born,a,b,dir,turn,death,deathT,arrest})=>
    ({i,key,parent,kids,born,a,b,dir,turn,death,deathT,arrest}));
  return {settings,final,frames,skeleton,events:last.events}
}
export function frame(m,n){
  const {day,totals,buffer,links,now}=m.frames[n];
  const bands=m.skeleton.slice(0,totals.rings).map((b,i)=>{
    const s={...b,kids:b.kids.filter(x=>x<totals.rings)};
    for(const k of ['arrest','death'])if(s[k]>day)s[k]=null;
    if(!s.death)delete s.deathT;
    if(s.turn?.day>day)delete s.turn;
    for(let j=0;j<columns.length;j++)s[columns[j]]=buffer[i*columns.length+j];
    return s
  });
  return {day,totals,bands,links,now,strength:m.settings.stress}
}
export function csv(m){
  const keys=Object.keys(m.frames[0].totals);
  return [keys.concat('stressKPa','criticalIndex','testSpeed').join(','),
    ...m.frames.map(({totals:t,now:q})=>keys.map(k=>t[k]).concat(q.worst,q.index,q.speed).join(','))].join('\n')
}
