// mfd.js against Daganzo & Geroliminis (2008), working paper UCB-ITS-VWP-2008-3: their Table 1's two streets (San
// Francisco and Yokohama), the observers' speeds and stops, and the envelope T of cuts bounding the exact MFD Q (the
// cell transmission model) from above, as their section 2.3 says it must. Also: with no signals the CTM ring carries
// the triangle itself. node ana/dice/test/mfd.selftest.mjs (~1 min)
import * as M from '../js/mfd.js';

let pass = 0, fail = 0;
const ok = (c, msg) => { console.log(`  ${c ? '✓' : '✗'} ${msg}`); c ? pass++ : fail++; };

// their Table 1 (SF: l 122.9 m, C 60 s, G 21 s, offset 2.6 s; Yokohama: l 154 m, C 130 s, G 49 s, offset 0)
const SF = { uf: 13.4, kappa: 0.13, qm: 0.5, s: 0.5, l: 122.9, C: 60, G: 21, delta: 2.6 }; SF.w = M.waveSpeed(SF);
const Y = { uf: 13.9, kappa: 0.14, qm: 0.5, s: 0.5, l: 154, C: 130, G: 49, delta: 0 }; Y.w = M.waveSpeed(Y);
const fSF = M.observer(SF, 1, 0), fY = M.observer(Y, 1, 0);
ok(Math.abs(SF.w - 5.4) < 0.05 && Math.abs(fSF.u - 7.0) < 0.05 && fSF.gamma === 4 && fY.gamma === 5,
  `their Table 1: San Francisco's backward wave w = ${SF.w.toFixed(2)} m/s from their recipe (table 5.4), the forward observer at ${fSF.u.toFixed(2)} m/s (table 7.0) passing ${fSF.gamma} junctions a stop; Yokohama's ${fY.gamma} (their recipe gives w = ${Y.w.toFixed(2)}; the table prints 5.0)`);

// T ≥ Q: the envelope of cuts over the exact MFD, on a ring long enough that the offsets close (ringBlocks)
const env = (P) => { const C = M.cuts(P); let worst = -Infinity, cap = 0; const rows = [];
  for (const k of [0.01, 0.03, 0.05, 0.08, 0.11]) { const T = M.approxMFD(P, k, C).q, Q = M.ctmMFD(P, k, { dt: 0.25 }); worst = Math.max(worst, Q / T - 1); rows.push(`${k}: T ${T.toFixed(3)} Q ${Q.toFixed(3)}`); }
  for (let k = 0; k <= P.kappa; k += P.kappa / 400) cap = Math.max(cap, M.approxMFD(P, k, C).q);
  return { worst, cap, rows }; };
const a = env(SF), b = env(Y);
ok(a.worst < 0.035 && b.worst < 0.035 && Math.abs(a.cap - 0.175) < 0.002,
  `the cuts bound the exact MFD from above: Q ≤ T to within ${(100 * Math.max(a.worst, b.worst)).toFixed(1)}% (the CTM's first-order diffusion) on both streets (SF ${a.rows.join(', ')}); SF's capacity by the cuts ${a.cap.toFixed(3)} veh/s`);

// no signals: the ring carries the triangle
const open = { ...SF, G: SF.C, delta: 0 }; let worst = 0;
for (const k of [0.01, 0.03, 0.06, 0.09, 0.12]) { const Q = M.ctmMFD(open, k, { N: 8, dt: 0.25 }), tri = M.fd(open).Q(k); worst = Math.max(worst, Math.abs(Q / tri - 1)); }
ok(worst < 0.01, `with green all the time the CTM ring carries the triangle min(uf·k, qm, w(κ − k)) to ${(100 * worst).toFixed(2)}%`);

console.log(`${fail ? '✗' : '✓'} mfd: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
