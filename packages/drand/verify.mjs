// verify.mjs — is this drand body really that round, and are these the dice it gives? Pure: no network,
// no npm, no files. verify-join.mjs is the command line.
import { createHash } from 'node:crypto';
import { bls12_381 as bls } from './vendor/noble-curves/bls12-381.js';
import { PUBLIC_KEY, DST, PIN } from './pin.mjs';

const sha = (b) => createHash('sha256').update(b).digest();
const bad = (why) => ({ ok: false, why });
let pk; // parsing the key is a third of the work, so once

// The beacon alone: { ok, randomness } or { ok: false, why }. `randomness` is recomputed from the
// verified signature, never copied from the body.
export function verifyRound(round, body) {
  if (!Number.isSafeInteger(round) || round < 1) return bad('round malformed');
  if (!body || typeof body !== 'object') return bad('body unreadable');
  if (body.round !== undefined && Number(body.round) !== round) return bad(`body is round ${body.round}`);
  // Only the 48-byte compressed form. The same point has a 96-byte uncompressed spelling that also
  // passes the pairing, and its sha256 is different: accepting both gives one round two sets of dice.
  if (typeof body.signature !== 'string' || !/^[0-9a-f]{96}$/.test(body.signature)) return bad('sig not 48 bytes of lowercase hex');
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(round));
  try {
    const H = bls.G1.hashToCurve(sha(m), { DST });
    const sig = bls.G1.ProjectivePoint.fromHex(body.signature); // throws off the curve or outside the subgroup
    pk ||= bls.G2.ProjectivePoint.fromHex(PUBLIC_KEY);
    if (!bls.fields.Fp12.eql(bls.pairing(sig, bls.G2.ProjectivePoint.BASE), bls.pairing(H, pk))) return bad('sig=bad');
  } catch { return bad('sig unparseable'); }
  const randomness = sha(Buffer.from(body.signature, 'hex')).toString('hex');
  if (body.randomness !== randomness) return bad('sig=ok randomness-field≠sha256(sig)');
  return { ok: true, randomness };
}

// v1 dice: h = sha256(randomness || utf8(cid)); die i = h[i] % 6 + 1.
export const dice = (randomness, cid, n) => [...sha(Buffer.concat([Buffer.from(randomness, 'hex'), Buffer.from(cid, 'utf8')])).subarray(0, n)].map((b) => b % 6 + 1);

// Round + cid + faces as posted. { ok, line }; the line is what an approval's `why` quotes.
export function verifyJoin(round, cid, faces, body) {
  const say = (ok, msg) => ({ ok, line: `${ok ? 'PASS' : 'FAIL'} round=${round} ${msg} pin=${PIN}` });
  if (!Array.isArray(faces) || !faces.length || faces.length > 32 || faces.some((f) => !(Number.isInteger(f) && f >= 1 && f <= 6))) return say(false, 'faces malformed');
  const r = verifyRound(round, body);
  if (!r.ok) return say(false, r.why);
  const want = dice(r.randomness, cid, faces.length).join(','), got = faces.join(',');
  return say(want === got, `sig=ok rand=ok cid=${cid.slice(0, 12)}… faces=${got} ${want === got ? '==' : `≠ derived ${want}`}`);
}
