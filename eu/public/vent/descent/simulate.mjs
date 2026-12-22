// Run one generation at a time in a worker. The seed stream is independent of rendering.
self.onmessage=async({data:{config,module}})=>{
  try{
    const instance=new WebAssembly.Instance(module,{env:{log:Math.log}});
    const m=instance.exports,b=m.memory.buffer;
    new Float64Array(b,m.settings(),8).set(['seed','mutation','migration','blind','uniform','cycles','pulse','days'].map(k=>config[k]));
    m.reset();
    for(let g=0;g<=config.cycles;g++){
      const total=m.advance(),done=g===config.cycles;
      if(g<3||g%6===0||done){
        const rows=new Float64Array(b,m.tree(),total*19).slice();
        const env=new Float64Array(b,m.reefs(),(g+1)*6*9).slice();
        const error=Array.from(new Float64Array(b,m.errors(),3));
        if(!(error[0]<1e-5&&error[1]<1e-9&&error[2]<1e-9))throw Error('Balance check failed');
        self.postMessage({rows,env,g,done,error},[rows.buffer,env.buffer])
      }
    }
  }catch(error){self.postMessage({message:error.message})}
};
