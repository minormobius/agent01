// DRIVE's page: a car on the road lattice of FLY's native 4D city, driven by hand or on autopilot, seen in the slice
// through it that holds forward, right and up. The world, the city and the traffic are FLY's own (../../fly/js/);
// scene.js slices them; gl.js draws them.
import * as Y from '../../fly/js/fly.js';
import * as T from '../../fly/js/traffic.js';
import * as SC from './scene.js';
import { Renderer, M4 } from './gl.js';

const $ = (id) => document.getElementById(id);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], norm = (a) => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ANA = '#38f2e0', KATA = '#ff66b8', GOLD = '#ffd27a';

const PAINT = [[0.62, 0.1, 0.09], [0.12, 0.17, 0.24], [0.88, 0.88, 0.86], [0.42, 0.44, 0.46], [0.1, 0.3, 0.55], [0.06, 0.38, 0.33], [0.72, 0.42, 0.1], [0.32, 0.17, 0.42], [0.05, 0.05, 0.06], [0.2, 0.42, 0.2], [0.7, 0.7, 0.68], [0.55, 0.06, 0.2]];
const MATCOL8 = [[0.07, 0.2, 0.36], [0.16, 0.38, 0.55], [0.82, 0.74, 0.52], [0.36, 0.56, 0.26], [0.16, 0.36, 0.2], [0.5, 0.5, 0.32], [0.5, 0.46, 0.44], [0.94, 0.95, 0.98]];
const TIMES = {
  day: { el: 0.85, sunCol: [1.05, 0.98, 0.88], sky: [0.3, 0.52, 0.86], haze: [0.74, 0.82, 0.9], night: 0, fogK: 1 / 900 },
  evening: { el: 0.13, sunCol: [1.1, 0.62, 0.32], sky: [0.22, 0.3, 0.52], haze: [0.92, 0.62, 0.42], night: 0.35, fogK: 1 / 700 },
  night: { el: -0.3, sunCol: [0.16, 0.2, 0.32], sky: [0.02, 0.03, 0.07], haze: [0.06, 0.07, 0.12], night: 1, fogK: 1 / 500 },
};
const VIEWS = { chase: { back: 8.5, up: 3.1, ahead: 10, lift: 0.9 }, hood: { back: -0.4, up: 1.25, ahead: 25, lift: 1.0 }, high: { back: 34, up: 30, ahead: 14, lift: 0 } };

const S = {
  wd: null, t: null, tr: null, net: null, city: null, me: null, swing: 0, swingTo: null, swingHold: 0, viewName: 'chase', view: null, time: 'day', goal: -1,
  keys: {}, pl: null, planeKey: '', secs: [], ter: null, terKey: '', paused: false, map: true, msg: '', msgT: 0, arrivals: 0, t0: 0,
  pedal: { go: 0, brake: 0 }, hint: -1,
};
let R = null;
const bmesh = new SC.Mesh(1 << 15), dmesh = new SC.Mesh(1 << 14);

function toast(s) { S.msg = s; S.msgT = performance.now(); const t = $('toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600); }

// ------------------------------------------------------------------ the world
function build(seed = 1) {
  S.wd = Y.buildWorld(seed, { cities: 1, cars: 600 });
  S.t = S.wd.cities.find((c) => c.kind === 'native'); S.tr = S.t.traffic; S.net = S.t.net;
  S.city = SC.prepare(S.t, Y.cityBlocks(S.t));
  if (R) R.setCity(SC.roadTexture(S.t), SC.avenueSegments(S.t));
  // you: the car nearest the core going outward, on autopilot
  let best = null, bd = Infinity;
  for (const c of S.tr.cars) { const e = S.net.edges[c.e]; if (e.ax < 0) continue; const d = Math.hypot(...c.p); if (d < bd && d > 40) { bd = d; best = c; } }
  S.me = best; T.drive(S.tr, S.me, 'auto');
  S.me.arrive = (tr, c) => { if (tr.net.edges[c.prev].to === S.goal) { S.arrivals++; toast(`arrived — ${S.arrivals} so far. A new destination.`); newGoal(); } };
  newGoal();
}
function newGoal() {
  const me = S.me, nodes = S.net.nodes;
  for (let tries = 0; tries < 200; tries++) {
    const i = Math.floor(Math.random() * nodes.length), n = nodes[i];
    if (n.free || Math.hypot(...sub(n.p, me.p)) < 200) continue;
    const r = T.route(S.net, me.e, i); if (!r || !r.length) continue;
    S.goal = i; me.plan = r; T.rechoose(S.tr, me); return;
  }
}
function replan() { if (S.goal < 0) return; const r = T.route(S.net, S.me.e, S.goal); if (r) { S.me.plan = r; if (S.me.ctl.mode === 'auto') T.rechoose(S.tr, S.me); } }
function setMode(m) {
  S.me.ctl.mode = m; $('autoB').classList.toggle('on', m === 'auto'); $('autoB').textContent = m === 'auto' ? 'autopilot' : 'by hand';
  if (m === 'auto') { S.me.want = -1; replan(); } else T.rechoose(S.tr, S.me);
  document.body.classList.toggle('hand', m === 'hand');
}

// ------------------------------------------------------------------ the slice
function updatePlane(view) {
  const [F, Rv] = view.frame, pl = SC.plane(view.p, F, Rv);
  const key = [...F, ...Rv, pl.da].map((x) => x.toFixed(5)).join(',');
  if (key !== S.planeKey) {
    S.planeKey = key; S.pl = pl;
    S.secs = SC.sections(S.city, pl); R.setBuildings(SC.buildingMesh(S.secs, bmesh));
    S.terDirty = true;
  }
  S.pl = pl;
  // the ground: re-laid when the plane turns (coarse while turning) or you've driven far from its centre
  const [cx, cy] = SC.toPlane(pl, view.p), moved = S.ter ? Math.hypot(cx - S.ter.cx, cy - S.ter.cy) : Infinity, now = performance.now();
  if ((S.terDirty && (!view.turning || now - (S.terAt || 0) > 120)) || moved > 60) {
    const coarse = view.turning > 0.05;
    S.ter = SC.terrain(S.wd, S.t, pl, cx, cy, coarse ? { rings: 30, around: 64 } : { rings: 56, around: 128 });
    R.setGround(S.ter); S.terAt = now; S.terDirty = coarse;
  }
}

// the cars, the lights over your road: built every frame
function carMesh(pl) {
  dmesh.reset(); let n = 0;
  for (const cs of SC.carSections(S.tr, pl, { car: S.me, fr: SC.ownFrame(S.view.frame, S.swing), p: S.view.p })) {
    const c = cs.car, me = c === S.me ? 1 : 0, paint = Math.floor(SC.hash1(c.id + 7) * PAINT.length), [ax, ay] = cs.along;
    const al = Math.hypot(ax, ay) || 1;
    n++;
    for (const part of cs.parts) {
      const P = part.poly, [z0, z1] = part.z;
      if (part.part === 'wheels') { dmesh.prism(P, z0, z1, [0, 0, 0, 3], { lid: false }); continue; }
      if (part.part === 'cabin') {
        // glass sides, painted roof
        let s = 0;
        for (let i = 0; i < P.length; i++) {
          const p = P[i], q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue;
          const nx = dy / l, ny = -dx / l, m = [paint, me, 0, 2];
          dmesh.v(p[0], p[1], z0, nx, ny, 0, s, z0, ...m); dmesh.v(q[0], q[1], z0, nx, ny, 0, s + l, z0, ...m); dmesh.v(q[0], q[1], z1, nx, ny, 0, s + l, z1, ...m);
          dmesh.v(p[0], p[1], z0, nx, ny, 0, s, z0, ...m); dmesh.v(q[0], q[1], z1, nx, ny, 0, s + l, z1, ...m); dmesh.v(p[0], p[1], z1, nx, ny, 0, s, z1, ...m); s += l;
        }
        for (let i = 1; i + 1 < P.length; i++) for (const v of [P[0], P[i], P[i + 1]]) dmesh.v(v[0], v[1], z1, 0, 0, 1, v[0], v[1], paint, me, 0, 1);
        continue;
      }
      // the body: painted, its front and back faces with lamps
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue;
        const nx = dy / l, ny = -dx / l, f = (nx * ax + ny * ay) / al, kind = f > 0.85 ? 6 : f < -0.85 ? 7 : 1, m = [paint, me, l, kind];
        dmesh.v(p[0], p[1], z0, nx, ny, 0, 0, z0, ...m); dmesh.v(q[0], q[1], z0, nx, ny, 0, l, z0, ...m); dmesh.v(q[0], q[1], z1, nx, ny, 0, l, z1, ...m);
        dmesh.v(p[0], p[1], z0, nx, ny, 0, 0, z0, ...m); dmesh.v(q[0], q[1], z1, nx, ny, 0, l, z1, ...m); dmesh.v(p[0], p[1], z1, nx, ny, 0, 0, z1, ...m);
      }
      for (let i = 1; i + 1 < P.length; i++) for (const v of [P[0], P[i], P[i + 1]]) dmesh.v(v[0], v[1], z1, 0, 0, 1, v[0], v[1], paint, me, 0, 1);
    }
  }
  S.inSlice = n;
  // signal gantries over your road: one before each lit crossing on the line you're on, for each direction
  const e = S.net.edges[S.me.e]; S.signals = [];
  if (e.ax >= 0 && !S.view.turning) {
    // the crossings along this line: from the road's start, every pitch
    const A = S.t.D[e.k], P = A.pitch, xs = [];
    const dirx = Math.sign(SC.toPlane(pl, e.e)[0]) || 1;
    const ycl = SC.toPlane(pl, S.view.cl)[1];
    for (let k = -6; k <= 8; k++) {
      const p3 = add(S.net.nodes[e.from].p, mul(e.e, k * P));
      const node = S.net.nodes.find((nd) => !nd.free && Math.hypot(...sub(nd.p, p3)) < 0.5);
      if (!node) continue;
      const xn = SC.toPlane(pl, node.p)[0];
      if (Math.abs(xn - SC.toPlane(pl, S.me.p)[0]) > 260) continue;
      // the gantry for your direction: 4.6 m before the crossing's centre, its head over your lane
      const x0 = xn - dirx * 4.6, st = T.light(node, S.tr.t, e.ax), wd = 7.3, m = [0, 0, 0, 5];
      box(x0 - 0.1, x0 + 0.1, ycl + wd - 0.1, ycl + wd + 0.1, 0, 6.1, m);
      box(x0 - 0.08, x0 + 0.08, ycl - 0.2, ycl + wd, 5.95, 6.15, m);
      const ly = ycl + T.CAR.lane * Math.cos(S.swing);
      box(x0 - 0.22, x0 + 0.22, ly - 0.3, ly + 0.3, 4.5, 5.95, m);
      const face = x0 - dirx * 0.23;
      [['red', 5.6], ['amber', 5.22], ['green', 4.84]].forEach(([nm, z]) => {
        const on = st === nm, colr = nm === 'red' ? [2.4, 0.15, 0.1] : nm === 'amber' ? [2.4, 1.4, 0.1] : [0.15, 2.2, 1.0];
        box(Math.min(face, face - dirx * 0.04), Math.max(face, face - dirx * 0.04), ly - 0.14, ly + 0.14, z - 0.14, z + 0.14, [...(on ? colr : colr.map((x) => x * 0.07)), 4]);
      });
      S.signals.push({ x: xn, st, node });
    }
  }
  R.setDynamic(dmesh);
}
function box(x0, x1, y0, y1, z0, z1, m) { dmesh.prism([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, m); }

// ------------------------------------------------------------------ the frame
function sunWorld(pl, tm) {
  // the sun is a 4D direction, tilted from straight up over the city; you see its shadow in your slice's 3D
  const b = SC.basis4(S.t, pl), C = S.t.C, Tn = [0, 1, 2, 3].map((i) => 0.62 * S.t.e[0][i] + 0.48 * S.t.e[1][i] + 0.62 * S.t.e[2][i]), tl = Math.hypot(...Tn);
  const el = Math.max(tm.el, 0.2), s4 = C.map((x, i) => Math.sin(el) * x + Math.cos(el) * (Tn[i] / tl));
  const v = [dot4(s4, b.F4), dot4(s4, b.g4), dot4(s4, b.R4)];
  return norm(v);
}
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

let last = 0, fpsN = 0, fpsT = 0, fps = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
  if (!S.wd) return;
  fpsN++; if (now - fpsT > 1000) { fps = (fpsN * 1000) / (now - fpsT); fpsN = 0; fpsT = now; }
  // input
  const k = S.keys, me = S.me, hand = me.ctl.mode === 'hand';
  const go = k.ArrowUp || k.KeyW || S.pedal.go, brake = k.ArrowDown || k.KeyS || S.pedal.brake;
  if ((go || brake) && !hand) setMode('hand');
  me.ctl.throttle = go ? 1 : 0; me.ctl.brake = brake ? 1 : 0;
  const sw = (k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0) + S.swingHold;
  if (sw) { S.swing += sw * 0.9 * dt; S.swingTo = null; }
  if (S.swingTo !== null) { const d = S.swingTo - S.swing; S.swing += Math.sign(d) * Math.min(Math.abs(d), 1.6 * dt); if (Math.abs(d) < 1e-4) S.swingTo = null; }
  // the traffic
  if (!S.paused) { let left = dt; while (left > 1e-6) { const h = Math.min(0.05, left); T.step(S.tr, h); left -= h; } }
  // where you are, how you face, what you see
  const view = SC.carView(S.tr, me, S.swing); S.view = view;
  updatePlane(view);
  const pl = S.pl; carMesh(pl);
  const tm = TIMES[S.time];
  const [xc, yc] = SC.toPlane(pl, view.p), base = S.t.base;
  const W = (x, y, h) => SC.world(pl, x, y, h);
  const car = W(xc, yc, base), up = norm(car);
  const fw = norm((() => { const a = W(xc + 1, yc, base), b = W(xc - 1, yc, base), d = sub(a, b); return sub(d, mul(up, dot(d, up))); })());
  const V = VIEWS[S.viewName || 'chase'];
  const eye = add(add(car, mul(fw, -V.back)), mul(up, V.up)), at = add(add(car, mul(fw, V.ahead)), mul(up, V.lift));
  const cam = eye, viewM = M4.look([0, 0, 0], sub(at, cam), up);
  const cv = $('gl'), dpr = Math.min(window.devicePixelRatio || 1, 1.75), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const fov = (62 * Math.PI) / 180, asp = w / h, proj = M4.persp(fov, asp, 0.4, 4000);
  const sun = sunWorld(pl, tm);
  // the shadow map: an orthographic box round the car, looking down the sun
  const tgt = sub(add(car, mul(fw, 40)), cam), lv = M4.look(add(tgt, mul(sun, 600)), tgt, Math.abs(dot(sun, up)) > 0.95 ? fw : up);
  const lvp = M4.mul(M4.ortho(-170, 170, -170, 170, 10, 1400), lv);
  const C = S.t, dd = C.D;
  R.draw({
    R0: Y.R0, k: pl.k, base, cam, view: viewM, proj, lvp, tan: [Math.tan(fov / 2) * asp, Math.tan(fov / 2)],
    sun, sunCol: tm.sunCol, sky: tm.sky, haze: tm.haze, camUp: up, night: tm.night, fogK: tm.fogK,
    paint: PAINT.flat(),
    head: { pos: sub(add(car, mul(up, 0.7)), cam), dir: fw },
    city: { A: pl.A, F: pl.F, R: pl.R, da: pl.da, seeds: dd.flatMap((d) => d.s), rots: dd.flatMap((d) => [...d.R[0], ...d.R[1], ...d.R[2]]), pitch: dd.map((d) => d.pitch), radius: Y.CITY4.radius, squares: dd.flatMap((d) => [...d.s, d.sq]), street: Y.CITY4.street, base, sea: S.wd.sea, matcol: MATCOL8.flat() },
  });
  S.cam = { cam, vp: M4.mul(proj, viewM), w, h, W, base, up, fw };
  overlay(); pad(); map(); facts(now);
}

// ------------------------------------------------------------------ the overlay: the next crossing's exits, the HUD
function project(p) { const c = S.cam, q = M4.apply(c.vp, sub(p, c.cam)); if (q[3] < 0.5) return null; return [(q[0] / q[3] * 0.5 + 0.5) * c.w, (0.5 - q[1] / q[3] * 0.5) * c.h]; }
function exitInfo() {
  const me = S.me, e = S.net.edges[me.e], [F, Rv, A] = S.view.frame;
  return T.exits(S.net, me.e).map((x) => { const d = S.net.edges[x].e; return { x, f: dot(d, F), r: dot(d, Rv), a: dot(d, A) }; });
}
function label(ex) {
  if (ex.f > 0.9) return 'straight on';
  if (ex.f < -0.9) return 'back';
  const parts = []; if (Math.abs(ex.r) > 0.3) parts.push(ex.r > 0 ? 'right' : 'left'); if (Math.abs(ex.a) > 0.3) parts.push(ex.a > 0 ? 'ana' : 'kata');
  return parts.join(' + ') || 'on';
}
function overlay() {
  const ov = $('ov'), dpr = Math.min(window.devicePixelRatio || 1, 2), w = ov.clientWidth, h = ov.clientHeight, g = ov.getContext('2d');
  if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const me = S.me, e = S.net.edges[me.e], node = S.net.nodes[e.to], pl = S.pl, toNode = e.len - me.s;
  // the next crossing: its ways out, drawn from its centre; the one you'll take in gold
  if (toNode < 90 && !S.view.turning) {
    const [xn, yn] = SC.toPlane(pl, node.p), c0 = project(S.cam.W(xn, yn, S.cam.base + 0.3));
    if (c0) for (const ex of exitInfo()) {
      const L = 9, tip = project(S.cam.W(xn + ex.f * L, yn + ex.r * L, S.cam.base + 0.3 + Math.max(0, ex.a) * 0));
      if (!tip) continue;
      const take = ex.x === me.next, col = take ? GOLD : ex.a > 0.3 ? ANA : ex.a < -0.3 ? KATA : '#e9e4da';
      let tx = tip[0], ty = tip[1] - ex.a * 34;
      if (Math.abs(ex.r) < 0.3 && Math.abs(ex.f) < 0.3) { ty = c0[1] - (ex.a > 0 ? 36 : -36); tx = c0[0]; }   // straight ana or kata: up or down the screen
      g.globalAlpha = take ? 1 : 0.75; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = take ? 4 : 2.2;
      g.beginPath(); g.moveTo(c0[0], c0[1]); g.lineTo(tx, ty); g.stroke();
      const ang = Math.atan2(ty - c0[1], tx - c0[0]); g.beginPath(); g.moveTo(tx + Math.cos(ang) * 8, ty + Math.sin(ang) * 8); g.lineTo(tx + Math.cos(ang + 2.4) * 8, ty + Math.sin(ang + 2.4) * 8); g.lineTo(tx + Math.cos(ang - 2.4) * 8, ty + Math.sin(ang - 2.4) * 8); g.fill();
      if (Math.abs(ex.a) > 0.3 || take) { g.font = '600 11px ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.fillText(label(ex), tx + Math.cos(ang) * 22, ty + Math.sin(ang) * 22 + 4); }
      g.globalAlpha = 1;
    }
  }
  // the destination: where it is, and how far ana or kata of your slice
  if (S.goal >= 0) {
    const gp = S.net.nodes[S.goal].p, [xg, yg] = SC.toPlane(pl, gp), off = dot(gp, pl.A) - pl.da, s = project(S.cam.W(xg, yg, S.cam.base + 12));
    if (s && s[0] > -50 && s[0] < w + 50) {
      const col = Math.abs(off) < 6 ? GOLD : off > 0 ? ANA : KATA;
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(s[0], s[1], 7, 0, 7); g.stroke();
      g.font = '600 11px ui-monospace, Menlo, monospace'; g.textAlign = 'center';
      g.fillText(`destination${Math.abs(off) < 6 ? '' : ` · ${Math.abs(off).toFixed(0)} m ${off > 0 ? 'ana' : 'kata'}`}`, s[0], s[1] - 12);
    }
  }
  // the HUD: speed, the light ahead, what's next
  const kmh = me.v * 3.6, st = node.free ? null : T.light(node, S.tr.t, e.ax);
  g.font = '700 28px ui-monospace, Menlo, monospace'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 6;
  const narrow = w < 560, hx = w / 2 - 70, hy = narrow ? 96 : h - 34;
  g.fillText(`${kmh.toFixed(0)}`, hx, hy); g.font = '600 11px ui-monospace, Menlo, monospace'; g.fillText('km/h', hx + 50, hy);
  if (st) { g.fillStyle = st === 'green' ? '#3ee08f' : st === 'amber' ? '#ffb020' : '#ff4a3a'; g.beginPath(); g.arc(hx + 104, hy - 8, 8, 0, 7); g.fill(); g.fillStyle = '#ddd'; g.fillText(`${toNode.toFixed(0)} m`, hx + 117, hy - 4); }
  const nx = exitInfo().find((x) => x.x === me.next); if (nx) { g.fillStyle = GOLD; g.textAlign = 'center'; g.fillText(`next: ${label(nx)}`, w / 2, hy + 18); }
  g.shadowBlur = 0;
}

// ------------------------------------------------------------------ the turn pad: the next crossing's exits by direction
function pad() {
  const c = $('pad'), dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 16;
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.font = '600 9px ui-monospace, Menlo, monospace'; g.textAlign = 'center'; g.fillStyle = ANA; g.fillText('ana', cx, cy - r - 4); g.fillStyle = KATA; g.fillText('kata', cx, cy + r + 11);
  g.fillStyle = '#9a958c'; g.fillText('L', cx - r - 8, cy + 3); g.fillText('R', cx + r + 8, cy + 3);
  S.padSpots = [];
  for (const ex of exitInfo()) {
    let px, py;
    if (ex.f > 0.9) { px = cx; py = cy; } else if (ex.f < -0.9) continue;
    else { const l = Math.hypot(ex.r, ex.a) || 1; px = cx + (ex.r / l) * r; py = cy - (ex.a / l) * r; }
    const take = ex.x === S.me.next, col = ex.a > 0.3 ? ANA : ex.a < -0.3 ? KATA : '#e9e4da';
    g.fillStyle = col; g.globalAlpha = take ? 1 : 0.7; g.beginPath(); g.arc(px, py, take ? 9 : 6, 0, 7); g.fill();
    if (take) { g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 13, 0, 7); g.stroke(); }
    if (ex.x === S.hint && !take) { g.strokeStyle = GOLD; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, 13, 0, 7); g.stroke(); g.setLineDash([]); }
    g.globalAlpha = 1; S.padSpots.push({ x: ex.x, px, py });
  }
}
function want(x) {
  const me = S.me; if (me.ctl.mode !== 'hand') setMode('hand');
  me.want = x; me.wantFrom = me.e; if (!T.rechoose(S.tr, me)) toast('too late for this crossing');
}

// ------------------------------------------------------------------ the map: the city's roads round you, heading up
function map() {
  const c = $('map'); if (!S.map) { c.hidden = true; return; } c.hidden = false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d');
  if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const [F, Rv, A] = S.view.frame, me = S.me.p, sc = (Math.min(w, h) / 700), cx = w / 2, cy = h * 0.62;
  const P = (p) => { const d = sub(p, me); return [cx + dot(d, Rv) * sc, cy - dot(d, F) * sc, dot(d, A)]; };
  const core = P([0, 0, 0]); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.arc(core[0], core[1], Y.CITY4.radius * sc, 0, 7); g.stroke();
  g.lineWidth = 1;
  for (const e of S.net.edges) {
    if (e.dir < 0) continue;
    const a = P(S.net.nodes[e.from].p), b = P(S.net.nodes[e.to].p), off = (a[2] + b[2]) / 2, k = Math.max(0, 1 - Math.abs(off) / 160);
    if (k <= 0) continue;
    g.strokeStyle = Math.abs(off) < 8 ? `rgba(233,228,218,${0.85})` : off > 0 ? `rgba(56,242,224,${0.55 * k})` : `rgba(255,102,184,${0.55 * k})`;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  }
  // your route
  if (S.me.plan && S.goal >= 0) {
    g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); let p0 = P(S.me.p); g.moveTo(p0[0], p0[1]);
    const i0 = Math.max(0, S.me.plan.indexOf(S.me.next));
    for (const x of S.me.plan.slice(i0)) { const q = P(S.net.nodes[S.net.edges[x].from].p); g.lineTo(q[0], q[1]); }
    const gq = P(S.net.nodes[S.goal].p); g.lineTo(gq[0], gq[1]); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.arc(gq[0], gq[1], 5, 0, 7); g.fill();
  }
  for (const car of S.tr.cars) { const q = P(car.p); if (Math.abs(q[2]) > 60) continue; g.fillStyle = Math.abs(q[2]) < 4 ? '#ffb347' : q[2] > 0 ? ANA : KATA; g.globalAlpha = 0.8; g.fillRect(q[0] - 1, q[1] - 1, 2, 2); }
  g.globalAlpha = 1; g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 5, cy + 5); g.lineTo(cx - 5, cy + 5); g.fill();
  g.fillStyle = 'rgba(233,228,218,0.7)'; g.font = '10px ui-monospace, Menlo, monospace'; g.textAlign = 'left';
  g.fillText('roads in your slice: white', 6, h - 18); g.fillStyle = ANA; g.fillText('ana', 6, h - 6); g.fillStyle = KATA; g.fillText('kata', 34, h - 6);
}

// ------------------------------------------------------------------ the panel
let factsAt = 0;
function facts(now) {
  if (now - factsAt < 250) return; factsAt = now;
  const me = S.me, e = S.net.edges[me.e], pl = S.pl;
  const dist = S.goal >= 0 && me.plan ? me.plan.slice(Math.max(0, me.plan.indexOf(me.next))).reduce((a, x) => a + S.net.edges[x].len, e.len - me.s) : 0;
  const rows = [
    ['driving', me.ctl.mode === 'auto' ? 'autopilot (lights, following distance, the route)' : 'by hand (lights are yours to keep)'],
    ['road', e.ax < 0 ? `a link across a border sheet` : `district ${e.k + 1}, axis ${'uvw'[e.ax]}${e.dir > 0 ? '+' : '−'}`],
    ['your slice', `the road and its lanes' diagonal${Math.abs(S.swing) > 0.01 ? `, swung ${((S.swing * 180) / Math.PI).toFixed(0)}°` : ''}; ${pl.da.toFixed(1)} m from the core along ana`],
    ['in the slice', `${S.secs.length} buildings cut, ${S.inSlice} cars`],
    ['destination', S.goal >= 0 ? `${dist.toFixed(0)} m by road` : '—'],
    ['arrived', `${S.arrivals}`],
    ['red lights run', `${me.reds || 0}`],
    ['frame rate', `${fps.toFixed(0)} fps`],
  ];
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
}

// ------------------------------------------------------------------ controls
function bind() {
  addEventListener('keydown', (ev) => {
    if (ev.target.closest && ev.target.closest('input, textarea')) return;
    S.keys[ev.code] = true;
    if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight') { cycle(ev.code === 'ArrowRight' ? 1 : -1); ev.preventDefault(); }
    if (ev.code === 'Space') { setMode(S.me.ctl.mode === 'auto' ? 'hand' : 'auto'); ev.preventDefault(); }
    if (ev.code === 'KeyV') cycleView();
    if (ev.code === 'KeyN') cycleTime();
    if (ev.code === 'KeyR') { newGoal(); toast('a new destination'); }
    if (ev.code === 'KeyX') square();
    if (ev.code === 'KeyP') S.paused = !S.paused;
    if (ev.code.startsWith('Arrow')) ev.preventDefault();
  });
  addEventListener('keyup', (ev) => { S.keys[ev.code] = false; });
  addEventListener('blur', () => { S.keys = {}; });
  $('autoB').onclick = () => setMode(S.me.ctl.mode === 'auto' ? 'hand' : 'auto');
  $('viewB').onclick = cycleView; $('timeB').onclick = cycleTime; $('goalB').onclick = () => { newGoal(); toast('a new destination'); };
  $('mapB').onclick = () => { S.map = !S.map; $('mapB').classList.toggle('on', S.map); };
  $('sqB').onclick = square;
  const hold = (el, on, off) => { el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); on(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, off); };
  hold($('goP'), () => (S.pedal.go = 1), () => (S.pedal.go = 0));
  hold($('brakeP'), () => (S.pedal.brake = 1), () => (S.pedal.brake = 0));
  S.swingHold = 0;
  hold($('swL'), () => (S.swingHold = -1), () => (S.swingHold = 0));
  hold($('swR'), () => (S.swingHold = 1), () => (S.swingHold = 0));
  $('pad').addEventListener('pointerdown', (ev) => {
    const r = ev.currentTarget.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    let best = null, bd = 30; for (const s of S.padSpots || []) { const d = Math.hypot(s.px - x, s.py - y); if (d < bd) { bd = d; best = s; } }
    if (best) want(best.x);
  });
  $('cap').onclick = () => $('cap').classList.toggle('min');
}
function cycle(dir) {
  const ex = exitInfo().filter((x) => x.f > -0.9);
  ex.sort((a, b) => (a.f > 0.9 ? -10 : Math.atan2(a.a, a.r)) - (b.f > 0.9 ? -10 : Math.atan2(b.a, b.r)));
  // right goes clockwise round the pad from the right; left anticlockwise; straight is the start
  const ang = (x) => (x.f > 0.9 ? null : Math.atan2(x.a, x.r));
  const cur = ex.find((x) => x.x === S.me.next), list = ex.filter((x) => x.f <= 0.9).sort((a, b) => ang(a) - ang(b));
  let next;
  if (!cur || cur.f > 0.9) next = dir > 0 ? list.reduce((b, x) => (Math.abs(ang(x)) < Math.abs(ang(b)) ? x : b), list[0]) : list.reduce((b, x) => (Math.abs(Math.abs(ang(x)) - Math.PI) < Math.abs(Math.abs(ang(b)) - Math.PI) ? x : b), list[0]);
  else { const i = list.indexOf(cur), j = i - dir; next = j < 0 || j >= list.length ? ex.find((x) => x.f > 0.9) || list[(j + list.length) % list.length] : list[j]; }
  if (next) want(next.x);
}
function cycleView() { const v = ['chase', 'hood', 'high'], i = (v.indexOf(S.viewName || 'chase') + 1) % 3; S.viewName = v[i]; $('viewB').textContent = `view: ${v[i]}`; }
function cycleTime() { const v = Object.keys(TIMES), i = (v.indexOf(S.time) + 1) % v.length; S.time = v[i]; $('timeB').textContent = v[i]; }
function square() { S.swingTo = Math.round(S.swing / (Math.PI / 2)) * (Math.PI / 2); }

// ------------------------------------------------------------------ start
try { R = new Renderer($('gl')); } catch (err) { $('loading').textContent = `This needs WebGL2: ${err.message.split('\n')[0]}`; throw err; }
bind();
setTimeout(() => {
  build(1); $('loading').hidden = true;
  setTimeout(() => $('cap').classList.add('min'), 9000);
  requestAnimationFrame(frame);
}, 30);
window.__drive = S; S.api = { want, setMode, exitInfo, newGoal };
