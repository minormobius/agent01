# The equation on 24 circles (papers/p1/NOTE-four.md).  leaf4.py's sheet has edges sqrt(1 + eps^2 dt^2).  Look for
# a correction that depends on a corner only through the corner a of the closed surface under it and its angle:
#       f(v) = ( P(pi v), eps t(v) ) + D_a(t(v)),        D_a : circle -> R^4,  a = 1..24.
# Unit edges are then, for every edge a->b of the closed surface and every angle th,
#       | (e_ab, eps (h_ab(th) - th)) + D_b(h_ab(th)) - D_a(th) | = 1.
# Here: D_a as Fourier series with K modes, the equations at 2K+1 angles per edge, Newton's method with the
# smoothest correction each step (least squares with weights (1 + k^2)^s on mode k).  Reports the residual on a
# finer grid, the size of D and of its derivative, and then builds the sheet to n layers and tests it.
#   python3 circle.py <plain|mixed> [--K 16] [--eps 0.2] [--eta 0.15] [--seed 0] [--s 1] [--layers 7] [--pairs] [--out F.npz]
import numpy as np, sys, json, time, argparse, collections
import scipy.linalg as sl
from surf import Surface, lattice, develop
from leaf4 import closed_surface, connection

def turns(M, th):
    d = np.stack([np.cos(th), np.sin(th)]); e = M @ d; return th + np.arctan2(d[0] * e[1] - d[1] * e[0], (d * e).sum(0))

Q = 1    # every matrix sends th + pi to h(th) + pi, and the solution found has even modes only: Q = 2 keeps just those (mode k is cos, sin of Q k th)

def basis(th, K):
    k = Q * np.arange(1, K + 1); return np.concatenate([np.ones((len(th), 1)), np.cos(np.outer(th, k)), np.sin(np.outer(th, k))], 1)

def dbasis(th, K):
    k = Q * np.arange(1, K + 1); return np.concatenate([np.zeros((len(th), 1)), -k * np.sin(np.outer(th, k)), k * np.cos(np.outer(th, k))], 1)

class Problem:
    def __init__(self, S, cls, nc, M, eps, base=None):
        self.nc = nc; self.eps = eps; seen = {}
        for t in S.T:
            for i in range(3):
                u, v = t[i], t[(i + 1) % 3]; a, b = cls[u], cls[v]
                if a < b: seen.setdefault((a, b), S.P[v] - S.P[u])
        self.edges = sorted(seen); self.e = np.array([np.append(seen[k], 0.0) for k in self.edges]); self.M = [M[k] for k in self.edges]
        self.L = np.vstack([np.eye(3), np.zeros((1, 3))]); self.u = np.zeros((nc, 4))
        if base is not None:                                                   # a base surface that is itself in R^4: a corner at P goes to L P + u_c
            self.L, self.u = base; self.e = self.e[:, :3] @ self.L.T + self.u[[b for a, b in self.edges]] - self.u[[a for a, b in self.edges]]
    def residual(self, C, th, K, jac=False):
        """C: (nc, 4, 2K+1).  Returns the residuals |edge|^2 - 1 at the angles th of every edge, and the Jacobian"""
        n = len(th); m = 2 * K + 1; B0 = basis(th, K); R = []; J = np.zeros((len(self.edges) * n, self.nc * 4 * m)) if jac else None
        for i, (a, b) in enumerate(self.edges):
            h = turns(self.M[i], th); B1 = basis(h, K)
            E = np.tile(self.e[i], (n, 1)); E[:, 3] += self.eps * (h - th); E = E + B1 @ C[b].T - B0 @ C[a].T
            R.append((E * E).sum(1) - 1)
            if jac:
                rows = slice(i * n, (i + 1) * n)
                for d in range(4):
                    J[rows, (b * 4 + d) * m:(b * 4 + d + 1) * m] += 2 * E[:, [d]] * B1
                    J[rows, (a * 4 + d) * m:(a * 4 + d + 1) * m] -= 2 * E[:, [d]] * B0
        return np.concatenate(R), J

def solve(Pb, K, s=1.0, C=None, its=30, log=print, over=1, lam=1e-9):
    m = 2 * K + 1; th = 2 * np.pi * (np.arange(over * m) + 0.5) / (over * m); k = Q * np.concatenate([[0], np.arange(1, K + 1), np.arange(1, K + 1)])
    w = np.tile((1.0 + k * k) ** (-s / 2), Pb.nc * 4)                         # smooth corrections are cheap, rough ones dear
    if C is None: C = np.zeros((Pb.nc, 4, m))
    if over == 1:                                                              # as many unknowns as wanted: the smoothest exact step
        for it in range(its):
            r, J = Pb.residual(C, th, K, jac=True)
            if np.abs(r).max() < 1e-13: break
            y = np.linalg.lstsq(J * w, -r, rcond=1e-12)[0]; C = C + (w * y).reshape(C.shape)
            log(f'    K {K} step {it}: residual {np.abs(r).max():.2e}, correction {np.abs(w * y).max():.2e}')
        return C
    r, J = Pb.residual(C, th, K, jac=True)                                     # more equations than unknowns: Levenberg-Marquardt
    for it in range(its):
        A = J * w; n = A.shape[1]; scale = np.sqrt((A * A).sum() / n)
        y = sl.lstsq(np.vstack([A, np.sqrt(lam) * scale * np.eye(n)]), np.concatenate([-r, np.zeros(n)]), lapack_driver='gelsy', check_finite=False)[0]
        C1 = C + (w * y).reshape(C.shape); r1, J1 = Pb.residual(C1, th, K, jac=True); step = np.abs(w * y).max()
        if np.linalg.norm(r1) < np.linalg.norm(r): C, r, J = C1, r1, J1; lam = max(lam * 0.3, 1e-13); ok = 'taken'
        else: lam *= 10; ok = 'refused'
        log(f'    K {K} step {it}: residual max {np.abs(r).max():.2e} rms {np.sqrt((r * r).mean()):.2e}, step {step:.2e} {ok}, damping {lam:.0e}')
        if step < 1e-11 or lam > 1e3: break
    return C

def galerkin(Pb, K, s=1.0, C=None, its=25, log=print, sigma=0.0, least=False):
    """Newton on the Fourier modes of the equations up to K (so no wiggle between sample points), each step the smoothest.
    The Jacobian is kept as two blocks per edge (one for each end), never as one matrix."""
    m = 2 * K + 1; nf = 4 * Q * m; th = 2 * np.pi * np.arange(nf) / nf; B0 = basis(th, K); Pm = B0.T * (2.0 / nf); Pm[0] /= 2; ne = len(Pb.edges)
    k = Q * np.concatenate([[0], np.arange(1, K + 1), np.arange(1, K + 1)]); w1 = (1.0 + k * k) ** (-s / 2) * np.exp(-sigma * k); w = np.tile(w1, Pb.nc * 4)
    rho = 1 / w1                                                              # rows scaled the other way, to keep the system well conditioned
    if C is None: C = np.zeros((Pb.nc, 4, m))
    hs = [turns(Mi, th) for Mi in Pb.M]; B1s = [basis(h, K) for h in hs]; at = collections.defaultdict(list)
    for i, (a, b) in enumerate(Pb.edges): at[a].append((i, 0)); at[b].append((i, 1))
    for it in range(its):
        r = np.zeros((ne, m)); blk = [[None, None] for _ in range(ne)]; worst = 0
        for i, (a, b) in enumerate(Pb.edges):
            E = np.tile(Pb.e[i], (nf, 1)); E[:, 3] += Pb.eps * (hs[i] - th); E = E + B1s[i] @ C[b].T - B0 @ C[a].T
            ri = (E * E).sum(1) - 1; worst = max(worst, np.abs(ri).max()); r[i] = Pm @ ri
            blk[i][0] = np.hstack([-(rho[:, None] * (Pm @ (2 * E[:, [d]] * B0))) * w1 for d in range(4)])       # m x 4m, end a
            blk[i][1] = np.hstack([(rho[:, None] * (Pm @ (2 * E[:, [d]] * B1s[i]))) * w1 for d in range(4)])    # end b
        G = np.zeros((ne * m, ne * m))
        for c, lst in at.items():
            for i, x in lst:
                for j, y in lst:
                    if j >= i: G[i * m:(i + 1) * m, j * m:(j + 1) * m] += blk[i][x] @ blk[j][y].T
        G[np.diag_indices_from(G)] += 1e-14 * np.trace(G) / len(G)            # only the upper triangle is filled, and only it is read below
        def At(x):                                                             # A^T x, corner by corner
            out = np.zeros((Pb.nc, 4 * m)); x = x.reshape(ne, m)
            for c, lst in at.items():
                for i, e in lst: out[c] += blk[i][e].T @ x[i]
            return out.ravel()
        def Av(z):
            out = np.zeros((ne, m)); z = z.reshape(Pb.nc, 4 * m)
            for c, lst in at.items():
                for i, e in lst: out[i] += blk[i][e] @ z[c]
            return out.ravel()
        # least=False: the smallest step that solves the linearised equations.  least=True: the smallest D that does
        rs = (rho * r).ravel(); rhs = Av(C.ravel() / w) - rs if least else -rs
        y = At(sl.cho_solve(sl.cho_factor(G, lower=False, overwrite_a=True, check_finite=False), rhs, check_finite=False)); del G
        Cn = (w * y).reshape(C.shape) if least else C + (w * y).reshape(C.shape); step = np.abs(Cn - C).max(); C = Cn
        log(f'    K {K} step {it}: modes of the residual up to K {np.abs(r).max():.2e}, residual {worst:.2e}, step {step:.2e}')
        if step < 2e-11: break
    return C

def margin(Pb, btris, M, C, K, n=720):
    """Do neighbouring copies of a triangle stay apart?  Over a triangle (a, b, c) of the closed surface the copies form
    a family of triangles T(th).  They sweep without folding if, at every th, the three corners move off the plane of
    T(th) to the same side: some direction u across the plane has u . (velocity of each corner) > 0.  Returns the
    smallest such speed over all triangles and angles (the best u for each), and the same before the correction."""
    th = 2 * np.pi * np.arange(n) / n; dt = 1e-6; idx = {e: i for i, e in enumerate(Pb.edges)}; us = np.stack([np.cos(np.pi * np.arange(360) / 180), np.sin(np.pi * np.arange(360) / 180)])
    def corner(Cx, c, t, e, rate):                                            # a corner of the copy at angle t, and its velocity as th moves
        p = np.tile(e, (len(t), 1)); p[:, 3] += Pb.eps * t; p = p + basis(t, K) @ Cx[c].T
        v = np.concatenate([np.zeros((len(t), 3)), Pb.eps * np.ones((len(t), 1))], 1) + dbasis(t, K) @ Cx[c].T; return p, v * rate[:, None]
    best = [np.inf, np.inf]; one = np.ones(n); zero = np.zeros(4)
    for a, b, c in btris:
        tb, tc = turns(M[a, b], th), turns(M[a, c], th); hb = (turns(M[a, b], th + dt) - turns(M[a, b], th - dt)) / (2 * dt); hc = (turns(M[a, c], th + dt) - turns(M[a, c], th - dt)) / (2 * dt)
        for k, Cx in enumerate((C, np.zeros_like(C))):
            (pa, va), (pb, vb), (pc, vc) = corner(Cx, a, th, zero, one), corner(Cx, b, tb, Pb.e[idx[a, b]], hb), corner(Cx, c, tc, Pb.e[idx[a, c]], hc)
            for j in range(n):
                Q = np.linalg.qr(np.stack([pb[j] - pa[j], pc[j] - pa[j]]).T, mode='complete')[0][:, 2:]          # the two directions across the triangle
                N = np.stack([va[j], vb[j], vc[j]]) @ Q; best[k] = min(best[k], (N @ us).min(0).max())
    return best

def grow_modes(C, K2):
    K = (C.shape[2] - 1) // 2; out = np.zeros(C.shape[:2] + (2 * K2 + 1,)); out[:, :, 0] = C[:, :, 0]
    out[:, :, 1:K + 1] = C[:, :, 1:K + 1]; out[:, :, K2 + 1:K2 + 1 + K] = C[:, :, K + 1:]; return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('--K', type=int, default=16); ap.add_argument('--eps', type=float, default=0.2)
    ap.add_argument('--eta', type=float, default=0.15); ap.add_argument('--seed', type=int, default=0); ap.add_argument('--s', type=float, default=1.0)
    ap.add_argument('--layers', type=int, default=7); ap.add_argument('--pairs', action='store_true'); ap.add_argument('--out', default=''); ap.add_argument('--periods', type=int, default=3); ap.add_argument('--angle', type=float, default=0.3); ap.add_argument('--even', action='store_true'); ap.add_argument('--start', default=''); ap.add_argument('--base', default=''); ap.add_argument('--polish', action='store_true'); ap.add_argument('--over', type=int, default=1); ap.add_argument('--lam', type=float, default=1e-6); ap.add_argument('--its', type=int, default=30); ap.add_argument('--K0', type=int, default=4); ap.add_argument('--galerkin', action='store_true'); ap.add_argument('--load', default=''); ap.add_argument('--sigma', type=float, default=0.0); ap.add_argument('--least', action='store_true'); ap.add_argument('--sheet', default='')
    a = ap.parse_args(); t0 = time.time(); Q = 2 if a.even else 1; S = Surface(*lattice(a.surface, a.periods)); cls, nc, btris = closed_surface(S)
    M, gens, worst, size = connection(nc, btris, a.eta, a.seed)
    if a.load:                                                                 # a stored solution carries its own matrices and eps
        z = np.load(a.load); a.eps = float(z['eps']); Q = int(z['q']) if 'q' in z else 1
        if 'M' in z: M = {}; [M.update({(int(u), int(v)): m, (int(v), int(u)): np.linalg.inv(m)}) for (u, v), m in zip(z['edges'], z['M'])]; size = max(np.abs(m - np.eye(2)).max() for m in M.values())
    base = None
    if a.base: zb = np.load(a.base); base = (zb['L'], zb['u'])
    if a.load and 'L' in np.load(a.load): zb = np.load(a.load); base = (zb['L'], zb['u'])
    Pb = Problem(S, cls, nc, M, a.eps, base)
    if base is not None: print(f'base surface in R^4: its edges rise up to {np.abs(Pb.e[:, 3]).max():.3f} along w, lengths within {np.abs(np.linalg.norm(Pb.e, axis=1) - 1).max():.1e} of 1', flush=True)
    print(f'{nc} circles, {len(Pb.edges)} edges; matrices within {size:.3f} of the identity; eps {a.eps}; unknowns {nc * 4 * (2 * a.K + 1)}, equations {len(Pb.edges) * (2 * a.K + 1)}', flush=True)
    C = None; K = min(a.K0, a.K)
    if a.load: C = np.load(a.load)['C']; K = (C.shape[2] - 1) // 2
    if a.start: z = np.load(a.start); C = z['C']; Q = int(z['q']) if 'q' in z else 1; K = min(2 * ((C.shape[2] - 1) // 2), a.K)      # go on from a stored solution (same eps, eta, seed)
    if a.load and a.out: np.savez(a.out, C=C, q=Q, L=Pb.L, u=Pb.u, eps=a.eps, eta=a.eta, seed=a.seed, surface=a.surface, edges=np.array(Pb.edges), M=np.array(Pb.M))
    while True:
        C0 = C if C is None else grow_modes(C, K)
        if not a.load: C = galerkin(Pb, K, a.s, C0, its=a.its, sigma=a.sigma, least=a.least) if a.galerkin else solve(Pb, K, a.s, C0, over=a.over, lam=a.lam, its=a.its)
        fine = 2 * np.pi * np.arange(16 * Q * K) / (16 * Q * K)
        if C0 is not None and not a.load:
            dC = C - C0; print(f'  change from the last K: {np.abs(np.einsum("tm,adm->atd", basis(fine, K), dC)).max():.2e} in D, {np.abs(np.einsum("tm,adm->atd", dbasis(fine, K), dC)).max():.2e} in its derivative', flush=True)
        r, _ = Pb.residual(C, fine, K); amp = np.sqrt((C[:, :, 1:] ** 2).reshape(nc, 4, 2, K).sum(2)).max((0, 1))      # size of mode k
        D = np.einsum('tm,adm->atd', basis(fine, K), C); dD = np.einsum('tm,adm->atd', dbasis(fine, K), C)
        kq = Q * np.arange(1, K + 1); e2 = (C[:, :, 1:] ** 2).reshape(nc, 4, 2, K).sum((0, 1, 2)) / 2
        print(f'  mean-square size of D and its first four derivatives: ' + ' '.join(f'{np.sqrt((e2 * kq ** (2.0 * j)).sum()):.4f}' for j in range(5)), flush=True)
        print(f'K {K}: residual off the grid {np.abs(r).max():.2e} (rms {np.sqrt((r * r).mean()):.2e}); |D| up to {np.linalg.norm(D[:, :, :3], axis=2).max():.4f} across, {np.abs(D[:, :, 3]).max():.4f} along w; '
              f'|dD/dth| up to {np.linalg.norm(dD[:, :, :3], axis=2).max():.4f} across, {np.abs(dD[:, :, 3]).max():.4f} along w (eps {a.eps}); modes 1, K/2, K: {amp[0]:.1e} {amp[K // 2 - 1]:.1e} {amp[K - 1]:.1e}; height rises with the angle at a rate of at least {a.eps + dD[:, :, 3].min():.4f} ({time.time() - t0:.0f}s)', flush=True)
        if a.out and not a.load: np.savez(a.out, C=C, q=Q, L=Pb.L, u=Pb.u, eps=a.eps, eta=a.eta, seed=a.seed, surface=a.surface, edges=np.array(Pb.edges), M=np.array(Pb.M))
        if K >= a.K or a.load: break
        K = min(2 * K, a.K)
    if a.out: np.savez(a.out, C=C, q=Q, L=Pb.L, u=Pb.u, eps=a.eps, eta=a.eta, seed=a.seed, surface=a.surface, edges=np.array(Pb.edges), M=np.array(Pb.M))
    mg = margin(Pb, btris, M, C, K); print(f'copies of a triangle move apart at a speed of at least {mg[0]:.4f} per unit of angle (before the correction {mg[1]:.4f}); positive means they do not fold over', flush=True)
    # the sheet
    V, tris, ringno, img, timg = develop(S, a.layers); tris = [tuple(t) for t in tris]; c = np.array([cls[img[v]] for v in range(V)]); nb = collections.defaultdict(set)
    for tr in tris:
        for i in range(3): nb[tr[i]].add(tr[(i + 1) % 3]); nb[tr[(i + 1) % 3]].add(tr[i])
    from leaf4 import turn
    t = np.full(V, np.nan); t[0] = a.angle; q = collections.deque([0])
    while q:
        u = q.popleft()
        for v in nb[u]:
            if np.isnan(t[v]): t[v] = turn(M[c[u], c[v]], t[u]); q.append(v)
    x0 = np.array([Pb.L @ S.P[img[v]] + Pb.u[c[v]] + np.array([0, 0, 0, a.eps * t[v]]) for v in range(V)]); Bv = basis(t, K); x = x0 + np.einsum('vm,vdm->vd', Bv, C[c])
    E = np.array([(u, v) for u in nb for v in nb[u] if u < v]); L = np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1); L0 = np.linalg.norm(x0[E[:, 0]] - x0[E[:, 1]], axis=1)
    print(f'sheet, {a.layers} layers, {len(tris)} triangles: edges were {L0.min():.6f} to {L0.max():.6f}, now within {np.abs(L - 1).max():.2e} of 1', flush=True)
    if a.polish:                                                               # the last step to exactly unit: Newton on the lengths of this finite sheet, smallest moves
        from four import MeshD, settle
        Mh = MeshD(tris, V); y = settle(Mh, x.copy(), np.ones(len(Mh.lengths(x))), its=12)
        print(f'  polished: edges within {np.abs(Mh.lengths(y) - 1).max():.1e} of 1, corners moved at most {np.linalg.norm(y - x, axis=1).max():.2e}; crossings {Mh.crossings(y)}, closest approach {Mh.gap(y, 1e-3):.3e}', flush=True); x = y
    if a.sheet: json.dump(dict(P=x.tolist(), T=[list(map(int, tr)) for tr in tris]), open(a.sheet, 'w'))
    if a.pairs:
        from four import MeshD, gap_of
        Mh = MeshD(tris, V); print(f'  pair against pair: crossings before {Mh.crossings(x0)}, after {Mh.crossings(x)}; closest approach before {gap_of(Mh, x0):.3e}, after {gap_of(Mh, x):.3e} ({time.time() - t0:.0f}s)', flush=True)
