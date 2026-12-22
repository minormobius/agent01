// One WebAssembly instance per active simulation. Views are stable, memory is fixed.
export const inputs='seed patch hot flow ca eff leak anchor bore k feed rate pore route recover cost days feedback founder'.split(' ');
export const outputs='live peak peakDay firstBud day10 day20 day40 lateMean births deaths carbonMg calciteMg oxygenMgDay oxygenMg heatW outlet waterGps bypass diverted founderT founderOmega founderNet meanT hotFraction meanStone carbonErr oxygenErr mineralErr dicErr calciumErr alkErr energyErr waterErr'.split(' ');
export const point='carbon stone stress T omega mm oxygen ratio'.split(' ');
export const routes=['Bypass','Local return','Even split','Tissue first','Bare wall first','Hot spots','Heat valve'];
export const defaults={seed:976,patch:253,hot:197.24,flow:.84,ca:5,eff:.45,leak:0,anchor:0,bore:6.2,k:1,feed:.6,rate:1,pore:.25,route:0,recover:.75,cost:0,days:40,feedback:1,founder:1};
export function engine(module){
  const api=new WebAssembly.Instance(module,{env:{log:Math.log}}).exports;
  const vec=(ptr,n)=>new Float64Array(api.memory.buffer,ptr(),n);
  const args=vec(api.parameters,inputs.length),summary=vec(api.readout,outputs.length),grid=vec(api.surface,1008*point.length);
  const patches=Array.from({length:1008},()=>({}));
  function reset(options){
    const p={...defaults,...options};
    args.set(inputs.map(k=>p[k]));api.reset();
  }
  function seek(tick,wall=false){
    api.seek(tick);
    if(wall)for(let i=0;i<1008;i++){
      const c=patches[i],k=i*8;
      c.carbon=grid[k];c.stone=grid[k+1];c.stress=grid[k+2];c.T=grid[k+3];c.omega=grid[k+4];c.mm=grid[k+5];c.oxygen=grid[k+6];c.ratio=grid[k+7];
    }
    return Object.fromEntries(outputs.map((name,i)=>[name,summary[i]]));
  }
  return {reset,seek,patches,grid};
}
