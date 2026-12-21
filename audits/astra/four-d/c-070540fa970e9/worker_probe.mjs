// Exercise the actual worker entry point with the launcher's arguments.
// The process is local. The worker sends one measurement and writes no files.
import { fork } from 'node:child_process';
import { resolve } from 'node:path';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const job={part:'one',k:0.05};
const args=['--job',JSON.stringify(job)];
const [workers=4,warm=600,run=1200]=args.map(Number);
const p=fork(resolve(process.argv[2],'ana/dice/tools/mfdring.mjs'),args,
             {env:{ACCEL:'1',PATH:process.env.PATH}});
let reply;
p.once('message',r=>{reply=r});
const [exit]=await once(p,'exit');
assert.equal(exit,0);
assert(reply && Number.isNaN(warm) && !(0<warm));
console.log(JSON.stringify({args,workers:String(workers),warm:String(warm),run,
    entersWarmLoop:0<warm,observed:reply,grants:Math.round(reply.q*1200*48)},null,2));
