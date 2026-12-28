// The annual builder solver exports carbon and O2. A mobile consumer spends
// those flows in four seasons. Internal units are g C, g O2 and adult equivalents.
export const controls={krill:0,release:50,access:.25,oxygen:.25,activity:2,mix:.35,cut:0};
export const carbon=.1,wet=1,assimilation=.8,yieldC=.8,loss=.35,seasons=4;
const sum=v=>v.reduce((a,b)=>a+b,0),values=n=>Array(n).fill(0);
const O2perC=1.428/.48; // g O2 per g C oxidized, gas volumes referenced to STP
export function ration(activity=2){
  // Clarke 1983 (wet mass in g), Jager & Ravagnan 2015 (0.48 mg C/ml O2).
  const respiration=.0813*wet**.88*24*365*.00048*activity;
  const replace=loss*carbon/yieldC;
  return {respiration,food:(respiration+replace)/assimilation,
    gas:(respiration+replace*(1-yieldC))*O2perC}
}
export function emptyShoals(n){return values(n)}
// Move a fraction one cluster toward richer feeding grounds per season.
// This is a conservative distribution over self and immediate neighbors.
export function move(stock,capacity,mix){
  if(!mix)return stock.slice();
  const next=values(stock.length);
  for(let j=0;j<stock.length;j++){
    const a=Math.max(j-1,0),b=Math.min(j+1,stock.length-1);
    let norm=0;
    for(let i=a;i<=b;i++)norm+=capacity[i];
    if(!norm){next[j]+=stock[j];continue}
    next[j]+=stock[j]*(1-mix);
    for(let i=a;i<=b;i++)next[i]+=stock[j]*mix*capacity[i]/norm
  }
  return next
}
export function annual(o,y,stock,sites,state,profiles,readings,terminal=false){
  const m=stock.length,n=sites.length,diet=ration(o.activity);
  const C=values(m),O=values(m),food=values(n),spent=values(m),herd=values(m);
  let gross=0,heat=0;
  for(const s of sites){
    const i=s.i,v=profiles[i];
    if(!v)continue;
    const paths=state[i].cover*s.paths;
    // Interpolated three-year lattice ledgers. Limit extraction to enthalpy
    // actually entering the patch, even at transitions in lagged resistance.
    const power=paths*v[9]/31536000;
    const scale=power>0?Math.min(1,readings[i].W/power):1;
    heat+=power*scale;
    gross+=paths*v[8]*12.011e-6*scale;
    food[i]=paths*v[1]*12.011e-6*scale;
    C[s.j]+=food[i];
    O[s.j]+=Math.max(0,paths*v[7]*31.998e-6*scale)
  }
  const F=C.map(c=>c*o.access),G=O.map(w=>w*o.oxygen);
  const caps=F.map((f,j)=>Math.min(f/diet.food,G[j]/diet.gas));
  if(o.krill&&o.release===y&&!terminal){
    const cap=sum(caps);
    for(let j=0;j<m;j++)stock[j]=o.krill*(cap?caps[j]/cap:1/m)
  }
  const start=sum(stock);
  if(terminal)stock.forEach((v,i)=>herd[i]=v);
  let catchC=0,oxygenForCatch=0,respired=0,ingested=0,added=0,lost=0,running=0;
  if(!terminal&&start>0){
    for(let t=0;t<seasons;t++){
      const local=move(stock,caps,o.mix);
      // The forest experiment can request a finite ration across all six shoals.
      const available=o.hunt && y>=100 ? values(m) : null;
      for(let j=0;j<m;j++){
        const a=local[j];herd[j]+=a/seasons;
        if(!a){stock[j]=0;continue}
        // The meals of a mobile shoal are pooled within each neighborhood.
        const required=diet.respiration*a/seasons;
        const supply=assimilation*Math.min(F[j],a*carbon*.05*365)/seasons;
        const oxidative=G[j]/O2perC/seasons;
        const met=Math.min(required,supply,oxidative);
        const support=met/required;
        // First pay respiration. Limit new tissue to one body C per year.
        const grow=met<required?0:Math.min(supply-met,(oxidative-met)/(1-yieldC),a*carbon/(yieldC*seasons));
        const gain=grow*yieldC;
        const mortality=a*carbon*(1-(1-loss/seasons)*support);
        const bite=(met+grow)/assimilation;
        spent[j]+=bite;ingested+=bite;
        respired+=met+grow-gain;added+=gain;lost+=mortality;running+=met;
        stock[j]=Math.max(0,a+(gain-mortality)/carbon);
        if(y>=100&&o.pressure){
          const oxygenLeft=Math.max(0,oxidative-met-(grow-gain));
          const biteC=Math.min(o.pressure*stock[j]*carbon/seasons,oxygenLeft/assimilation);
          if(available){available[j]=biteC;continue}
          catchC+=biteC;oxygenForCatch+=biteC*assimilation*O2perC;
          stock[j]-=biteC/carbon
        }
      }
      if(available){
        const total=sum(available),fraction=total?Math.min(1,o.hunt/total):0;
        for(let j=0;j<m;j++){
          const biteC=fraction*available[j];
          catchC+=biteC;oxygenForCatch+=biteC*assimilation*O2perC;
          stock[j]-=biteC/carbon
        }
      }
      if(sum(stock)<1){lost+=sum(stock)*carbon;stock.fill(0);break}
    }
  }
  // Cut is a separate prescribed removal experiment with no animals.
  const removal=!o.krill&&!terminal&&y>=o.release?o.cut:0;
  const take=sites.map(s=>C[s.j]>0?spent[s.j]/C[s.j]+removal:0);
  const abundance=sites.map(s=>C[s.j]>0?herd[s.j]*food[s.i]/C[s.j]:0);
  const end=sum(stock),gas=respired*O2perC;
  const residual=Math.max(Math.abs((end-start)*carbon+lost+catchC-added),
    Math.abs(ingested*assimilation-respired-added),
    Math.abs(sum(food.map((a,i)=>a*take[i]))-ingested-sum(C)*removal));
  if(!(residual<1e-6&&gas+oxygenForCatch<=sum(G)+1e-6&&spent.every((v,j)=>v<=F[j]+1e-6)))throw Error('Consumer budget failed');
  return {take,abundance,food,stats:{catchC,oxygenForCatch,krill:start,endKrill:end,meanKrill:sum(herd),surplusC:sum(C),netO2:sum(O),grossC:gross,extractedW:heat,
    foodLimit:sum(F)/diet.food,oxygenLimit:sum(G)/diet.gas,localLimit:sum(caps),eatenC:ingested,respiredC:respired,spentO2:gas,
    newC:added,lostC:lost,wasteC:ingested*(1-assimilation),cutC:sum(C)*removal,consumerError:residual}}
}
