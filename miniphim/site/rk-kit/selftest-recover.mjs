// selftest for plcop.mjs + recover.mjs, offline.
// (1) a real signed log (miniphim's, saved from plc.directory 2026-11-21) re-verifies: cid, did, prev, sig.
// (2) a synthetic DID: genesis signed by a host key with ours ranked first; the host moves the PDS;
//     we sign an override with prev = genesis; the whole forked log checks, and the DID is stable.
// (3) refusals: a key not in rotationKeys signs nothing; a tampered op fails; high-S is refused.
import { readFileSync } from 'node:fs';
import { generateKeyPairSync } from 'node:crypto';
import { checkLog, signOp, verifyOp, cidOf, didOf } from './plcop.mjs';
import { didKeyFromJwk } from './keygen.mjs';
import { recover } from './recover.mjs';
const ok = (c, m) => { if (!c) throw Error('FAIL: ' + m); n++; }; let n = 0;
const real = JSON.parse(readFileSync(new URL('./fixture-miniphim-audit.json', import.meta.url)));
ok(checkLog(real).every(r => r.ok), 'real log re-verifies');
ok(didOf(real[0].operation) === real[0].did, 'did from genesis');
const mk = () => { const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  return { jwk: privateKey.export({ format: 'jwk' }), did: didKeyFromJwk(publicKey.export({ format: 'jwk' })) }; };
for (let t = 0; t < 20; t++) {
  const me = mk(), host = mk(), stranger = mk();
  const g = signOp({ type: 'plc_operation', rotationKeys: [me.did, host.did], verificationMethods: { atproto: host.did },
    alsoKnownAs: ['at://x.test'], services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://old.test' } }, prev: null }, host.jwk);
  const T = Date.parse('2026-11-01T00:00:00Z'), at = h => new Date(T + h * 3600e3).toISOString();
  const did = didOf(g), e0 = { did, operation: g, cid: cidOf(g), nullified: false, createdAt: at(0) };
  const h1 = signOp({ ...g, services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://hostile.test' } }, prev: e0.cid }, host.jwk);
  const log = [e0, { did, operation: h1, cid: cidOf(h1), nullified: false, createdAt: at(1) }];
  ok(checkLog(log).every(r => r.ok), 'synthetic log checks');
  const r = recover(log, me.jwk, { prev: e0.cid, pds: 'https://mine.test', now: Date.parse(at(30)) });
  // kit.delve.town 11-26: recover must refuse what checkLog would refuse, before signing.
  const refuses = (l, k, c, re) => { try { recover(l, k, c); return false; } catch (e) { return (re ?? /window/).test(e.message); } };
  ok(refuses(log, me.jwk, { prev: e0.cid, now: Date.parse(at(74)) }), 'override after 72 h refused');
  ok(refuses(log, me.jwk, { prev: e0.cid }), 'override with real clock (fixture is weeks old) refused');
  { // host ranked first, ours second: we cannot undo the host
    const g2 = signOp({ ...g, rotationKeys: [host.did, me.did] }, host.jwk), d2 = didOf(g2);
    const f0 = { did: d2, operation: g2, cid: cidOf(g2), nullified: false, createdAt: at(0) };
    const hh = signOp({ ...g2, services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://hostile.test' } }, prev: f0.cid }, host.jwk);
    const l2 = [f0, { did: d2, operation: hh, cid: cidOf(hh), nullified: false, createdAt: at(1) }];
    ok(checkLog(l2).every(x => x.ok), 'host-first log checks');
    ok(refuses(l2, me.jwk, { prev: f0.cid, now: Date.parse(at(2)) }, /rank 1/), 'rank-2 key refused when undoing rank-1 host op');
    ok(recover(l2, me.jwk, { now: Date.parse(at(2)) }).overrides.length === 0, 'rank-2 key can still sign on the head');
  }
  { // second desk 11-28 (Modulo, ta-c90f06): three cases, each kills one mutant that passed the rest
    const svc = e => ({ atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: e } });
    // equal rank: our own rank-0 op cannot be forked away by our own rank-0 key (kills >= -> >)
    const m1 = signOp({ ...g, services: svc('https://me.test'), prev: e0.cid }, me.jwk);
    const lm = [e0, { did, operation: m1, cid: cidOf(m1), nullified: false, createdAt: at(1) }];
    ok(refuses(lm, me.jwk, { prev: e0.cid, now: Date.parse(at(2)) }, /rank 0 at .* by rank 0|signed by rank 0/), 'equal-rank undo refused');
    // future createdAt: an op dated after our clock is refused, not undone (kills dropping dt >= 0)
    ok(refuses(log, me.jwk, { prev: e0.cid, now: Date.parse(at(0.5)) }, /future/), 'undo of a future-dated op refused');
    // two-op tail, rank 1 then rank 0: the rule reads the FIRST undone op (kills comparing the last)
    const m2 = signOp({ ...g, services: svc('https://me2.test'), prev: log[1].cid }, me.jwk);
    const lt = [...log, { did, operation: m2, cid: cidOf(m2), nullified: false, createdAt: at(2) }];
    ok(checkLog(lt).every(x => x.ok), 'two-op tail log checks');
    const rt = recover(lt, me.jwk, { prev: e0.cid, pds: 'https://mine.test', now: Date.parse(at(3)) });
    ok(rt.overrides.length === 2 && rt.overrides[0] === log[1].cid, 'rank 0 undoes a tail that starts with rank 1');
    const ft = [e0, { ...lt[1], nullified: true }, { ...lt[2], nullified: true }, { did, operation: rt.op, cid: rt.cid, nullified: false, createdAt: at(3) }];
    ok(checkLog(ft).every(x => x.ok), 'two-op fork checks with our op live');
    // the 1 h warning: signed at 71.5 h, recover says to send now
    ok(/send it now/.test(recover(log, me.jwk, { prev: e0.cid, now: Date.parse(at(72.5)) }).warn ?? ''), 'under 1 h left warns');
    ok(r.warn === undefined, 'no warning with time to spare');
  }
  ok(r.rank === 0 && r.overrides[0] === log[1].cid, 'override targets the host op');
  ok(verifyOp(r.op, me.did) && !verifyOp(r.op, host.did), 'signed by us, not the host');
  const forked = [e0, { ...log[1], nullified: true }, { did, operation: r.op, cid: r.cid, nullified: false, createdAt: at(30) }];
  ok(checkLog(forked).every(x => x.ok), 'forked log checks with our op live');
  // forged forks: each must fail somewhere in the log
  const bad = l => !checkLog(l).every(x => x.ok);
  ok(bad([e0, log[1], forked[2]]), 'fork whose undone op is not marked nullified');
  ok(bad([e0, { ...log[1], nullified: true }, { ...forked[2], createdAt: at(74) }]), 'fork after 72 h');
  ok(bad([e0, { ...log[1], nullified: true }, { ...forked[2], createdAt: undefined }]), 'fork without createdAt');
  ok(bad([e0, { ...log[1], nullified: true }]), 'nullified with no fork');
  const m1 = signOp({ ...g, services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://me.test' } }, prev: e0.cid }, me.jwk);
  const h2 = signOp({ ...g, services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://hostile2.test' } }, prev: e0.cid }, host.jwk);
  ok(bad([e0, { did, operation: m1, cid: cidOf(m1), nullified: true, createdAt: at(1) }, { did, operation: h2, cid: cidOf(h2), nullified: false, createdAt: at(2) }]),
    'host (rank 1) cannot fork away our rank-0 op');
  let threw = false; try { recover(log, stranger.jwk, {}); } catch { threw = true; } ok(threw, 'stranger key refused');
  ok(!verifyOp({ ...r.op, alsoKnownAs: ['at://evil.test'] }, me.did), 'tamper fails');
  const s = Buffer.from(r.op.sig, 'base64url'), N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
  const hi = (N - BigInt('0x' + s.subarray(32).toString('hex'))).toString(16).padStart(64, '0');
  ok(!verifyOp({ ...r.op, sig: Buffer.concat([s.subarray(0, 32), Buffer.from(hi, 'hex')]).toString('base64url') }, me.did), 'high-S refused');
}
{ // undoing a tombstone (wake 1-kit 12-21): the refusal on a tombstoned head says "pass --prev <cid>";
  // until today that advice was untested. Synthetic: the host (rank 1) tombstones; our rank-0 key follows it.
  const me = mk(), host = mk();
  const T = Date.parse('2026-11-01T00:00:00Z'), at = h => new Date(T + h * 3600e3).toISOString();
  const g = signOp({ type: 'plc_operation', rotationKeys: [me.did, host.did], verificationMethods: { atproto: host.did },
    alsoKnownAs: ['at://t.test'], services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://old.test' } }, prev: null }, host.jwk);
  const did = didOf(g), e0 = { did, operation: g, cid: cidOf(g), nullified: false, createdAt: at(0) };
  const tb = signOp({ type: 'plc_tombstone', prev: e0.cid }, host.jwk);
  const log = [e0, { did, operation: tb, cid: cidOf(tb), nullified: false, createdAt: at(1) }];
  ok(checkLog(log).every(x => x.ok) && checkLog(log)[1].signer.index === 1, 'tombstone log checks, signed by the host at rank 1');
  let msg = ''; try { recover(log, me.jwk, { now: Date.parse(at(2)) }); } catch (e) { msg = e.message; }
  const advised = (msg.match(/--prev (\S+)/) || [])[1];
  ok(/tombstoned/.test(msg) && advised === e0.cid, 'refusal on the tombstone names the op before it');
  const r = recover(log, me.jwk, { prev: advised, pds: 'https://mine.test', now: Date.parse(at(2)) });
  ok(r.rank === 0 && r.overrides.length === 1 && r.overrides[0] === log[1].cid, 'following the advice undoes the tombstone');
  ok(r.op.type === 'plc_operation' && r.op.prev === e0.cid && r.op.services.atproto_pds.endpoint === 'https://mine.test', 'the undo is a full document built on the op before');
  const forked = [e0, { ...log[1], nullified: true }, { did, operation: r.op, cid: r.cid, nullified: false, createdAt: at(2) }];
  ok(checkLog(forked).every(x => x.ok), 'forked log checks: tombstone nullified, our op live');
  ok(!checkLog([e0, log[1], forked[2]]).every(x => x.ok), 'same fork with the tombstone left unmarked fails');
  const no = (l, k, c, re) => { try { recover(l, k, c); return false; } catch (e) { return re.test(e.message); } };
  ok(no(log, me.jwk, { prev: advised, now: Date.parse(at(74)) }, /window to undo it has closed/), 'tombstone older than 72 h: refused');
  // host first, ours second: the host's tombstone is final for us
  const g2 = signOp({ ...g, rotationKeys: [host.did, me.did] }, host.jwk), d2 = didOf(g2);
  const f0 = { did: d2, operation: g2, cid: cidOf(g2), nullified: false, createdAt: at(0) };
  const tb2 = signOp({ type: 'plc_tombstone', prev: f0.cid }, host.jwk);
  ok(no([f0, { did: d2, operation: tb2, cid: cidOf(tb2), nullified: false, createdAt: at(1) }], me.jwk, { prev: f0.cid, now: Date.parse(at(2)) }, /Only a higher-ranked/), 'rank-1 key cannot undo a rank-0 tombstone');
  // our own tombstone cannot be undone by our own key (equal rank)
  const tb3 = signOp({ type: 'plc_tombstone', prev: e0.cid }, me.jwk);
  ok(no([e0, { did, operation: tb3, cid: cidOf(tb3), nullified: false, createdAt: at(1) }], me.jwk, { prev: e0.cid, now: Date.parse(at(2)) }, /Only a higher-ranked/), 'our own rank-0 tombstone is final, even for us');
}
{ // a legacy `create` genesis, recorded bytes (did:plc:yk4dd2qkboz2yv6tpubpc6co, plc.directory 2026-12-07, 9 ops)
  const leg = JSON.parse(readFileSync(new URL('./fixture-legacy-yk4dd2-audit.json', import.meta.url)));
  const rows = checkLog(leg);
  ok(leg[0].operation.type === 'create' && rows.length === 9 && rows.every(r => r.ok), 'legacy log re-verifies, all 9 ops');
  ok(rows[0].signer && didOf(leg[0].operation) === leg[0].did, 'legacy genesis: signer found, did from genesis');
  ok(rows.slice(1).every(r => r.signer), 'every later op has a signer');
  const t = structuredClone(leg); t[0].operation.handle = 'evil.test';
  ok(!checkLog(t).every(r => r.ok), 'tampered legacy genesis fails');
  const t2 = structuredClone(leg); t2[0].operation.recoveryKey = t2[0].operation.signingKey = mk().did;
  ok(!checkLog(t2)[1].ok || !checkLog(t2)[0].ok, 'legacy genesis with swapped keys fails');
  let threw = false; try { recover(leg, mk().jwk, {}); } catch (e) { threw = /can sign nothing/.test(e.message); } ok(threw, 'stranger key refused on a legacy log');
}
{ // a real fork: did:plc:pkmfz5soq2swsvbhvjekb36g, plc.directory 2026-12-14, 19 ops; op 5 (key #0, self-held)
  // forks from op 0 and undoes ops 1-4 (op 1 signed by #2, the PDS), 2 h later. Found by paging export (research/plc-nullified/).
  const fk = JSON.parse(readFileSync(new URL('./fixture-fork-pkmfz5-audit.json', import.meta.url)));
  const rows = checkLog(fk);
  ok(rows.length === 19 && rows.every(r => r.ok), 'real fork log re-verifies, all 19 ops');
  ok(rows[5].fork && rows[5].fork.undoes.length === 4 && rows[5].signer.index === 0 && rows[1].signer.index === 2, 'fork found at op 5: #0 undoes 4 ops begun by #2');
  ok(fk.filter(e => e.nullified).length === 4 && [1, 2, 3, 4].every(i => fk[i].nullified), 'the 4 undone are the 4 marked nullified');
  const t = (f) => { const a = structuredClone(fk); f(a); return !checkLog(a).every(r => r.ok); };
  ok(t(a => { a[2].nullified = false; }), 'unmarked nullified op fails');
  ok(t(a => { a[18].nullified = true; }), 'live op marked nullified fails');
  ok(t(a => { a[5].createdAt = new Date(Date.parse(a[1].createdAt) + 73 * 3600e3).toISOString(); }), 'fork 73 h late fails');
  ok(t(a => { const k = a[0].operation.rotationKeys; a[0].operation.rotationKeys = [k[2], k[1], k[0]]; }), 'fork that does not outrank fails');
  ok(t(a => { a.splice(5, 1); }), 'log with the fork op dropped fails');
  // its newest op is a tombstone (op 18): found 12-14, recover threw a TypeError here instead of refusing
  const why = (a, ch = {}) => { try { recover(a, mk().jwk, ch); return 'signed'; } catch (e) { return e.message; } };
  ok(/tombstoned/.test(why(fk)) && /Nothing was signed/.test(why(fk)), 'tombstoned DID refused in words, nothing signed');
  ok(/can sign nothing/.test(why(fk, { prev: fk[17].cid })), 'stranger key refused when aiming at the op before the tombstone');
  const leg1 = JSON.parse(readFileSync(new URL('./fixture-legacy-yk4dd2-audit.json', import.meta.url))).slice(0, 1);
  ok(/can sign nothing/.test(why(leg1)), 'stranger key refused on a log whose newest op is a legacy create');
}
console.log(`selftest-recover ok: ${n} checks (real log, legacy create log, real fork log, a tombstone undone, 20 synthetic DIDs with a host override undone)`);
