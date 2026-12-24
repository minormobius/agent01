"""W2: the least induced drag of a round wing in any number of dimensions.

In n dimensions a wing's span has m = n - 2 dimensions, and far downstream the wake's cross-section has m + 1: the
span and the wing's normal y. Munk's argument does not care what m is: the least induced drag for a given lift is

    D = L^2 / (2 U^2 M'),      M' the added mass of the planform moving broadside as a plate in m + 1 dimensions.

For a round span (an m-ball of radius a) the plate's potential jumps by 2 w sqrt(a^2 - r^2) / K_m across it, because
the half-Laplacian of (a^2 - r^2)^(1/2) is the constant K_m = sqrt(pi) Gamma((m+1)/2) / Gamma(m/2) on the ball
(Getoor 1961). That gives

    M' = rho a^(m+1) pi^(m/2) Gamma(m/2) / (Gamma((m+1)/2) Gamma((m+3)/2))        pi, 8/3, pi^2/4, 32 pi/45, ...
    k  = D U^2 rho a^(m+1) / L^2 = 1 / (2 M'/(rho a^(m+1)))                       1/(2 pi), 3/16, 2/pi^2, 45/(64 pi), ...

m = 1 is Prandtl's elliptic wing and m = 2 is trefftz4.py's. This checks the formula by finite elements for m = 1 to
4: the same half-plane problem as trefftz4.py with weight |S^(m-1)| s^(m-1), for the loadings Gamma = (1 - s^2)^p.

    python ndim4.py [Rout=40] [h0=0.02]     ->  data/ndim.json
"""
import sys, json
import numpy as np
import gmsh
from math import gamma, pi, sqrt
from scipy.special import beta
from skfem import MeshTri, Basis, ElementTriP2, BilinearForm, asm, condense, solve
Rout = float(sys.argv[1]) if len(sys.argv) > 1 else 40.0; h0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.02

def mesh(Rout, h0):
    gmsh.initialize(); gmsh.option.setNumber("General.Terminal", 0); g = gmsh.model.geo
    p0 = g.addPoint(0, 0, 0, h0); p1 = g.addPoint(1, 0, 0, h0 / 20); p2 = g.addPoint(Rout, 0, 0, Rout / 12); p3 = g.addPoint(0, Rout, 0, Rout / 12)
    l = [g.addLine(p0, p1), g.addLine(p1, p2), g.addCircleArc(p2, p0, p3), g.addLine(p3, p0)]
    s = g.addPlaneSurface([g.addCurveLoop(l)]); g.synchronize()
    f = gmsh.model.mesh.field; d = f.add("Distance"); f.setNumbers(d, "PointsList", [p1]); t = f.add("Threshold")
    for k, v in (("InField", d), ("SizeMin", h0 / 20), ("SizeMax", Rout / 12), ("DistMin", 0.01), ("DistMax", Rout / 2)): f.setNumber(t, k, v)
    b = f.add("Box"); 
    for k, v in (("VIn", h0), ("VOut", Rout / 12), ("XMin", 0), ("XMax", 1.6), ("YMin", 0), ("YMax", 0.8), ("Thickness", 6)): f.setNumber(b, k, v)
    m = f.add("Min"); f.setNumbers(m, "FieldsList", [t, b]); f.setAsBackgroundMesh(m)
    gmsh.option.setNumber("Mesh.MeshSizeExtendFromBoundary", 0); gmsh.option.setNumber("Mesh.MeshSizeFromPoints", 0); gmsh.model.mesh.generate(2)
    tags, X, _ = gmsh.model.mesh.getNodes(); et, _, en = gmsh.model.mesh.getElements(2, s); gmsh.finalize()
    idx = np.zeros(int(tags.max()) + 1, dtype=np.int64); idx[tags.astype(np.int64)] = np.arange(len(tags)); P = X.reshape(-1, 3)[:, :2].T
    return MeshTri(np.ascontiguousarray(P), np.ascontiguousarray(idx[en[0].astype(np.int64)].reshape(-1, 3).T))

K_ = lambda m: sqrt(pi) * gamma((m + 1) / 2) / gamma(m / 2)                                   # the half-Laplacian of sqrt(1 - r^2) on the unit m-ball
Mp = lambda m: pi ** (m / 2) * gamma(m / 2) / (gamma((m + 1) / 2) * gamma((m + 3) / 2))       # M' / (rho a^(m+1))
sphere = lambda m: 2 * pi ** (m / 2) / gamma(m / 2)                                           # |S^(m-1)|
msh = mesh(Rout, h0); b = Basis(msh, ElementTriP2(), intorder=8); X = b.doflocs; n = b.N
bd = b.get_dofs().all(); on_y0 = bd[X[1, bd] < 1e-9]; far = bd[np.hypot(X[0, bd], X[1, bd]) > Rout - 1e-6 * Rout]; D = np.union1d(on_y0, far)
out = dict(Rout=Rout, h0=h0, nodes=int(n), dims=[])
for m in (1, 2, 3, 4):
    Km = asm(BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1]) * sphere(m) * w.x[0] ** (m - 1)), b); rows = []
    for p in (0.3, 0.4, 0.5, 0.6, 0.7, 1.0):
        x = np.zeros(n); s = X[0, on_y0]; x[on_y0] = np.where(s < 1, 0.5 * np.maximum(1 - s * s, 0) ** p, 0.0)
        phi = solve(*condense(Km, np.zeros(n), x=x, D=D)); E = float(phi @ (Km @ phi)); G = sphere(m) * 0.5 * beta(m / 2, p + 1); rows.append(dict(p=p, k=E / G ** 2))
    half = next(r for r in rows if r["p"] == 0.5); best = min(rows, key=lambda r: r["k"]); ke = 1 / (2 * Mp(m))
    out["dims"].append(dict(n=m + 2, m=m, K=K_(m), Mprime_exact=Mp(m), k_exact=ke, k_fem=half["k"], Mprime_fem=1 / (2 * half["k"]), best_p=best["p"], rows=rows,
                            lift_slope_factor=K_(m) / 8))        # elliptic chord: C_L = a0 alpha / (1 + a0 (c0/a) K_m / 8)
    print(f"n = {m + 2}: k = {half['k']:.5f} by finite elements, {ke:.5f} by the formula ({100 * (half['k'] / ke - 1):+.2f}%); M' = {1 / (2 * half['k']):.4f} against {Mp(m):.4f}; least of the family at p = {best['p']}", flush=True)
json.dump(out, open("data/ndim.json", "w"), indent=1)
