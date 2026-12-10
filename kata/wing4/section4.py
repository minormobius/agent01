"""W2, P5: the wing's section. Steady plane flow past an elliptic section of chord 1 at incidence, Navier-Stokes.

By the codimension rule a 4D wing's section is our plane aerofoil, so this is ordinary two-dimensional aerodynamics
at low Reynolds number, computed here so that the paper's lift and drag law has section data of its own: lift slope,
profile drag and where the lift stops rising. Full plane (incidence breaks the symmetry cyl4.py assumes).

Taylor-Hood P2/P1 on a gmsh mesh, the body an ellipse of thickness ratio tau turned through alpha, the stream along
x. Outer boundary a circle of radius Rout chords: the stream imposed where x <= 0, traction-free where x > 0. Newton's
method, continued in Reynolds number and then in angle. The steady solution is found whether or not it is stable.
Forces from the residual on the body's nodes (the consistent boundary flux). Re on the chord.

    python section4.py check                   a circle at Re 20 and 40 against cyl4.py (C_D 2.005, 1.500)
    python section4.py [tau=0.1] [Re,Re,...] [alpha,alpha,... degrees]     ->  data/section-tau<tau>.json
"""
import sys, json, time
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spl
import gmsh
from skfem import MeshTri, Basis, ElementTriP2, ElementTriP1, ElementVector, BilinearForm, LinearForm, asm
from skfem.helpers import grad, div, ddot, dot, mul, sym_grad

def mesh(tau, alpha, Rout=80.0, h0=0.02, wake=0.12):
    gmsh.initialize(); gmsh.option.setNumber("General.Terminal", 0); o = gmsh.model.occ
    body = o.addDisk(0, 0, 0, 0.5, 0.5 * tau); o.rotate([(2, body)], 0, 0, 0, 0, 0, 1, -alpha); far = o.addDisk(0, 0, 0, Rout, Rout)
    out, _ = o.cut([(2, far)], [(2, body)]); o.synchronize(); surf = out[0][1]
    curves = [c[1] for c in gmsh.model.getBoundary([(2, surf)], oriented=False)]; inner = [c for c in curves if gmsh.model.getBoundingBox(1, c)[3] < 1.0]
    f = gmsh.model.mesh.field; d = f.add("Distance"); f.setNumbers(d, "CurvesList", inner); f.setNumber(d, "Sampling", 400)
    t = f.add("MathEval"); f.setString(t, "F", f"{h0} * (1 + 6 * F{d}) * (1 + 0.02 * F{d})"); w = f.add("Box")
    for k, v in (("VIn", wake), ("VOut", Rout / 8), ("XMin", -1), ("XMax", 12), ("YMin", -2), ("YMax", 2), ("Thickness", 10)): f.setNumber(w, k, v)
    mn = f.add("Min"); f.setNumbers(mn, "FieldsList", [t, w]); f.setAsBackgroundMesh(mn)
    for k in ("MeshSizeExtendFromBoundary", "MeshSizeFromPoints", "MeshSizeFromCurvature"): gmsh.option.setNumber("Mesh." + k, 0)
    gmsh.model.mesh.generate(2); tags, X, _ = gmsh.model.mesh.getNodes(); et, _, en = gmsh.model.mesh.getElements(2, surf); gmsh.finalize()
    idx = np.zeros(int(tags.max()) + 1, dtype=np.int64); idx[tags.astype(np.int64)] = np.arange(len(tags)); P = X.reshape(-1, 3)[:, :2].T
    return MeshTri(np.ascontiguousarray(P), np.ascontiguousarray(idx[en[0].astype(np.int64)].reshape(-1, 3).T))

class Section:
    def __init__(self, tau=0.1, alpha_deg=0.0, Rout=80.0, h0=0.02, wake=0.12):
        self.m = m = mesh(tau, np.radians(alpha_deg), Rout, h0, wake); self.bu = bu = Basis(m, ElementVector(ElementTriP2()), intorder=4); self.bp = bp = bu.with_element(ElementTriP1())
        self.nu_, self.np_ = bu.N, bp.N; X = bu.doflocs; bd = bu.get_dofs().all(); r = np.hypot(X[0, bd], X[1, bd])
        self.body = bd[r < 2.0]; outer = bd[r >= 2.0]; self.inlet = outer[X[0, outer] <= 1e-9]
        self.K = asm(BilinearForm(lambda u, v, w: 2 * ddot(sym_grad(u), sym_grad(v))), bu); self.B = asm(BilinearForm(lambda u, q, w: -div(u) * q), bu, bp)
        self.D = np.union1d(self.body, self.inlet); self.free = np.setdiff1d(np.arange(self.nu_ + self.np_), self.D)
        self.g = np.zeros(self.nu_); xdof = bu.nodal_dofs[0]; xall = np.concatenate([bu.nodal_dofs[0], bu.facet_dofs[0]]); self.xc = xall; self.yc = np.concatenate([bu.nodal_dofs[1], bu.facet_dofs[1]])
        self.g[np.intersect1d(self.inlet, self.xc)] = 1.0
    def residual_jac(self, u, p, Re):
        bu = self.bu; w = bu.interpolate(u)
        C = asm(BilinearForm(lambda du, v, w: dot(mul(grad(du), w["w"]), v) + dot(mul(grad(w["w"]), du), v)), bu, w=w)
        N = asm(LinearForm(lambda v, w: dot(mul(grad(w["w"]), w["w"]), v)), bu, w=w)
        ru = N + self.K @ u / Re + self.B.T @ p; rp = self.B @ u
        J = sp.bmat([[C + self.K / Re, self.B.T], [self.B, None]], format="csc"); return np.concatenate([ru, rp]), J
    def solve(self, Re, x=None, tol=1e-9, itmax=25):
        n = self.nu_
        if x is None: x = np.zeros(n + self.np_); x[:n] = 0.0; x[np.intersect1d(np.arange(n), self.xc)] = 1.0
        x[self.body] = 0.0; x[self.inlet] = self.g[self.inlet]
        for it in range(itmax):
            r, J = self.residual_jac(x[:n], x[n:], Re); f = self.free; res = float(np.abs(r[f]).max())
            if res < tol: break
            dx = spl.splu(J[f][:, f].tocsc()).solve(-r[f]); x[f] += dx
        else: raise RuntimeError(f"Newton did not converge at Re {Re} (residual {res:.1e})")
        r, _ = self.residual_jac(x[:n], x[n:], Re); fx = -float(r[np.intersect1d(self.body, self.xc)].sum()); fy = -float(r[np.intersect1d(self.body, self.yc)].sum())
        return x, dict(Re=Re, CD=2 * fx, CL=2 * fy, newton=it, residual=res)

if __name__ == "__main__":
    a = sys.argv[1:]; t0 = time.time()
    if a and a[0] == "check":
        S = Section(tau=1.0, alpha_deg=0.0); x = None; print(f"circle: {S.nu_ // 2} velocity nodes")
        for Re in (1, 5, 20, 40): x, r = S.solve(Re, x); print(f"  Re {Re:3d}  C_D {r['CD']:.4f}  C_L {r['CL']:+.1e}  ({r['newton']} Newton steps)  {time.time()-t0:.0f}s", flush=True)
        sys.exit()
    tau = float(a[0]) if a else 0.1; Res = [float(v) for v in a[1].split(",")] if len(a) > 1 else [50.0, 100.0, 200.0]; als = [float(v) for v in a[2].split(",")] if len(a) > 2 else [0, 2, 4, 6, 8, 10, 14, 18]
    out = dict(tau=tau, rows=[])
    for al in als:
        S = Section(tau=tau, alpha_deg=al); x = None
        for Re in sorted(set([5.0, 20.0] + Res)):
            try: x, r = S.solve(Re, x)
            except RuntimeError as e: print("   ", e); break
            if Re in Res: r.update(alpha=float(al), nodes=int(S.nu_ // 2)); out["rows"].append(r); print(f"alpha {al:5.1f}  Re {Re:5g}  C_L {r['CL']:.4f}  C_D {r['CD']:.4f}  L/D {r['CL']/r['CD']:.2f}  {time.time()-t0:.0f}s", flush=True)
        json.dump(out, open(f"data/section-tau{tau:g}.json", "w"), indent=1)
