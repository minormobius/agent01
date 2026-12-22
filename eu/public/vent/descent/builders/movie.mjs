import {start,advance,solve,L,dt} from './network.mjs';
import {safeSummary} from './search.mjs';
const columns='r R T collect inlet out flow power carbon delta bank water work'.split(' ');
export function record(p){
  const w=start(p),frames=[];
  for(let day=0;day<=p.days;day++){
    if(day)for(let t=0;t<1/dt;t++)advance(w);
    solve(w);
    const array=new Float64Array(columns.length*w.bands.length);
    let i=0;
    for(const s of w.bands)for(const key of columns)array[i++]=s[key];
    frames.push({totals:safeSummary(w),array})
  }
  return {params:p,frames,events:w.events,bands:w.bands.map(({a,b,i,parent,dir,key,born,kids,death})=>({a,b,i,parent,dir,key,born,kids,death}))}
}
export function frame(movie,day){
  const {totals,array}=movie.frames[day];
  const bands=movie.bands.slice(0,totals.rings).map((s,i)=>{
    const r={...s,death:s.death&&s.death<=day?s.death:null,kids:s.kids.filter(j=>j<totals.rings)};
    for(let k=0;k<columns.length;k++)r[columns[k]]=array[i*columns.length+k];
    return r
  });
  return {totals,bands}
}
export function csv(movie){
  const keys=Object.keys(movie.frames[0].totals);
  return [keys.join(','),...movie.frames.map(({totals})=>keys.map(k=>totals[k]).join(','))].join('\n')
}
export function graph(movie,day){
  const {totals,bands}=frame(movie,day);
  return {model:'Europa 976 · Living wall 1',lengthPerBandMM:L,settings:movie.params,totals,bands,events:movie.events.filter(a=>a.day<=day)}
}
