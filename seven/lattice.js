// seven/lattice.js — seven triangles at every vertex, on a lattice.
//
// The lattice is D_n: integer points with an even coordinate sum, each joined to the points two
// unit steps away ((±1,±1,0,…) and its permutations). In three dimensions that is the face-centred
// cubic lattice (12 neighbours); in four it is D4 (24 neighbours). Every edge has the same length
// √2, three mutually adjacent points are an equilateral triangle, and every such triangle is a
// face of the lattice's honeycomb (tetrahedra and octahedra in 3D, 16-cells in 4D). Two faces of a
// honeycomb meet only in a shared corner or edge, so a set of lattice triangles cannot
// interpenetrate: the only ways to go wrong are combinatorial, and every check here is integer.
//
// A SHEET is a set of lattice triangles in which every lattice edge carries at most two triangles
// and the triangles at each vertex form open fans (an unfinished vertex) or one closed ring of
// exactly seven (a finished one). The page and the selftest import this same file.

export const Q = 7;

export function neighbours(dim) {
  const out = [];
  for (let i = 0; i < dim; i++) for (let j = i + 1; j < dim; j++)
    for (const a of [1, -1]) for (const b of [1, -1]) {
      const v = new Array(dim).fill(0); v[i] = a; v[j] = b; out.push(v);
    }
  return out;
}

export const key = (p) => p.join(',');
export const unkey = (k) => k.split(',').map(Number);

// {3,7}: how many vertices lie exactly r steps from a chosen vertex. 1, 7, 21, 56, 147, 385, …
// Each ring is 7·F(2r) (F the Fibonacci numbers), so s(r) = 3·s(r−1) − s(r−2): growth 2.618 a ring.
export function ringSizes(n) {
  const s = [1, 7, 21];
  for (let r = 3; r <= n; r++) s.push(3 * s[r - 1] - s[r - 2]);
  return s.slice(0, n + 1);
}
export const cumulative = (a) => { let t = 0; return a.map((x) => (t += x)); };

// How many lattice points lie within r steps of a point: the room there is.
export function latticeBall(dim, n) {
  const NB = neighbours(dim), o = new Array(dim).fill(0);
  const seen = new Set([key(o)]); let frontier = [o]; const totals = [1];
  for (let r = 1; r <= n; r++) {
    const next = [];
    for (const p of frontier) for (const d of NB) {
      const q = p.map((x, i) => x + d[i]), k = key(q);
      if (!seen.has(k)) { seen.add(k); next.push(q); }
    }
    frontier = next; totals.push(seen.size);
  }
  return totals;
}

// The abstract {3,q} disk: a vertex and n complete rings of triangles round it. Vertices are
// numbered outward; ring[v] is the distance from vertex 0. Vertices at distance < n are finished.
export function disk(n, q = Q) {
  const tris = [], ring = [0];
  let V = 1, b = [];
  for (let i = 0; i < q; i++) { b.push(V); ring[V++] = 1; }
  const deg = new Map();
  const bump = (v) => deg.set(v, (deg.get(v) || 0) + 1);
  const push = (a, c, d) => { tris.push([a, c, d]); bump(a); bump(c); bump(d); };
  for (let i = 0; i < q; i++) push(0, b[i], b[(i + 1) % q]);
  for (let r = 2; r <= n; r++) {
    const m = b.length, apex = [], nb = [];
    for (let i = 0; i < m; i++) { apex.push(V); ring[V++] = r; }
    for (let i = 0; i < m; i++) push(b[i], apex[i], b[(i + 1) % m]);
    for (let i = 0; i < m; i++) {
      const v = b[i], chain = [apex[(i - 1 + m) % m]];
      for (let k = q - deg.get(v) - 1; k > 0; k--) { chain.push(V); ring[V++] = r; }
      chain.push(apex[i]);
      for (let k = 0; k + 1 < chain.length; k++) push(v, chain[k], chain[k + 1]);
      for (let k = 0; k + 1 < chain.length; k++) nb.push(chain[k]);
    }
    b = nb;
  }
  return { V, tris, ring };
}

// ── the sheet ────────────────────────────────────────────────────────────────────────────────
// `period` (optional, one even number ≥ 4 per axis) wraps the lattice into a torus. A sheet that
// closes up on the torus unrolls to a surface that repeats forever in space.

export class Sheet {
  constructor(dim, period = null) {
    this.dim = dim; this.NB = neighbours(dim); this.period = period;
    this.verts = new Map();      // key → { p, link: Map(neighbour key → [neighbour keys] (≤ 2)), n, born }
    this.tris = new Map();       // "k1|k2|k3" (sorted) → [p, q, r]
    this.order = [];             // triangle keys in the order laid
    this.clock = 0;
  }
  norm(p) { const P = this.period; return P ? p.map((x, i) => ((x % P[i]) + P[i]) % P[i]) : p; }
  step(p, d) { return this.norm(p.map((x, i) => x + d[i])); }
  diff(p, q) {                    // p − q, taken the short way round on a torus
    const P = this.period;
    return p.map((x, i) => { let d = x - q[i]; if (P) { d = ((d % P[i]) + P[i]) % P[i]; if (d > P[i] / 2) d -= P[i]; } return d; });
  }
  adjacent(p, q) { let s = 0; for (const x of this.diff(p, q)) s += x * x; return s === 2; }
  triKey(a, b, c) { return [key(this.norm(a)), key(this.norm(b)), key(this.norm(c))].sort().join('|'); }
  has(a, b, c) { return this.tris.has(this.triKey(a, b, c)); }
  vert(p) { return this.verts.get(key(this.norm(p))); }
  count(p) { const v = this.vert(p); return v ? v.n : 0; }

  // Would adding the link edge x–y at vertex v keep v legal? Legal: every neighbour in the link
  // has at most two triangles on its edge, no ring closes early, a ring that closes has exactly
  // seven triangles, and what is left to lay is enough to join the fans that remain.
  linkOk(v, xk, yk) {
    if (!v) return true;
    const lx = v.link.get(xk), ly = v.link.get(yk);
    if ((lx && lx.length >= 2) || (ly && ly.length >= 2)) return false;
    if (v.n >= Q) return false;
    let ends = 0; for (const l of v.link.values()) if (l.length === 1) ends++;
    let fans = ends / 2;
    if (lx && ly) {
      let prev = null, cur = xk, steps = 0;
      for (;;) {
        const nxt = v.link.get(cur).find((k) => k !== prev);
        if (nxt === undefined) break;
        prev = cur; cur = nxt; steps++;
        if (cur === yk) return v.n + 1 === Q && steps === Q - 1;     // closing the ring: only as the seventh
      }
      fans -= 1;                                                      // two fans become one
    } else if (!lx && !ly) fans += 1;                                 // a new fan, apart from the others
    return v.n + 1 + fans <= Q;                                       // each gap still needs a triangle
  }
  canLay(a, b, c) {
    a = this.norm(a); b = this.norm(b); c = this.norm(c);
    if (!this.adjacent(a, b) || !this.adjacent(b, c) || !this.adjacent(a, c)) return false;
    const ak = key(a), bk = key(b), ck = key(c);
    if (this.tris.has([ak, bk, ck].sort().join('|'))) return false;
    return this.linkOk(this.verts.get(ak), bk, ck) && this.linkOk(this.verts.get(bk), ak, ck) && this.linkOk(this.verts.get(ck), ak, bk);
  }
  lay(a, b, c) {
    const ps = [this.norm(a), this.norm(b), this.norm(c)], ks = ps.map(key);
    for (let i = 0; i < 3; i++) {
      let v = this.verts.get(ks[i]);
      if (!v) { v = { p: ps[i], link: new Map(), n: 0, born: this.clock }; this.verts.set(ks[i], v); }
      const x = ks[(i + 1) % 3], y = ks[(i + 2) % 3];
      if (!v.link.has(x)) v.link.set(x, []);
      if (!v.link.has(y)) v.link.set(y, []);
      v.link.get(x).push(y); v.link.get(y).push(x); v.n++;
    }
    const tk = ks.slice().sort().join('|');
    this.tris.set(tk, ps); this.order.push(tk); this.clock++;
    return tk;
  }
  unlay(tk) {
    const ps = this.tris.get(tk), ks = ps.map(key);
    for (let i = 0; i < 3; i++) {
      const v = this.verts.get(ks[i]), x = ks[(i + 1) % 3], y = ks[(i + 2) % 3];
      const lx = v.link.get(x); lx.splice(lx.indexOf(y), 1); if (!lx.length) v.link.delete(x);
      const ly = v.link.get(y); ly.splice(ly.indexOf(x), 1); if (!ly.length) v.link.delete(y);
      if (--v.n === 0) this.verts.delete(ks[i]);
    }
    this.tris.delete(tk);
    this.order.splice(this.order.lastIndexOf(tk), 1);
  }

  // Every way to finish the vertex at p. Each is a list of triangles [p, x, y] that, added to
  // what is there, makes the link one ring of seven. `fresh` forbids touching any lattice point
  // that already belongs to the sheet but is not yet joined to p: the never-rejoin rule.
  // `allow(p, x, y)` can restrict which triangles may be used.
  completions(p, { fresh = false, limit = 64, allow = null } = {}) {
    p = this.norm(p);
    const v = this.verts.get(key(p)); if (!v || v.n === 0 || v.n >= Q) return [];
    const out = [], laid = [], self = this;
    const farEnd = (startK) => { let prev = null, cur = startK; for (;;) { const nxt = v.link.get(cur).find((k) => k !== prev); if (nxt === undefined) return cur; prev = cur; cur = nxt; } };
    let start = null; for (const [k, l] of v.link) if (l.length === 1) { start = k; break; }
    if (start === null) return [];
    const go = (curK, left) => {
      const cur = unkey(curK);
      for (const d of self.NB) {
        if (out.length >= limit) return;
        const q = self.step(p, d), qk = key(q);
        if (qk === curK || !self.adjacent(q, cur)) continue;
        if (fresh && self.verts.has(qk) && !v.link.has(qk)) continue;
        if (allow && !allow(p, cur, q)) continue;
        if (!self.canLay(p, cur, q)) continue;
        const tk = self.lay(p, cur, q); laid.push([p, cur, q]);
        if (left === 1) { if (v.n === Q) out.push(laid.map((t) => t.slice())); }
        else if (v.n < Q) go(v.link.get(qk).length === 1 ? qk : farEnd(qk), left - 1);
        self.unlay(tk); laid.pop();
      }
    };
    go(start, Q - v.n);
    return out;
  }

  // The seven neighbours of a finished vertex, in order round it (null if it is not finished).
  ringOf(p) {
    const v = this.vert(p); if (!v || v.n !== Q || v.link.size !== Q) return null;
    const start = v.link.keys().next().value, out = [start]; let prev = null, cur = start;
    for (let i = 1; i < Q; i++) { const nxt = v.link.get(cur).find((k) => k !== prev); if (nxt === undefined) return null; prev = cur; cur = nxt; out.push(cur); }
    if (!v.link.get(cur).includes(start) || new Set(out).size !== Q) return null;
    return out.map(unkey);
  }
  // The SHAPE of a finished vertex: for each of its seven edges, how the two triangles on that
  // edge are folded, read off as the squared distance between their far corners in lattice units.
  // 2 is the fold of a regular tetrahedron (70.53° between the faces), 4 of an octahedron
  // (109.47°), 6 is flat. Written as the smallest rotation or reflection of the seven digits.
  shape(p) {
    const r = this.ringOf(p); if (!r) return null;
    const seq = r.map((_, i) => this.diff(r[(i + Q - 1) % Q], r[(i + 1) % Q]).reduce((a, x) => a + x * x, 0));
    let best = null;
    for (let k = 0; k < Q; k++) for (const rev of [0, 1]) {
      let t = ''; for (let i = 0; i < Q; i++) t += seq[(k + (rev ? -i : i) + 2 * Q) % Q];
      if (best === null || t < best) best = t;
    }
    return best;
  }
  unfinished() { const out = []; for (const v of this.verts.values()) if (v.n < Q) out.push(v); return out.sort((a, b) => a.born - b.born); }
  stats() {
    let done = 0; for (const v of this.verts.values()) if (v.n === Q) done++;
    return { triangles: this.tris.size, vertices: this.verts.size, finished: done };
  }
  // Everything a sheet must be, checked from scratch (the selftest's independent verdict).
  audit() {
    const edge = new Map(), at = new Map(); let bad = 0;
    for (const ps of this.tris.values()) {
      for (let i = 0; i < 3; i++) {
        if (!this.adjacent(ps[i], ps[(i + 1) % 3])) bad++;
        const e = [key(ps[i]), key(ps[(i + 1) % 3])].sort().join('|'); edge.set(e, (edge.get(e) || 0) + 1);
        at.set(key(ps[i]), (at.get(key(ps[i])) || 0) + 1);
      }
    }
    let over = 0, open = 0; for (const n of edge.values()) { if (n > 2) over++; if (n === 1) open++; }
    let finished = 0, wrong = 0;
    for (const [k, n] of at) { if (n > Q) wrong++; if (n === Q) { if (this.ringOf(unkey(k))) finished++; else wrong++; } }
    return { triangles: this.tris.size, vertices: at.size, edges: edge.size, notEquilateral: bad, edgesOverfull: over, openEdges: open, finished, wrongVertices: wrong };
  }
}

// Lay the abstract disk of n rings at the given lattice positions (positions[v] for vertex v).
// Returns the sheet, or throws at the first triangle the lattice refuses.
export function layDisk(dim, positions, n) {
  const { tris } = disk(n), s = new Sheet(dim);
  for (const [a, b, c] of tris) {
    if (!s.canLay(positions[a], positions[b], positions[c])) throw new Error(`triangle ${a},${b},${c} does not fit`);
    s.lay(positions[a], positions[b], positions[c]);
  }
  return s;
}

// ── the mason ────────────────────────────────────────────────────────────────────────────────
//
// One agent, one triangle per tick. It stands at the oldest unfinished vertex, looks at every way
// the lattice allows that vertex to be finished, picks one, and lays its triangles one at a time.
// What it may pick is its BRAIN:
//
//   hermit    never touches a lattice point that already belongs to the sheet unless it is already
//             joined to the vertex being finished. The sheet stays a disk. On a lattice this must
//             end (ringSizes outgrows latticeBall); the mason finds out where.
//   explorer  may lay a triangle onto a vertex it meets, joining the sheet to itself. It looks one
//             move ahead: a choice that would leave a neighbour unfinishable is refused.
//   habit     lays only triangles from a rule card (a Stencil). A card that closes up on its torus
//             never blocks, so this mason provably never stops. `think()` below writes such cards.

export function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// A rule card: a set of triangles on a torus. `has` asks whether a triangle of the unwrapped
// lattice is on the card, which depends only on where it is modulo the period.
export class Stencil {
  constructor(dim, period, triangles) {
    this.dim = dim; this.period = period; this.torus = new Sheet(dim, period);
    for (const t of triangles) this.torus.lay(...t);
    this.triangles = [...this.torus.tris.values()];
  }
  has(a, b, c) { return this.torus.has(a, b, c); }
  first() {                         // a triangle of the card, as three genuinely adjacent lattice points
    const [a, b, c] = this.triangles[0], T = this.torus;
    return [a, a.map((x, i) => x + T.diff(b, a)[i]), a.map((x, i) => x + T.diff(c, a)[i])];
  }
  // A card is COMPLETE when its torus sheet has no open edge: every vertex it uses is finished.
  // Then every vertex of the unwrapped surface is finished too, and the mason can never be stuck.
  complete() { const a = this.torus.audit(); return a.openEdges === 0 && a.wrongVertices === 0 && a.edgesOverfull === 0 && a.notEquilateral === 0 && a.finished === a.vertices && a.triangles > 0; }
  // All the triangles of the unwrapped surface with a corner inside the box [lo, hi) on every axis.
  block(lo, hi) {
    const out = [], seen = new Set(), T = this.torus, P = this.period, dim = this.dim;
    const reps = (i) => { const r = []; for (let k = Math.floor((lo - P[i]) / P[i]); k * P[i] < hi; k++) r.push(k * P[i]); return r; };
    const shifts = [[]]; for (let i = 0; i < dim; i++) { const nx = []; for (const s of shifts) for (const k of reps(i)) nx.push([...s, k]); shifts.length = 0; shifts.push(...nx); }
    for (const [a, b, c] of this.triangles) for (const s of shifts) {
      const A = a.map((x, i) => x + s[i]); if (A.some((x) => x < lo || x >= hi)) continue;
      const B = A.map((x, i) => x + T.diff(b, a)[i]), C = A.map((x, i) => x + T.diff(c, a)[i]);
      const k = [key(A), key(B), key(C)].sort().join('|'); if (seen.has(k)) continue; seen.add(k); out.push([A, B, C]);
    }
    return out;
  }
}

export class Mason {
  constructor(sheet, { brain = 'explorer', seed = 1, stencil = null, lookahead = true, shapes = null } = {}) {
    this.sheet = sheet; this.brain = brain; this.rand = mulberry32(seed); this.stencil = stencil; this.lookahead = lookahead;
    this.shapes = shapes ? new Set(shapes) : null;
    this.plan = []; this.at = null; this.dead = null; this.queue = []; this.welds = 0;
    if (sheet.tris.size === 0) {
      const o = new Array(sheet.dim).fill(0), a = o.slice(), b = o.slice(); a[0] = 1; a[1] = 1; b[0] = 1; b[2] = 1;
      sheet.lay(...(stencil ? stencil.first() : [o, a, b]));
    }
  }
  options(p) {
    const s = this.sheet;
    if (this.brain === 'habit') return s.completions(p, { allow: (a, b, c) => this.stencil.has(a, b, c), limit: 4 });
    let opts = s.completions(p, { fresh: this.brain === 'hermit', limit: 200 });
    if (this.shapes) opts = opts.filter((c) => { const ks = c.map((t) => s.lay(...t)); const sh = s.shape(p); for (let i = ks.length - 1; i >= 0; i--) s.unlay(ks[i]); return this.shapes.has(sh); });
    return opts;
  }
  nextVertex() {                                   // the oldest unfinished vertex
    const s = this.sheet;
    for (;;) {
      while (this.queue.length) { const v = s.verts.get(this.queue[0]); if (v && v.n < Q) return v; this.queue.shift(); }
      const u = s.unfinished(); if (!u.length) return null;
      for (const v of u) this.queue.push(key(v.p));
    }
  }
  choose(opts) {
    const s = this.sheet;
    if (opts.length === 1 || !this.lookahead || this.brain === 'habit') return opts[Math.floor(this.rand() * opts.length)];
    let best = null, bestScore = -Infinity;
    for (const c of opts) {
      const keys = c.map((t) => s.lay(...t));
      const touched = new Map(); for (const t of c) for (const q of t) touched.set(key(q), q);
      let score = 0, ok = true;
      for (const q of touched.values()) {
        const v = s.vert(q); if (!v || v.n >= Q) continue;
        const n = s.completions(q, { fresh: this.brain === 'hermit', limit: 6 }).length;
        if (n === 0) { ok = false; break; }
        score += Math.log(n);
      }
      for (let i = keys.length - 1; i >= 0; i--) s.unlay(keys[i]);
      if (!ok) continue;
      score += this.rand() * 0.5;
      if (score > bestScore) { bestScore = score; best = c; }
    }
    return best;
  }
  // Lay one triangle. Returns it, or null once the mason has stopped (this.dead says why).
  step() {
    if (this.dead) return null;
    const s = this.sheet;
    while (!this.plan.length) {
      const v = this.nextVertex();
      if (!v) { this.dead = { why: 'closed', p: null }; return null; }
      const opts = this.options(v.p);
      const pick = opts.length ? this.choose(opts) : null;
      if (!pick) { this.dead = { why: opts.length ? 'every way to finish this vertex strands a neighbour' : 'no lattice triangle fits here', p: v.p, has: v.n }; return null; }
      this.plan = pick.slice(); this.at = v.p;
    }
    const t = this.plan.shift(), home = s.vert(this.at);
    if (t.some((q) => key(q) !== key(this.at) && s.vert(q) && !home.link.has(key(q)))) this.welds++;
    s.lay(...t);
    return t;
  }
  run(maxTriangles) { while (this.sheet.tris.size < maxTriangles && this.step()); return this.sheet.stats(); }
}

// The habit mason thinks before it builds. On a torus of the given period it finishes vertex after
// vertex, always the one with the fewest ways left, and takes back a choice that leads nowhere.
// When nothing is left unfinished, what it has is a complete rule card. Returns a Stencil or null.
export function think(dim, period, seed = 1, budget = 200000) {
  const s = new Sheet(dim, period), rand = mulberry32(seed);
  const o = new Array(dim).fill(0), a = o.slice(), b = o.slice(); a[0] = 1; a[1] = 1; b[0] = 1; b[2] = 1;
  s.lay(o, a, b);
  let spent = 0;
  const solve = () => {
    if (++spent > budget) return false;
    let best = null, bestOpts = null;
    for (const v of s.verts.values()) {
      if (v.n >= Q) continue;
      const opts = s.completions(v.p, { limit: 40 });
      if (!opts.length) return false;
      if (!bestOpts || opts.length < bestOpts.length) { best = v; bestOpts = opts; if (opts.length === 1) break; }
    }
    if (!best) return true;
    for (let i = bestOpts.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bestOpts[i], bestOpts[j]] = [bestOpts[j], bestOpts[i]]; }
    for (const c of bestOpts) {
      const keys = [];
      let ok = true;
      for (const t of c) { if (!s.canLay(...t)) { ok = false; break; } keys.push(s.lay(...t)); }
      if (ok && solve()) return true;
      for (let i = keys.length - 1; i >= 0; i--) s.unlay(keys[i]);
    }
    return false;
  };
  if (!solve()) return null;
  const card = new Stencil(dim, period, [...s.tris.values()]);
  card.thought = spent;
  return card;
}

// ── counting arguments ───────────────────────────────────────────────────────────────────────

// Every way seven triangles can sit round one lattice point: the rings of seven distinct
// neighbours in which each is one step from the next. Each ring is listed once.
export function stars(dim) {
  const NB = neighbours(dim), n = NB.length, out = [];
  const adj = NB.map((a) => NB.map((b) => a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) === 2));
  const path = [];
  const dfs = () => {
    const last = path[path.length - 1];
    if (path.length === Q) { if (adj[last][path[0]] && path[1] < path[Q - 1]) out.push(path.map((i) => NB[i])); return; }
    for (let w = path[0] + 1; w < n; w++) if (adj[last][w] && !path.includes(w)) { path.push(w); dfs(); path.pop(); }
  };
  for (let s = 0; s < n; s++) { path.length = 0; path.push(s); dfs(); }
  return out;
}
// The fold signature of such a ring (see Sheet.shape).
export function starShape(ring) {
  const seq = ring.map((_, i) => ring[(i + Q - 1) % Q].reduce((s, x, j) => s + (x - ring[(i + 1) % Q][j]) ** 2, 0));
  let best = null;
  for (let k = 0; k < Q; k++) for (const rev of [0, 1]) { let t = ''; for (let i = 0; i < Q; i++) t += seq[(k + (rev ? -i : i) + 2 * Q) % Q]; if (best === null || t < best) best = t; }
  return best;
}

// How much a closed sheet with V vertices, q triangles at each, can flex in `dim` dimensions if
// it is generic: coordinates, minus one equation per edge, minus the rigid motions. Negative
// means more equations than unknowns. Per vertex it is dim − q/2, so the tipping point is
// q = 2·dim: six triangles in three dimensions, eight in four.
export const freedom = (V, dim, q = Q) => dim * V - (q * V) / 2 - (dim * (dim + 1)) / 2;
