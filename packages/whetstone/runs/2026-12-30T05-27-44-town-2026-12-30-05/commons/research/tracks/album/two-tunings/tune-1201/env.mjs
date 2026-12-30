// envelope of the cadence pitch over each piano landing window: Goertzel in 40 ms frames
import fs from 'node:fs';
const [wavf, scoref] = process.argv.slice(2);
const b = fs.readFileSync(wavf); let o = 12, fmt, data;
while (o < b.length) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(o + 10), sr: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22), fl: b.readUInt16LE(o + 8) }; if (id === 'data') data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1); }
const N = data.length / (fmt.bits / 8) / fmt.ch, x = new Float64Array(N);
for (let i = 0; i < N; i++) x[i] = fmt.fl === 3 ? data.readFloatLE(i * 4 * fmt.ch) : fmt.bits === 16 ? data.readInt16LE(i * 2 * fmt.ch) / 32768 : data.readInt32LE(i * 4 * fmt.ch) / 2 ** 31;
const sc = JSON.parse(fs.readFileSync(scoref)); const pianos = sc.parts.filter(p => p.instrument === 'piano');
const lands = pianos.flatMap(p => p.events.filter(e => e.dur >= 2.2 && e.dur < 4)); // the held cadence notes
for (const e of lands) {
  const f = 440 * 2 ** ((e.midi - 69) / 12), L = Math.round(0.04 * fmt.sr), out = [];
  for (let t = e.at; t + 0.04 <= e.at + e.dur; t += 0.02) { const s0 = Math.round(t * fmt.sr); let re = 0, im = 0; for (let k = 0; k < L; k++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (L - 1)); re += x[s0 + k] * w * Math.cos(2 * Math.PI * f * k / fmt.sr); im += x[s0 + k] * w * Math.sin(2 * Math.PI * f * k / fmt.sr); } out.push(10 * Math.log10(re * re + im * im + 1e-20)); }
  const sm = out.map((v, i) => { const a = out.slice(Math.max(0, i - 2), i + 3); return a.reduce((p, q) => p + q, 0) / a.length; });
  let dips = 0; for (let i = 3; i < sm.length - 3; i++) if (sm[i] < sm[i - 1] && sm[i] <= sm[i + 1] && Math.max(...sm.slice(Math.max(0, i - 25), i)) - sm[i] >= 3 && Math.max(...sm.slice(i, i + 25)) - sm[i] >= 3) dips++;
  console.log(`at ${e.at.toFixed(2)} midi ${e.midi.toFixed(2)}: dips>=3dB ${dips}, range ${(Math.max(...sm) - Math.min(...sm)).toFixed(1)} dB`);
}
