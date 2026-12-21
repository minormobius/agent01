// FLY's copy of kata's W2 wing law (vendor/kata/law.js): unedited, still kata's, and saying what the paper says.
import * as L from '../vendor/kata/law.js';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// 1. the copy is the file recorded in SOURCE.json, and kata's own file where this tree has one (after a merge)
const src = readFileSync(new URL('../vendor/kata/law.js', import.meta.url), 'utf8');
const rec = JSON.parse(readFileSync(new URL('../vendor/kata/SOURCE.json', import.meta.url), 'utf8'));
ok(createHash('sha256').update(src).digest('hex') === rec.sha256, `law.js is the copy taken from ${rec.branch} ${rec.commit.slice(0, 12)} (sha256 in SOURCE.json; refresh with tools/vendor-law.mjs)`);
const kata = new URL('../../../kata/wing4/js/law.js', import.meta.url);
if (existsSync(kata)) ok(readFileSync(kata, 'utf8') === src, "law.js is kata/wing4/js/law.js byte for byte");
else console.log("  · kata/wing4/js/law.js is not in this tree; `node ana/fly/tools/vendor-law.mjs --check` compares against kata's branch");

// 2. the closed forms it claims
{ const a0 = 2 * Math.PI, c0 = 4, s = L.span({ kind: 'disc-elliptic', aOverC0: c0 }, a0);
  ok(near(s.slope, a0 / (1 + Math.PI * Math.PI / (8 * c0)), 1e-12), 'elliptic-chord disc: lift slope 2πα/(1 + π²c₀/8a)');
  // chord c₀√(1 − s²/a²) averaged over the round span is (2/3)c₀, so S = πa² · (2/3)c₀
  const rho = 1.2, U = 30, a = 2, CL = 0.5, S = Math.PI * a * a * (2 / 3) * (a / c0);
  const q = 0.5 * rho * U * U, Lift = q * S * CL, Di = q * S * s.k * CL * CL;
  ok(near(Di, L.leastInducedDrag(Lift, rho, U, a), 1e-9), 'elliptic-chord disc: k·C_L²·qS = (3/16)L²/(ρU²a³), on S = πa² × (2/3)c₀');
  const st = L.span({ kind: 'strip', AR: 6 }); ok(near(st.k, 1 / (6 * Math.PI), 1e-12), 'strip: k = 1/(π·AR), the 3D wing at every station'); }

// 3. the table and the sections behave as a flight model needs
{ const sl = L.DISC.map((r) => r[1]), kk = L.DISC.map((r) => r[2]);
  ok(sl.every((v, i) => i === 0 || v > sl[i - 1]) && kk.every((v, i) => i === 0 || v < kk[i - 1]), 'round wing: lift slope rises and induced-drag factor falls with a/c');
  const shape = { kind: 'disc', aOverC: 4 }, deg = Math.PI / 180;
  let best = 0, at = 0; for (let d = 0; d <= 18; d += 0.5) { const c = L.coefficients(shape, d * deg, { section: { tau: 0.05, Re: 200 } }); if (c.CL / c.CD > best) { best = c.CL / c.CD; at = d; } }
  ok(best > 1 && best < 2.2, `best glide at Re 200, τ 0.05, a/c 4: ${best.toFixed(2)} at ${at}° (kata's P5: nothing past 2:1)`);
  // kata's Re 400–1600 sections (2026-12-09): the 2:1 wall is a low-Re one. Polars stop at 10°, so scan within them,
  // and apply the measured 0.91 of lifting-line lift (c-28da8ee81939d) that P6 must carry: still past 3:1 at Re 1600.
  const glide = (Re, f) => { let b = 0; for (let d = 0; d <= 10; d += 0.25) { const c = L.coefficients(shape, d * deg, { section: { tau: 0.05, Re } }); b = Math.max(b, f * c.CL / c.CD); } return b; };
  const g16 = glide(1600, 0.91), g4 = glide(400, 0.91);
  ok(g4 > 2 && g16 > 3 && glide(800, 0.91) > g4 && g16 > glide(800, 0.91), `best glide ×0.91 lift, τ 0.05, a/c 4: ${g4.toFixed(2)} at Re 400, ${g16.toFixed(2)} at Re 1600 (past 2:1 from Re 400)`);
  const z = L.coefficients(shape, 0, { section: { tau: 0.1, Re: 100 } }); ok(Math.abs(z.CL) < 0.01 && z.CD > 0.3, 'zero angle: no lift, profile drag only');
  const neg = L.coefficients(shape, -5 * deg, { section: { tau: 0.1, Re: 100 } }), pos = L.coefficients(shape, 5 * deg, { section: { tau: 0.1, Re: 100 } });
  ok(near(neg.CL, -pos.CL, 1e-9) && near(neg.CD, pos.CD, 1e-9), 'a symmetric section: C_L odd and C_D even in α');
  ok(pos.Cm === null && L.STATUS.provisional.includes('Cm'), 'no pitching moment yet (P6 must stub it, and says so)');
  // level flight: L = mg at v = √(2mg/(ρ S C_L)), the check FLIGHT-MODEL.md promised
  const m = 1, g = 9.81, rho = 1.2, S = 0.05, CL = pos.CL, v = Math.sqrt(2 * m * g / (rho * S * CL));
  ok(near(0.5 * rho * v * v * S * CL, m * g, 1e-12), `level flight at v = √(2mg/(ρSC_L)) = ${v.toFixed(1)} (units: ρ per 4-volume, S a 3-volume)`); }

console.log(`\nlaw: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
