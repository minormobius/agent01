import {record} from './movie.mjs';
import {evolve,test,race} from './search.mjs';
self.onmessage=({data:{p,search}})=>{
  try{
    if(search){
      const batches=[];
      for(const batch of evolve(p,{root:p.seed+33237})){
        batches.push(batch);
        self.postMessage({type:'progress',batch})
      }
      const champion=batches.at(-1)?.[0];
      const trial=champion&&test({...p,...champion.genes,fixed:false,active:true});
      self.postMessage({type:'winner',batches,champion,trial})
    }else{
      const movie=record(p);
      self.postMessage({type:'growth',movie},movie.frames.map(f=>f.array.buffer));
      const rankings=race(p);
      const moreFeed=test({...p,feed:p.feed*1.2});
      const moreMineral=test({...p,capture:p.capture*1.2});
      const skin=test({...p,depth:0});
      self.postMessage({type:'results',rankings,moreFeed,moreMineral,skin});
    }
  }catch(e){self.postMessage({type:'error',message:e.message})}
};
