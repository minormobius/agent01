"""Are the tube's steady states stable to what their computation left out?

tube4.py keeps three symmetries: no dependence on the angle phi round the (x, w) plane, no swirl, and a mirror at
w = 0. This steps the LINEARISED equations about a saved tube state for a disturbance outside them:

    (u_x, u_rho, u_w)(x, rho, w) cos(m phi),  u_phi = -v(x, rho, w) sin(m phi)       m = 1, 2, ...
    m = 0: the same three components with no phi dependence, and v is the swirl u_phi itself (it uncouples)
(the sign is the one under which a uniform sideways velocity, u_rho = cos phi, u_phi = -sin phi, is the regular branch
s = u_rho + v; the audit of 2026-12-02, S01)
    parity = even: mirrored at w = 0 as the base flow is;  odd: antisymmetric there (u_w even, the rest odd)

m = 0 even without swirl is the family tube4.py already computed; m = 0 with v alone is pure swirl; m = 0 odd, and
every m >= 1, are new. Same discretisation and splitting as tube4.py. The diffusion operator couples u_rho and v
through 2m/rho^2; s = u_rho + v and a = u_rho - v uncouple it ((m - 1)^2 and (m + 1)^2 over rho^2), which also
gives the axis conditions: m = 1: a = 0, s free; otherwise both zero; u_x, u_w and p zero there for m >= 1.

The disturbance is renormalised every time unit and the growth rate read from the energy, log(E_n / E_{n-1}) / 2.
A real leading eigenvalue gives a constant; a complex pair gives an oscillation about the growth rate.

Not yet validated: before any growth rate from this is believed it needs a known-limit check (a sphere in a uniform
stream, against wake4.py's m = 1 eigenvalue) and a time-step check. `cg_failures` in the output counts velocity solves
that did not converge; a run with any is not to be used.

    python tstab4.py <tag> m [parity=even] [T=100] [dt=0.01]    ->  data/stab-<tag>-m<m>-<parity>.json
"""
import sys, os, time, json
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spl
from skfem import MeshTet, Basis, ElementTetP2, ElementTetP1, BilinearForm

tag = sys.argv[1]; mm = int(sys.argv[2]); par = sys.argv[3] if len(sys.argv) > 3 else "even"
T = float(sys.argv[4]) if len(sys.argv) > 4 else 100.0; dt = float(sys.argv[5]) if len(sys.argv) > 5 else 0.01
d = np.load(f"data/tube-{tag}.npz"); meta = json.load(open(f"data/tube-{tag}.json"))
Re, R, geom = meta["Re"], meta["R"], meta["geom"]; nu = 1.0 / Re; TUBE = geom in ("tube", "ribbon"); RIB = geom == "ribbon"
Lu, Ld, H = 8.0, 20.0, 8.0; wmax = R if TUBE else np.pi * R / 2; ODD = par == "odd"
t0 = time.time()
m = MeshTet(d["P"], d["t"]); b2 = Basis(m, ElementTetP2(), intorder=5); b1 = Basis(m, ElementTetP1(), intorder=5); n2, n1 = b2.N, b1.N
U = d["u"]; assert U.shape == (3, n2)
print(f"{tag}: Re {Re:g} R {R:g} {geom}, m = {mm}, {par}; {m.t.shape[1]} tets, {n2} velocity nodes", flush=True)

bf = m.boundary_facets(); mid = m.p[:, m.facets[:, bf]].mean(axis=1); e = 1e-6
is_in = mid[0] < -Lu + e; is_out = mid[0] > Ld - e; is_ax = mid[1] < e; is_w0 = mid[2] < e
is_wire = (np.hypot(mid[0], mid[2 if RIB else 1]) < 0.5 + 1e-3) & ~is_ax & ~is_w0
if TUBE:
    is_wall = (np.hypot(mid[1], mid[2]) > R - 0.05 * R) & ~is_in & ~is_out & ~is_ax & ~is_w0 & ~is_wire; is_lid = np.zeros_like(is_wall); is_w1 = np.zeros_like(is_wall)
else:
    is_wall = np.zeros_like(is_in); is_lid = mid[1] > H - e; is_w1 = mid[2] > wmax - e
d2 = lambda s: b2.get_dofs(bf[s]).all() if s.any() else np.zeros(0, dtype=np.int64)
d1 = lambda s: b1.get_dofs(bf[s]).all() if s.any() else np.zeros(0, dtype=np.int64)
D = {k: d2(s) for k, s in dict(inl=is_in, ax=is_ax, w0=is_w0, wire=is_wire, wall=is_wall, lid=is_lid, w1=is_w1).items()}
cat = lambda *a: np.unique(np.concatenate(a)).astype(np.int64)
hard = cat(D["wire"], D["wall"], D["inl"]); Z = np.zeros(0, dtype=np.int64)
axm = D["ax"] if mm >= 1 else Z                      # u_x, u_w vanish on the axis for m >= 1
w_odd = D["w0"] if ODD else Z                        # odd: u_x, u_rho, v vanish on w = 0
w_evn = Z if ODD else D["w0"]                        # even: u_w vanishes there
# unknowns: 0 u_x, 1 s = u_rho + v, 2 a = u_rho - v, 3 u_w
fix = [cat(hard, axm, w_odd),
       cat(hard, D["lid"], w_odd, Z if mm == 1 else D["ax"]),
       cat(hard, D["lid"], w_odd, D["ax"]),
       cat(hard, axm, w_evn, D["w1"])]
pfix = cat(d1(is_out), d1(is_ax) if mm >= 1 else Z, d1(is_w0) if ODD else Z); pfree = np.setdiff1d(np.arange(n1), pfix)

rho = lambda w: w.x[1]; b2r = Basis(m, ElementTetP2(), intorder=4); b1r = Basis(m, ElementTetP1(), intorder=4)   # order 4: no points on rho = 0
M = BilinearForm(lambda u, v, w: u * v * rho(w)).assemble(b2)
K = BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1] + u.grad[2] * v.grad[2]) * rho(w)).assemble(b2)
Mr2 = BilinearForm(lambda u, v, w: u * v / rho(w)).assemble(b2r)
G = [BilinearForm(lambda p, v, w: -p * v.grad[0] * rho(w)).assemble(b1, b2),
     BilinearForm(lambda p, v, w: -p * (v.grad[1] * rho(w) + v)).assemble(b1, b2),
     BilinearForm(lambda p, v, w: -p * v.grad[2] * rho(w)).assemble(b1, b2),
     mm * BilinearForm(lambda p, v, w: p * v).assemble(b1, b2)]                       # order: x, rho, w, v
GT = [g.T.tocsr() for g in G]
L1 = BilinearForm(lambda u, v, w: (u.grad[0] * v.grad[0] + u.grad[1] * v.grad[1] + u.grad[2] * v.grad[2]) * rho(w)).assemble(b1)
if mm: L1 = L1 + mm * mm * BilinearForm(lambda u, v, w: u * v / rho(w)).assemble(b1r)
M1 = BilinearForm(lambda u, v, w: u * v * rho(w)).assemble(b1)
Llu = spl.splu(L1[pfree][:, pfree].tocsc()); M1lu = spl.splu(M1.tocsc())

nt = m.t.shape[1]; nq = b2.dx.shape[1]; nb = b2.Nbfun
indptr = np.arange(0, nt * nq * nb + 1, nb, dtype=np.int32); indices = np.repeat(b2.element_dofs.T.astype(np.int32)[:, None, :], nq, axis=1).ravel(); Q = []
for k in range(4):
    v = np.empty((nt, nq, nb))
    for i in range(nb):
        f = b2.basis[i][0]; v[:, :, i] = np.broadcast_to(f.value if k == 0 else f.grad[k - 1], (nt, nq))
    Q.append(sp.csr_matrix((v.ravel(), indices, indptr), shape=(nt * nq, n2)))
Phi, Dx, Dy, Dz = Q; PhiT = Phi.T.tocsr(); rq = b2.global_coordinates().value[1].ravel(); W0 = b2.dx.ravel(); Wq = W0 * rq
Uq = [Phi @ U[c] for c in range(3)]; dU = [[Dk @ U[c] for Dk in (Dx, Dy, Dz)] for c in range(3)]      # dU[c][k] = d U_c / d x_k
def conv(u):                 # u = [u_x, u_rho, v, u_w]: (U . grad) u + (u . grad) U, weighted
    q = [Phi @ u[0], Phi @ u[1], Phi @ u[3]]; out = []
    for c, base in ((0, 0), (1, 1), (2, None), (3, 2)):
        adv = Uq[0] * (Dx @ u[c]) + Uq[1] * (Dy @ u[c]) + Uq[2] * (Dz @ u[c])
        if base is None: out.append(PhiT @ (Wq * adv + W0 * (Phi @ u[2]) * Uq[1]))               # v U_rho / rho
        else: out.append(PhiT @ (Wq * (adv + q[0] * dU[base][0] + q[1] * dU[base][1] + q[2] * dU[base][2])))
    return out

a0 = 1.5 / dt; op = [mm * mm, (mm - 1) ** 2, (mm + 1) ** 2, mm * mm]
A = [(a0 * M + nu * (K + c * Mr2)).tocsr() if c else (a0 * M + nu * K).tocsr() for c in op]
free = [np.setdiff1d(np.arange(n2), f) for f in fix]; Aff = [A[c][free[c]][:, free[c]].tocsr() for c in range(4)]; Pre = [sp.diags(1.0 / a.diagonal()) for a in Aff]
def to_sa(u): return [u[0], u[1] + u[2], u[1] - u[2], u[3]]
def from_sa(z): return np.array([z[0], (z[1] + z[2]) / 2, (z[1] - z[2]) / 2, z[3]])
def div(u): return GT[0] @ u[0] + GT[1] @ u[1] + GT[2] @ u[3] + GT[3] @ u[2]
def energy(u): return float(sum(u[c] @ (M @ u[c]) for c in range(4)))

rng = np.random.default_rng(1); X = b2.doflocs
z = [rng.standard_normal(n2) * np.exp(-((X[0] - 1.5) ** 2 + X[1] ** 2) / 4) for _ in range(4)]
for c in range(4): z[c][fix[c]] = 0.0
u = from_sa(z); u /= np.sqrt(energy(u)); um = u.copy(); p = np.zeros(n1); phi = np.zeros(n1); phim = np.zeros(n1)
bad = 0; hist = []; nsteps = int(round(T / dt)); every = int(round(1.0 / dt)); out = f"data/stab-{tag}-m{mm}-{par}.json"; Eprev = None
print(f"setup {time.time()-t0:.0f}s", flush=True)
for n in range(nsteps + 1):
    if n % every == 0 and n:
        E = energy(u); g = 0.5 * np.log(E) / (every * dt)        # the energy was 1 every*dt ago (S02)
        dv = M1lu.solve(-div(u)); share = [float(u[c] @ (M @ u[c]) / E) for c in range(4)]
        hist.append(dict(t=n * dt, growth=float(g), div=float(np.sqrt(dv @ (M1 @ dv) / E)), share=share))
        print(f"t {n*dt:6.1f} growth {g:+.5f}  div {hist[-1]['div']:.1e}  energy in x, rho, v, w: " + " ".join(f"{s:.2f}" for s in share) + f"  {time.time()-t0:.0f}s", flush=True)
        if not np.isfinite(E): print("blew up"); break
        s = 1.0 / np.sqrt(E); u *= s; um *= s; p *= s; phi *= s; phim *= s
        tail = [h["growth"] for h in hist[-20:]]
        json.dump(dict(tag=tag, Re=Re, R=R, m=mm, parity=par, dt=dt, cg_failures=bad, growth=float(np.mean(tail)), spread=float(np.max(tail) - np.min(tail)), hist=hist), open(out, "w"))
    if n == nsteps: break
    ue = 2 * u - um if n else u
    N = conv(ue); ps = p + (4 * phi - phim) / 3
    rhs = [M @ ((4 * u[c] - um[c]) / (2 * dt)) - N[c] for c in range(4)]
    rhs[0] -= G[0] @ ps; rhs[1] -= G[1] @ ps; rhs[2] -= G[3] @ ps; rhs[3] -= G[2] @ ps
    r = to_sa(rhs); x0 = to_sa(ue); zn = []
    for c in range(4):
        f = free[c]; x, info = spl.cg(Aff[c], r[c][f], x0=x0[c][f], M=Pre[c], rtol=1e-9, atol=0, maxiter=400)
        if info != 0: bad += 1; print(f"step {n}: CG did not converge on component {c} (info {info})", flush=True)
        y = np.zeros(n2); y[f] = x; zn.append(y)
    un = from_sa(zn)
    phin = np.zeros(n1); phin[pfree] = Llu.solve((a0 * div(un))[pfree])
    dv = M1lu.solve(-div(un)); p = p + phin - nu * dv
    phim, phi = phi, phin; um, u = u, un
print(f"done {time.time()-t0:.0f}s; growth {np.mean([h['growth'] for h in hist[-20:]]):+.5f}")
