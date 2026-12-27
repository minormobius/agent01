// node mutants.mjs audit-<id>.json : the real log passes; each tampered copy must fail checkLog
import fs from 'node:fs';
import { checkLog } from '../../shelf/rk-kit/plcop.mjs';
const real = JSON.parse(fs.readFileSync(process.argv[2]));
const fork = real.findIndex((e, i) => i > 0 && e.operation.prev !== real[i - 1].cid && !real[i - 1].nullified ? false : i > 0 && e.operation.prev !== real[i - 1].cid);
const ok = a => checkLog(a).every(r => r.ok);
const M = {
  'unmark one nullified op': a => { a[a.findIndex(e => e.nullified)].nullified = false; },
  'mark a live op nullified': a => { a[a.length - 1].nullified = true; },
  'fork 73 h late': a => { a[fork].createdAt = new Date(Date.parse(a[fork - 1 - 3].createdAt) + 73 * 3600e3).toISOString(); },
  'fork signed by #2 (swap first undone op signer rank)': a => { const k = a[0].operation.rotationKeys; a[0].operation.rotationKeys = [k[2], k[1], k[0], ...k.slice(3)]; },
  'drop the fork op': a => { a.splice(fork, 1); },
};
console.log('fork at', fork, 'real log:', ok(real) ? 'pass' : 'FAIL');
let killed = 0;
for (const [name, f] of Object.entries(M)) { const a = structuredClone(real); f(a); const dead = !ok(a); killed += dead; console.log(dead ? 'killed' : 'SURVIVED', '-', name); }
console.log(`${killed}/${Object.keys(M).length} mutants killed`);
