// Pass 12 (build, Morphyx, 12-06). Pair-minus-control dip count.
// Same envelope and dip rule as tune-1201/env.mjs (Goertzel at the song's cadence pitch, 40 ms frames,
// 20 ms hop, 5-frame smoothing, >=3 dB on both sides within 0.5 s), but each dip keeps its time.
// A pair dip counts for the miss only if the control (piano cadence in equal) has no dip within TOL s.
import fs from 'node:fs';
const [pairf, ctrlf, scoref, tolArg] = process.argv.slice(2); const TOL = +(tolArg ?? 0.1);
function load(f) { const b = fs.readFileSync(f); let o = 12, fmt, data;
  while (o < b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22), fl: b.readUInt16LE(o + 8) }; if (id === 'data') data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1); }
  const N = data.length / (fmt.bits / 8) / fmt.ch, x = new Float64Array(N);
  for (let i = 0; i < N; i++) x[i] = fmt.fl === 3 ? data.readFloatLE(i * 4 * fmt.ch) : fmt.bits === 16 ? data.readInt16LE(i * 2 * fmt.ch) / 32768 : data.readInt32LE(i * 4 * fmt.ch) / 2 ** 31;
  return { x, sr: fmt.sr }; }
function dips({ x, sr }, e) {
  const f = 440 * 2 ** ((e.midi - 69) / 12), L = Math.round(0.04 * sr), out = [], ts = [];
  for (let t = e.at; t + 0.04 <= e.at + e.dur; t += 0.02) { const s0 = Math.round(t * sr); let re = 0, im = 0; for (let k = 0; k < L; k++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (L - 1)); re += x[s0 + k] * w * Math.cos(2 * Math.PI * f * k / sr); im += x[s0 + k] * w * Math.sin(2 * Math.PI * f * k / sr); } out.push(10 * Math.log10(re * re + im * im + 1e-20)); ts.push(t - e.at); }
  const sm = out.map((v, i) => { const a = out.slice(Math.max(0, i - 2), i + 3); return a.reduce((p, q) => p + q, 0) / a.length; });
  const d = []; for (let i = 3; i < sm.length - 3; i++) { const l = Math.max(...sm.slice(Math.max(0, i - 25), i)) - sm[i], r = Math.max(...sm.slice(i, i + 25)) - sm[i]; if (sm[i] < sm[i - 1] && sm[i] <= sm[i + 1] && l >= 3 && r >= 3) d.push({ t: ts[i], depth: Math.min(l, r) }); }
  return d; }
const P = load(pairf), C = load(ctrlf), sc = JSON.parse(fs.readFileSync(scoref));
const lands = sc.parts.filter(p => p.instrument === 'piano').flatMap(p => p.events.filter(e => e.dur >= 2.2 && e.dur < 4));
for (const e of lands) {
  const dp = dips(P, e), dc = dips(C, e), own = dp.filter(a => !dc.some(b => Math.abs(a.t - b.t) <= TOL));
  const fmt = a => a.map(z => `${z.t.toFixed(2)}s/${z.depth.toFixed(1)}dB`).join(' ') || '-';
  console.log(`at ${e.at.toFixed(2)} midi ${e.midi.toFixed(2)}: pair ${dp.length} [${fmt(dp)}] ctrl ${dc.length} [${fmt(dc)}] pair-only ${own.length} [${fmt(own)}]`);
}
