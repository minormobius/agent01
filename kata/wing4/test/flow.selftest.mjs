// The flow page's field and its streamlines (wing4/js/flow.js on wing4/data/field-*): node only, no browser.
import { readFileSync } from "node:fs";
import { makeField, streamline, crossline, buildAlong, buildAcross } from "../js/flow.js";
const dir = new URL("../data/", import.meta.url), tag = "disc-a4-al10-Re100-t0.1-h0.05", M = JSON.parse(readFileSync(new URL(`field-${tag}.json`, dir))), buf = readFileSync(new URL(`field-${tag}.bin`, dir));
const B = new Int16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2), F = makeField(M, B), run = JSON.parse(readFileSync(new URL(`disc-${tag}.json`, dir)));
let pass = 0, n = 0; const check = (name, ok, got) => { n++; if (ok) pass++; console.log(`${ok ? "ok  " : "FAIL"} ${name}${got === undefined ? "" : ": " + got}`); };
const N = M.x.length * M.s.length * M.y.length; check("the file holds four fields on the grid and the skin's pressure", B.length === 4 * N + M.skin.nt * M.skin.ns, `${B.length} values`);
{ const f = F.at(-2.9, 7.5, 2.2); check("far from the wing the flow is the stream", Math.abs(f[0] - 1) < 0.03 && Math.abs(f[1]) < 0.03 && Math.abs(f[2]) < 0.03, [...f].map((v) => v.toFixed(3)).join(" ")); }
{ const f = F.at(0, 1, 0); check("inside the wing the velocity is zero", Math.hypot(f[0], f[1], f[2]) < 1e-6 && F.inWing(0, 1, 0) && !F.inWing(0, 4.2, 0)); }
{ let up = 0, lo = 0, m = 0; for (let j = 2; j < 40; j++) for (let i = 1; i < 32; i++) { const th = (Math.PI * i) / 32, s = M.skin.s[j]; up += F.skinP(th, s); lo += F.skinP(-th, s); m++; }
  check("the skin carries lift: less pressure on top than beneath", up / m < lo / m - 0.05, `top ${(up / m).toFixed(3)}, beneath ${(lo / m).toFixed(3)}`); }
{ // lift from the skin's pressure alone, as the run's coefficient C = 4 F'/a^2 with F' the force per radian of the span plane (the run adds friction, a few percent of lift)
  let Fy = 0; const nt = 256, S = M.skin.s, a = M.a, ca = Math.cos(F.alpha), sa = Math.sin(F.alpha);
  for (let j = 0; j + 1 < S.length; j++) { const s = 0.5 * (S[j] + S[j + 1]), ds = S[j + 1] - S[j]; for (let i = 0; i < nt; i++) { const th = (2 * Math.PI * (i + 0.5)) / nt, dth = (2 * Math.PI) / nt, nxb = 0.5 * M.tau * Math.cos(th) * dth, nyb = 0.5 * Math.sin(th) * dth; Fy += -F.skinP(th, Math.min(s, a - 0.02)) * (-nxb * sa + nyb * ca) * s * ds; } }
  const CLp = (4 * Fy) / (a * a); check("that pressure, added up, is most of the run's lift", CLp > 0.7 * run.CL && CLp < 1.15 * run.CL, `${CLp.toFixed(3)} against ${run.CL.toFixed(3)}`); }
{ const L = streamline(F, [-2.9, 0.16, 1.2, 0]), end = L.at(-1); check("a streamline started on the slice w = 0 stays on it and crosses the field", L.every((p) => p[3] === 0) && end[0] > 8, `${L.length} points, ends at x = ${end[0].toFixed(2)}`); }
{ const L = streamline(F, [-2.9, 0.16, 1.2, 3]), end = L.at(-1); check("one started off centre leaves its slice", Math.abs(end[3] - 3) > 0.01, `w from 3 to ${end[3].toFixed(3)}`); }
{ const f = [...F.at(2, 1, 0)], g = [...F.at(2, 5.5, 0)]; check("behind the wing the air goes down inside the rim and up outside it", f[2] < -0.01 && g[2] > 0.002, `${f[2].toFixed(3)} inside, ${g[2].toFixed(3)} outside`); }
{ const L = crossline(F, 2, 3.85, 0.2); check("a cross-flow line near the rim winds round it", L.length > 100 && L.some((p) => p[0] > 4.05) && L.some((p) => p[0] < 3.95), `${L.length} points`); }
{ const A = buildAlong(F, 0, { lines: true, skin: true, sheet: true, sheetZ: 0 }), O = buildAlong(F, 4.5, { lines: true, skin: true }), C = buildAcross(F, 0, { lines: true, skin: true, sheet: true }), W = buildAcross(F, 2, { lines: true, skin: true });
  const fin = (G) => G.lines.every((l) => l.pts.every((p) => p.every(Number.isFinite))) && [...G.tris, ...G.sheet].every((v) => v.p.every(Number.isFinite) && v.c.every(Number.isFinite));
  check("both views build, finite, with the wing only where the slice meets it", fin(A) && fin(O) && fin(C) && fin(W) && A.tris.length > 0 && O.tris.length === 0 && C.tris.length > 0 && W.tris.length === 0 && A.lines.length > 20 && W.lines.length > 20, `${A.lines.length} and ${W.lines.length} lines`); }
console.log(`\n${pass}/${n} checks`); process.exit(pass === n ? 0 : 1);
