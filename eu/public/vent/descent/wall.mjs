// A separate WebAssembly instance can seek without touching the full population.
// The only data it needs from a genealogy are the successful landings.
import {inputs,outputs,point} from '../survey/runner.mjs';
import {traits,defaults} from './lineage.mjs';
const count=1008;
export function wallEngine(module){
  const m=new WebAssembly.Instance(module,{env:{log:Math.log}}).exports;
  const bytes=m.memory.buffer;
  const vec=(ptr,n)=>new Float64Array(bytes,ptr(),n);
  const config=vec(m.settings,8),arrivals=vec(m.landings,16*6);
  const grid=vec(m.surface,count*point.length),owners=new Int32Array(bytes,m.owners(),count);
  const input=vec(m.inlet,inputs.length),out=vec(m.readout,outputs.length);
  const object=(keys,values)=>Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  const cells=Array.from({length:count},()=>({owner:null}));
  let p,nodes,end;
  function begin(cfg,g,vent,settlers){
    if(g===0)vent=0;
    if(!Number.isInteger(g)||g<0||g>84||!Number.isInteger(vent)||vent<0||vent>5)throw Error('Unknown habitat');
    nodes=settlers.filter(n=>n.vent===(g?vent:-1)&&n.generation===g);
    if(nodes.length>16)throw Error('Unexpected settler count');
    config.set(Object.keys(defaults).map(k=>cfg[k]));
    nodes.forEach((n,i)=>arrivals.set([n.patch,...Object.keys(traits).map(k=>n[k])],i*6));
    m.begin(g,vent,nodes.length);
    p=object(inputs,input);end=p.days*4;
    return {p,end,nodes}
  }
  function seek(step){
    if(!p||!Number.isInteger(step)||step< -1||step>end)throw Error('Invalid season step');
    m.seek(step);
    const sizes=new Map();
    for(let i=0;i<count;i++){
      const c=cells[i],k=i*8;
      c.carbon=grid[k];c.stone=grid[k+1];c.stress=grid[k+2];c.T=grid[k+3];c.omega=grid[k+4];c.mm=grid[k+5];c.oxygen=grid[k+6];c.ratio=grid[k+7];
      const owner=c.owner=nodes[owners[i]]??null;
      if(owner)sizes.set(owner.id,(sizes.get(owner.id)||0)+1);
    }
    const state=object(outputs,out);
    return {cells,fields:cells,p,state,sizes,nodes,end,step}
  }
  return {begin,seek}
}
