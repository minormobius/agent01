// seven/page.js: the viewer. All the mathematics is in lattice.js, fold.js and data.js, which the
// selftest imports unchanged; this file only decides what to draw.
import * as L from './lattice.js';
import * as F from './fold.js';
import * as D from './data.js';
import * as K from './knot.js';
import { GROWN, GROWN_LAYERS } from './grown.js';

const $ = (id) => document.getElementById(id);
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const hex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
const fmt = (n) => n.toLocaleString('en-US');
const sci = (x) => { const [m, e] = x.toExponential(0).split('e'); return `${m} × 10${[...String(+e)].map((c) => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`; };

// ================================================================ colour ====
const CAT = ['#3b7ea1', '#d98c3f', '#5a9e6f', '#b0578d', '#8b79c9', '#c9b03a'].map(hex);
const CAT7 = ['#3b7ea1', '#d98c3f', '#5a9e6f', '#b0578d', '#8b79c9', '#c9b03a', '#c2605a'].map(hex);
const RED = hex('#d8433b'), GOLD = hex('#f2c230'), W_NEG = hex('#3b7ea1'), W_ZERO = hex('#c9c4c0'), W_POS = hex('#d98c3f');
const hsl = (h, s, l) => { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0), f(8), f(4)]; };
const age = (t) => hsl(190 + 110 * t, 0.42, 0.5 + 0.14 * t);   // first laid is teal, last laid is violet; red and gold are kept for the collision
const wColour = (w) => w < 0 ? W_NEG.map((c, i) => c + (W_ZERO[i] - c) * (1 + w)) : W_ZERO.map((c, i) => c + (W_POS[i] - c) * w);

// ================================================================= state ====
const state = {
  tab: 'ends',
  end: 'zigzag', theta: 59, shown: Infinity, dodge: false,
  forever: 'icosa', size: 1,
  brain: 'hermit', seed: 1, speed: 1.8, playing: true,
  four: 'stair', layers4: 5, turn: 35, tumble: false, stair: 'plan', layersS: 6, blockS: 0, tunnel: 0, laps: 8, lift: 20,
  edges: true, spin: true,
};
// what is on the stage: triangles as { p: [a, b, c], c: rgb or [rgb, rgb, rgb] }, points in 3 numbers
let scene = { tris: [] }, dirty = true, refit = true;
const RT2 = Math.SQRT2;
const lat3 = (p) => [p[0] / RT2, p[1] / RT2, p[2] / RT2];

// ================================================================= (a) ends ==
const growCache = new Map();
function grown(rule, theta, dodge) {
  const k = rule + theta + dodge;
  if (!growCache.has(k)) growCache.set(k, F.grow({ rule, theta: theta * Math.PI / 180, dodge, maxTriangles: 3000 }));
  return growCache.get(k);
}
const RULES = {
  zigzag: 'the folds round each corner alternate: up, down, up, down',
  twos: 'the folds round each corner go up, up, down, down',
  cup: 'every fold goes the same way, like a bowl',
};
let disk4 = null, free = null;
function freeScene() {
  // the sheet grown off the lattice (grown.js), audited here before it is shown
  if (!free) { const d = L.disk(GROWN_LAYERS); free = { d, a: F.audit({ P: GROWN, T: d.tris }) }; }
  const { d, a } = free, N = GROWN_LAYERS;
  const layers = Math.max(1, Math.min(N, state.shown === Infinity ? N : state.shown));
  const tris = [];
  for (const t of d.tris) { const layer = Math.max(...t.map((v) => d.ring[v])); if (layer <= layers) tris.push({ p: t.map((v) => GROWN[v]), c: CAT7[(layer - 1) % 7] }); }
  const fine = a.badLengths === 0 && a.edgesOverfull === 0 && a.wrongVertices === 0 && a.cuts === 0;
  setVerdict(`${fmt(tris.length)} triangles · ${layers} layer${layers > 1 ? 's' : ''} · ${fine ? 'no collisions' : a.cuts + ' collisions'}`, fine ? 'good' : 'bad');
  $('endNote').innerHTML = `Off the lattice the sheet gets further. This one never joins up with itself and is <strong>${N} layers</strong> deep: ${fmt(a.triangles)} triangles, ${fmt(a.finished)} finished corners. It was grown a layer at a time. The next layer starts as small triangles budding from the boundary. They are enlarged to full size while a solver moves every corner, old and new, so that edges keep their length and nothing crosses. This page has just tested the result: every edge has length 1, every finished corner has seven triangles in one ring, and no triangle passes through another. Each layer has its own colour, and the slider peels them off. ${N} layers is where the computing stopped, not where the sheet must stop.`;
  $('roomTable').hidden = true;
  return { tris, max: N, shown: layers };
}
function endsScene() {
  if (state.end === 'free') return freeScene();
  if (state.end === 'lattice') {
    disk4 = disk4 || L.disk(4);
    const layers = Math.max(1, Math.min(4, state.shown === Infinity ? 4 : state.shown));
    const tris = [];
    for (const t of disk4.tris) { const layer = Math.max(...t.map((v) => disk4.ring[v])); if (layer <= layers) tris.push({ p: t.map((v) => lat3(D.FCC_DISK_4[v])), c: CAT[layer - 1] }); }
    const need = L.cumulative(L.ringSizes(5)), have = L.latticeBall(3, 5);
    setVerdict(layers === 4 ? `${fmt(tris.length)} triangles · four layers · no room for a fifth` : `${fmt(tris.length)} triangles · ${layers} layer${layers > 1 ? 's' : ''}`, layers === 4 ? 'bad' : '');
    $('endNote').innerHTML = `Every corner sits on a point of the face-centred cubic lattice, and the sheet never joins up with itself. A solver found this one. It is as far as any such sheet can go. A sheet of <em>n</em> layers has a fixed number of corners, and they must all sit on different lattice points within <em>n</em> steps of the centre:`;
    $('roomTable').hidden = false;
    $('roomTable').innerHTML = '<thead><tr><th>layers</th><th>corners needed</th><th>lattice points in reach</th><th></th></tr></thead><tbody>' +
      [1, 2, 3, 4, 5].map((n) => `<tr><td>${n}</td><td>${fmt(need[n])}</td><td>${fmt(have[n])}</td><td class="${need[n] <= have[n] ? 'good' : 'bad'}">${need[n] <= have[n] ? (n <= 4 ? 'built' : 'fits') : 'cannot fit'}</td></tr>`).join('') + '</tbody>';
    return { tris, max: 4, shown: layers };
  }
  const g = grown(state.end, state.theta, state.dodge), n = g.T.length;
  const shown = Math.max(1, Math.min(n, state.shown));
  const tris = g.T.slice(0, shown).map((t, i) => ({ p: t.map((v) => g.P[v]), c: age(i / Math.max(1, n - 1)) }));
  let how = '', focus = null;
  if (g.end.why === 'cut') {
    if (shown === n) { tris[g.end.through].c = GOLD; tris.push({ p: g.ghost.map((v) => g.P[v]), c: RED }); focus = g.ghost.map((v) => g.P[v]).reduce((a, q) => a.map((x, j) => x + q[j] / 3), [0, 0, 0]); }
    how = `Triangle ${n + 1} (red) would pass through triangle ${g.end.through + 1} (yellow), so it stops at <strong>${n}</strong>.`;
    setVerdict(`stops at ${n} · the next one hits triangle ${g.end.through + 1}`, 'bad');
  } else if (g.end.why === 'gap') { how = `At ${n} triangles a corner is left with a gap two triangles cannot bridge.`; setVerdict(`stops at ${n} · a gap too wide to close`, 'bad'); }
  else { how = `Still going at ${n}.`; setVerdict(`${n} triangles and still going`, 'good'); }
  $('roomTable').hidden = true;
  $('endNote').innerHTML = `<strong>${state.end}</strong>: ${RULES[state.end]}, each by ${state.theta}°. Corners are finished oldest first. The last two triangles at a corner are forced, since they must close the ring of seven. ${how}` +
    (state.dodge ? ` With <em>dodge</em> on, a triangle that would collide is folded the other way first${g.dodged ? ` (used ${g.dodged} time${g.dodged > 1 ? 's' : ''} here)` : ''}.` : '');
  return { tris, max: n, shown, focus };
}
let chartKey = '';
function drawChart() {
  const box = $('chartBox'); box.hidden = state.end === 'lattice' || state.end === 'free'; if (box.hidden) return;
  const k = state.end + state.dodge;
  if (k !== chartKey) {
    chartKey = k; const vals = []; for (let d = 10; d <= 80; d++) vals.push(grown(state.end, d, state.dodge).T.length);
    const top = Math.max(...vals); drawChart.vals = vals; drawChart.top = top;
    $('chart').innerHTML = vals.map((v, i) => `<rect class="bar" data-d="${i + 10}" x="${i * 4}" y="${60 - 58 * v / top}" width="3.2" height="${58 * v / top}"></rect>`).join('');
    $('chartCap').textContent = `triangles before it stops · best ${top} at ${vals.indexOf(top) + 10}° · tap to pick`;
  }
  for (const r of $('chart').children) r.classList.toggle('on', +r.dataset.d === state.theta);
}

// ============================================================== (b) forever ==
const foreverCache = new Map();
function foreverScene() {
  const k = state.forever + state.size;
  if (!foreverCache.has(k)) {
    let out;
    if (state.forever === 'icosa') {
      const g = F.icosaOcta(state.size), a = F.audit(g);
      out = { tris: g.T.map((t, i) => ({ p: t.map((v) => g.P[v]), c: g.kind[i] === 'I' ? CAT[0] : CAT[1] })), a, cuts: a.cuts };
    } else {
      const card = new L.Stencil(3, D.CARD_PERIOD, state.forever === 'plain' ? D.CARD_PLAIN : D.CARD_MIXED);
      const s = new L.Sheet(3); for (const t of card.block(-4 * state.size, 4 + 4 * state.size)) s.lay(...t);
      const a = s.audit(), tris = [];
      for (const t of s.tris.values()) {
        const u = t[1].map((x, i) => x - t[0][i]), v = t[2].map((x, i) => x - t[0][i]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const cls = (n[0] * n[1] > 0 ? 0 : 1) + (n[0] * n[2] > 0 ? 0 : 2);        // which of the four face directions
        tris.push({ p: t.map(lat3), c: CAT[cls] });
      }
      out = { tris, a: { ...a, badLengths: a.notEquilateral }, cuts: null, complete: card.complete() };
    }
    foreverCache.set(k, out);
  }
  const s = foreverCache.get(k), a = s.a;
  const fine = a.badLengths === 0 && a.edgesOverfull === 0 && a.wrongVertices === 0 && !s.cuts;
  setVerdict(`${fmt(a.triangles)} triangles · ${fmt(a.finished)} full corners · ${s.cuts === null ? 'cannot collide' : s.cuts + ' collisions'}`, fine ? 'good' : 'bad');
  if (state.forever === 'icosa') {
    $('foreverLegend').innerHTML = `<span><i style="background:#3b7ea1"></i>icosahedron (4 at each corner)</span><span><i style="background:#d98c3f"></i>tunnel (3 at each corner)</span>`;
    $('foreverNote').innerHTML = `Regular icosahedra sit where the atoms of diamond sit. Each has four faces removed, and an octahedron with two faces removed joins each opening to the next icosahedron. One repeating unit is 56 triangles. This block was just built and tested here: every edge has length 1, every corner away from the cut boundary has exactly seven triangles in one ring, and no triangle passes through another (each tested against its neighbours in space).`;
  } else {
    $('foreverLegend').innerHTML = `<span>${['#3b7ea1', '#d98c3f', '#5a9e6f', '#b0578d'].map((c) => `<i style="background:${c}"></i>`).join('')} one colour for each of the four directions a lattice triangle can face</span>`;
    $('foreverNote').innerHTML = (state.forever === 'plain'
      ? `Every corner here is folded the same way: three flat joins, three as sharp as an octahedron's, one as sharp as a tetrahedron's. The surface cuts space into two identical halves.`
      : `Three corners in four are folded like those of <em>lattice i</em>; the fourth has two tetrahedron-sharp folds and two flat ones. The two sides of this surface are different.`) +
      ` Corners are lattice points and triangles are faces of the packing of tetrahedra and octahedra, which is why they cannot cross. One repeating box holds 56 triangles on 24 corners, a surface with three handles. A search of that box found these two and no others.`;
  }
  return { tris: s.tris };
}

// ================================================================ (c) mason ==
let mason = null, masonSheet = null, masonCard = null, masonMsg = '', masonAcc = 0, masonThinking = false;
const HABIT_CAP = 12000;
const BRAINS = {
  hermit: 'never lays a triangle onto a corner the sheet already has elsewhere. The sheet stays one simple piece. It looks one move ahead and refuses a choice that would strand a neighbour.',
  explorer: 'may join the sheet to itself when it meets it, and looks one move ahead. Free to do anything the lattice allows.',
  habit: 'thinks before it builds. It works out a list of 56 triangles that closes up on itself, then only ever lays a triangle from the list, repeated through space.',
  habit2: 'the same, with a list of 112 triangles in a box twice as long. Different seeds find different lists.',
};
function newMason() {
  masonSheet = new L.Sheet(3); mason = null; masonCard = null; masonAcc = 0; refit = true;
  const habit = state.brain.startsWith('habit');
  if (!habit) { mason = new L.Mason(masonSheet, { brain: state.brain, seed: state.seed }); masonMsg = ''; dirty = true; return; }
  masonThinking = true; masonMsg = 'thinking…'; dirty = true;
  const brain = state.brain, seed = state.seed;
  setTimeout(() => {
    if (brain !== state.brain || seed !== state.seed) return;
    const t0 = performance.now(), card = L.think(3, brain === 'habit' ? [4, 4, 4] : [4, 4, 8], seed, 1500);
    masonThinking = false;
    if (!card || !card.complete()) { masonMsg = 'Gave up thinking with this seed. Try another.'; dirty = true; return; }
    masonCard = card; masonSheet = new L.Sheet(3);
    mason = new L.Mason(masonSheet, { brain: 'habit', seed, stencil: card });
    masonMsg = `Thought for ${card.thought} steps (${Math.round(performance.now() - t0)} ms) and wrote a list of ${card.triangles.length} triangles that closes up.`;
    dirty = true;
  }, 30);
}
function masonTick(dt) {
  if (!mason || mason.dead || !state.playing) return;
  if (masonSheet.tris.size >= HABIT_CAP) return;
  masonAcc += dt * Math.pow(10, state.speed);
  let n = Math.min(400, Math.floor(masonAcc)); masonAcc -= Math.floor(masonAcc);
  const t0 = performance.now();
  while (n-- > 0 && mason.step() && masonSheet.tris.size < HABIT_CAP && performance.now() - t0 < 24);
  dirty = true;
}
const MARK = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const MARK_T = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
function masonScene() {
  const tris = [], s = masonSheet, n = s ? s.order.length : 0;
  if (s) {
    const stuck = mason && mason.dead && mason.dead.p ? L.key(mason.dead.p) : null;
    s.order.forEach((tk, i) => {
      const t = s.tris.get(tk); let c = hsl(150 + 150 * (0.5 + 0.5 * Math.sin(i / 45)), 0.45, 0.56);     // green to violet and back; red is kept for the stuck corner
      if (stuck && t.some((q) => L.key(q) === stuck)) c = RED;
      tris.push({ p: t.map(lat3), c });
    });
    const at = mason && (mason.dead && mason.dead.p ? mason.dead.p : mason.at);
    if (at) { const o = lat3(at), r = 0.16; for (const t of MARK_T) tris.push({ p: t.map((i) => MARK[i].map((x, j) => o[j] + r * x)), c: mason.dead ? RED : GOLD }); }
  }
  const st = s ? s.stats() : { triangles: 0, finished: 0 };
  let line = `<strong>${state.brain === 'habit2' ? 'long habit' : state.brain}</strong>: ${BRAINS[state.brain]} `;
  if (masonMsg) line += masonMsg + ' ';
  if (mason && mason.dead) {
    line += `<strong>Stopped at ${fmt(n)} triangles.</strong> The red corner has ${mason.dead.has} of its seven and ${mason.dead.why === 'no lattice triangle fits here' ? 'no lattice triangle fits next to them' : 'every way to finish it would leave a neighbour that cannot be finished'}.`;
    setVerdict(`stopped at ${fmt(n)} triangles · seed ${state.seed}`, 'bad');
  } else if (mason && masonCard) {
    const capped = n >= HABIT_CAP;
    line += capped ? `<strong>Paused at ${fmt(n)}</strong> to spare your device. It was never stuck, and it cannot be: every corner on a closed list has all seven of its triangles on the list.` : `It cannot get stuck: every corner on a closed list has all seven of its triangles on the list.`;
    setVerdict(`${fmt(n)} triangles · ${fmt(st.finished)} corners finished · ${capped ? 'paused, not stuck' : 'never stuck'}`, 'good');
  } else if (mason) {
    setVerdict(`${fmt(n)} triangles · ${fmt(st.finished)} corners finished${mason.welds ? ' · ' + mason.welds + ' joins' : ''}`, '');
  } else setVerdict(masonThinking ? 'thinking…' : '—', '');
  $('masonNote').innerHTML = line;
  $('mPlay').textContent = state.playing ? 'pause' : 'play'; $('mPlay').setAttribute('aria-pressed', state.playing);
  $('mStep').disabled = !mason || !!mason.dead;
  return { tris };
}

// =================================================================== (d) 4D ==
let disk5 = null;
const U4 = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
function shadow(p, phi) {       // turn by phi in the plane of w and the body diagonal, then drop w
  const along = p[0] * U4[0] + p[1] * U4[1] + p[2] * U4[2], k = (Math.cos(phi) - 1) * along + p[3] * Math.sin(phi);
  return [(p[0] + U4[0] * k) / RT2, (p[1] + U4[1] * k) / RT2, (p[2] + U4[2] * k) / RT2];
}
const knotCache = new Map();
function knotScene(n) {
  if (!knotCache.has(n)) {
    const U = n === 7 ? D.KNOT_CORNER_7 : D.KNOT_CORNER_6, m = 28;
    const mean = U[0].map((_, j) => -U.reduce((s, u) => s + u[j], 0)), ml = Math.hypot(...mean);
    const SC = 5, P = K.stereo(K.loop(U, m), mean.map((x) => x / ml)).map((p) => p.map((x) => x * SC)), N = P.length, tris = [], r = 0.07, SIDES = 8;
    // a tube round the loop, one colour for each triangle's outer edge
    let nrm = null; const rings = [];
    for (let i = 0; i < N; i++) {
      const a = P[(i + N - 1) % N], b = P[(i + 1) % N]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(...t); t = t.map((x) => x / tl);
      if (!nrm) nrm = Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      const d = nrm[0] * t[0] + nrm[1] * t[1] + nrm[2] * t[2]; nrm = nrm.map((x, j) => x - d * t[j]); const nl = Math.hypot(...nrm); nrm = nrm.map((x) => x / nl);
      const bi = [t[1] * nrm[2] - t[2] * nrm[1], t[2] * nrm[0] - t[0] * nrm[2], t[0] * nrm[1] - t[1] * nrm[0]];
      rings.push(Array.from({ length: SIDES }, (_, q) => { const a2 = 2 * Math.PI * q / SIDES; return P[i].map((x, j) => x + r * (Math.cos(a2) * nrm[j] + Math.sin(a2) * bi[j])); }));
    }
    for (let i = 0; i < N; i++) {
      const A = rings[i], B = rings[(i + 1) % N], c = CAT7[Math.floor(i / m)];
      let shift = 0, best = Infinity;                                   // line the last ring up with the first
      for (let q = 0; q < SIDES; q++) { const d = Math.hypot(A[0][0] - B[q][0], A[0][1] - B[q][1], A[0][2] - B[q][2]); if (d < best) { best = d; shift = q; } }
      for (let q = 0; q < SIDES; q++) { const q2 = (q + 1) % SIDES; tris.push({ p: [A[q], A[q2], B[(q + shift) % SIDES]], c }, { p: [A[q2], B[(q2 + shift) % SIDES], B[(q + shift) % SIDES]], c }); }
    }
    for (const u of K.stereo(U, mean.map((x) => x / ml))) for (const t of MARK_T) tris.push({ p: t.map((q) => MARK[q].map((x, j) => u[j] * SC + 0.15 * x)), c: W_ZERO });
    knotCache.set(n, { tris, kn: K.cornerKnot(U, L.mulberry32(11), 12), err: K.cornerError(U), room: K.clearance(U, 80) });
  }
  const s = knotCache.get(n), good = s.kn.determinant === 3 && s.err < 1e-12;
  setVerdict(`${n} triangles round one corner · rim is ${good ? 'a trefoil knot' : 'not verified'}`, good ? 'good' : 'bad');
  $('fourNote').innerHTML = `Stand at one corner in four dimensions. The directions you can look in form a sphere with three dimensions of its own, and the outer edges of the corner's ${n === 7 ? 'seven' : 'six'} triangles draw a loop of ${n === 7 ? 'seven' : 'six'} arcs on it, each 60° long. Here that sphere is flattened into ordinary space, one colour to an arc, a bead where two triangles share an edge. <strong>The loop is a trefoil knot.</strong> Checked just now: every side of every triangle is 1 to within ${s.err.toExponential(0)}, arcs that are not neighbours stay ${s.room.toFixed(2)} apart (so the triangles meet only along shared edges), and the knot determinant is ${s.kn.determinant} in all ${s.kn.views} views tried, with ${s.kn.fewestCrossings} crossings in the plainest.` +
    (n === 7 ? ` In three dimensions this cannot happen, since the loop would lie on an ordinary sphere. About one random corner of seven in 600 is knotted like this.` : ` Six triangles is the flat number: these would lie flat on a table. In four dimensions they can still be tied in a knot. Five cannot: their loop is too short to leave half the sphere, and five straight sticks cannot make a knot.`);
  return { tris: s.tris, noEdges: true };
}
// The staircase: the sheet on 24 circles over the D4 lattice base (circle/, stair.js), read in when first asked for.
// Three views: the floor plan (the periodic base surface), one ramp (the collar round one tunnel, followed lap after
// lap through the endless sheet), and the sheet (the eight computed layers, drawn on the floor plan).
let stair = null, stairAsked = false;
function loadStair() {
  if (stairAsked) return; stairAsked = true;
  Promise.all([import('./circle/data-d4.js'), import('./stair.js')]).then(([d, m]) => {
    const A = m.makeStair(d.CIRCLE), kinds = new Map();
    for (const l of A.loops()) { const k = l.trace.toFixed(3); if (!kinds.has(k)) kinds.set(k, l); }      // one tunnel of each kind
    stair = { A, tunnels: [...kinds.values()].sort((p, q) => q.trace - p.trace), plans: new Map(), ramps: new Map() };
    if (state.tab === 'four' && state.four === 'stair') { refit = true; dirty = true; }
  }).catch(() => { stair = { failed: true }; dirty = true; });
}
const COPY = ['#ece4d8', '#e3b77c', '#d98c3f', '#a8502b', '#5e2418'].map(hex);
const copyColour = (n, most) => { const f = most > 1 ? Math.log(n) / Math.log(most) * 4 : 0, i = Math.min(3, Math.floor(f)), g = f - i; return COPY[i].map((c, j) => c + (COPY[i + 1][j] - c) * g); };
const swatch = (rows) => rows.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('');
const SAFE = ` This is a computed sheet. That its triangles do not cross was checked offline for the eight layers in the <em>sheet</em> view; that it goes on for ever is an argument in <a href="https://rxiv.mino.mobi/minomobi.com/seven-triangles">a paper</a> which one independent auditor has read and would defend, and which has had no peer review.`;
function stairScene() {
  for (const [id, view] of [['k-layersS', 'sheet'], ['k-blockS', 'plan'], ['k-tunnel', 'ramp'], ['k-laps', 'ramp'], ['k-lift', 'ramp']]) $(id).hidden = state.stair !== view;
  if (!stair) { loadStair(); setVerdict('reading the sheet…', ''); return { tris: [] }; }
  if (stair.failed) { setVerdict('the sheet did not load', 'bad'); return { tris: [] }; }
  const { A } = stair, S = A.S, tris = [];
  if (state.stair === 'plan') {
    const r = [2, 3, 4.4][state.blockS];
    if (!stair.plans.has(r)) stair.plans.set(r, A.block(r, [0.35, 0.35, 0.35]));
    for (const q of stair.plans.get(r)) tris.push({ p: q.map((c) => [c[0], c[1], c[2]]), c: W_NEG });
    setVerdict(`${fmt(tris.length)} triangles of the floor plan · 56 to a repeat · it joins up with itself`, '');
    $('stairLegend').innerHTML = swatch([['#3b7ea1', 'one side of the surface'], ['#d98c3f', 'the other side']]);
    $('fourNote').innerHTML = `<strong>Start with the floor plan.</strong> This is a surface of unit triangles, seven at every corner, that repeats in three directions like a climbing frame, with 24 corners and 56 triangles to a repeat and tunnels running through it. Every corner is a point of the 4D lattice. It uses the fourth direction only as two levels, and what is drawn is the other three, so the half of the edges that join the two levels look shorter than the rest. It joins up with itself round every tunnel, so it is not an answer to the open question. The sheet that is one lies over it: see <em>one ramp</em>.`;
    return { tris, look: [0.62, 0.42], back: [...W_POS, 1] };
  }
  if (state.stair === 'ramp') {
    const loop = stair.tunnels[state.tunnel], laps = state.laps, key = state.tunnel + ':' + laps;
    if (!stair.ramps.has(key)) {
      const R = A.ribbon(loop, laps, laps, 1), c = loop.corners.map(([a, p]) => A.at(a, p)), mid = [0, 1, 2].map((j) => c.reduce((m, q) => m + q[j], 0) / c.length);
      let ax = [0, 0, 0];                                               // the tunnel's axis: across the loop
      for (let i = 0; i < c.length; i++) { const u = c[i].map((q, j) => q - mid[j]), v = c[(i + 1) % c.length].map((q, j) => q - mid[j]); ax = [ax[0] + u[1] * v[2] - u[2] * v[1], ax[1] + u[2] * v[0] - u[0] * v[2], ax[2] + u[0] * v[1] - u[1] * v[0]]; }
      const al = Math.hypot(...ax); ax = ax.map((q) => q / al);
      let e1 = Math.abs(ax[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]; const d = e1[0] * ax[0] + e1[1] * ax[1] + e1[2] * ax[2]; e1 = e1.map((q, j) => q - d * ax[j]); const el = Math.hypot(...e1); e1 = e1.map((q) => q / el);
      const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
      const o = R.pts[0], flat = R.pts.map((q) => { const v = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; return [v[0] * e1[0] + v[1] * e1[1] + v[2] * e1[2], v[0] * ax[0] + v[1] * ax[1] + v[2] * ax[2], v[0] * e2[0] + v[1] * e2[1] + v[2] * e2[2]]; });
      stair.ramps.set(key, { R, flat, lo: Math.min(...R.h), hi: Math.max(...R.h) });
    }
    const { R, flat, lo, hi } = stair.ramps.get(key), k = state.lift, col = R.h.map((h) => wColour(2 * (h - lo) / (hi - lo) - 1));
    const up = (v) => [flat[v][0], flat[v][1] + k * R.h[v], flat[v][2]];
    for (const t of R.tris) tris.push({ p: t.map(up), c: t.map((v) => col[v]) });
    for (let i = 1; i < R.path.length; i++) tube(tris, up(R.path[i - 1]), up(R.path[i]), 0.035, RED);       // the walk itself
    const steps = R.rise.map(Math.abs), climbs = loop.trace < 2, big = Math.max(...steps), small = Math.min(...steps);
    setVerdict(`${fmt(tris.length)} triangles · one collar, ${2 * laps} laps · ${climbs ? 'climbs for ever' : 'settles between two heights'}`, 'good');
    $('stairLegend').innerHTML = swatch([['#3b7ea1', 'lowest lap'], ['#c9c4c0', ''], ['#d98c3f', 'highest lap']]);
    $('fourNote').innerHTML = `<strong>Walk round one tunnel of the floor plan and you do not come back to where you started.</strong> You come back over the same triangles on another storey, a little further along the fourth direction. Here the collar of triangles round one tunnel is cut out of the endless sheet and followed for ${2 * laps} laps. ` +
      (k ? `The picture adds each corner's height in the fourth direction, times ${k}, along the tunnel, so the laps come apart like a coiled spring. ` : `With no lift every lap lies almost on the last in the picture: they differ in the fourth direction and hardly at all in the other three. Raise <em>lift</em>. `) +
      (climbs ? `Round this tunnel the ribbon climbs for ever. From one lap to the next the walk's first corner moves between ${small.toFixed(4)} and ${big.toFixed(4)} along the fourth direction, on triangles of side 1.`
        : `Round this tunnel the steps shrink lap after lap in both directions, in the end by a fixed ratio: from one lap to the next the walk's first corner moves at most ${big.toFixed(3)} along the fourth direction and, in the laps shown, at least ${sci(small)}. The ribbon winds for ever between two heights and reaches neither. No lap lands on another, and yet the laps come as close together as you like. The ${2 * laps} shown span ${(hi - lo).toFixed(2)}.`) +
      ` The whole sheet is this at every tunnel at once. Edges of this ribbon are within ${sci(ribbonOff(R))} of length 1.` + SAFE;
    return { tris, look: [2.1, 0.1], back: [0.2, 0.18, 0.22, 0.3] };
  }
  const n = state.layersS, nt = S.triangles[n - 1], cp = A.copies[n - 1], most = A.most[n - 1];
  for (let i = 0; i < nt; i++) {
    const t = [S.T[3 * i], S.T[3 * i + 1], S.T[3 * i + 2]];
    tris.push({ p: t.map((v) => [S.base[v * 4], S.base[v * 4 + 1], S.base[v * 4 + 2]]), c: t.map((v) => copyColour(cp[S.groupOf[v]], Math.max(most, 8))) });
  }
  setVerdict(`${fmt(nt)} triangles · ${n} layer${n > 1 ? 's' : ''} · up to ${most} storey${most > 1 ? 's' : ''} over one place · every edge within ${sci(A.off[n - 1])} of 1`, 'good');
  $('stairLegend').innerHTML = swatch([['#ece4d8', '1 storey here'], ['#e3b77c', ''], ['#d98c3f', ''], ['#a8502b', ''], ['#5e2418', 'the most']]);
  $('fourNote').innerHTML = `<strong>The sheet that never rejoins, ${n} layer${n > 1 ? 's' : ''} out from one corner.</strong> Each corner is drawn at its place on the floor plan; the real corner is within 0.10 of that, plus its height in the fourth direction. As the layers are added the sheet runs out through the tunnels and comes back over ground it has already covered, on a new storey each time. Colour counts the storeys: at ${n} layer${n > 1 ? 's' : ''} the most over one place is ${most}. They are apart only in the fourth direction, and all of them fit in a slab ${stairThick(A, n).toFixed(2)} thick. The edge lengths in the line above are measured here from the real corners. <a href="circle/">The same sheet with four-dimensional tools</a>: slice it, turn it in w, and turn the circle of start angles.` + SAFE;
  return { tris, look: [0.62, 0.42], back: [0.2, 0.18, 0.22, 0.2] };
}
// a thin three-sided rod from a to b
function tube(tris, a, b, r, c) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, t = d.map((q) => q / l);
  let u = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = u.map((q, j) => q - k * t[j]); const ul = Math.hypot(...u); u = u.map((q) => q / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const ring = (p) => [0, 1, 2].map((i) => { const an = 2 * Math.PI * i / 3; return p.map((q, j) => q + r * (Math.cos(an) * u[j] + Math.sin(an) * v[j])); });
  const A = ring(a), B = ring(b);
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; tris.push({ p: [A[i], A[j], B[i]], c, rod: true }, { p: [A[j], B[j], B[i]], c, rod: true }); }
}
function ribbonOff(R) {
  let off = 0;
  for (const t of R.tris) for (let j = 0; j < 3; j++) { const a = R.pts[t[j]], b = R.pts[t[(j + 1) % 3]]; off = Math.max(off, Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]) - 1)); }
  return off;
}
function stairThick(A, n) { let lo = Infinity, hi = -Infinity; for (let v = 0; v < A.S.corners[n - 1]; v++) { const w = A.x[v * 4 + 3]; if (w < lo) lo = w; if (w > hi) hi = w; } return hi - lo; }
function fourScene() {
  const mode = state.four, lat = mode === 'sheet', st = mode === 'stair';
  $('k-layers4').hidden = !lat; $('k-turn').hidden = !lat; $('tTumble').hidden = !lat; $('fourLegend').hidden = !lat;
  $('stairModes').hidden = !st; $('stairLegend').hidden = !st;
  if (!st) for (const id of ['k-layersS', 'k-blockS', 'k-tunnel', 'k-laps', 'k-lift']) $(id).hidden = true;
  if (st) return stairScene();
  if (!lat) return knotScene(mode === 'knot7' ? 7 : 6);
  disk5 = disk5 || L.disk(5);
  const phi = state.turn * Math.PI / 180, tris = [];
  for (const t of disk5.tris) {
    if (Math.max(...t.map((v) => disk5.ring[v])) > state.layers4) continue;
    tris.push({ p: t.map((v) => shadow(D.D4_DISK_5[v], phi)), c: t.map((v) => wColour(D.D4_DISK_5[v][3])) });
  }
  setVerdict(`${fmt(tris.length)} triangles · ${state.layers4} layer${state.layers4 > 1 ? 's' : ''} · shadow of a 4D sheet`, state.layers4 === 5 ? 'good' : '');
  $('fourNote').innerHTML = `The lattice game one dimension up. In 3D the sheet that never rejoins stops at four layers; in 4D it reaches a fifth. Every corner is a point with four whole-number coordinates. The fourth, w, takes only the values −1, 0 and 1 here, and is shown as colour. You are looking at a shadow, which squashes triangles and lets them pass through each other. In four dimensions they are all equilateral and none touches another except along a shared edge or corner. Turn the slider and the same sheet casts a different shadow.`;
  return { tris };
}
let fourDone = false;
function fourTable() {
  if (fourDone) return; fourDone = true;
  setTimeout(() => {
    const need = L.cumulative(L.ringSizes(10)), most = (dim) => { const b = L.latticeBall(dim, 10); let n = 0; while (n < 10 && need[n + 1] <= b[n + 1]) n++; return n; };
    const s3 = L.stars(3), s4 = L.stars(4);
    const a3 = L.layDisk(3, D.FCC_DISK_4, 4).audit(), a4 = L.layDisk(4, D.D4_DISK_5, 5).audit();
    const okA = (a) => a.notEquilateral === 0 && a.edgesOverfull === 0 && a.wrongVertices === 0;
    const rows = [
      ['steps from a lattice point', L.neighbours(3).length, L.neighbours(4).length],
      ['ways to set seven round a point', `${fmt(s3.length)} in ${new Set(s3.map(L.starShape)).size} shapes`, `${fmt(s4.length)} in ${new Set(s4.map(L.starShape)).size} shapes`],
      ['layers that counting allows', most(3), most(4)],
      ['layers built', `4 <span class="${okA(a3) ? 'good' : 'bad'}">${okA(a3) ? '✓' : '✗'}</span> ${fmt(a3.triangles)} tri.`, `5 <span class="${okA(a4) ? 'good' : 'bad'}">${okA(a4) ? '✓' : '✗'}</span> ${fmt(a4.triangles)} tri.`],
      ['neighbours behind the outermost corner', '6 of 12: too few', '12 of 24: enough'],
      ['finite closed surface on the lattice', 'impossible', 'not ruled out'],
      ['closed sheet, 24 corners: unknowns − equations', String(L.freedom(24, 3)).replace('-', '−'), '+' + L.freedom(24, 4)],
      ['a knotted corner', 'impossible', 'from six triangles up'],
    ];
    $('fourTable').innerHTML = '<thead><tr><th></th><th>3D</th><th>4D</th></tr></thead><tbody>' + rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('') + '</tbody>';
  }, 60);
}

// =================================================================== scene ==
function setVerdict(text, cls) { const v = $('verdict'); v.textContent = text; v.className = 'verdict' + (cls ? ' ' + cls : ''); }
function rebuild() {
  if (state.tab === 'ends') {
    const s = endsScene(); scene = s;
    const lat = state.end === 'lattice' || state.end === 'free';
    $('k-theta').hidden = lat; $('tDodge').hidden = lat;
    $('shownLabel').textContent = lat ? 'layers' : 'laid';
    const sl = $('shown'); sl.max = s.max; sl.value = s.shown; $('shownv').textContent = lat ? s.shown : `${s.shown} of ${s.max}`;
    $('thetav').textContent = state.theta + '°';
    drawChart();
  } else if (state.tab === 'forever') {
    scene = foreverScene();
    $('sizev').textContent = ['1 unit', '27 units', '125 units'][state.size];
  } else if (state.tab === 'mason') {
    scene = masonScene();
    $('seedv').textContent = state.seed; $('speedv').textContent = Math.round(Math.pow(10, state.speed)) + '/s';
  } else if (state.tab === 'four') {
    scene = fourScene(); fourTable();
    $('layers4v').textContent = state.layers4; $('turnv').textContent = Math.round(state.turn) + '°';
    $('layersSv').textContent = state.layersS; $('blockSv').textContent = ['small', 'middle', 'large'][state.blockS]; $('tunnelv').textContent = (state.tunnel + 1) + ' of 6';
    $('lapsv').textContent = 2 * state.laps; $('liftv').textContent = state.lift ? '×' + state.lift : 'none';
  }
  upload();
}

// ================================================================ renderer ==
const canvas = $('gl');
const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
let prog, loc, triBuf, lineBuf, triCount = 0, lineCount = 0;
const cam = { yaw: 0.6, pitch: 0.35, zoom: 1, centre: [0, 0, 0], radius: 2, tc: [0, 0, 0], tr: 2 };
const VERT = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor;
uniform mat4 uMVP; uniform mat3 uN; uniform mat4 uMV;
varying vec3 vN; varying vec3 vC; varying float vZ;
void main() { vN = uN * aNormal; vC = aColor; vec4 e = uMV * vec4(aPos, 1.0); vZ = -e.z; gl_Position = uMVP * vec4(aPos, 1.0); }`;
const FRAG = `
precision mediump float;
varying vec3 vN; varying vec3 vC; varying float vZ;
uniform float uFlat; uniform vec3 uBg; uniform vec2 uFog; uniform vec3 uLine; uniform vec4 uBack;
void main() {
  vec3 n = normalize(vN);
  float d = abs(dot(n, normalize(vec3(0.35, 0.6, 0.72))));
  vec3 face = gl_FrontFacing ? vC : mix(vC, uBack.rgb, uBack.a);       // a scene may give the far side of the sheet its own colour
  vec3 c = uFlat > 0.5 ? uLine : face * (0.56 + 0.5 * d);
  float fog = clamp((vZ - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
  gl_FragColor = vec4(mix(c, uBg, fog * 0.6), 1.0);
}`;
function initGL() {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  loc = {}; for (const a of ['aPos', 'aNormal', 'aColor']) loc[a] = gl.getAttribLocation(prog, a);
  for (const u of ['uMVP', 'uN', 'uMV', 'uFlat', 'uBg', 'uFog', 'uLine', 'uBack']) loc[u] = gl.getUniformLocation(prog, u);
  triBuf = gl.createBuffer(); lineBuf = gl.createBuffer();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
}
function upload() {
  const T = scene.tris, n = T.length;
  const tri = new Float32Array(n * 27), line = new Float32Array(n * 18);
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const [a, b, c] = T[i].p, col = T[i].c, per = Array.isArray(col[0]);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    for (let k = 0; k < 3; k++) {
      const p = T[i].p[k], q = T[i].rod ? p : T[i].p[(k + 1) % 3], cc = per ? col[k] : col, o = i * 27 + k * 9;     // a rod gets no outline
      tri[o] = p[0]; tri[o + 1] = p[1]; tri[o + 2] = p[2]; tri[o + 3] = nx; tri[o + 4] = ny; tri[o + 5] = nz; tri[o + 6] = cc[0]; tri[o + 7] = cc[1]; tri[o + 8] = cc[2];
      const l = i * 18 + k * 6; line[l] = p[0]; line[l + 1] = p[1]; line[l + 2] = p[2]; line[l + 3] = q[0]; line[l + 4] = q[1]; line[l + 5] = q[2];
      for (let j = 0; j < 3; j++) { if (p[j] < lo[j]) lo[j] = p[j]; if (p[j] > hi[j]) hi[j] = p[j]; }
    }
  }
  if (n) { cam.tc = lo.map((x, j) => (x + hi[j]) / 2); cam.tr = Math.max(1.2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2); }
  if (refit) {
    cam.centre = cam.tc.slice(); cam.radius = cam.tr; refit = false;
    if (scene.look) { cam.yaw = scene.look[0]; cam.pitch = scene.look[1]; }
    if (scene.focus) {                 // turn the collision toward the viewer, a little off square
      const d = scene.focus.map((x, j) => x - cam.centre[j]), h = Math.hypot(d[0], d[2]);
      if (h + Math.abs(d[1]) > 1e-6) { cam.yaw = Math.atan2(-d[0], d[2]) + 0.3; cam.pitch = Math.max(-1.3, Math.min(1.3, Math.atan2(d[1], h) + 0.2)); idle = -2.5; }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, triBuf); gl.bufferData(gl.ARRAY_BUFFER, tri, gl.DYNAMIC_DRAW); triCount = n * 3;
  gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, line, gl.DYNAMIC_DRAW); lineCount = n * 6;
}
const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
function draw() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  const bg = hex(css('--stage')); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (!triCount) return;
  const aspect = w / h, fov = 0.6, fit = Math.min(1, aspect);
  const dist = cam.radius / Math.sin(fov / 2) / fit * 1.02 / cam.zoom;
  const near = Math.max(0.05, dist - cam.radius * 1.6), far = dist + cam.radius * 1.6, f = 1 / Math.tan(fov / 2);
  const P = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  // view rotation Rx(pitch)·Ry(yaw), as columns: where x, y and z go
  const R = [cy, sy * sp, -sy * cp, 0, cp, sp, sy, -cy * sp, cy * cp];
  const c = cam.centre, t = [-(R[0] * c[0] + R[3] * c[1] + R[6] * c[2]), -(R[1] * c[0] + R[4] * c[1] + R[7] * c[2]), -(R[2] * c[0] + R[5] * c[1] + R[8] * c[2]) - dist];
  const MV = new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, t[0], t[1], t[2], 1]);
  gl.uniformMatrix4fv(loc.uMVP, false, mul4(P, MV)); gl.uniformMatrix4fv(loc.uMV, false, MV); gl.uniformMatrix3fv(loc.uN, false, new Float32Array(R));
  gl.uniform3f(loc.uBg, bg[0], bg[1], bg[2]); gl.uniform2f(loc.uFog, dist - cam.radius * 0.2, dist + cam.radius * 1.3);
  gl.bindBuffer(gl.ARRAY_BUFFER, triBuf);
  gl.enableVertexAttribArray(loc.aPos); gl.enableVertexAttribArray(loc.aNormal); gl.enableVertexAttribArray(loc.aColor);
  gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(loc.aNormal, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(loc.aColor, 3, gl.FLOAT, false, 36, 24);
  const back = scene.back || [0, 0, 0, 0]; gl.uniform4f(loc.uBack, back[0], back[1], back[2], back[3]);
  gl.uniform1f(loc.uFlat, 0); gl.drawArrays(gl.TRIANGLES, 0, triCount);
  if (state.edges && !scene.noEdges) {
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.disableVertexAttribArray(loc.aNormal); gl.disableVertexAttribArray(loc.aColor);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 12, 0); gl.vertexAttrib3f(loc.aNormal, 0, 0, 1); gl.vertexAttrib3f(loc.aColor, 0, 0, 0);
    gl.uniform1f(loc.uFlat, 1); gl.uniform3f(loc.uLine, 0.09, 0.08, 0.09); gl.drawArrays(gl.LINES, 0, lineCount);
  }
}
let last = 0, idle = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  if (state.tab === 'mason') masonTick(dt);
  if (state.tab === 'four' && state.four === 'sheet' && state.tumble) { state.turn = (state.turn + dt * 14) % 180; $('turn').value = Math.round(state.turn); dirty = true; }
  if (dirty) { dirty = false; rebuild(); }
  for (let j = 0; j < 3; j++) cam.centre[j] += (cam.tc[j] - cam.centre[j]) * Math.min(1, dt * 4);
  cam.radius += (cam.tr - cam.radius) * Math.min(1, dt * 4);
  if (state.spin && idle > 1.5) cam.yaw += dt * 0.22;
  idle += dt;
  draw();
  requestAnimationFrame(frame);
}

// ================================================================ controls ==
function modeButtons(id, key, after) {
  const box = $(id);
  const paint = () => { for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.mode === state[key]); };
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state[key] = b.dataset.mode; paint(); after && after(); refit = true; dirty = true; saveHash(); });
  paint(); return paint;
}
const paints = [
  modeButtons('endModes', 'end', () => { state.shown = Infinity; }),
  modeButtons('foreverModes', 'forever'),
  modeButtons('masonModes', 'brain', () => { state.playing = true; newMason(); }),
  modeButtons('fourModes', 'four'),
  modeButtons('stairModes', 'stair'),
];
const slider = (id, fn) => $(id).addEventListener('input', (e) => { fn(+e.target.value); dirty = true; });
slider('theta', (v) => { state.theta = v; state.shown = Infinity; refit = true; saveHash(); });
slider('shown', (v) => { state.shown = v; });
slider('size', (v) => { state.size = v; refit = true; });
slider('seed', (v) => { state.seed = v; state.playing = true; newMason(); saveHash(); });
slider('speed', (v) => { state.speed = v; });
slider('layers4', (v) => { state.layers4 = v; });
slider('layersS', (v) => { state.layersS = v; saveHash(); });
slider('blockS', (v) => { state.blockS = v; refit = true; });
slider('tunnel', (v) => { state.tunnel = v; refit = true; saveHash(); });
slider('laps', (v) => { state.laps = v; saveHash(); });
slider('lift', (v) => { state.lift = v; saveHash(); });
slider('turn', (v) => { state.turn = v; state.tumble = false; $('tTumble').setAttribute('aria-pressed', false); });
const toggle = (id, key, after) => $(id).addEventListener('click', () => { state[key] = !state[key]; $(id).setAttribute('aria-pressed', state[key]); after && after(); dirty = true; });
toggle('tDodge', 'dodge', () => { state.shown = Infinity; refit = true; });
toggle('tEdges', 'edges'); toggle('tSpin', 'spin'); toggle('tTumble', 'tumble');
$('tHome').addEventListener('click', () => { cam.yaw = 0.6; cam.pitch = 0.35; cam.zoom = 1; refit = true; dirty = true; });
$('mPlay').addEventListener('click', () => { state.playing = !state.playing; dirty = true; });
$('mStep').addEventListener('click', () => { state.playing = false; if (mason) mason.step(); dirty = true; });
$('mAgain').addEventListener('click', () => { state.playing = true; newMason(); });
$('chart').addEventListener('pointerdown', (e) => {
  const r = $('chart').getBoundingClientRect(), d = Math.max(10, Math.min(80, 10 + Math.floor((e.clientX - r.left) / r.width * 71)));
  state.theta = d; $('theta').value = d; state.shown = Infinity; refit = true; dirty = true; saveHash();
});
function showTab(name) {
  state.tab = name;
  for (const t of document.querySelectorAll('.tab')) t.classList.toggle('active', t.dataset.pane === name);
  for (const p of document.querySelectorAll('.pane')) p.classList.toggle('active', p.id === 'pane-' + name);
  if (name === 'mason' && !mason && !masonThinking) newMason();
  if (name !== 'about') { refit = true; dirty = true; }
  saveHash();
}
document.querySelector('nav.tabs').addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) showTab(t.dataset.pane); });

// orbit: one finger turns, two pinch
const pts = new Map(); let pinch = 0;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); idle = 0; $('hint').classList.add('gone'); });
canvas.addEventListener('pointermove', (e) => {
  if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); idle = 0;
  if (pts.size === 1) { cam.yaw += (e.clientX - prev[0]) * 0.008; cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch + (e.clientY - prev[1]) * 0.008)); }
  else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.zoom = Math.max(0.3, Math.min(12, cam.zoom * d / pinch)); pinch = d; }
});
const up = (e) => { pts.delete(e.pointerId); pinch = 0; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.zoom = Math.max(0.3, Math.min(12, cam.zoom * Math.exp(-e.deltaY * 0.0012))); idle = 0; }, { passive: false });

// #t=<tab>&m=<mode>&s=<seed>&a=<angle>, and for the staircase &v=<view> with &n=<layers> or &k=<tunnel>&c=<laps>&l=<lift>
function saveHash() {
  const mode = { ends: state.end, forever: state.forever, mason: state.brain, four: state.four }[state.tab];
  try { history.replaceState(null, '', '#t=' + state.tab + (mode ? '&m=' + mode : '') + (state.tab === 'mason' ? '&s=' + state.seed : '') + (state.tab === 'ends' && state.end !== 'lattice' && state.end !== 'free' ? '&a=' + state.theta : '') + (state.tab === 'four' && state.four === 'stair' ? '&v=' + state.stair + (state.stair === 'sheet' ? '&n=' + state.layersS : state.stair === 'ramp' ? '&k=' + (state.tunnel + 1) + '&c=' + state.laps + '&l=' + state.lift : '') : '')); } catch (e) { /* an embedding frame may refuse; the page works without the permalink */ }
}
function loadHash() {
  const q = new URLSearchParams(location.hash.slice(1)), t = q.get('t'), m = q.get('m');
  if (!['ends', 'forever', 'mason', 'four', 'about'].includes(t)) return;
  if (t === 'ends' && m in { zigzag: 1, twos: 1, cup: 1, lattice: 1, free: 1 }) state.end = m;
  if (t === 'forever' && m in { icosa: 1, plain: 1, mixed: 1 }) state.forever = m;
  if (t === 'mason' && m in BRAINS) state.brain = m;
  if (t === 'four' && m in { stair: 1, sheet: 1, knot7: 1, knot6: 1 }) state.four = m;
  const set = (key, id, lo, hi) => { const v = q.get(key); if (v !== null && +v >= lo && +v <= hi) { state[id] = Math.round(+v); $(id).value = state[id]; } };
  if (q.get('v') in { plan: 1, ramp: 1, sheet: 1 }) state.stair = q.get('v');
  set('n', 'layersS', 1, 8); set('l', 'lift', 0, 40); set('c', 'laps', 1, 12);
  if (+q.get('k') >= 1 && +q.get('k') <= 6) { state.tunnel = Math.round(+q.get('k')) - 1; $('tunnel').value = state.tunnel; }
  const s = +q.get('s'); if (s >= 1 && s <= 60) { state.seed = Math.round(s); $('seed').value = state.seed; }
  const a = +q.get('a'); if (a >= 10 && a <= 80) { state.theta = Math.round(a); $('theta').value = state.theta; }
  paints.forEach((p) => p());
  showTab(t);
}

// The page is served from more than one host. The way back is the host's own front page.
if (location.hostname.startsWith('proofs.')) { const c = document.querySelector('.crumb'); if (c) { c.href = '/'; c.textContent = '← proofs'; } }

if (!gl) {
  canvas.insertAdjacentHTML('afterend', '<div class="nogl">This page draws with WebGL, which this browser has turned off. The text in the tabs still says what was found.</div>');
} else {
  initGL(); loadHash();
  window.__seven = { state, cam, get scene() { return scene; }, get mason() { return mason; } };
  requestAnimationFrame(frame);
}
