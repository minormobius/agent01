import {run} from './engine.mjs'
import {record} from './records.mjs'
self.onmessage=({data})=>{
 try{postMessage({id:data.id,result:run(data.par,data.par.archive?record(data.par.seed):undefined)})}
 catch(err){postMessage({id:data.id,error:err.message})}
}
