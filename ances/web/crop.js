// A family's farm survives individual swims. Time advances with play only.
export function field(){
 return {time:0,seed:0,growth:-1,broods:0,oil:0};
}
export const litFor=f=>83+Math.floor(f.time/14);
export const capacity=f=>f.seed<3;
export function decodeField(f){
 const between=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!f||!Number.isFinite(f.time)||f.time<0||f.time>1e10||
    !between(f.seed,3)||!between(f.broods,3)||!between(f.oil,1e10)||
    !Number.isFinite(f.growth)||(f.growth!==-1&&(f.growth<0||f.growth>1))||
    (f.growth===-1&&f.seed===3))throw Error('Unrecognized farm');
 const {time,seed,broods,oil,growth}=f;
 return {time,seed,broods,oil,growth};
}
function sow(f){
 if(f.growth<0&&f.seed===3){f.growth=0;f.seed=0}
}
export function catchAlga(f){
 if(!capacity(f))return false;
 f.seed++;sow(f);return true;
}
export function brightness(f,tide,shine=0){
 return tide.radiance(f.broods,Math.sin(f.time*2*Math.PI/2.7),shine);
}
export function tend(f,tide,dt,shine=false,bank=0){
 f.time+=dt;
 if(f.growth<0||f.growth>=1)return 0;
 const spent=shine?Math.min(2*dt,bank):0;
 f.growth=tide.bloom(f.growth,brightness(f,tide,dt?spent/(2*dt):0),dt);
 return spent;
}
export function reap(f,choice,bank){
 if(f.growth!==1)return null;
 let gain=0;
 if(choice==='brood'&&f.broods<3)f.broods++;
 else if(choice==='oil'&&bank<100){
  gain=Math.min(100-bank,24);
  f.oil++;
 }else if(choice!=='meal')return null;
 f.growth=-1;sow(f);
 return gain;
}

// Only the catch persists. A fresh cast always starts with a clear net.
export function cast(){
 return {x:.5,aim:.5,clog:0,items:[],next:0,number:0,elapsed:0};
}
export function fish(net,time,dt,tide,steer=0){
 net.elapsed+=dt;
 net.clog=Math.max(0,net.clog-dt);
 const limit=x=>Math.max(.11,Math.min(.89,x));
 if(steer)net.aim=limit(net.aim+steer*dt*.79);
 net.x=limit(net.x+(net.aim-net.x)*Math.min(1,dt*(net.clog?3:19)));
 const flow={};tide.currents(time,0,0,-10,flow);
 net.next-=dt;
 if(net.next<=0){
  const n=net.number++,bad=n%3===1;
  // A chain of diatoms sticks up out of the current. Fragments tumble faster.
  const x=n===0?.50:.15+.70*(.5+.5*Math.sin(2.47*n+.37*time));
  net.items.push({id:n,x,y:n===0?.16:-.08,bad,spin:n*1.74});
  net.next+=.84+.09*Math.sin(n);
 }
 let hit='';
 for(const item of net.items){
  item.spin+=dt*(item.bad?2.5:.7);
  item.x=limit(item.x+dt*(.061*Math.sin(item.spin*2)+flow.x*.065));
  const y=item.y;
  item.y+=dt*tide.drift(flow.z,item.bad?1.24:1);
  if(y<.77&&item.y>=.77&&Math.abs(net.x-item.x)<.148&&!net.clog){
   item.y=2;
   if(item.bad){net.clog=.85;hit='shell'}else hit='alga';
  }
 }
 net.items=net.items.filter(i=>i.y<1.08);
 return hit;
}
