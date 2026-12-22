import {life,select} from './life.mjs';
import {record} from './movie.mjs';
self.onmessage=({data:{p,task}})=>{
  try{
    if(task==='record'){
      const movie=record(p);
      self.postMessage({type:'movie',movie},movie.frames.map(x=>x.buffer.buffer));
    }else if(task==='compare'){
      for(const [name,turn,join,scramble] of [['Neither',0,0],['Fusion only',0,p.join],['Turn only',p.turn,0],['Blind turn',p.turn,p.join,true]]){
        const data=life({...p,turn,join,scramble:!!scramble});
        self.postMessage({type:'control',name,turn,join,scramble:!!scramble,data})
      }
      self.postMessage({type:'ready'})
    }else{
      const root=p.seed+8055;
      for(const group of select({...p,scramble:false},{root})){
        self.postMessage({type:'generation',group})
      }
      self.postMessage({type:'complete'})
    }
  }catch(e){self.postMessage({type:'error',message:e.message})}
};
