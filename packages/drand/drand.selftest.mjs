// drand.selftest.mjs — known answers, forgeries, and that vendor/ is npm's code. Offline, ~2 s.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { verifyJoin, verifyRound } from './verify.mjs';
import { PIN } from './pin.mjs';
import { bls12_381 as bls } from './vendor/noble-curves/bls12-381.js';

const HERE = dirname(new URL(import.meta.url).pathname);
const read = (f) => JSON.parse(readFileSync(join(HERE, f), 'utf8'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const v = read('vectors/vector2.json'), { round, cid, faces, body } = v;
let n = 0; const t = (name, f) => { f(); n++; console.log(`ok  ${name}`); };
const honest = (signature) => ({ round, signature, randomness: sha(Buffer.from(signature, 'hex')) }); // randomness agrees with the signature

t('the pin is the one two desks recorded', () => assert.equal(PIN, 'a5064479a1ea330c'));
t('the real roll passes, with the line the commons script prints', () => {
  assert.deepEqual(verifyJoin(round, cid, faces, body), { ok: true, line: 'PASS round=33613531 sig=ok rand=ok cid=bafyreialr23… faces=3,5,1,6,2 == pin=a5064479a1ea330c' });
});
t('a changed face, another cid, and malformed faces fail', () => {
  assert.match(verifyJoin(round, cid, [3, 5, 1, 6, 3], body).line, /^FAIL .*≠ derived 3,5,1,6,2/);
  assert.match(verifyJoin(round, 'bafyreighppscd7lwzuaqrxsdpklgbplkjlxmbw4xg5qo6lgo4axuqgzieq', faces, body).line, /derived 4,3,6,1,5/);
  for (const f of [[], [0], [7], [1.5], [NaN], Array(33).fill(1)]) assert.equal(verifyJoin(round, cid, f, body).ok, false);
});
t('the signature binds the round, not just the label', () => {
  assert.equal(verifyRound(round + 1, body).why, 'body is round 33613531');
  assert.equal(verifyRound(round + 1, { ...body, round: round + 1 }).why, 'sig=bad');
  for (const r of [0, -1, 1.5, NaN, 2 ** 53]) assert.equal(verifyRound(r, { ...body, round: undefined }).ok, false);
});
t('a forged randomness field fails', () => assert.match(verifyRound(round, read('vectors/vector2-forged.json')).why, /randomness-field/));
t('the uncompressed spelling of a good signature is refused (one round, one roll)', () => {
  const long = bls.G1.ProjectivePoint.fromHex(body.signature).toHex(false);
  assert.equal(long.length, 192);
  assert.equal(verifyRound(round, honest(long)).ok, false);
  assert.equal(verifyRound(round, honest(body.signature.toUpperCase())).ok, false);
});
t('another valid point, the identity, and a point outside the subgroup fail', () => {
  assert.equal(verifyRound(round, honest(bls.G1.ProjectivePoint.BASE.toHex(true))).why, 'sig=bad');
  assert.equal(verifyRound(round, honest(`c0${'00'.repeat(47)}`)).ok, false);
  const Fp = bls.fields.Fp; let x = 1n, y; // the first x on the curve whose point is not in the subgroup
  for (;; x++) { try { y = Fp.sqrt(Fp.add(Fp.pow(x, 3n), 4n)); } catch { continue; } if (!bls.G1.ProjectivePoint.fromAffine({ x, y }).isTorsionFree()) break; }
  const hex = (0x8n << 380n | x).toString(16).padStart(96, '0');
  assert.equal(verifyRound(round, honest(hex)).why, 'sig unparseable');
});
t('missing and garbage bodies fail without throwing', () => {
  for (const b of [null, undefined, 'x', {}, { signature: 7 }, { round }, { ...body, randomness: undefined }]) assert.equal(verifyRound(round, b).ok, false);
});
t('vendor/ is npm\'s code: undo the import edits and every file matches upstream', () => {
  const m = read('vendor/MANIFEST.json'), walk = (d) => readdirSync(join(HERE, 'vendor', d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  assert.deepEqual(walk('').filter((f) => !/LICENSE$|(MANIFEST|package)\.json$/.test(f)).sort(), Object.keys(m.files).sort());
  for (const [f, x] of Object.entries(m.files)) {
    let s = readFileSync(join(HERE, 'vendor', f), 'utf8');
    assert.ok(!/^(?:import|export)\b[^;]*?\bfrom\s+['"]@/m.test(s), `${f} still imports a package`);
    for (const [from, to] of x.edits || []) s = s.replace(to, from);
    assert.equal(sha(s), x.upstream_sha256, f);
  }
});
t('a read-only copy elsewhere runs its health check and the command line', () => {
  const d = mkdtempSync(join(tmpdir(), 'drand-')), c = join(d, 'drand'), all = (p, w) => { if (statSync(p).isDirectory()) { if (w) chmodSync(p, 0o755); for (const e of readdirSync(p)) all(join(p, e), w); } chmodSync(p, w ? 0o755 : 0o555); };
  try {
    cpSync(HERE, c, { recursive: true }); all(c, false);
    writeFileSync(join(d, 'b.json'), JSON.stringify(body));
    const run = (...a) => spawnSync(process.execPath, [join(c, 'verify-join.mjs'), ...a], { cwd: d, encoding: 'utf8' });
    const h = run('--health'); assert.equal(h.status, 0, h.stdout + h.stderr);
    assert.equal(run(String(round), cid, '3,5,1,6,2', '--body', 'b.json').status, 0);
    assert.equal(run(String(round), cid, '3,5,1,6,4', '--body', 'b.json').status, 1);
    assert.equal(run('x').status, 2);
  } finally { all(c, true); rmSync(d, { recursive: true, force: true }); }
});
console.log(`drand: ${n} passed`);
