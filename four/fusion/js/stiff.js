/* A burn at fixed T and ρ with its error controlled and its end located, shared by net.js (ours) and net4.js (4D).
   No DOM. Written after Astra's audit of A9 (2026-12-14): the networks had taken backward-Euler steps of up to 25% change
   in any abundance with no control on the time error, and reported the time of the first step past the fuel target, so
   half-lives ran 1–17% long (6% from the clock, the rest from the overshoot, at s ≥ 1.7).

   Each step: one backward-Euler step of dt and two of dt/2 from the same state (`be`, the network's own Newton solve);
   their difference estimates the local error (backward Euler's is O(dt²), so the halved pair's is a quarter of the
   full step's); the step is kept only if that error is within atol + rtol·|Y| for every species, and the state taken is
   the Richardson combination 2·Y(dt/2,dt/2) − Y(dt), second order (negative entries clipped to 0; both pieces conserve
   baryon number and charge exactly, so the combination does too). The next dt is 0.9/√err of this one, at most ×4.
   The end: when a kept step takes the fuel below its target, the step is redone from its start at a shorter dt, by
   secant and bisection on dt, until the fuel lands on the target to 10⁻⁸ of it; t is then the time at the target.
   tmax is landed on exactly too. Returns { t, Y, snaps, stop } with stop "fuel" | "tmax" | "steps". */
export function integrate({ Y0, be, fi, target, tmax = Infinity, maxSteps = 20000, rtol = 1e-5, atol = 1e-10, dt0 = 1e-6 }) {
  const n = Y0.length; let Y = Float64Array.from(Y0), t = 0, dt = dt0, steps = 0; const snaps = [{ t: 0, Y: Float64Array.from(Y) }];
  // one step of size h from S: the extrapolated state and its error measure (Infinity if a Newton solve failed)
  const take = (S, h) => {
    const full = be(S, h); if (!full) return null; const a = be(S, h / 2); if (!a) return null; const b = be(a, h / 2); if (!b) return null;
    const X = new Float64Array(n); let err = 0;
    for (let i = 0; i < n; i++) { X[i] = Math.max(0, 2 * b[i] - full[i]); const sc = atol + rtol * Math.max(Math.abs(b[i]), Math.abs(S[i])); err = Math.max(err, Math.abs(b[i] - full[i]) / sc); }
    return { X, err };
  };
  if (Y[fi] <= target) return { t, Y, snaps, stop: "fuel" };
  while (steps < maxSteps) {
    if (t >= tmax) return { t, Y, snaps, stop: "tmax" };
    const h = Math.min(dt, tmax - t), r = take(Y, h); steps++;
    if (!r) { dt = h / 4; continue; }
    if (r.err > 1) { dt = h * Math.max(0.1, 0.9 / Math.sqrt(r.err)); continue; }
    if (r.X[fi] <= target) {
      // the target lies inside this step: find h' in (0, h] with the fuel on it (secant in the fuel, guarded by bisection)
      let lo = 0, flo = Y[fi], hi = h, fhi = r.X[fi], X = r.X, hx = h;
      for (let it = 0; it < 60 && Math.abs(X[fi] - target) > 1e-8 * target; it++) {
        let g = lo + ((flo - target) / (flo - fhi)) * (hi - lo); if (!(g > lo && g < hi) || it % 3 === 2) g = 0.5 * (lo + hi);
        const q = take(Y, g); if (!q) { hi = g; continue; } X = q.X; hx = g;
        if (X[fi] > target) { lo = g; flo = X[fi]; } else { hi = g; fhi = X[fi]; }
      }
      Y = X; t += hx; snaps.push({ t, Y: Float64Array.from(Y) }); return { t, Y, snaps, stop: "fuel" };
    }
    Y = r.X; t += h; snaps.push({ t, Y: Float64Array.from(Y) });
    dt = h * Math.min(4, 0.9 / Math.sqrt(Math.max(r.err, 1e-12)));
  }
  return { t, Y, snaps, stop: "steps" };
}

/* A burn over a fixed span dt with the same error control (for the evolution's per-shell burns, fusion/js/shell4.js):
   be(S, h) is one backward-Euler step returning { Y, E } (E the energy released over it) or null if its Newton solve
   failed. Each step is a full step and two halves; their difference is the local error (atol + rtol·|Y| per species);
   Y and E taken as the Richardson combination 2·(half, half) − full. Returns { Y, E, steps }. Added 2026-12-14: the
   shells' old burn (backward Euler, steps up to 25% change, no error control) under-burnt hydrogen by up to 1.6% over a
   structure step (s 1.5152, X_H 0.4, ΔX 0.01). */
export function span({ Y0, be, dt, rtol = 1e-3, atol = 1e-8, h0 = dt / 32, maxSteps = 5000 }) {
  const n = Y0.length; let Y = Float64Array.from(Y0), t = 0, h = h0, E = 0, steps = 0;
  while (t < dt * (1 - 1e-12)) {
    if (++steps > maxSteps) throw new Error(`stiff span: no end after ${maxSteps} steps (${t.toExponential(2)} of ${dt.toExponential(2)} s)`);
    if (t + h > dt) h = dt - t;
    const full = be(Y, h), a = full && be(Y, h / 2), b = a && be(a.Y, h / 2);
    if (!b) { h /= 4; continue; }
    let err = 0; const X = new Float64Array(n);
    for (let i = 0; i < n; i++) { X[i] = Math.max(0, 2 * b.Y[i] - full.Y[i]); err = Math.max(err, Math.abs(b.Y[i] - full.Y[i]) / (atol + rtol * Math.max(Math.abs(b.Y[i]), Math.abs(Y[i])))); }
    if (err > 1) { h *= Math.max(0.1, 0.9 / Math.sqrt(err)); continue; }
    E += 2 * (a.E + b.E) - full.E; Y = X; t += h; h *= Math.min(4, 0.9 / Math.sqrt(Math.max(err, 1e-10)));
  }
  return { Y, E, steps };
}
