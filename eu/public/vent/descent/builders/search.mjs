// Heritable construction decisions. Physiology and the supplied environment
// are held fixed within each search. Only accumulated surplus pays for offspring.
import {run,summary,traits} from './network.mjs';
import {random} from '../../model.mjs';
export const names=Object.keys(traits);
export const rules={
  collar:{label:'No extension',fixed:true},
  narrow:{label:'Narrow',taper:-.055,fork:0},
  straight:{label:'Straight',taper:0,fork:0},
  wide:{label:'Widen',taper:.055,fork:0},
  split:{label:'Fork early',taper:0,fork:1},
  spread:{label:'Widen + fork',taper:.055,fork:.35}
};
export const sites={
  steady:{name:'Warm spring',hot:176,current:.84,feed:.65,ca:5},
  lean:{name:'Weak flow',hot:176,current:.84,feed:.08,ca:5},
  poor:{name:'Low calcium',hot:176,current:.84,feed:.65,ca:3},
  fast:{name:'Crosscurrent',hot:152,current:1.32,feed:.65,ca:5},
  hot:{name:'Hot spring',hot:197,current:.51,feed:1.1,ca:5},
  cool:{name:'Cool spring',hot:133,current:1.4,feed:.24,ca:4}
};
export function safeSummary(w){
  const r=summary(w);
  if(!Object.values(r).every(x=>x===null||Number.isFinite(x))||
    r.heatError>1e-7||r.carbonError>.00001||r.oxygenError>.00001||
    r.waterError>1e-8||r.massError>.00001||r.chemicalError>1e-6||r.powerError>1e-7)
    throw Error('Budget error '+JSON.stringify(r));
  return r
}
export function test(p){return safeSummary(run(p))}
export function race(params){
  const p={...params,fixed:false,active:true};
  return Object.entries(rules).map(([id,rule])=>({id,...test({...p,...rule})}))
}
export const genes=p=>Object.fromEntries(names.map(k=>[k,p[k]]));
export function* evolve(params,{count=10,rounds=8,root=34213}={}){
  const p={...params,active:true,fixed:false};
  let last=[];
  for(let gen=0;gen<rounds;gen++){
    const batch=[];
    for(let slot=0;slot<count;slot++){
      const dice=k=>random(root,slot,gen,k);
      let parent=-1,line=slot+1,x=genes(p);
      if(!gen){
        if(slot)for(const [i,k] of names.entries()){
          const [lo,hi]=traits[k];
          x[k]=lo+(hi-lo)*dice(40+i)
        }
      }else{
        // Keep one champion. Other founders draw from the last generation's
        // finite packet counts, then independently mutate each trait.
        const pool=last.reduce((s,a)=>s+a.left,0);
        if(!pool)break;
        let draw=slot?Math.floor(pool*dice(2)):0;
        const mother=last.find(a=>(draw-=a.left)<0);
        mother.left--;
        x={...mother.genes};parent=mother.id;line=mother.line;
        if(slot)for(const [i,k] of names.entries()){
          if(dice(i+10)>.48)continue;
          const [lo,hi]=traits[k];
          const y=x[k]+(dice(20+i)-dice(30+i))*.32*(hi-lo);
          x[k]=y<lo?2*lo-y:y>hi?2*hi-y:y
        }
      }
      const scores=[0,1].map(j=>test({...p,...x,seed:1+Math.floor(random(root,j,gen,501)*900000)}));
      const score=(scores[0].harvest+scores[1].harvest)/2;
      const packets=Math.floor(score/5);
      batch.push({id:gen*count+slot,gen,parent,line,genes:x,score,packets,left:packets,capped:scores[0].capped+scores[1].capped})
    }
    if(!batch.length)return;
    last=batch.sort((a,b)=>b.score-a.score);
    yield last.map(({left,...a})=>a)
  }
}
