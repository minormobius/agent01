// MAP TOOLS selftest: the camera's projection, its matrix and its rays agree; picking finds the nearest box in the
// part a section keeps (against brute-force marching); sections classify points and boxes alike; the plane's polygon
// in a box lies on the plane and on the box; a glide ends exactly where it was sent; looking along a normal does.
import * as M from '../js/maptools.js';

let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else fail++; console.log(`  ${c ? '✓' : '✗'} ${msg}`); };
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const rv = (s = 1) => [(rnd() - 0.5) * s, (rnd() - 0.5) * s, (rnd() - 0.5) * s];

// 1. project ∘ ray, and the WebGL matrix, agree
{
  let e1 = 0, e2 = 0;
  for (let i = 0; i < 500; i++) {
    const cam = M.camera({ target: rv(100), az: rnd() * 7, el: (rnd() - 0.5) * 2.9, d: 20 + rnd() * 300, fov: 0.4 + rnd() });
    const W = 300 + Math.floor(rnd() * 900), H = 200 + Math.floor(rnd() * 700), x = rnd() * W, y = rnd() * H;
    const r = M.ray(cam, x, y, W, H), p = M.add(r.o, M.mul(r.d, 5 + rnd() * 200)), q = M.project(cam, p, W, H);
    e1 = Math.max(e1, Math.hypot(q[0] - x, q[1] - y));
    const V = M.viewProj(cam, W, H, 400), cl = [0, 1, 2, 3].map((k) => V[k] * p[0] + V[4 + k] * p[1] + V[8 + k] * p[2] + V[12 + k]);
    e2 = Math.max(e2, Math.hypot((cl[0] / cl[3] + 1) / 2 * W - x, (1 - cl[1] / cl[3]) / 2 * H - y));
  }
  ok(e1 < 1e-6 && e2 < 1e-2, `projection: a point on the ray through a pixel projects back onto it (${e1.toExponential(1)} px), and through the WebGL matrix (${e2.toExponential(1)} px), over 500 random cameras`);
}

// 2. picking = brute force, with and without sections
{
  let bad = 0, hits = 0;
  for (let trial = 0; trial < 300; trial++) {
    const items = Array.from({ length: 12 }, (_, i) => { const c = rv(60), h = [1 + rnd() * 8, 1 + rnd() * 8, 1 + rnd() * 8]; return { id: i, lo: M.sub(c, h), hi: M.add(c, h) }; });
    const sec = [null, M.section('plane', rv(), rv(20)), M.section('slab', rv(), rv(20), 3 + rnd() * 10)][trial % 3];
    const o = M.mul(M.unit(rv()), 150), d = M.unit(M.sub(rv(30), o));
    const got = M.pick({ o, d }, items, sec);
    // march
    let brute = null;
    for (let t = 0; t < 400 && !brute; t += 0.01) { const p = M.add(o, M.mul(d, t)); if (!M.keeps(sec, p)) continue; const it = items.find((b) => [0, 1, 2].every((k) => p[k] >= b.lo[k] && p[k] <= b.hi[k])); if (it) brute = { it, t }; }
    if (!!got !== !!brute || (got && (Math.abs(got.t - brute.t) > 0.02 || (got.item !== brute.it && Math.abs(got.t - brute.t) > 0.02)))) bad++;
    if (got) hits++;
  }
  ok(bad === 0 && hits > 60, `picking: the nearest box a ray enters, in the part the section keeps, matches marching along it in 300 random scenes (${hits} hits; plane, slab and none)`);
}

// 3. sections: boxes classified as their corners and centres are
{
  let bad = 0;
  for (let i = 0; i < 2000; i++) {
    const sec = M.section(rnd() < 0.5 ? 'plane' : 'slab', rv(), rv(20), 2 + rnd() * 8), c = rv(40), h = [rnd() * 6, rnd() * 6, rnd() * 6], lo = M.sub(c, h), hi = M.add(c, h);
    const pts = []; for (let k = 0; k < 400; k++) pts.push([0, 1, 2].map((a) => lo[a] + rnd() * (hi[a] - lo[a])));
    for (let k = 0; k < 8; k++) pts.push([k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2]]);
    const kept = pts.filter((p) => M.keeps(sec, p)).length, b = M.boxKeeps(sec, lo, hi);
    if ((b === 1 && kept !== pts.length) || (b === -1 && kept !== 0)) bad++;
  }
  ok(bad === 0, 'sections: a box called wholly kept keeps every point of it, one called removed keeps none (2,000 boxes, planes and slabs)');
}

// 4. the plane's polygon in a box
{
  let worst = 0, polys = 0;
  for (let i = 0; i < 500; i++) {
    const lo = rv(20), hi = M.add(lo, [1 + rnd() * 20, 1 + rnd() * 20, 1 + rnd() * 20]), sec = M.section('plane', rv(), M.lerp(lo, hi, rnd()));
    const P = M.planeInBox(sec, lo, hi); if (!P.length) continue; polys++;
    for (const p of P) { worst = Math.max(worst, Math.abs(M.dot(sec.n, p) - sec.c)); for (let k = 0; k < 3; k++) worst = Math.max(worst, lo[k] - p[k], p[k] - hi[k]); }
    // in order round the polygon: consecutive edges turn one way
    for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], c = P[(k + 2) % P.length]; if (M.dot(M.cross(M.sub(b, a), M.sub(c, b)), sec.n) < -1e-9) worst = Infinity; }
  }
  ok(worst < 1e-9 && polys > 400, `the cut of a box: ${polys} polygons on the plane and the box to ${worst.toExponential(1)}, convex and in order`);
}

// 5. glides and looking along
{
  const cam = M.camera({ target: [1, 2, 3], az: 3, el: 0.2, d: 50 }), to = { target: [40, -20, 7], d: 300, az: -3, el: 1.2 };
  const g = M.glide(cam, to, 0.6); let steps = 0; while (M.glideAt(cam, g, 1 / 60)) steps++;
  const there = M.len(M.sub(cam.target, to.target)) < 1e-12 && Math.abs(cam.d - 300) < 1e-9 && Math.abs(Math.cos(cam.az) - Math.cos(-3)) < 1e-12 && Math.abs(cam.el - 1.2) < 1e-12;
  let worst = 0;
  for (let i = 0; i < 200; i++) { const n = M.unit(rv()), c = M.camera({ ...M.lookAlong(n), d: 10 }); worst = Math.max(worst, M.len(M.add(M.frame(c).f, n))); }
  ok(there && steps < 40 && worst < 1e-3, `glide: lands exactly (${steps + 1} frames, the short way round); looking along a normal points the camera down it (${worst.toExponential(1)})`);
}

// 6. path stats
{
  const s = M.pathStats([[0, 0, 0], [10, 0, 0], [20, 0, 0], [20, 5, 0], [20, 5, 7]]);
  ok(s.length === 32 && s.turns === 2, 'measure: a path of 32 m with two corners and a straight node reads 32 m, 2 turns');
}

console.log(`${fail ? '✗' : '✓'} maptools: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
