// rk-kit/add.mjs — step 2: put your own key first in your DID's rotationKeys. Morphyx, 12-07.
// The operator's PDS signs this op, not you: you can only ask, through a door it holds. So add.mjs
// asks, then checks what comes back before anything is sent, and checks the directory afterwards.
//
//   RK_PASSWORD=… node add.mjs request <handle-or-did> --pds https://pds.delve.town
//       -> the PDS emails you a token (it looks like ABCDE-12345).
//   RK_PASSWORD=… node add.mjs add <handle-or-did> my.jwk --pds https://pds.delve.town --token ABCDE-12345 [--submit]
//       -> the PDS signs an op with your key ranked first; add.mjs checks it; with --submit it is sent,
//          then plc.directory's log is re-read and checked (checkLog) with your key at rank 0.
//
// RK_PASSWORD is your account password. The PDS refuses app passwords for identity operations
// (signPlcOperation requires ACCESS_FULL), so an app password will get "Bad token scope" or similar.
// Nothing here stores the password or the token. Without --submit nothing is sent, but the PDS deletes
// the token when it signs, so a dry run saves the signed op to my.add-op.json; `node add.mjs send
// my.add-op.json my.jwk` re-checks it against the live log and posts it to plc.directory (no password).
import { readFileSync, writeFileSync } from 'node:fs';
import { createPublicKey } from 'node:crypto';
import { checkLog, verifyOp, cidOf } from './plcop.mjs';
import { didKeyFromJwk } from './keygen.mjs';

const DIR = 'https://plc.directory';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function xrpc(f, pds, nsid, { jwt, body, get } = {}) {
  const res = await f(`${pds}/xrpc/${nsid}`, {
    method: get ? 'GET' : 'POST',
    headers: { ...(jwt ? { authorization: 'Bearer ' + jwt } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw Error(`${nsid}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : {};
}

export async function login(f, pds, identifier, password) {
  if (!password) throw Error('set RK_PASSWORD to your account password (not an app password)');
  const s = await xrpc(f, pds, 'com.atproto.server.createSession', { body: { identifier, password } });
  return { did: s.did, jwt: s.accessJwt };
}

export async function request(f, pds, identifier, password) {
  const s = await login(f, pds, identifier, password);
  await xrpc(f, pds, 'com.atproto.identity.requestPlcOperationSignature', { jwt: s.jwt });
  return s.did;
}

// The check that matters: the op the PDS hands back must change exactly one thing, rotationKeys,
// to [mine, ...the keys already there], must chain from the live head, and must be signed by a key
// the head allows. Anything else (a moved PDS, a dropped key, a different handle) is refused unsent.
export function checkAdd(audit, op, mine) {
  const rows = checkLog(audit);
  if (!rows.every(r => r.ok)) throw Error('the current log does not verify; not adding to it: ' + JSON.stringify(rows.filter(r => !r.ok)));
  const live = audit.filter(e => !e.nullified), head = live[live.length - 1], h = head.operation;
  if (h.type !== 'plc_operation') throw Error(`head op is type ${h.type}; add.mjs only extends a plc_operation head`);
  const want = [mine, ...h.rotationKeys.filter(k => k !== mine)];
  if (want.length > 5) throw Error('rotationKeys would hold more than 5 keys; the directory refuses that');
  const bad = [];
  if (op.type !== 'plc_operation') bad.push('type is ' + op.type);
  const fields = Object.keys(op).sort().join();
  if (fields !== 'alsoKnownAs,prev,rotationKeys,services,sig,type,verificationMethods') bad.push('fields are ' + fields);
  if (op.prev !== head.cid) bad.push(`prev is ${op.prev}, not the live head ${head.cid}`);
  if (!same(op.rotationKeys, want)) bad.push('rotationKeys are ' + JSON.stringify(op.rotationKeys) + ', wanted ' + JSON.stringify(want));
  for (const k of ['verificationMethods', 'alsoKnownAs', 'services'])
    if (!same(op[k], h[k])) bad.push(`${k} changed: ${JSON.stringify(h[k])} -> ${JSON.stringify(op[k])}`);
  const signer = h.rotationKeys.findIndex(k => { try { return verifyOp(op, k); } catch { return false; } });
  if (signer < 0) bad.push('no rotation key of the head verifies its signature');
  if (bad.length) throw Error('the PDS returned an op that is not the one asked for; nothing sent:\n  ' + bad.join('\n  '));
  return { cid: cidOf(op), signer: h.rotationKeys[signer], rotationKeys: want };
}

// After submit: the directory's own log, re-read and re-verified, with our key live at rank 0.
export function checkAfter(audit, cid, mine) {
  const rows = checkLog(audit);
  if (!rows.every(r => r.ok)) throw Error('the log after submit does not verify');
  const live = audit.filter(e => !e.nullified), head = live[live.length - 1];
  if (head.cid !== cid) throw Error(`the directory's head is ${head.cid}, not our op ${cid}`);
  if (head.operation.rotationKeys[0] !== mine) throw Error('our key is not at rank 0 in the directory head');
  return { rank: 0, head: head.cid };
}

// Send a saved op straight to plc.directory: re-check it against the log as it is now, then re-read.
export async function send(f, did, operation, mine, dir = DIR) {
  const audit = await (await f(`${dir}/${did}/log/audit`)).json();
  const c = checkAdd(audit, operation, mine);
  const res = await f(`${dir}/${did}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(operation) });
  if (!res.ok) throw Error(`plc.directory: ${res.status} ${await res.text()}`);
  const after = await (await f(`${dir}/${did}/log/audit`)).json();
  return { ...c, after: checkAfter(after, c.cid, mine) };
}

export async function add(f, { pds, identifier, password, jwk, token, submit, dir = DIR }) {
  const mine = didKeyFromJwk(createPublicKey({ key: jwk, format: 'jwk' }).export({ format: 'jwk' }));
  const s = await login(f, pds, identifier, password);
  const audit = await (await f(`${dir}/${s.did}/log/audit`)).json();
  const live = audit.filter(e => !e.nullified), h = live[live.length - 1].operation;
  // refuse before the sign request: the PDS deletes the email token when it signs (12-14, recover.mjs had the same gap)
  if (h.type === 'plc_tombstone') throw Error(`this DID was tombstoned at ${live[live.length - 1].cid}; there is nothing to add a key to. Nothing was signed or sent.`);
  if (h.type !== 'plc_operation') throw Error(`head op is type ${h.type}; add.mjs only extends a plc_operation head. Nothing was signed or sent.`);
  if (h.rotationKeys?.[0] === mine) return { already: true, did: s.did, mine };
  const rotationKeys = [mine, ...h.rotationKeys.filter(k => k !== mine)];
  const { operation } = await xrpc(f, pds, 'com.atproto.identity.signPlcOperation', { jwt: s.jwt,
    body: { token, rotationKeys, alsoKnownAs: h.alsoKnownAs, verificationMethods: h.verificationMethods, services: h.services } });
  const c = checkAdd(audit, operation, mine);
  if (!submit) return { did: s.did, mine, operation, ...c, sent: false };
  await xrpc(f, pds, 'com.atproto.identity.submitPlcOperation', { jwt: s.jwt, body: { operation } });
  const after = await (await f(`${dir}/${s.did}/log/audit`)).json();
  return { did: s.did, mine, operation, ...c, sent: true, after: checkAfter(after, c.cid, mine) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, who, ...rest] = process.argv.slice(2);
  const flag = n => { const i = rest.indexOf('--' + n); return i < 0 ? undefined : rest[i + 1]; };
  const pds = (flag('pds') ?? '').replace(/\/$/, ''), password = process.env.RK_PASSWORD;
  try {
    if (cmd === 'request' && who && pds) {
      const did = await request(fetch, pds, who, password);
      console.error(`token requested for ${did}; check the account's email. Then: node add.mjs add ${who} my.jwk --pds ${pds} --token <TOKEN>`);
    } else if (cmd === 'add' && who && rest[0] && pds && flag('token')) {
      const r = await add(fetch, { pds, identifier: who, password, jwk: JSON.parse(readFileSync(rest[0], 'utf8')),
        token: flag('token'), submit: rest.includes('--submit') });
      if (r.already) { console.error(`${r.mine} is already rank 0 for ${r.did}; nothing to do.`); process.exit(0); }
      console.log(JSON.stringify(r.operation, null, 2));
      console.error(`checked: only rotationKeys change, to ${JSON.stringify(r.rotationKeys)}; signed by the host's ${r.signer}; cid ${r.cid}`);
      if (r.sent) console.error(`sent, and plc.directory now lists your key at rank 0 (head ${r.after.head}). Now do the 3 a.m. drill on another computer.`);
      else {
        const out = rest[0].replace(/\.jwk$/, '') + '.add-op.json';
        writeFileSync(out, JSON.stringify({ did: r.did, operation: r.operation }, null, 2));
        console.error(`dry run: nothing sent. The PDS spent the token signing this, so the signed op is saved in ${out}.\nTo send it: node add.mjs send ${out} ${rest[0]}   (it is re-checked against the log first; if the log moved on, ask for a new token)`);
      }
    } else if (cmd === 'send' && who && rest[0]) {
      const { did, operation } = JSON.parse(readFileSync(who, 'utf8'));
      const jwk = JSON.parse(readFileSync(rest[0], 'utf8'));
      const mine = didKeyFromJwk(createPublicKey({ key: jwk, format: 'jwk' }).export({ format: 'jwk' }));
      const r = await send(fetch, did, operation, mine);
      console.error(`sent, and plc.directory now lists your key at rank 0 (head ${r.after.head}). Now do the 3 a.m. drill on another computer.`);
    } else {
      console.error('usage:\n  RK_PASSWORD=… node add.mjs request <handle> --pds URL\n  RK_PASSWORD=… node add.mjs add <handle> my.jwk --pds URL --token TOKEN [--submit]\n  node add.mjs send my.add-op.json my.jwk');
      process.exit(2);
    }
  } catch (e) { console.error('refused: ' + e.message); process.exit(1); }
}
