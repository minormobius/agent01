import {advance,solve} from '../network.mjs';
import {spawn,state} from './growth.mjs';
import {stress} from './loads.mjs';
import {sites,rules} from '../search.mjs';
import {random} from '../../../model.mjs';

export const nursery={...sites.fast,...rules.spread,equal:true,turn:-.55,join:.85};
export const fields={quiet:{...nursery,surge:0},storm:{...nursery,surge:.3}};
// Test both steady and peak current, including the possibility that drag
// partly cancels the bending moment from submerged weight.
export function loads(w,surge=w.p.surge){
  const normal=w.p.current*.01;
  const steady=stress(w,normal);
  if(surge<=normal)return {...steady,speed:normal};
  const burst=stress(w,surge);
  if(burst.worst>=steady.worst)return {...burst,speed:surge};
  stress(w,normal);
  return {...steady,speed:normal}
}
export function life(params,watch=null,diagnose=null){
  const w=spawn(params),{p}=w;
  let last=0,firstLink=0,peak=0,peakDay=0,peakIndex=0,peakSpeed=0;
  let tipLoss=0,extinct=0,breakDay=0,day=0,growing=1,old=0,reason='horizon';
  const tick=()=>{
    const q=loads(w);
    if(q.worst>peak){peak=q.worst;peakDay=day;peakIndex=q.index;peakSpeed=q.speed}
    if(peak>=p.stress&&!breakDay)breakDay=day;
    if(diagnose)diagnose(w,day,q);
    return q
  };
  while(true){
    if(day>0)for(let t=0;t<4;t++)advance(w);
    let alive=0,tips=0;
    growing=0;
    for(const s of w.bands)if(s.carbon){
      alive++;if(!s.kids.length){tips++;if(!s.blocked)growing++}
    }
    if(!tips&&!tipLoss)tipLoss=day;
    if(!alive&&!extinct)extinct=day;
    const grew=old!==w.bands.length;
    if(grew){old=w.bands.length;last=day}
    if(!firstLink&&w.links.length)firstLink=day;
    const end=day===p.days||!alive||w.capped;
    const q=grew||day%7===0||end?tick():null;
    const done=end||breakDay;
    if(watch&&(day%p.stride===0||done)){
      solve(w);watch(w,day,q||loads(w),{peak,peakDay,peakIndex,peakSpeed,tipLoss,last,growing,firstLink})
    }
    if(done){
      reason=w.capped?'limit':breakDay?'failure':!alive?'extinct':!tips?'tip loss':!growing?'blocked':day-last>=365?'pause':'horizon';
      break
    }
    day++
  }
  solve(w);
  const out=state(w);
  // Organic surplus accumulated before a load limit or death is mature
  // reproductive output. A mechanical limit ends observation, not metabolism.
  return {day,reason,last,firstLink,tipLoss,extinct,breakDay,peak,peakDay,peakIndex,peakSpeed,growing,
    ...out,score:out.credit}
}
// Mutate only the response to local contrast and the probability of making
// a connection. Keep geometry policy and wall physiology fixed within a race.
export function* select(p,{rounds=6,count=8,root=9031}={}){
  let last=[];
  for(let g=0;g<rounds;g++){
    const group=[];
    for(let i=0;i<count;i++){
      const dice=k=>random(root,i,g,k);
      let parent=-1,turn=p.turn,join=p.join;
      if(!g&&i){
        turn=i===1?0:2*dice(3)-1;
        join=i===1?0:dice(4)
      }
      if(g){
        const sum=last.reduce((n,x)=>n+x.left,0);
        if(sum<=0)break;
        let n=i?Math.floor(dice(1)*sum):0;
        const chosen=last.find(x=>(n-=x.left)<0);
        chosen.left--;parent=chosen.id;
        turn=chosen.turn;join=chosen.join;
        if(i){
          turn=Math.min(1,Math.max(-1,turn+.51*(dice(11)-dice(12))));
          join=Math.min(1,Math.max(0,join+.42*(dice(13)-dice(14))))
        }
      }
      let score=0,fail=0,joins=0,caps=0;
      for(let j=0;j<2;j++){
        const seed=1+Math.floor(random(root,g,j,334)*999999);
        const a=life({...p,turn,join,seed});
        score+=a.score/2;fail+=+!!a.breakDay;joins+=a.joins;caps+=a.capped
      }
      const packets=Math.floor(score/5);
      group.push({g,id:g*count+i,parent,turn,join,score,fail,joins,caps,packets,left:packets})
    }
    if(!group.length)break;
    group.sort((a,b)=>b.score-a.score);
    last=group;yield group.map(({left,...x})=>x)
  }
}
