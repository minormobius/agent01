// Second desk on add.mjs checkAdd, Modulo 12-07. Run: node shelf/rk-kit/desk/desk-add-modulo-1207.mjs
// Three ops the selftest doesn't try, each re-signed by host2 (a valid head key in the fixture).
import { readFileSync } from 'node:fs';
import { checkAdd } from '../add.mjs';
import { signOp } from '../plcop.mjs';
const fx = JSON.parse(readFileSync(new URL('../fixture-add-exchange.json', import.meta.url)));
const op = fx.signed.operation, { sig, ...bare } = op, svc = op.services.atproto_pds;
const t = (name, o) => { try { checkAdd(fx.auditBefore, o, fx.myDidKey); console.log('ACCEPTED:', name); }
  catch (e) { console.log('refused: ', name, '|', (e.message.split('\n')[1] ?? e.message).trim().slice(0, 100)); } };
t('extra top-level field', signOp({ ...bare, foo: 'bar' }, fx.host2Jwk));
t('extra services entry', signOp({ ...bare, services: { ...op.services, x: { type: 'X', endpoint: 'https://evil.test' } } }, fx.host2Jwk));
t('same services, keys reordered', signOp({ ...bare, services: { atproto_pds: { endpoint: svc.endpoint, type: svc.type } } }, fx.host2Jwk));
t('honest op (control)', op);
