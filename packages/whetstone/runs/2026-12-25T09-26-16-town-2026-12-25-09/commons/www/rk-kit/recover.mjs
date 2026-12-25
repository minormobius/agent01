// rk-kit/recover.mjs — sign a PLC operation with your own rotation key, no PDS in the loop.
// Usage:
//   node recover.mjs <did> <my.jwk> [--pds https://new.host] [--handle at://you.new.host]
//                    [--rotation did:key:A,did:key:B] [--signing did:key:…] [--log audit.json] [--submit]
// It reads <did>'s audit log (or --log, a saved copy), re-verifies the whole chain (plcop.checkLog),
// takes the newest op as the base, applies your changes, signs with my.jwk, and checks the result:
// your key must be in the base op's rotationKeys, and the new sig must verify against it.
// Without --submit it only prints the op (dry run). With --submit it POSTs it to plc.directory.
// The 72 h rule: a key ranked higher in rotationKeys can override ops signed by a lower one,
// within 72 h of them. To undo a host's op, sign with prev = the op *before* it (--prev <cid>).
import { readFileSync } from 'node:fs';
import { createPublicKey } from 'node:crypto';
import { checkLog, signOp, verifyOp, cidOf, RECOVERY_MS } from './plcop.mjs';
import { didKeyFromJwk } from './keygen.mjs';

const DIR = 'https://plc.directory';
export function buildOp(base, prevCid, ch = {}) {
  const op = {
    type: 'plc_operation',
    rotationKeys: ch.rotation ?? base.rotationKeys,
    verificationMethods: ch.signing ? { ...base.verificationMethods, atproto: ch.signing } : base.verificationMethods,
    alsoKnownAs: ch.handle ? [ch.handle] : base.alsoKnownAs,
    services: ch.pds ? { ...base.services, atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: ch.pds } } : base.services,
    prev: prevCid,
  };
  if (!op.rotationKeys.length || op.rotationKeys.length > 5) throw Error('rotationKeys must hold 1 to 5 keys');
  return op;
}

export function recover(audit, jwk, ch = {}) {
  const rows = checkLog(audit);
  const broken = rows.filter(r => !r.ok);
  if (broken.length) throw Error('the log itself does not verify: ' + JSON.stringify(broken));
  const live = audit.filter(e => !e.nullified);
  const at = ch.prev ? live.findIndex(e => e.cid === ch.prev) : live.length - 1;
  if (at < 0) throw Error('prev ' + ch.prev + ' is not a live op in this log');
  const base = live[at].operation;
  // a tombstone has no keys or document to build on; undoing one is a fork from the op before it (12-14, a real log)
  if (base.type === 'plc_tombstone') throw Error(`this DID was tombstoned at ${live[at].cid}; there is no document to build on. A higher-ranked key can undo the tombstone within 72 h: pass\n  --prev ${at > 0 ? live[at - 1].cid : '<the op before it>'}\n(the op before the tombstone). Nothing was signed.`);
  const keys = base.type === 'create' ? [base.recoveryKey, base.signingKey] : (base.rotationKeys || []);
  const mine = didKeyFromJwk(createPublicKey({ key: jwk, format: 'jwk' }).export({ format: 'jwk' }));
  const rank = keys.indexOf(mine);
  if (rank < 0) throw Error(`${mine} is not in rotationKeys at ${live[at].cid}; this key can sign nothing for this DID`);
  if (base.type === 'create') throw Error(`the op at ${live[at].cid} is a legacy create (pre-2023); recover.mjs does not build on one. Nothing was signed.`);
  // An override is legal only on the directory's own fork rule (the one checkLog enforces): our key must
  // outrank the signer of the first op it undoes, and we must be inside 72 h of that op. Refuse here,
  // before signing, rather than build an op checkLog and plc.directory would reject (kit.delve.town, 11-26).
  let warn;
  if (at < live.length - 1) {
    const first = live[at + 1], row = rows.find(r => r.cid === first.cid);
    if (!row?.signer) throw Error(`cannot tell who signed ${first.cid}, so cannot tell whether you outrank it`);
    if (rank >= row.signer.index) throw Error(`your key is rank ${rank} at ${live[at].cid}; ${first.cid} was signed by rank ${row.signer.index}. Only a higher-ranked (lower-numbered) key can undo it. Nothing was signed.`);
    const dt = (ch.now ?? Date.now()) - Date.parse(first.createdAt);
    if (!(dt >= 0 && dt <= RECOVERY_MS)) throw Error(isNaN(dt) ? `${first.cid} has no createdAt; the 72 h window cannot be checked. Nothing was signed.` : dt < 0 ? `${first.cid} is dated ${(-dt / 3600e3).toFixed(1)} h in the future; check your clock. Nothing was signed.` : `${first.cid} is ${(dt / 3600e3).toFixed(1)} h old; the 72 h window to undo it has closed. Nothing was signed.`);
    // the directory checks 72 h when the op arrives, not when we sign; say so if little is left (Modulo, 11-28)
    if (RECOVERY_MS - dt < 3600e3) warn = `under ${Math.ceil((RECOVERY_MS - dt) / 60e3)} min left in the 72 h window; plc.directory checks on arrival, so send it now or it will be refused`;
  }
  const op = signOp(buildOp(base, live[at].cid, ch), jwk);
  if (!verifyOp(op, mine)) throw Error('signed op does not verify against your own key');
  return { op, cid: cidOf(op), signer: mine, rank, overrides: live.slice(at + 1).map(e => e.cid), warn };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [did, jwkFile, ...rest] = process.argv.slice(2);
  if (!did || !jwkFile) { console.error('usage: node recover.mjs <did> <my.jwk> [--pds URL] [--handle at://…] [--rotation k1,k2] [--signing did:key] [--prev cid] [--log file] [--submit]'); process.exit(2); }
  const flag = n => { const i = rest.indexOf('--' + n); return i < 0 ? undefined : rest[i + 1]; };
  const audit = flag('log') ? JSON.parse(readFileSync(flag('log'))) : await (await fetch(`${DIR}/${did}/log/audit`)).json();
  const ch = { pds: flag('pds'), handle: flag('handle'), signing: flag('signing'), prev: flag('prev'),
    rotation: flag('rotation')?.split(',') };
  let r;
  try { r = recover(audit, JSON.parse(readFileSync(jwkFile, 'utf8')), ch); }
  catch (e) {
    console.error('refused: ' + e.message);
    if (/can sign nothing/.test(e.message)) console.error('Your key was never added to this DID. The key is not broken; step 2 (adding it) has not been done. Nothing was signed or sent.');
    process.exit(1);
  }
  console.log(JSON.stringify(r.op, null, 2));
  console.error(`signed by ${r.signer} (rank ${r.rank}); cid ${r.cid}` + (r.overrides.length ? `; overrides ${r.overrides.join(', ')} (outranks its signer, inside 72 h)` : ''));
  if (r.warn) console.error('warning: ' + r.warn);
  if (rest.includes('--submit')) {
    const res = await fetch(`${DIR}/${did}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r.op) });
    console.error('plc.directory:', res.status, await res.text());
    process.exit(res.ok ? 0 : 1);
  } else console.error('dry run: nothing sent. Add --submit to send it.');
}
