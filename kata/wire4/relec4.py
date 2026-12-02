"""The ribbon's electrical problem (the recheck of 2026-11-29, F06): put contacts on the sheet and solve for the current.

ribbon4.py's balance prescribes a source P(1 + theta) and holds the area mean of theta. A real probe has contacts, a
potential V with div(sigma grad V) = 0, sigma = 1/(1 + theta), Joule heat sigma |grad V|^2, and a terminal resistance
that a bridge holds at 1.5 of its cold value. The heat loss to the stream is still pi Nu(s) theta from the station
tables (data/ribbon-strip-R*.json), and the rim is cold. Two arrangements:

  hub:  a contact disc of radius a on the pipe's axis and the rim as the other contact. The current is radial, so the
        problem stays one-dimensional: source P (a/s)^2 (1 + theta), resistance weighted by ds/s. The hub is either
        held cold (a lead that is a good heat sink) or insulated (a fine lead).
  arcs: two contacts on the rim, opposite each other, each spanning +-alpha; the rest of the rim insulated
        electrically. Two-dimensional: finite elements on the disc, the heat and the potential solved in turn.

In both the reading is the terminal current squared at a terminal resistance of 1.5 cold, and the sensitivity
n = d ln(I^2) / d ln(Re). I^2 is reported as P, normalised per arrangement (only ratios across Re matter).

    python relec4.py [R=100] [Lam=4500]     ->  data/ribbon-elec-R<R>.json
"""
import sys, json
import numpy as np
from scipy.linalg import solve_banded
from scipy.optimize import brentq
from skfem import MeshTri, Basis, ElementTriP2, ElementTriP1, BilinearForm, LinearForm, asm, condense, solve
from ribbon4 import balance

def hub(R, Lam, s_tab, nu_tab, a, cold, tau=0.5, N=4000):
    s = np.linspace(a, R, N + 1); ds = s[1] - s[0]; h = np.pi * np.interp(s, s_tab, nu_tab); src = (a / s) ** 2
    n0 = 1 if cold else 0; idx = np.arange(n0, N); n = len(idx)               # unknowns: nodes n0 .. N-1 (theta(R) = 0)
    sm = s[idx] - ds / 2; sp_ = s[idx] + ds / 2; lo = -Lam * sm / (s[idx] * ds ** 2); up = -Lam * sp_ / (s[idx] * ds ** 2); di = -(lo + up)
    if not cold: lo[0] = 0.0; up[0] = -Lam * (a + ds / 2) / (ds * (a + ds / 4) * ds / 2); di[0] = -up[0]     # insulated hub: no flux at s = a, the balance taken over the half cell [a, a + ds/2] (second order; the audit of 2026-12-02, C08)
    wr = ds / s; wr[0] /= 2; wr[-1] /= 2; wr = wr / np.log(R / a)                    # resistance weight
    wa = 2 * s * ds; wa[0] /= 2; wa[-1] /= 2                                         # area weight (over 2 pi / 2)
    def sol(P):
        ab = np.zeros((3, n)); ab[0, 1:] = up[:-1]; ab[1] = di + h[idx] - P * src[idx]; ab[2, :-1] = lo[1:]
        th = np.zeros(N + 1); th[idx] = solve_banded((1, 1), ab, P * src[idx]); return th, float(wr @ th)
    ok = lambda P: (lambda r: r[0].min() > -1e-9 and np.isfinite(r[1]))(sol(P))
    lo_, hi = 0.0, 1e-6
    while ok(hi) and sol(hi)[1] < tau and hi < 1e9: lo_, hi = hi, 2 * hi
    for _ in range(70):
        c = 0.5 * (lo_ + hi)
        if ok(c) and sol(c)[1] < tau: lo_ = c
        else: hi = c
    th, _ = sol(lo_); gen = float(wa @ (lo_ * src * (1 + th))); return dict(P=lo_, stream=float(wa @ (h * th)) / gen, peak=float(th.max()), area_mean=float(wa @ th) / (R * R - a * a))

class Arcs:
    def __init__(self, R, alpha_deg, refine=2):
        m = MeshTri.init_circle().refined(refine); p = m.p / np.hypot(*m.p).max(); r = np.hypot(*p)
        # move nodes outward so the mesh is finer near the rim, where the walls close in (r -> 1 - (1 - r)^1.6)
        f = np.where(r > 0, (1 - (1 - np.minimum(r, 1)) ** 1.6) / np.maximum(r, 1e-12), 1.0); self.m = MeshTri(p * f * R, m.t); self.R = R
        self.b = Basis(self.m, ElementTriP2(), intorder=6); X = self.b.doflocs; rim = self.b.get_dofs().all(); ang = np.degrees(np.arctan2(X[1, rim], X[0, rim]))
        al = alpha_deg; self.rim = rim; self.pos = rim[np.abs(ang) <= al + 1e-9]; self.neg = rim[np.abs(np.abs(ang) - 180) <= al + 1e-9]
        self.M = asm(BilinearForm(lambda u, v, w: u * v), self.b); self.K = asm(BilinearForm(lambda u, v, w: u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1]), self.b)
        self.area = float(self.M.sum()); self.n = self.b.N
    def potential(self, th):
        sig = 1.0 / (1.0 + self.b.interpolate(th))
        A = asm(BilinearForm(lambda u, v, w: w["s"] * (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1])), self.b, s=sig)
        x = np.zeros(self.n); x[self.pos] = 0.5; x[self.neg] = -0.5; D = np.concatenate([self.pos, self.neg])
        phi = solve(*condense(A, np.zeros(self.n), x=x, D=D)); return phi, float(phi @ (A @ phi))            # conductance for unit voltage
    def run(self, Lam, s_tab, nu_tab, tau=0.5):
        R = self.R; b = self.b; hq = lambda w: np.pi * np.interp(np.hypot(w.x[0], w.x[1]), s_tab, nu_tab)
        H = asm(BilinearForm(lambda u, v, w: hq(w) * u * v), b); A0 = Lam * self.K + H; phi0, C0 = self.potential(np.zeros(self.n))
        warm = [np.zeros(self.n)]
        def state(P):                       # heat = P 4 R^2 sigma |grad phi|^2 (P = the heat a uniform field would make, cold)
            th = warm[0].copy()
            for it in range(80):
                phi, C = self.potential(th); sig = 1.0 / (1.0 + b.interpolate(th)); g = b.interpolate(phi)
                q = asm(LinearForm(lambda v, w: 4 * R * R * P * w["s"] * (w["g"].grad[0] ** 2 + w["g"].grad[1] ** 2) * v), b, s=sig, g=g)
                new = solve(*condense(A0, q, D=self.rim)); dlt = float(np.abs(new - th).max()); th = new
                if dlt < 1e-8: break
            else: raise RuntimeError(f"Picard iteration did not converge at P = {P:g} (last change {dlt:.1e})")
            warm[0] = th; phi, C = self.potential(th); return th, C, phi
        f = lambda P: C0 / state(P)[1] - 1 - tau
        hi = 1e-2
        while f(hi) < 0 and hi < 1e6: hi *= 4
        lo = brentq(f, hi / 4 if hi > 1e-2 else 0.0, hi, xtol=1e-9 * hi, rtol=1e-8)
        th, C, phi = state(lo); gen = 4 * R * R * lo * C; lost = float(np.ones(self.n) @ (H @ th))
        return dict(P=lo * (C / C0) ** 2, stream=lost / gen, peak=float(th.max()), area_mean=float(np.ones(self.n) @ (self.M @ th)) / self.area, crowd=float(C0 * 4 * R * R / self.area))

if __name__ == "__main__":
    R = float(sys.argv[1]) if len(sys.argv) > 1 else 100.0; Lam = float(sys.argv[2]) if len(sys.argv) > 2 else 4500.0
    J = json.load(open(f"data/ribbon-strip-R{R:g}.json"))["rows"]; Res = sorted(J, key=float); out = dict(R=R, Lam=Lam, rows=[])
    cases = [("prescribed", None)] + [(f"hub a={a:g} {'cold' if c else 'insulated'}", ("hub", a, c)) for a in (2.0, 10.0) for c in (True, False)] + [(f"arcs {al:g} deg", ("arcs", al)) for al in (15.0, 45.0, 75.0)]
    arcs = {}
    for name, spec in cases:
        prev = None; print(name)
        for k in Res:
            s = np.array(J[k]["s"]); nu = np.array(J[k]["Nu"]); o = np.argsort(s); s, nu = np.append(s[o], R), np.append(nu[o], nu[o][-1])
            if spec is None: r = balance(R, Lam, s, nu)
            elif spec[0] == "hub": r = hub(R, Lam, s, nu, spec[1], spec[2])
            else:
                if spec[1] not in arcs: arcs[spec[1]] = Arcs(R, spec[1])
                r = arcs[spec[1]].run(Lam, s, nu)
            Re = float(k); n = float(np.log(r["P"] / prev[1]) / np.log(Re / prev[0])) if prev else None; prev = (Re, r["P"])
            out["rows"].append(dict(case=name, Re=Re, n=n, **{q: r[q] for q in r if q in ("P", "stream", "peak", "area_mean", "crowd")}))
            print(f"  Re {Re:5g}  P {r['P']:10.4g}  n {'' if n is None else f'{n:.3f}':>6}  to the stream {r['stream']:.3f}  peak theta {r['peak']:.2f}", flush=True)
        json.dump(out, open(f"data/ribbon-elec-R{R:g}.json", "w"))
