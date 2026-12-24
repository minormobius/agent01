"""W2, P4: the round wing, computed. A wing whose span is a disc, at incidence, in the full Navier-Stokes equations.

Coordinates (x, s, y): x along the stream, s = sqrt(z^2 + w^2) the distance from the wing's centre in its span plane,
y the wing's normal. The wing and the stream are unchanged by rotation in (z, w), so the 4D flow that keeps that
symmetry is a three-dimensional problem with weight s and no swirl: wire4/tube4.py's trick and its solver (Taylor-Hood
P2/P1 on tetrahedra, BDF2, convection extrapolated, incremental pressure correction in rotational form), with another
body: an elliptic section of chord 1 and thickness tau in the (x, y) plane, at incidence alpha, extruded along s.

  geom=disc   the section runs from s = 0 to s = a and stops: a round wing of radius a. Its rim is a sharp end face.
  geom=sheet  the section runs to the lid at s = H (a mirror): an endless sheet wing, whose flow does not depend on
              s. With weight s this is exactly the plane section, so it must return section4.py's lift and drag:
              the check on this solver and on how it measures force.

Stream u = (1, 0, 0) at x = -Lu; slip on the lid s = H and on y = +-Hy; traction-free outflow. Marched to a steady
state (the residual is printed; whether the state is stable to anything outside this symmetry is not examined).
Forces from the residual on the body's nodes at the last step. Per radian of the (z, w) rotation the weighted
integrals give F'; the 4D force is 2 pi F', and on the planform 3-volume S = pi a^2 (chord 1): C = 4 F' / a^2.

    python disc4.py geom=disc a=4 alpha=6 Re=100 [tau=0.1] [T=40] [dt=0.01] [h0=0.05] [tag=...]
The mesh: h0 on the section, growing by gr (0.22) per unit of distance from it, capped at hw (0.16) in the wake to x = 3.
Hs is the sheet's slab width (3; the sheet's flow does not depend on s, so a thin slab is a cheap mesh study). Tags name
only geom, a, alpha, Re, tau and h0: give tag= with any other change, or the run resumes another's state.
State and result go to $TMPDIR/kata-wing4/ (the compute queue's data branch) or ./data/; a run cut short resumes.
"""
import sys, os, time, json
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spl
import gmsh
from skfem import MeshTet, Basis, ElementTetP2, ElementTetP1, BilinearForm

A = dict(geom="disc", a=4.0, alpha=6.0, Re=100.0, tau=0.1, T=40.0, dt=0.01, h0=0.05, Lu=8.0, Ld=16.0, Hy=8.0, pad=8.0, hw=0.16, gr=0.22, Hs=3.0, tag="")
for kv in sys.argv[1:]:
    k, v = kv.split("="); A[k] = v if k in ("geom", "tag") else float(v)
geom, a, alpha, Re, tau, T, dt, h0, Lu, Ld, Hy = A["geom"], A["a"], np.radians(A["alpha"]), A["Re"], A["tau"], A["T"], A["dt"], A["h0"], A["Lu"], A["Ld"], A["Hy"]
SHEET = geom == "sheet"; H = A["Hs"] if SHEET else a + A["pad"]; nu = 1.0 / Re
tag = A["tag"] or f"{geom}-a{a:g}-al{A['alpha']:g}-Re{Re:g}-t{tau:g}-h{h0:g}"
out = os.path.join(os.environ["TMPDIR"], "kata-wing4") if os.environ.get("TMPDIR") else "data"; os.makedirs(out, exist_ok=True)
state_f, res_f = os.path.join(out, f"disc-{tag}.npz"), os.path.join(out, f"disc-{tag}.json"); t0 = time.time()

def build():
    gmsh.initialize(); gmsh.option.setNumber("General.Terminal", 0); o = gmsh.model.occ
    box = o.addBox(-Lu, 0, -Hy, Lu + Ld, H, 2 * Hy); d = o.addDisk(0, 0, 0, 0.5, 0.5 * tau)
    o.rotate([(2, d)], 0, 0, 0, 1, 0, 0, np.pi / 2); o.rotate([(2, d)], 0, 0, 0, 0, 1, 0, alpha)            # into the (x, z) plane, then nose up
    span = H + 1 if SHEET else a; o.translate([(2, d)], 0, -1 if SHEET else 0, 0)
    body = [e for e in o.extrude([(2, d)], 0, span + (1 if SHEET else 0), 0) if e[0] == 3]
    if not SHEET:                                           # also below s = 0, so the cut leaves a clean face on the axis plane
        d2 = o.addDisk(0, 0, 0, 0.5, 0.5 * tau); o.rotate([(2, d2)], 0, 0, 0, 1, 0, 0, np.pi / 2); o.rotate([(2, d2)], 0, 0, 0, 0, 1, 0, alpha); o.translate([(2, d2)], 0, -1, 0)
        body += [e for e in o.extrude([(2, d2)], 0, 1, 0) if e[0] == 3]
    o.cut([(3, box)], body); o.synchronize(); ca, sa = np.cos(alpha), np.sin(alpha)
    Xc, Zc = f"(x*{ca}-z*{sa})", f"(x*{sa}+z*{ca})"; tip = "0" if SHEET else f"Max(0,y-{a})"
    dist = f"Sqrt(Max(0,Fabs({Xc})-0.5)^2+{Zc}^2+{tip}^2)"
    e = f"Min(0.7, Min({h0}+{A["gr"]}*{dist}, {A["hw"]}+0.10*Max(0,x-3)+0.5*Max(0,-x-1)+0.25*Max(0,Fabs(z)-1.2)+0.35*{tip}))"
    f = gmsh.model.mesh.field; i = f.add("MathEval"); f.setString(i, "F", e); f.setAsBackgroundMesh(i)
    for k in ("MeshSizeExtendFromBoundary", "MeshSizeFromPoints", "MeshSizeFromCurvature"): gmsh.option.setNumber("Mesh." + k, 0)
    gmsh.option.setNumber("Mesh.Algorithm3D", 10); gmsh.option.setNumber("General.NumThreads", 2); gmsh.model.mesh.generate(3)
    tags, xyz, _ = gmsh.model.mesh.getNodes(); et, _, en = gmsh.model.mesh.getElements(3); gmsh.finalize()
    idx = np.zeros(int(tags.max()) + 1, dtype=np.int64); idx[tags.astype(np.int64)] = np.arange(len(tags))
    return np.ascontiguousarray(xyz.reshape(-1, 3).T), np.ascontiguousarray(idx[np.concatenate([q.astype(np.int64) for q in en])].reshape(-1, 4).T)

saved = np.load(state_f) if os.path.exists(state_f) else None
P, Tt = (saved["P"], saved["t"]) if saved is not None else build()
m = MeshTet(P, Tt); b2 = Basis(m, ElementTetP2(), intorder=5); b1 = Basis(m, ElementTetP1(), intorder=5); n2, n1 = b2.N, b1.N
print(f"{tag}: {m.t.shape[1]} tets, {n2} velocity nodes, {'resumed' if saved is not None else 'new mesh'}, {time.time()-t0:.0f}s", flush=True)

bf = m.boundary_facets(); mid = m.p[:, m.facets[:, bf]].mean(axis=1); e = 1e-6
is_in = mid[0] < -Lu + e; is_out = mid[0] > Ld - e; is_ax = mid[1] < e; is_lid = mid[1] > H - e; is_y = np.abs(mid[2]) > Hy - e
is_body = ~(is_in | is_out | is_lid | is_y | is_ax); assert (np.hypot(mid[0, is_body], mid[2, is_body]) < 0.6).all(), "a boundary facet that is neither the box nor the wing"
assert (~(is_in | is_out | is_ax | is_lid | is_y | is_body)).sum() == 0
d2 = lambda s: b2.get_dofs(bf[s]).all() if s.any() else np.zeros(0, dtype=np.int64)
D = {k: d2(s) for k, s in dict(inl=is_in, ax=is_ax, lid=is_lid, y=is_y, body=is_body).items()}; X = b2.doflocs; cat = lambda *q: np.unique(np.concatenate(q))
fix = [cat(D["body"], D["inl"]), cat(D["body"], D["inl"], D["ax"], D["lid"]), cat(D["body"], D["inl"], D["y"])]      # u_x, u_s, u_y
gval = np.zeros((3, n2)); gval[0, D["inl"]] = 1.0; gval[0, D["body"]] = 0.0; pfix = b1.get_dofs(bf[is_out]).all()

rho = lambda w: w.x[1]
M = BilinearForm(lambda u, v, w: u * v * rho(w)).assemble(b2)
K = BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1] + u.grad[2] * v.grad[2]) * rho(w)).assemble(b2)
Mr2 = BilinearForm(lambda u, v, w: u * v / rho(w)).assemble(Basis(m, ElementTetP2(), intorder=4))
G = [BilinearForm(lambda p, v, w: -p * v.grad[0] * rho(w)).assemble(b1, b2), BilinearForm(lambda p, v, w: -p * (v.grad[1] * rho(w) + v)).assemble(b1, b2), BilinearForm(lambda p, v, w: -p * v.grad[2] * rho(w)).assemble(b1, b2)]
GT = [g.T.tocsr() for g in G]
L1 = BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1] + u.grad[2] * v.grad[2]) * rho(w)).assemble(b1); M1 = BilinearForm(lambda u, v, w: u * v * rho(w)).assemble(b1)
pfree = np.setdiff1d(np.arange(n1), pfix); Llu = spl.splu(L1[pfree][:, pfree].tocsc()); M1lu = spl.splu(M1.tocsc())
nt = m.t.shape[1]; nq = b2.dx.shape[1]; nb = b2.Nbfun; indptr = np.arange(0, nt * nq * nb + 1, nb, dtype=np.int32); indices = np.repeat(b2.element_dofs.T.astype(np.int32)[:, None, :], nq, axis=1).ravel(); Q = []
for k in range(4):
    v = np.empty((nt, nq, nb))
    for i in range(nb):
        f = b2.basis[i][0]; v[:, :, i] = np.broadcast_to(f.value if k == 0 else f.grad[k - 1], (nt, nq))
    Q.append(sp.csr_matrix((v.ravel(), indices, indptr), shape=(nt * nq, n2)))
Phi, Dx, Dy, Dz = Q; PhiT = Phi.T.tocsr(); Wq = (b2.dx * b2.global_coordinates().value[1]).ravel()
def conv(u):
    q = [Phi @ u[c] for c in range(3)]; return [PhiT @ (Wq * (q[0] * (Dx @ u[c]) + q[1] * (Dy @ u[c]) + q[2] * (Dz @ u[c]))) for c in range(3)]
a0 = 1.5 / dt; Aop = [(a0 * M + nu * K).tocsr(), (a0 * M + nu * (K + Mr2)).tocsr(), None]; Aop[2] = Aop[0]; Kop = [K, K + Mr2, K]
free = [np.setdiff1d(np.arange(n2), f) for f in fix]; Aff = [Aop[c][free[c]][:, free[c]].tocsr() for c in range(3)]; lift = [-(Aop[c][free[c]] @ gval[c]) for c in range(3)]; Pre = [sp.diags(1.0 / q.diagonal()) for q in Aff]

def forces(u, um2, p):                      # the residual of the momentum equations on the body's nodes, per radian
    N = conv(u); R = [M @ ((3 * u[c] - 4 * um2[0][c] + um2[1][c]) / (2 * dt)) + N[c] + nu * (Kop[c] @ u[c]) + G[c] @ p for c in range(3)]
    Fx, Fy = -float(R[0][D["body"]].sum()), -float(R[2][D["body"]].sum()); span = H if SHEET else a; edges = np.linspace(0, span, 17); sb = X[1, D["body"]]
    load = [[-float(R[c][D["body"]][(sb >= lo) & (sb < hi)].sum()) / (0.5 * (hi * hi - lo * lo)) for lo, hi in zip(edges[:-1], edges[1:])] for c in (0, 2)]   # force per span area in each ring
    return Fx, Fy, edges, load

if saved is not None: u, um, p, phi, phim, n_start, hist = saved["u"], saved["um"], saved["p"], saved["phi"], saved["phim"], int(saved["n"]), json.loads(str(saved["hist"]))
else:
    u = np.zeros((3, n2)); u[0] = 1.0
    for c in range(3): u[c, fix[c]] = gval[c, fix[c]]
    um = u.copy(); p = np.zeros(n1); phi = np.zeros(n1); phim = np.zeros(n1); n_start = 0; hist = []
umm = um.copy(); nsteps = int(round(T / dt)); every = max(1, int(round(1.0 / dt))); bad = 0
def save(n): np.savez_compressed(state_f + ".tmp.npz", u=u, um=um, p=p, phi=phi, phim=phim, n=n, hist=json.dumps(hist), P=m.p, t=m.t); os.replace(state_f + ".tmp.npz", state_f)
def report(n):
    span = H if SHEET else a; Fx, Fy, edges, load = forces(u, (um, umm), p); k = 4.0 / span ** 2
    hist.append(dict(t=n * dt, CD=k * Fx, CL=k * Fy, rate=float(np.sqrt(sum((u[c] - um[c]) @ (M @ (u[c] - um[c])) for c in range(3))) / dt)))
    print(f"t {n*dt:6.2f}  C_L {k*Fy:+.4f}  C_D {k*Fx:.4f}  rate {hist[-1]['rate']:.2e}  cg failures {bad}  {time.time()-t0:.0f}s", flush=True)
    json.dump(dict(tag=tag, geom=geom, a=a, alpha=A["alpha"], Re=Re, tau=tau, T=n * dt, dt=dt, h0=h0, H=H, Hy=Hy, Lu=Lu, Ld=Ld, ntets=int(nt), n2=int(n2), done=bool(n >= nsteps), cg_failures=bad,
                   CL=k * Fy, CD=k * Fx, rings=[float(v) for v in edges], load_x=[2 * v for v in load[0]], load_y=[2 * v for v in load[1]], hist=hist), open(res_f, "w"))
print(f"setup {time.time()-t0:.0f}s; starting at t = {n_start*dt:g} of {T:g}", flush=True)
for n in range(n_start, nsteps + 1):
    if n % every == 0 and n > n_start:
        report(n)
        if not np.isfinite(hist[-1]["rate"]) or hist[-1]["rate"] > 1e3: print("blew up"); sys.exit(2)
        if n % (2 * every) == 0: save(n)
    if n == nsteps: break
    ue = 2 * u - um if n else u; N = conv(ue); ps = p + (4 * phi - phim) / 3; un = np.zeros_like(u)
    for c in range(3):
        rhs = M @ ((4 * u[c] - um[c]) / (2 * dt)) - N[c] - G[c] @ ps; f = free[c]
        x, info = spl.cg(Aff[c], rhs[f] + lift[c], x0=ue[c][f], M=Pre[c], rtol=1e-9, atol=0, maxiter=500); bad += info != 0
        un[c] = gval[c]; un[c][f] = x
    r = a0 * (GT[0] @ un[0] + GT[1] @ un[1] + GT[2] @ un[2]); phin = np.zeros(n1); phin[pfree] = Llu.solve(r[pfree])
    dv = M1lu.solve(-(GT[0] @ un[0] + GT[1] @ un[1] + GT[2] @ un[2])); p = p + phin - nu * dv
    phim, phi = phi, phin; umm, um, u = um, u, un
    if not np.isfinite(u).all(): print(f"blew up at step {n + 1} (t = {(n + 1) * dt:g}): the convection is explicit, so try a smaller dt"); sys.exit(2)
save(nsteps); print(f"done {time.time()-t0:.0f}s: C_L {hist[-1]['CL']:.4f}  C_D {hist[-1]['CD']:.4f}")
