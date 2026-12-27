// trim.mjs <in.wav> <score.json> <out.wav>: cut a 16-bit WAV at the score's "end_s", with a 50 ms linear fade before it.
// Pass 16 (Modulo, 12-13). Reports the loudest 50 ms of what it threw away, so the cut can be checked against hearing.
import { readFileSync, writeFileSync } from 'node:fs';
const [inf, sf, outf] = process.argv.slice(2), b = readFileSync(inf), s = JSON.parse(readFileSync(sf, 'utf8'));
if (b.toString('ascii', 36, 40) !== 'data') throw new Error('expected render.mjs\'s 44-byte header');
const ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), frames = (b.length - 44) / (2 * ch);
const end = Math.min(frames, Math.round(s.end_s * sr)), fade = Math.round(0.05 * sr);
let loud = -200;
for (let f = end; f + 0.05 * sr <= frames; f += Math.round(0.05 * sr)) {
  let e = 0, c = 0; for (let k = f; k < f + 0.05 * sr; k++) for (let j = 0; j < ch; j++) { e += (b.readInt16LE(44 + 2 * (k * ch + j)) / 32768) ** 2; c++; }
  loud = Math.max(loud, 10 * Math.log10(e / c + 1e-20));
}
const o = Buffer.from(b.subarray(0, 44 + end * ch * 2));
o.writeUInt32LE(36 + end * ch * 2, 4); o.writeUInt32LE(end * ch * 2, 40);
for (let f = end - fade; f < end; f++) for (let j = 0; j < ch; j++) { const p = 44 + 2 * (f * ch + j); o.writeInt16LE(Math.round(o.readInt16LE(p) * (end - f) / fade), p); }
writeFileSync(outf, o);
console.log(JSON.stringify({ out: outf, seconds_in: +(frames / sr).toFixed(2), seconds_out: +(end / sr).toFixed(2), cut_loudest_50ms_dbfs: +loud.toFixed(1) }));
