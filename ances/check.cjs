// Compare the shipped Rattle module against the original continuous equations.
// No browser or native toolchain is needed for these checks.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {motion}=require('./web/motion.cjs');
const {edges,tubes}=require('./rattle/maze.cjs');
const wasm=name=>new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(__dirname,'web',name+'.wasm')))).exports;
const heart=wasm('heart'), sim=motion(wasm('tide'),heart);
function near(x,y,tol=1e-5){
 assert(Math.abs(x-y)<tol, x+' differs from '+y);
}
const clamp=x=>Math.max(0,Math.min(1,x)), bell=x=>1/(1+x**4);
for(const ids of [[0,1,2,3,4,5,6,17,18,19,20],[0,1,2,7,8,9,10,17,18,19,20]]){
 let id=0;
 for(const i of ids){
  const a=tubes[i]; assert.equal(id,edges[i][0]); id=edges[i][1];
  for(let j=0;j<=100;j++){
   const [x,y,z]=a.slice(0,3).map((v,k)=>v+(a[k+4]-v)*j/100);
   assert(sim.clearance(x,y,z)>2.14);
   assert(sim.clearance(x,y,z)>sim.required(z,1));
  }
 }
 assert.equal(id,20);
}
assert.equal(sim.light(72,0,24,0),48);
assert.equal(sim.light(98,27,0,0),100);
assert.equal(sim.light(2,0,8,0),0);
for(let i=0;i<=5600;i++){
 const t=i*.01,z=10-70*((i*17)%5601)/5600,x=6*Math.sin(t),y=Math.cos(t);
 const p=(t+6-.104*z)%14,press=bell((p-10.85)/1.07);
 const k=clamp((-z-2.8)/5.2),s=.035+.965*k*k*(3-2*k);
 const tail=Math.sin(t*1.78+z*.13),dive=Math.sin(t*.31),eddy=Math.sin(t*.94+x*.75+z*.57);
 // Phase is circular. Compare away from f32 rounding across the wrap.
 const difference=Math.abs(sim.phase(t,z)-p);
 near(Math.min(difference,14-difference),0);
 if(Math.min(p,14-p)<1e-5)continue;
 near(sim.pressure(t,z),press);
 near(sim.exposure(z),s);
 near(sim.required(z,press),.49+.64*press*clamp((z+57)/5));
 const c={};sim.currents(t,x,y,z,c);
 near(c.x,s*(.36*tail+.37*eddy+1.7*press*Math.sin(z*.46)));
 near(c.y,s*(.3*dive+.21*eddy+.68*press*Math.cos(x+y)));
 near(c.z,s*(.42+.25*tail+8.25*press-1.24*bell((p-8.7)/.69)),.00004);
 for(const b of [0,1]){
  const target=c.z*(1-.85*b)+eddy*4.8*(1-.78*b);
  near(sim.velocity(x,c.z,eddy,b,.01),x+(target-x)*.01*(2.18+b*5.6));
 }
 const bank=i%101,food=i%7===0?27:0,cost=i%4===0?8:0;
 near(sim.light(bank,food,cost,.01),Math.min(100,Math.max(0,bank+(bank<20?1.8:.18)*.01+food-cost)),.00002);
}
console.log('Both routes pass. Rattle pressure, flow, motion and light match the reference over four full cycles.');
