// Test the embedded simulator directly, including both water routes, without a DOM.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {exports:sim}=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(require('node:path').join(__dirname,'web/tide.wasm'))));
const {clearance,flow,light,exposure,pressure,velocity}=sim;
const left=[[0,0,-13],[-6,-1,-19],[-7,1,-26],[-2,2,-33],[3,1,-36]];
const right=[[0,0,-13],[6,1.5,-18],[7,2,-24],[3,-1,-30],[3,1,-36]];
const after=[[-2,-1,-42],[-5,-1,-48],[0,1,-54],[0,1,-57.32]];
for(let fork of [left,right]){
 const path=[[0,0,8],[0,0,-5],...fork,...after];
 for(let i=1;i<path.length;i++)for(let j=0;j<=100;j++){
  const v=path[i].map((n,k)=>path[i-1][k]*(1-j*.01)+n*j*.01);
  assert(clearance(...v)>.49+.64*Math.min(1,Math.max(0,(v[2]+57)/5)));
 }
}
assert.equal(light(72,0,24,0),48);
assert.equal(light(98,27,0,0),100);
assert.equal(light(2,0,8,0),0);
assert(exposure(0)<.04&&exposure(-10)===1);
for(let i=0;i<1400;i++){
 const t=i*.01;
 const u=flow(t,0,0,-12,2);
 assert(Math.abs(flow(t,0,0,2,2))<.35);
 assert(Math.abs(velocity(0,u,0,1,.01))<=Math.abs(velocity(0,u,0,0,.01)));
 assert(pressure(t,-10)>=0&&pressure(t,-10)<=1);
}
console.log('Passed two route centerlines, the light balance checks and a full contraction cycle.');
