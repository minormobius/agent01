"""W2, P3: the lifting-line equation on a round two-dimensional span.

Each section of the wing is a plane aerofoil at the angle the local stream gives it: Gamma = (1/2) c U a0 (alpha -
w_i / U), a0 = 2 pi, and the downwash at the wing is half the far wake's, w_i = W / 2 (the wake is semi-infinite, as
in our world). With phi the far wake's potential (trefftz4.py), Gamma = 2 phi and W = -d phi / dy on the planform, so
the lifting-line equation is a Robin condition on the disc:

    d phi / dy = (8 / (a0 c)) phi - 2 U alpha       on y = 0+, s < a;     phi = 0 on the rest of the plane.

Solved by finite elements on trefftz4.py's mesh (a = 1, U = alpha = 1; everything is linear in alpha).
Check: chord c0 sqrt(1 - s^2) gives uniform downwash and, by pencil, C_L / alpha = 2 pi / (1 + pi^2 c0 / 8).

    python line4.py     ->  data/line.json      (S = planform 3-volume = int c dA; C_L on S)
"""
import sys, json
import numpy as np
from skfem import Basis, FacetBasis, ElementTriP2, BilinearForm, LinearForm, asm, condense, solve
sys.argv = sys.argv[:1]
import trefftz4 as T
m, b, K, X, n = T.m, T.b, T.K, T.X, T.n; a0 = 2 * np.pi
disc = m.facets_satisfying(lambda x: (x[1] < 1e-9) & (x[0] < 1 + 1e-9)); fb = FacetBasis(m, ElementTriP2(), facets=disc, intorder=8)
bd = b.get_dofs().all(); y0 = bd[X[1, bd] < 1e-9]; D = np.union1d(y0[X[0, y0] >= 1 - 1e-9], bd[np.hypot(X[0, bd], X[1, bd]) > T.Rout * (1 - 1e-6)])
wt = lambda w: 2 * np.pi * w.x[0]
def wing(chord):
    R = asm(BilinearForm(lambda u, v, w: 8 / (a0 * chord(w.x[0])) * u * v * wt(w)), fb); f = asm(LinearForm(lambda v, w: 2.0 * v * wt(w)), fb)
    phi = solve(*condense(K + R, f, D=D)); one = asm(LinearForm(lambda v, w: 1.0 * v * wt(w)), fb)
    G = 2 * float(one @ phi)                                         # int Gamma dA
    S = float(asm(LinearForm(lambda v, w: chord(w.x[0]) * v * wt(w)), fb) @ np.ones(n))
    Di = float(phi @ (K @ phi))                                      # D_i / rho, U = 1 (trefftz4.py)
    CL = 2 * G / S; CDi = 2 * Di / S; e = (3 / 16) * G * G / Di      # e = least possible drag at this lift / actual
    return dict(S=S, CLalpha=CL, CDi_over_CL2=CDi / CL ** 2, efficiency=e)
out = dict(a0=a0, elliptic=[], constant=[])
for c0 in (0.5, 0.25, 0.125):
    r = wing(lambda s: c0 * np.sqrt(np.maximum(1 - s * s, 1e-12))); r.update(c0=c0, CLalpha_pencil=a0 / (1 + np.pi ** 2 * c0 / 8), CDi_pencil=np.pi * c0 / 16); out["elliptic"].append(r)
    print(f"elliptic chord c0/a {c0:5.3f}: C_L/alpha {r['CLalpha']:.4f} (pencil {r['CLalpha_pencil']:.4f})   C_Di/C_L^2 {r['CDi_over_CL2']:.5f} (pencil {r['CDi_pencil']:.5f})   e {r['efficiency']:.4f}")
for ac in (1, 1.5, 2, 3, 4, 6, 8, 12, 16):
    c = 1.0 / ac; r = wing(lambda s: c + 0 * s); r.update(a_over_c=ac, CDi_round_formula=(3 * np.pi / 32) * c); out["constant"].append(r)
    print(f"constant chord a/c {ac:5.1f}: C_L/alpha {r['CLalpha']:.4f}   C_Di/C_L^2 {r['CDi_over_CL2']:.5f} ((3 pi/32) c/a = {r['CDi_round_formula']:.5f})   e {r['efficiency']:.4f}")
json.dump(out, open("data/line.json", "w"), indent=1)
