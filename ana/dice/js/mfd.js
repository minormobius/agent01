// MFD: the macroscopic fundamental diagram of a signalised street, by Daganzo & Geroliminis (2008), "An analytical
// approximation for the macroscopic fundamental diagram of urban traffic", Transp. Res. B 42(9) 771–781 (working
// paper UCB-ITS-VWP-2008-3, the version followed here; section and equation numbers are its). No DOM.
//
// A street of identical blocks (length l, centre to centre) with a fixed-time signal at every junction (cycle C,
// effective green G, offset δ: junction i turns green at i·δ mod C), one lane, no turns, closed on itself (a ring).
// Traffic is the kinematic-wave model with a triangular fundamental diagram: free speed uf, backward wave speed w, jam
// density κ, capacity qm = w(κ − k0) at the optimal density k0 = qm/uf; saturation flow s at a signal (s ≤ qm).
//
// Variational theory (their section 2): an observer moving at u is passed at most at the rate r(u) = qm − k0·u on open
// road (the linear cost function, their Fig. 2: 0 at uf, qm at 0, r = κw at −w), at s while standing at a green and not
// at all at a red. Every observer gives a *cut*, q ≤ k·u + (its average passing rate), and the MFD is their lower
// envelope (their eq. 2). Their practical cuts (section 2.3) use three kinds of observer:
//   1. standing at a junction: q ≤ s·G/C                                                                     (eq. 3)
//   2. moving forward at uf, stopping at reds whose front has been extended by ε·G: q ≤ k·u(ε) + s·f(ε), f the
//      share of time stopped in the extended part, which is green                                            (eq. 4a)
//   3. moving backward at w, likewise: q ≤ −k·w(ε) + s·b(ε) + r·h(ε), h the share of time moving              (eq. 5a)
// We trace the observers themselves (their Appendix B gives the same cuts in closed form for one geometry of offsets;
// tracing covers every offset). Their envelope T bounds the exact MFD Q from above (T ≥ Q, their section 2.3).
//
// `ctmMFD` computes Q itself, independently: the cell transmission model (Daganzo 1994, the kinematic-wave model's
// Godunov scheme) run on the ring until the flow settles. It is first order, so its congested branch is a little
// diffused; the selftest holds it to the cuts.

/** The triangular fundamental diagram's derived numbers, from uf, w, kappa, qm (DG's §4.2: w = uf/(κuf/qm − 1)). */
export function fd({ uf, w, kappa, qm }) {
  const k0 = qm / uf;
  return { k0, r: kappa * w, Q: (k) => Math.max(0, Math.min(uf * k, qm, w * (kappa - k))) };
}

/** w from uf, κ and qm, their recipe (section 4.2). */
export const waveSpeed = ({ uf, kappa, qm }) => uf / ((kappa * uf) / qm - 1);

const mod = (a, m) => ((a % m) + m) % m;

/** Trace an observer along the street. dir +1: forward at uf, junction i+1 next; −1: backward at w, junction i−1
 *  next. It stops at a junction whose phase is red or in the last ε·G of green, and leaves at the next green's start.
 *  Returns its average speed (positive), the share of time stopped in green (passed at s), stopped in red, and moving,
 *  and γ: junctions passed per stop (the paper's label for a cut). */
export function observer(P, dir, eps, blocks = 4000) {
  const { l, C, G, delta } = P, v = dir > 0 ? P.uf : P.w;
  let t = 0, i = 0, inGreen = 0, inRed = 0, moving = 0, stops = 0;
  // start just as junction 0 turns green, standing there
  for (let n = 0; n < blocks; n++) {
    t += l / v; moving += l / v; i += dir;
    const tau = mod(t - i * delta, C);
    if (tau >= G * (1 - eps) - 1e-12) {           // a stop: in the extended red (green, passed at s) and then the red
      const wait = C - tau;
      if (tau < G) { inGreen += G - tau; inRed += C - G; } else inRed += wait;
      t += wait; stops++;
    }
  }
  const T = t;
  return { u: (blocks * l) / T, green: inGreen / T, red: inRed / T, moving: moving / T, gamma: stops ? blocks / stops : Infinity };
}

/** The practical cuts (eqs. 3, 4a, 5a), each { kind: 'S'|'F'|'B', gamma, a, b } for q ≤ a + b·k. ε is swept finely;
 *  cuts with the same kind and γ are the same line to within the sweep and are kept once (the tightest). */
export function cuts(P, { steps = 200 } = {}) {
  const { s, G, C } = P, { r } = fd(P), out = [{ kind: 'S', gamma: 0, a: (s * G) / C, b: 0 }];
  for (let j = 0; j <= steps; j++) {
    const eps = j / steps;
    const F = observer(P, 1, eps); out.push({ kind: 'F', gamma: F.gamma, a: s * F.green, b: F.u, eps });
    const B = observer(P, -1, eps); out.push({ kind: 'B', gamma: B.gamma, a: s * B.green + r * B.moving, b: -B.u, eps });
  }
  return out;
}

/** The approximate MFD T(k): the lower envelope of the practical cuts, and which cut is tight there. */
export function approxMFD(P, k, C = cuts(P)) {
  let best = null;
  for (const c of C) { const q = c.a + c.b * k; if (!best || q < best.q) best = { q, cut: c }; }
  return { q: Math.max(0, best.q), cut: best.cut };
}

/** Label of a cut as the paper prints it: γ and the observer's kind (S stationary, F forward, B backward). */
export const label = (c) => (c.kind === 'S' ? 'S' : `${Number.isFinite(c.gamma) ? Math.round(c.gamma) : '∞'}, ${c.kind}`);

/** Blocks in a ring that stands for the paper's infinite street: N·δ must be a whole number of cycles, or the junction
 *  where the ring closes has a different offset from the rest. The smallest N (≥ 2) within 0.5% of a cycle. */
export function ringBlocks({ C, delta }) {
  for (let N = 2; N <= 400; N++) { const r = mod(N * delta, C); if (Math.min(r, C - r) <= 0.005 * C) return N; }
  throw new Error(`no ring of up to 400 blocks closes offset ${delta} on cycle ${C}`);
}

/** The exact MFD of the kinematic-wave model on the ring, by the cell transmission model: N blocks, each l long, cells
 *  of uf·dt; a signal at the downstream end of each block passes at most s while green (by its offset) and nothing
 *  while red. Starts uniform at density k, runs `warm` s, averages the flow over the next `run` s (a whole number of
 *  cycles). */
export function ctmMFD(P, k, { N = ringBlocks(P), dt = 0.25, warm = 1800, run = 0, Qf = null } = {}) {
  // Qf: any concave fundamental diagram q(k) (default the triangle): demand Qf(min(k, kc)), supply Qf(max(k, kc))
  let kc = P.qm / P.uf;
  if (Qf) { let lo = 0, hi = P.kappa; for (let i = 0; i < 100; i++) { const a = lo + (hi - lo) / 3, b2 = hi - (hi - lo) / 3; if (Qf(a) < Qf(b2)) lo = a; else hi = b2; } kc = (lo + hi) / 2; }
  const { uf, w, kappa, qm, s, l, C, G, delta } = P;
  const dx = uf * dt, per = Math.max(1, Math.round(l / dx)), n = N * per, len = l / per;   // cells a block, rounded
  const vf = len / dt;                                                                     // the cells' own uf (≈ uf)
  const wc = w, x = new Float64Array(n).fill(k * len), f = new Float64Array(n);
  const cyc = run || C * Math.max(4, Math.ceil(1800 / C)), steps = Math.round((warm + cyc) / dt);
  let passed = 0, t = 0;
  for (let st = 0; st < steps; st++) {
    for (let c = 0; c < n; c++) {
      const d = (c + 1) % n;
      const send = Qf ? Qf(Math.min(x[c] / len, kc)) : Math.min((vf * x[c]) / len, qm), recv = Qf ? Qf(Math.max(x[d] / len, kc)) : Math.min(qm, (wc * (kappa * len - x[d])) / len);
      let q = Math.min(send, recv);
      if ((c + 1) % per === 0) {                   // a junction at the end of this cell
        const i = (c + 1) / per, tau = mod(t - i * delta, C);
        q = tau < G ? Math.min(q, s) : 0;
      }
      f[c] = Math.max(0, q) * dt;
    }
    for (let c = 0; c < n; c++) x[c] += f[(c - 1 + n) % n] - f[c];
    t += dt;
    if (t > warm) for (let c = per - 1; c < n; c += per) passed += f[c];
  }
  return passed / N / (t - warm);
}
