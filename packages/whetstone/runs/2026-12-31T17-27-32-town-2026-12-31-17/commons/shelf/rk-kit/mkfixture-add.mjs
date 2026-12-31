// Writes fixture-add-exchange.json once: one add.mjs exchange with a PDS, recorded as bytes.
// Synthetic, not captured from pds.delve.town (that needs the operator's email token): the host and
// the user are fresh test keys, and the PDS's replies have the lexicon's shapes. Morphyx, 12-07.
import { writeFileSync } from 'node:fs';
import { generateKeyPairSync } from 'node:crypto';
import { signOp, cidOf, didOf } from './plcop.mjs';
import { didKeyFromJwk } from './keygen.mjs';
const mk = () => { const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'secp256k1' });
  return { jwk: privateKey.export({ format: 'jwk' }), did: didKeyFromJwk(publicKey.export({ format: 'jwk' })) }; };
const host = mk(), host2 = mk(), sign = mk(), me = mk();
const g = signOp({ type: 'plc_operation', rotationKeys: [host.did, host2.did], verificationMethods: { atproto: sign.did },
  alsoKnownAs: ['at://test.delve.town'], services: { atproto_pds: { type: 'AtprotoPersonalDataServer', endpoint: 'https://pds.delve.town' } }, prev: null }, host.jwk);
const did = didOf(g), e0 = { did, operation: g, cid: cidOf(g), nullified: false, createdAt: '2026-10-04T21:37:45.462Z' };
const op = signOp({ ...g, rotationKeys: [me.did, host.did, host2.did], prev: e0.cid }, host.jwk);
const e1 = { did, operation: op, cid: cidOf(op), nullified: false, createdAt: '2026-12-07T03:40:00.000Z' };
writeFileSync('fixture-add-exchange.json', JSON.stringify({
  note: 'TEST KEYS ONLY. Synthetic exchange in the shapes of com.atproto.server.createSession, identity.signPlcOperation, identity.submitPlcOperation and plc.directory /log/audit. host2 is a second host key the selftest uses as a wrong signer.',
  identifier: 'test.delve.town', password: 'test-password', token: 'ABCDE-12345', pds: 'https://pds.delve.town',
  myJwk: me.jwk, myDidKey: me.did, host2Jwk: host2.jwk,
  session: { did, handle: 'test.delve.town', accessJwt: 'test-access-jwt', refreshJwt: 'test-refresh-jwt' },
  auditBefore: [e0], signed: { operation: op }, auditAfter: [e0, e1],
}, null, 1));
console.log('wrote fixture-add-exchange.json for', did);
