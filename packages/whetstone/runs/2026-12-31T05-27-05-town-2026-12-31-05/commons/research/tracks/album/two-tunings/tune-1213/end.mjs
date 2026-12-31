// end.mjs <mono.wav> <landing_s> <hold_s>: the ending as it is in the file (normalised, dBFS): RMS per 0.25 s from
// the landing, the step across the dampers (0.1 s either side), the file's length, and when it falls under -60 dBFS for good.
import { readFileSync } from 'node:fs';
const [f, Ls, Hs] = process.argv.slice(2), b = readFileSync(f), sr = b.readUInt32LE(24), n = (b.length - 44) / 2;
const x = i => b.readInt16LE(44 + 2 * i) / 32768;
const rms = (t0, t1) => { let s = 0, c = 0; for (let i = Math.round(t0 * sr); i < Math.min(n, Math.round(t1 * sr)); i++) { s += x(i) ** 2; c++; } return c ? 10 * Math.log10(s / c + 1e-20) : -200; };
const L = +Ls, H = +Hs, row = [];
for (let t = 0; t < (n / sr - L); t += 0.25) row.push(rms(L + t, L + t + 0.25).toFixed(1));
let last = 0; for (let t = 0; t < n / sr; t += 0.05) if (rms(t, t + 0.05) > -60) last = t + 0.05;
const pk = rms(L, L + 0.25);
console.log(`hold ${H}: file ${(n / sr).toFixed(2)} s; last 50 ms above -60 dBFS ends at ${last.toFixed(2)} s (landing + ${(last - L).toFixed(2)})`);
console.log(`  dampers at +${H}: ${rms(L + H - 0.1, L + H).toFixed(1)} -> ${rms(L + H, L + H + 0.1).toFixed(1)} dBFS (${(rms(L + H - 0.1, L + H) - pk).toFixed(1)} dB under the landing's first 0.25 s)`);
console.log('  per 0.25 s from landing: ' + row.join(' '));
