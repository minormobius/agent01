import {base,start,advance,solve} from '../network.mjs';
import {safeSummary} from '../search.mjs';
import {junction,sense} from './sense.mjs';
import {route} from './circuit.mjs';
export const defaults={...base,turn:-.6,join:.85,noise:.15,scramble:false,days:1095,stress:50,surge:.0084};
const extension={
  route,
  plan(w,s){
    const reading=sense(w,s),tie=junction(w,s);
    const cost=12*Math.abs(reading.theta);
    return {...reading,tie,cost,heading:w.p.turn?reading.heading:s.dir}
  },
  commit(w,s,plan){
    const {theta,contrast,cost,tie,warm,phi,rim}=plan;
    const day=w.t/4;
    s.turn={day,contrast,theta,cost,warm,phi,rim};w.bends+=Math.abs(theta);
    if(!tie)return;
    tie.day=day;w.braceMass+=tie.stone;
    s.joined=w.bands[tie.b].joined=true;
    w.links.push(tie);
    w.events.push({day,bridge:w.links.length-1,...tie})
  }
};
export function spawn(p){
  return Object.assign(start({...defaults,...p}),{extension,rounding:{},links:[],braceMass:0,bends:0})
}
export function state(w){
  const a=safeSummary(w);
  a.stone+=w.braceMass;
  return {...a,joins:w.links.length,brace:w.braceMass,bends:w.bends,shunt:w.links.reduce((a,v)=>a+v.flow,0)}
}
