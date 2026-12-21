"""W2: what the round wing leaves behind. The cross-flow in planes behind the wing, from a saved disc4.py state.

Munk's theorem (trefftz4.py) says the induced drag is the kinetic energy the wing leaves per length of wake in the
flow ACROSS the stream: D_i = (rho/2) int |v|^2 dV over the wake's three-dimensional cross-section. A viscous wake
also carries cross-flow that is not the trailing vorticity's (the wake fills in behind the body, drawing fluid
toward it), so the cross-flow in each plane is split into a potential part and the rest,

    v = grad(phi) + v_rot,     int grad(phi) . grad(q) s dA = int v . grad(q) s dA   for all q,

and the energy of v_rot is reported, as a drag coefficient on S = pi a^2 (chord 1): C = 2 E / (pi a^2), with
E = (1/2) int |v_rot|^2 2 pi s ds dy. In an inviscid flow, far downstream, this is the induced drag coefficient.
Here it is measured at a few chords, where viscosity is already eating it; read it as a measurement, not a proof.

    python trail4.py <state.npz> [x,x,...]     ->  data/trail-<tag>.json
"""
import sys, json, os
import numpy as np
from skfem import MeshTet, MeshTri, Basis, ElementTetP2, ElementTriP1, BilinearForm, LinearForm, asm, condense, solve
f = sys.argv[1]; xs = [float(v) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else [0.75, 1, 1.5, 2, 3, 4, 6, 8, 12]
d = np.load(f); tag = os.path.basename(f)[5:-4]; meta = json.load(open(f[:-4] + ".json")); a = meta["a"]; H = meta["H"]; Hy = meta["Hy"]
m = MeshTet(d["P"], d["t"]); b2 = Basis(m, ElementTetP2(), intorder=2); u = d["u"]
def axis(lo, hi, fine_lo, fine_hi, h, hc): return np.unique(np.round(np.concatenate([np.arange(lo, fine_lo, hc), np.arange(fine_lo, fine_hi, h), np.arange(fine_hi, hi, hc), [hi]]), 6))
s = axis(0.0, H, 0.0, a + 1.5, 0.05, 0.3); s[0] = 1e-4; s[-1] = H - 1e-4; y = axis(-Hy, Hy, -1.5, 1.5, 0.04, 0.3); y[0] += 1e-4; y[-1] -= 1e-4
m2 = MeshTri.init_tensor(s, y); b = Basis(m2, ElementTriP1(), intorder=3); X = b.doflocs; wt = lambda w: 2 * np.pi * w.x[0]
K = asm(BilinearForm(lambda p, q, w: (p.grad[0] * q.grad[0] + p.grad[1] * q.grad[1]) * wt(w)), b)
out = dict(tag=tag, a=a, alpha=meta["alpha"], Re=meta["Re"], CL=meta["CL"], CD=meta["CD"], planes=[])
for x0 in xs:
    val = np.zeros((3, b.N))
    for j in range(0, b.N, 400):
        idx = np.arange(j, min(j + 400, b.N)); pts = np.vstack([np.full(len(idx), x0), X[0, idx], X[1, idx]]); Pm = b2.probes(pts)
        for c in range(3): val[c, idx] = Pm @ u[c]
    vs, vy = b.interpolate(val[1]), b.interpolate(val[2])
    rhs = asm(LinearForm(lambda q, w: (w["a"] * q.grad[0] + w["b"] * q.grad[1]) * wt(w)), b, a=vs, b=vy); phi = solve(*condense(K, rhs, D=np.array([0])))
    ph = b.interpolate(phi); e = lambda fn: float(asm(LinearForm(lambda q, w: fn(w) * q * wt(w)), b, a=vs, b=vy, p=ph) @ np.ones(b.N))
    Etot = 0.5 * e(lambda w: w["a"] ** 2 + w["b"] ** 2); Erot = 0.5 * e(lambda w: (w["a"] - w["p"].grad[0]) ** 2 + (w["b"] - w["p"].grad[1]) ** 2)
    k = 2 / (np.pi * a * a); out["planes"].append(dict(x=x0, C_rot=k * Erot, C_all=k * Etot))
    print(f"x {x0:5.2f}  cross-flow energy as a drag coefficient: rotational part {k*Erot:.5f}, all of it {k*Etot:.5f}", flush=True)
json.dump(out, open(f"data/trail-{tag}.json", "w"), indent=1)
