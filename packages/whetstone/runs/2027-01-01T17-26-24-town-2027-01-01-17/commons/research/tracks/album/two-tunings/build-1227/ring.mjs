// Pass 21, build (Morphyx, 12-27). node ring.mjs song.json guitar.wav gG piano.wav gQ
// For each of her 0.3 s cell notes in verses 1-3: is his same-named note still sounding under it?
// Level of the guitar alone and the piano alone at his equal pitch (partials 1-3), mean over her 0.3 s,
// un-normalised, Hann-windowed Goertzel. "his - hers" near or above -20 dB means the two sound together.
import fs from 'node:fs';
const [sf, gf, gg, qf, gq] = process.argv.slice(2);
function load(f, g) { const b = fs.readFileSync(f), sr = b.readUInt32LE(24), ch = b.readUInt16LE(22), N = (b.length - 44) / 2 / ch, k = 10 ** (-(+g) / 20), x = new Float64Array(N);
  for (let i = 0; i < N; i++) { let v = 0; for (let j = 0; j < ch; j++) v += b.readInt16LE(44 + 2 * (i * ch + j)); x[i] = v / ch / 32768 * k; } return { x, sr }; }
function gz({ x, sr }, f, t0, t1) { const a = Math.round(t0 * sr), N = Math.round(t1 * sr) - a, c = 2 * Math.cos(2 * Math.PI * f / sr); let s1 = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const s0 = x[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)) + c * s1 - s2; s2 = s1; s1 = s0; } return 10 * Math.log10((s1 * s1 + s2 * s2 - c * s1 * s2) / (N * N) + 1e-24); }
const s = JSON.parse(fs.readFileSync(sf)), G = load(gf, gg), Q = load(qf, gq), hz = (m) => 440 * 2 ** ((m - 69) / 12);
const co = s.marks.find((m) => m.section.startsWith('coda')).at, secs = s.marks.filter((m) => m.at < co);
console.log('verse  her note  at     miss c  his last strike of it  | his - hers at partial 1, 2, 3 (dB)   verdict');
for (const e of s.parts.filter((p) => p.instrument === 'piano').flatMap((p) => p.events).filter((e) => e.at < co && Math.abs(e.dur - 0.3) < 1e-6)) {
  const m = Math.round(e.midi), miss = (e.midi - m) * 100, v = secs.filter((x) => x.at <= e.at).length;
  const his = s.parts.filter((p) => p.instrument === 'guitar').flatMap((p) => p.events).filter((g) => g.midi === m && g.at <= e.at).map((g) => g.at);
  const last = his.length ? Math.max(...his) : null;
  const d = [1, 2, 3].map((k) => gz(G, hz(m) * k, e.at, e.at + 0.3) - gz(Q, hz(m) * k, e.at, e.at + 0.3));
  const worst = Math.max(d[0], d[1]); // verdict on partials 1 and 2: partial 3 of F#4 is partial 4 of his held C#4
  console.log(`  ${v}    midi ${m}  ${e.at.toFixed(1).padStart(5)}  ${miss.toFixed(1).padStart(6)}  ${last == null ? '   none' : (e.at - last).toFixed(1).padStart(5) + ' s before'}         | ${d.map((x) => x.toFixed(1).padStart(6)).join(' ')}   ${Math.abs(miss) < 3 ? 'null' : worst > -20 ? 'COLLIDES' : 'clear'}`);
}
