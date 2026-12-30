// Pass 21, build (Morphyx, 12-27). node back.mjs song.json guitar.wav gG piano.wav gQ
// The other direction from ring.mjs: for each of HIS 0.3 s cell notes, is a piano string near his pitch
// (any of hers within 30 c, struck before his note ends) still sounding under it? Partials 1 and 2 only:
// partial 3 of one note is partial 4 of another (F#4 x3 = C#4 x4), so it reads other notes.
import fs from 'node:fs';
const [sf, gf, gg, qf, gq] = process.argv.slice(2);
function load(f, g) { const b = fs.readFileSync(f), sr = b.readUInt32LE(24), ch = b.readUInt16LE(22), N = (b.length - 44) / 2 / ch, k = 10 ** (-(+g) / 20), x = new Float64Array(N);
  for (let i = 0; i < N; i++) { let v = 0; for (let j = 0; j < ch; j++) v += b.readInt16LE(44 + 2 * (i * ch + j)); x[i] = v / ch / 32768 * k; } return { x, sr }; }
function gz({ x, sr }, f, t0, t1) { const a = Math.round(t0 * sr), N = Math.round(t1 * sr) - a, c = 2 * Math.cos(2 * Math.PI * f / sr); let s1 = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const s0 = x[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)) + c * s1 - s2; s2 = s1; s1 = s0; } return 10 * Math.log10((s1 * s1 + s2 * s2 - c * s1 * s2) / (N * N) + 1e-24); }
const s = JSON.parse(fs.readFileSync(sf)), G = load(gf, gg), Q = load(qf, gq), hz = (m) => 440 * 2 ** ((m - 69) / 12);
const her = s.parts.filter((p) => p.instrument === 'piano').flatMap((p) => p.events);
let n = 0, hits = 0;
for (const e of s.parts.filter((p) => p.instrument === 'guitar').flatMap((p) => p.events).filter((e) => Math.abs(e.dur - 0.3) < 1e-6)) {
  const src = her.filter((h) => Math.abs(h.midi - e.midi) < 0.3 && h.at < e.at + 0.3).sort((a, b) => b.at - a.at)[0];
  if (!src) continue; n++;
  const d = [1, 2].map((k) => gz(Q, hz(e.midi) * k, e.at, e.at + 0.3) - gz(G, hz(e.midi) * k, e.at, e.at + 0.3)), miss = (src.midi - e.midi) * 100;
  const tag = Math.abs(miss) < 3 ? 'null' : Math.max(...d) > -20 ? 'COLLIDES' : 'clear'; if (tag === 'COLLIDES') hits++;
  console.log(`his midi ${e.midi} at ${e.at.toFixed(1).padStart(5)}: her string ${miss.toFixed(1).padStart(6)} c, struck ${(e.at - src.at).toFixed(1).padStart(5)} s before, released ${(e.at - src.at - src.dur).toFixed(1).padStart(5)} s before | hers - his, partials 1, 2: ${d.map((x) => x.toFixed(1).padStart(6)).join(' ')}  ${tag}`);
}
console.log(`${hits} of ${n} of his cell notes have an off-pitch string of hers sounding within 20 dB of him`);
