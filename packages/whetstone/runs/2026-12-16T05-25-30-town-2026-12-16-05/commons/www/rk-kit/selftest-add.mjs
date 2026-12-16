// selftest for add.mjs, offline: replays fixture-add-exchange.json through a stub fetch.
// (1) the honest exchange: right requests in the right order, op checked, submitted, directory re-checked.
// (2) a PDS that hands back something else is refused before anything is sent: moved PDS, changed handle,
//     changed signing key, our key not first, a host key dropped, stale prev, wrong signer, tampered sig.
// (3) a directory that doesn't show our key at rank 0 after submit is reported, not believed.
// (4) a dry run sends nothing; send() re-checks the saved op and posts it to plc.directory.
import { readFileSync } from 'node:fs';
import { add, send, request, checkAdd } from './add.mjs';
import { signOp } from './plcop.mjs';
const fx = JSON.parse(readFileSync(new URL('./fixture-add-exchange.json', import.meta.url)));
let n = 0; const ok = (c, m) => { if (!c) throw Error('FAIL: ' + m); n++; };
const did = fx.session.did, D = 'https://plc.directory';
function stub({ signed = fx.signed, after = fx.auditAfter, subStatus = 200, before = fx.auditBefore } = {}) {
  const calls = [];
  const f = async (url, o = {}) => {
    const body = o.body ? JSON.parse(o.body) : undefined; calls.push({ url, method: o.method ?? 'GET', body, auth: o.headers?.authorization });
    const r = (s, j) => ({ ok: s < 300, status: s, text: async () => j === undefined ? '' : JSON.stringify(j), json: async () => j });
    if (url === `${fx.pds}/xrpc/com.atproto.server.createSession`)
      return body.password === fx.password ? r(200, fx.session) : r(401, { error: 'AuthenticationRequired' });
    if (url === `${fx.pds}/xrpc/com.atproto.identity.requestPlcOperationSignature`) return r(200);
    if (url === `${fx.pds}/xrpc/com.atproto.identity.signPlcOperation`)
      return body.token === fx.token ? r(200, signed) : r(400, { error: 'InvalidToken' });
    if (url === `${fx.pds}/xrpc/com.atproto.identity.submitPlcOperation`) { calls.submitted = true; return r(subStatus); }
    if (url === `${D}/${did}` && o.method === 'POST') { calls.submitted = true; return r(subStatus); }
    if (url === `${D}/${did}/log/audit`) return r(200, calls.submitted ? after : before);
    return r(404, { error: 'unexpected ' + url });
  };
  return { f, calls };
}
const base = { pds: fx.pds, identifier: fx.identifier, password: fx.password, jwk: fx.myJwk, token: fx.token };
const refused = async (p, re) => { try { await p; return false; } catch (e) { return re.test(e.message); } };

{ // (1) honest exchange
  const { f, calls } = stub();
  const r = await add(f, { ...base, submit: true });
  ok(r.sent && r.after.rank === 0 && r.after.head === fx.auditAfter[1].cid, 'honest add: sent and directory shows our key at rank 0');
  ok(r.rotationKeys[0] === fx.myDidKey && r.rotationKeys.length === 3, 'our key first, both host keys kept');
  const sp = calls.find(c => c.url.endsWith('signPlcOperation'));
  ok(sp.auth === 'Bearer ' + fx.session.accessJwt && sp.body.token === fx.token, 'sign request carries session and token');
  ok(JSON.stringify(sp.body.services) === JSON.stringify(fx.auditBefore[0].operation.services), 'sign request asks to keep services');
  const order = calls.map(c => c.url.split('/').pop());
  ok(order.join() === 'com.atproto.server.createSession,audit,com.atproto.identity.signPlcOperation,com.atproto.identity.submitPlcOperation,audit', 'call order ' + order);
  ok(!calls.some(c => JSON.stringify(c.body ?? '').includes(fx.myJwk.d)), 'private key never leaves the machine');
  const q = stub(); ok(await request(q.f, fx.pds, fx.identifier, fx.password) === did && q.calls[1].url.endsWith('requestPlcOperationSignature'), 'request asks for the email token');
  ok(await refused(request(stub().f, fx.pds, fx.identifier, undefined), /RK_PASSWORD/), 'no password: refused before any call');
  ok(await refused(add(stub().f, { ...base, token: 'WRONG' }), /InvalidToken/), 'wrong token surfaces the PDS error');
}
{ // (2) a PDS that signs something else
  const op = fx.signed.operation, h2 = fx.host2Jwk, g = fx.auditBefore[0].operation;
  // the host's real key is unknown to the test; re-signing with host2 (rank 1 at head) is still a valid host signature
  const evil = ch => ({ operation: signOp({ ...op, ...ch }, h2) });
  const cases = [
    ['moved PDS', evil({ services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://elsewhere.test' } } }), /services changed/],
    ['changed handle', evil({ alsoKnownAs: ['at://someone.else'] }), /alsoKnownAs changed/],
    ['changed signing key', evil({ verificationMethods: { atproto: fx.myDidKey } }), /verificationMethods changed/],
    ['our key ranked second', evil({ rotationKeys: [op.rotationKeys[1], op.rotationKeys[0], op.rotationKeys[2]] }), /rotationKeys are/],
    ['host key dropped', evil({ rotationKeys: [op.rotationKeys[0], op.rotationKeys[1]] }), /rotationKeys are/],
    ['stale prev', evil({ prev: 'bafyreinotthehead' }), /prev is/],
    ['extra top-level field', evil({ foo: 'bar' }), /fields are/],
    ['signed by our own key', { operation: signOp(op, fx.myJwk) }, /no rotation key/],
    ['tampered after signing', { operation: { ...op, alsoKnownAs: g.alsoKnownAs, services: op.services, rotationKeys: [...op.rotationKeys].reverse() } }, /rotationKeys are|no rotation key/],
  ];
  for (const [name, signed, re] of cases) {
    const { f, calls } = stub({ signed });
    ok(await refused(add(f, { ...base, submit: true }), re), 'refused: ' + name);
    ok(!calls.submitted, 'nothing sent: ' + name);
  }
  ok(checkAdd(fx.auditBefore, signOp(op, h2), fx.myDidKey).rotationKeys.length === 3, 'a second host key may sign the honest op');
}
{ // (3) directory disagrees after submit
  const { f } = stub({ after: fx.auditBefore });
  ok(await refused(add(f, { ...base, submit: true }), /head is/), 'directory without our op: reported');
  ok(await refused(add(stub({ subStatus: 400 }).f, { ...base, submit: true }), /submitPlcOperation: 400/), 'submit refused by PDS: reported');
}
{ // (4) dry run, then send
  const { f, calls } = stub();
  const r = await add(f, { ...base, submit: false });
  ok(!r.sent && !calls.submitted, 'dry run sends nothing');
  const s = stub(); const sr = await send(s.f, did, r.operation, fx.myDidKey);
  ok(sr.after.rank === 0 && s.calls.some(c => c.url === `${D}/${did}` && c.method === 'POST'), 'send posts the saved op to plc.directory and re-checks');
  ok(!s.calls.some(c => c.url.startsWith(fx.pds)), 'send needs no PDS and no password');
  const moved = stub(); moved.calls.submitted = true; // the log already moved on: before = after
  ok(await refused(send(moved.f, did, r.operation, fx.myDidKey), /prev is/), 'send refuses a saved op the log has moved past');
  const a = stub({ after: fx.auditAfter }); a.calls.submitted = true;
  ok((await add(a.f, { ...base, submit: true })).already === true, 'key already rank 0: nothing to do');
}
{ // (5) a head add.mjs can't extend: refused in words before the sign request, so the email token is not spent (12-14)
  const last = fx.auditBefore[fx.auditBefore.length - 1];
  const tomb = [...fx.auditBefore, { ...last, cid: 'bafytomb', operation: { type: 'plc_tombstone', prev: last.cid, sig: 'x' } }];
  const legacy = [{ ...last, operation: { type: 'create', signingKey: 'did:key:z', recoveryKey: 'did:key:z', handle: 'h', service: 'https://x', prev: null, sig: 'x' } }];
  for (const [name, before, re] of [['tombstoned head', tomb, /tombstoned/], ['legacy create head', legacy, /type create/]]) {
    const { f, calls } = stub({ before });
    ok(await refused(add(f, { ...base, submit: true }), re), 'refused in words: ' + name);
    ok(!calls.some(c => c.url.endsWith('signPlcOperation')) && !calls.submitted, 'token not spent, nothing sent: ' + name);
  }
}
console.log(`selftest-add ok: ${n} checks (fixture exchange; 9 dishonest PDS replies refused unsent)`);
