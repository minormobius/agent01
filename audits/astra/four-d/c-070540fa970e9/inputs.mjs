// A6. Keep the geographical network and the sampled fields as fixed inputs.
// No route, demand assignment, arc cost or convergence code is called here.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const load = mod => import(pathToFileURL(resolve(process.argv[2],'ana/dice/js',mod+'.js')));
const {gridNetwork}=await load('grid'), {ringNetwork}=await load('rings');
const {rng}=await load('dice'), {sampleLand}=await load('assign');
const write = (...a)=>process.stdout.write(a.join(' ')+'\n');
for(const design of ['six','four','crown','gap']){
  const net=['six','four'].includes(design) ? gridNetwork({K:5,plan:false,junction:design}) :
    ringNetwork({K:5,kind:design});
  write(design,net.nodes.length,net.links.length);
  for (const n of net.nodes) write(n.mouth?1:0,n.phases.length);
  const mid=[];
  for (const l of net.links){
    const {from,to,len,span,v0,roles,ring}=l;
    write(from,to,len,span||0,v0||13.9,+!!ring,...[1,-1].map(d=>roles.filter(r=>r===d).length));
    if(!ring) mid.push(net.nodes[from].pos.map((x,i)=>(x+net.nodes[to].pos[i])/2));
  }
  for (let seed=1;seed<=120;seed++){
    const field=sampleLand(rng(seed),[[0,0,0],[372,372,372]],108);
    write(...mid.map(field.homes));
    write(...mid.map(field.jobs));
  }
}
