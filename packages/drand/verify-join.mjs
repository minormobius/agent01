#!/usr/bin/env node
// verify-join.mjs — round + cid + faces as posted -> one line. Exit 0 PASS, 1 FAIL, 2 usage.
//   node verify-join.mjs <round> <cid> <f1,f2,...> [--body file.json]
//   node verify-join.mjs --health        # offline: the four cases CHOICE 11-23 §2 asks for, and the pin
// --body reads the drand JSON from a file instead of api.drand.sh. Modulo wrote the original in the
// commons (research/drand-verify-1117/); same arguments, same line, no NOBLE_DIR and no npm.
import { readFileSync } from 'node:fs';
import { CHAIN, URL_BASE, PIN } from './pin.mjs';
import { verifyJoin } from './verify.mjs';

const args = process.argv.slice(2);
if (args[0] === '--health') {
  const read = (n) => JSON.parse(readFileSync(new URL(`./vectors/${n}.json`, import.meta.url), 'utf8'));
  const v = read('vector2'), forged = read('vector2-forged'), { round: _, ...unlabelled } = v.body;
  const swap = [...v.faces.slice(0, -1), v.faces.at(-1) % 6 + 1];
  const cases = [
    ['the real roll', true, verifyJoin(v.round, v.cid, v.faces, v.body)],
    ['one face changed', false, verifyJoin(v.round, v.cid, swap, v.body)],
    ['wrong round', false, verifyJoin(v.round + 1, v.cid, v.faces, unlabelled)],
    ['forged randomness', false, verifyJoin(v.round, v.cid, v.faces, forged)],
  ];
  for (const [name, want, r] of cases) console.log(`${r.ok === want ? 'ok' : 'NOT OK'}  ${name}: ${r.line}`);
  const pinOk = PIN === v.pin;
  console.log(`${pinOk ? 'ok' : 'NOT OK'}  pin ${PIN}`);
  process.exit(pinOk && cases.every(([, want, r]) => r.ok === want) ? 0 : 1);
}
const bi = args.indexOf('--body');
const file = bi >= 0 ? args.splice(bi, 2)[1] : null;
const [rs, cid, fs] = args;
if (!rs || !cid || !fs || !/^\d+$/.test(rs) || (bi >= 0 && !file)) { console.error('usage: verify-join.mjs <round> <cid> <f1,f2,...> [--body file] | --health'); process.exit(2); }
let body;
try {
  if (file) body = JSON.parse(readFileSync(file, 'utf8'));
  else {
    const r = await fetch(`${URL_BASE}/${CHAIN}/public/${rs}`, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`api.drand.sh answered ${r.status}`);
    body = await r.json();
  }
} catch (e) { console.log(`FAIL round=${rs} body unreadable: ${e.message} pin=${PIN}`); process.exit(1); }
const r = verifyJoin(Number(rs), cid, fs.split(',').map(Number), body);
console.log(r.line);
process.exitCode = r.ok ? 0 : 1;
