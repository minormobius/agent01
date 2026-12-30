// Pass 21, build (Morphyx, 12-27). node probe.mjs <render.mjs>: is the piano's release a string or a sample?
// Renders single piano notes straight from renderPiano (float, no normalising, no dither), mono fold.
const { renderPiano } = await import(process.argv[2]);
const SR = 44100;
async function note(midi, vel, dur, extra = []) {
  const s = await renderPiano([{ at: 0, dur, midi, velocity: vel }, ...extra], SR);
  const x = new Float64Array(s.length / 2); for (let i = 0; i < x.length; i++) x[i] = (s[2 * i] + s[2 * i + 1]) / 2; return x;
}
const db = (e) => (10 * Math.log10(e + 1e-24)).toFixed(1);
function rms(x, t0, t1) { let e = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(x.length, Math.round(t1 * SR)); i++) { e += x[i] * x[i]; n++; } return n ? e / n : 0; }
// Goertzel power at f over [t0,t1), Hann window
function gz(x, f, t0, t1) { const a = Math.round(t0 * SR), b = Math.round(t1 * SR), N = b - a, w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let s1 = 0, s2 = 0;
  for (let i = 0; i < N; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); const s0 = x[a + i] * h + c * s1 - s2; s2 = s1; s1 = s0; } return (s1 * s1 + s2 * s2 - c * s1 * s2) / (N * N); }
function curve(x, t0, t1, step = 0.05) { const r = []; for (let t = t0; t < t1 - 1e-9; t += step) r.push(t.toFixed(2) + ' ' + db(rms(x, t, t + step))); return r.join('  '); }

console.log('== 1. A2 (midi 45) vel 0.5 alone, RMS per 50 ms, dB re full scale: damper at 0.5 s (pass 19), 1.4 s (the hold), never (8 s)');
const rel = await note(45, 0.5, 0.5), hold = await note(45, 0.5, 1.4), keep = await note(45, 0.5, 8);
for (const [n, x] of [['dur 0.5', rel], ['dur 1.4', hold], ['dur 8.0', keep]]) console.log('-- ' + n + '\n' + curve(x, 0, 2.0).replace(/((?:\S+ \S+  ){10})/g, '$1\n'));
console.log('\n== 2. the release minus the held note (same score up to 0.5 s, so the difference is only what the damper does)');
const d = rel.map((v, i) => v - (keep[i] ?? 0));
console.log('before 0.5 s, max |diff|:', Math.max(...Array.from(d.subarray(0, Math.round(0.499 * SR)), Math.abs)).toExponential(2));
console.log(curve(d, 0.45, 1.5).replace(/((?:\S+ \S+  ){10})/g, '$1\n'));
console.log('\n== 3. where the release energy sits: power at the first 12 partials of 110 Hz against the midpoints between them, 0.50-0.80 s');
for (const [n, x] of [['released', rel], ['held', keep], ['diff', d]]) {
  let h = 0, m = 0; const row = [];
  for (let k = 1; k <= 12; k++) { const p = gz(x, 110 * k, 0.5, 0.8), q = gz(x, 110 * (k + 0.5), 0.5, 0.8); h += p; m += q; row.push(db(p)); }
  console.log(n.padEnd(9), 'partials sum', db(h), ' midpoints sum', db(m), ' harmonic/inharmonic', (10 * Math.log10(h / m)).toFixed(1), 'dB  | per partial', row.join(' '));
}
const hi = (x) => { let e = 0; for (const f of [3000, 4500, 6000, 8000, 10000]) e += gz(x, f, 0.5, 0.6); return db(e); };
console.log('broadband 3-10 kHz probe, 0.50-0.60 s: released', hi(rel), ' held', hi(keep), ' diff', hi(d));
console.log('\n== 4. does the release scale with the string? A2 vel 0.5, damper at t; level of the release (diff vs held) in the 0.3 s after, and the held note at t');
for (const t of [0.2, 0.5, 1.0, 2.0, 4.0]) { const r = await note(45, 0.5, t); const df = r.map((v, i) => v - (keep[i] ?? 0));
  console.log(`damper ${t.toFixed(1)} s: string just before ${db(rms(keep, t - 0.05, t))}  release diff ${db(rms(df, t, t + 0.3))}  released note ${db(rms(r, t, t + 0.3))} vs held ${db(rms(keep, t, t + 0.3))}`); }
console.log('\n== 5. and with the strike: damper at 0.5 s, velocity varied');
for (const v of [0.05, 0.2, 0.5, 0.9]) { const r = await note(45, v, 0.5), k = await note(45, v, 8); const df = r.map((y, i) => y - (k[i] ?? 0));
  console.log(`vel ${v}: string 0.45-0.50 ${db(rms(k, 0.45, 0.5))}  release diff 0.5-0.8 ${db(rms(df, 0.5, 0.8))}  ratio ${(10 * Math.log10(rms(df, 0.5, 0.8) / rms(k, 0.45, 0.5))).toFixed(1)} dB`); }
