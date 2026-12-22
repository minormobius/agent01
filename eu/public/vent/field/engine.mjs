import {simulate} from './field.mjs';
self.onmessage=e=>{
 try{
   const {o,compare}=e.data;
   if(!compare){
     const history=simulate(o);
     if(o.krill)history.ungrazed=simulate({...o,krill:0},false).sample;
     if(o.plug>=0){
       const alt=simulate({...o,plug:-1});
       const gain=history.frames[o.when].map((v,i)=>v.q-alt.frames[o.when][i].q);
       history.seal={gain,sum:gain.reduce((x,y)=>x+y,0),end:alt.summary.atEnd}
     }
     postMessage({history});return
   }
   const series=[];
   for(const [label,opts] of [['Shared',{plumbing:'shared',feedback:true}],['Separate',{plumbing:'independent',feedback:true}],['No feedback',{plumbing:'shared',feedback:false}]]){
     const {summary,sample}=simulate({...o,...opts,biology:true},false);
     series.push({label,summary,sample});
   }
   postMessage({series});
 }catch(e){postMessage({error:e.message})}
}
