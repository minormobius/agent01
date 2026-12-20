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
from surf import Surface, lattice, develop
from leaf4 import closed_surface, connection

def turns(M, th):
    d = np.stack([np.cos(th), np.sin(th)]); e = M @ d; return th + np.arctan2(d[0] * e[1] - d[1] * e[0], (d * e).sum(0))

def basis(th, K):
    k = np.arange(1, K + 1); return np.concatenate([np.ones((len(th), 1)), np.cos(np.outer(th, k)), np.sin(np.outer(th, k))], 1)

def dbasis(th, K):
    k = np.arange(1, K + 1); return np.concatenate([np.zeros((len(th), 1)), -k * np.sin(np.outer(th, k)), k * np.cos(np.outer(th, k))], 1)

class Problem:
    def __init__(self, S, cls, nc, M, eps):
        self.nc = nc; self.eps = eps; seen = {}
        for t in S.T:
            for i in range(3):
                u, v = t[i], t[(i + 1) % 3]; a, b = cls[u], cls[v]
                if a < b: seen.setdefault((a, b), S.P[v] - S.P[u])
        self.edges = sorted(seen); self.e = np.array([seen[k] for k in self.edges]); self.M = [M[k] for k in self.edges]
    def residual(self, C, th, K, jac=False):
        """C: (nc, 4, 2K+1).  Returns the residuals |edge|^2 - 1 at the angles th of every edge, and the Jacobian"""
        n = len(th); m = 2 * K + 1; B0 = basis(th, K); R = []; J = np.zeros((len(self.edges) * n, self.nc * 4 * m)) if jac else None
        for i, (a, b) in enumerate(self.edges):
            h = turns(self.M[i], th); B1 = basis(h, K)
            E = np.concatenate([np.tile(self.e[i], (n, 1)), self.eps * (h - th)[:, None]], 1) + B1 @ C[b].T - B0 @ C[a].T
            R.append((E * E).sum(1) - 1)
            if jac:
                rows = slice(i * n, (i + 1) * n)
                for d in range(4):
                    J[rows, (b * 4 + d) * m:(b * 4 + d + 1) * m] += 2 * E[:, [d]] * B1
                    J[rows, (a * 4 + d) * m:(a * 4 + d + 1) * m] -= 2 * E[:, [d]] * B0
        return np.concatenate(R), J

def solve(Pb, K, s=1.0, C=None, its=30, log=print, over=1, lam=1e-9):
    m = 2 * K + 1; th = 2 * np.pi * (np.arange(over * m) + 0.5) / (over * m); k = np.concatenate([[0], np.arange(1, K + 1), np.arange(1, K + 1)])
    w = np.tile((1.0 + k * k) ** (-s / 2), Pb.nc * 4)                         # smooth corrections are cheap, rough ones dear
    if C is None: C = np.zeros((Pb.nc, 4, m))
    for it in range(its):
        r, J = Pb.residual(C, th, K, jac=True)
        if np.abs(r).max() < 1e-13: break
        A = J * w
        if over == 1: y = np.linalg.lstsq(A, -r, rcond=1e-12)[0]                    # as many unknowns as wanted: the smoothest exact step
        else: G = A.T @ A; y = np.linalg.solve(G + lam * np.trace(G) / len(G) * np.eye(len(G)), -A.T @ r)   # more equations: least squares, damped
        C = C + (w * y).reshape(C.shape)
        log(f'    K {K} step {it}: residual {np.abs(r).max():.2e}, correction {np.abs(w * y).max():.2e}')
        if np.abs(w * y).max() < 1e-9 or (over > 1 and it >= 7): break
    return C

def grow_modes(C, K2):
    K = (C.shape[2] - 1) // 2; out = np.zeros(C.shape[:2] + (2 * K2 + 1,)); out[:, :, 0] = C[:, :, 0]
    out[:, :, 1:K + 1] = C[:, :, 1:K + 1]; out[:, :, K2 + 1:K2 + 1 + K] = C[:, :, K + 1:]; return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('--K', type=int, default=16); ap.add_argument('--eps', type=float, default=0.2)
    ap.add_argument('--eta', type=float, default=0.15); ap.add_argument('--seed', type=int, default=0); ap.add_argument('--s', type=float, default=1.0)
    ap.add_argument('--layers', type=int, default=7); ap.add_argument('--pairs', action='store_true'); ap.add_argument('--out', default=''); ap.add_argument('--periods', type=int, default=3); ap.add_argument('--over', type=int, default=1); ap.add_argument('--lam', type=float, default=1e-9)
    a = ap.parse_args(); t0 = time.time(); S = Surface(*lattice(a.surface, a.periods)); cls, nc, btris = closed_surface(S)
    M, gens, worst, size = connection(nc, btris, a.eta, a.seed); Pb = Problem(S, cls, nc, M, a.eps)
    print(f'{nc} circles, {len(Pb.edges)} edges; matrices within {size:.3f} of the identity; eps {a.eps}; unknowns {nc * 4 * (2 * a.K + 1)}, equations {len(Pb.edges) * (2 * a.K + 1)}', flush=True)
    C = None; K = 4
    while True:
        C = solve(Pb, K, a.s, C if C is None else grow_modes(C, K), over=a.over, lam=a.lam); fine = 2 * np.pi * np.arange(16 * K) / (16 * K)
        r, _ = Pb.residual(C, fine, K); amp = np.sqrt((C[:, :, 1:] ** 2).reshape(nc, 4, 2, K).sum(2)).max((0, 1))      # size of mode k
        D = np.einsum('tm,adm->atd', basis(fine, K), C); dD = np.einsum('tm,adm->atd', dbasis(fine, K), C)
        print(f'K {K}: residual off the grid {np.abs(r).max():.2e} (rms {np.sqrt((r * r).mean()):.2e}); |D| up to {np.linalg.norm(D[:, :, :3], axis=2).max():.4f} across, {np.abs(D[:, :, 3]).max():.4f} along w; '
              f'|dD/dth| up to {np.linalg.norm(dD[:, :, :3], axis=2).max():.4f} across, {np.abs(dD[:, :, 3]).max():.4f} along w (eps {a.eps}); modes 1, K/2, K: {amp[0]:.1e} {amp[K // 2 - 1]:.1e} {amp[K - 1]:.1e}; height rises with the angle at a rate of at least {a.eps + dD[:, :, 3].min():.4f} ({time.time() - t0:.0f}s)', flush=True)
        if K >= a.K: break
        K = min(2 * K, a.K)
    if a.out: np.savez(a.out, C=C, eps=a.eps, eta=a.eta, seed=a.seed)
    # the sheet
    V, tris, ringno, img, timg = develop(S, a.layers); tris = [tuple(t) for t in tris]; c = np.array([cls[img[v]] for v in range(V)]); nb = collections.defaultdict(set)
    for tr in tris:
        for i in range(3): nb[tr[i]].add(tr[(i + 1) % 3]); nb[tr[(i + 1) % 3]].add(tr[i])
    from leaf4 import turn
    t = np.full(V, np.nan); t[0] = 0.3; q = collections.deque([0])
    while q:
        u = q.popleft()
        for v in nb[u]:
            if np.isnan(t[v]): t[v] = turn(M[c[u], c[v]], t[u]); q.append(v)
    x0 = np.array([np.append(S.P[img[v]], a.eps * t[v]) for v in range(V)]); Bv = basis(t, K); x = x0 + np.einsum('vm,vdm->vd', Bv, C[c])
    E = np.array([(u, v) for u in nb for v in nb[u] if u < v]); L = np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1); L0 = np.linalg.norm(x0[E[:, 0]] - x0[E[:, 1]], axis=1)
    print(f'sheet, {a.layers} layers, {len(tris)} triangles: edges were {L0.min():.6f} to {L0.max():.6f}, now within {np.abs(L - 1).max():.2e} of 1', flush=True)
    if a.pairs:
        from four import MeshD, gap_of
        Mh = MeshD(tris, V); print(f'  pair against pair: crossings before {Mh.crossings(x0)}, after {Mh.crossings(x)}; closest approach before {gap_of(Mh, x0):.3e}, after {gap_of(Mh, x):.3e} ({time.time() - t0:.0f}s)', flush=True)
