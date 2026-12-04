"""W2, P1: the least induced drag of a wing with a round two-dimensional span is an added mass.

Far downstream of a lightly loaded wing in 4D the wake is a sheet that does not change along the stream, and across
the stream it lives in the three directions (y, z, w): y the wing's normal, (z, w) its span plane. The potential
phi(y, z, w) is harmonic and jumps by the circulation Gamma(z, w) across the planform at y = 0. Then

    lift   L   = rho U  int Gamma dA                      (Kutta-Joukowski, section by section)
    drag   D_i = (rho / 2) int |grad phi|^2 dV            (the kinetic energy left behind per length of wake)

For a disc planform with Gamma a function of s = sqrt(z^2 + w^2) the problem is axisymmetric: phi(s, y), odd in y,
phi = Gamma / 2 on the disc at y = 0+, phi = 0 on the rest of that plane. This solves it by finite elements on the
half plane y > 0 with weight 2 pi s, for the family Gamma = (1 - s^2)^p, and reports

    k(p) = D_i U^2 rho a^3 / L^2        (a = 1)

Munk's argument (uniform downwash is optimal) says the minimum is at p = 1/2, where the wake is the potential flow
of a disc moving broadside and k = 1 / (2 M'/(rho a^3)) = 3/16, M' = (8/3) rho a^3 (Lamb, art. 108).

    python trefftz4.py [Rout=40] [h0=0.02]     ->  data/trefftz.json
"""
import sys, json
import numpy as np
import gmsh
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

m = mesh(Rout, h0); b = Basis(m, ElementTriP2(), intorder=6); X = b.doflocs; n = b.N
K = asm(BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1]) * 2 * np.pi * w.x[0]), b)
bd = b.get_dofs().all(); on_y0 = bd[X[1, bd] < 1e-9]; far = bd[np.hypot(X[0, bd], X[1, bd]) > Rout - 1e-6 * Rout]
D = np.union1d(on_y0, far)                               # s = 0 is the axis: natural
def run(p):
    x = np.zeros(n); s = X[0, on_y0]; x[on_y0] = np.where(s < 1, 0.5 * np.maximum(1 - s * s, 0) ** p, 0.0)
    phi = solve(*condense(K, np.zeros(n), x=x, D=D)); E = float(phi @ (K @ phi))          # int |grad phi|^2 over y > 0
    G = np.pi / (p + 1)                                   # int Gamma dA = 2 pi int (1 - s^2)^p s ds
    return dict(p=p, k=E / G ** 2, energy_half=E, circulation=G)                          # D_i = rho * (2 E) / 2 = rho E;  L = rho U G
rows = [run(p) for p in (0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75, 1.0, 1.5, 2.0)]
best = min(rows, key=lambda r: r["k"]); half = next(r for r in rows if r["p"] == 0.5)
out = dict(Rout=Rout, h0=h0, nodes=int(n), rows=rows, k_half=half["k"], k_exact=3 / 16, Mprime_over_rho_a3=1 / (2 * half["k"]), Mprime_exact=8 / 3)
print(f"{n} nodes, outer radius {Rout:g}")
for r in rows: print(f"  p {r['p']:.2f}   k = D_i U^2 rho a^3 / L^2 = {r['k']:.5f}   over the minimum {r['k'] / (3 / 16):.4f}")
print(f"at p = 1/2: k {half['k']:.5f} (3/16 = {3/16:.5f}); M' = {out['Mprime_over_rho_a3']:.4f} rho a^3 (8/3 = {8/3:.4f}); least of the family at p = {best['p']}")
json.dump(out, open("data/trefftz.json", "w"), indent=1)
