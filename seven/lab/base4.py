# A base surface for circle.py that is not over-braced (papers/p1/NOTE-four.md, "A base that uses the fourth axis").
#
# The lattice surface S lies in R^3 and its closed quotient has 84 edges on 24 corners: 72 coordinates, so it is
# over-braced there (its rigidity matrix has rank 69, fifteen self-stresses), and the fourth axis does not help to
# first order.  Here the surface is moved into R^4 with its periods free: a corner at P goes to L P + u_c, with L a
# 4x3 matrix near the inclusion of R^3 and u_c in R^4 the same for every copy of corner c.  Unit edges are 84
# equations in 12 + 96 unknowns.  With the periods fixed the only solution near S is S; with them free Newton's
# method lands on surfaces that rise and fall along w, whose rigidity matrix (84 rows, 96 columns) has rank 84.
#
# Reports: the edge error, how far the edges rise along w, the smallest singular values of the rigidity matrix,
# and whether a block of the surface is embedded both in R^4 and after w is dropped (the second is what keeps
# copies over different triangles apart, whatever their heights).
#   python3 base4.py <plain|mixed> [--amp 0.3] [--seeds 6] [--out base.npz]
import numpy as np, argparse
from surf import Surface, lattice
from leaf4 import closed_surface, connection
from circle import Problem
import geom
from four import MeshD, gap_of

def find(e3, ed, nc, amp, seed, its=80):
    ne = len(ed); ia = [a for a, b in ed]; ib = [b for a, b in ed]; rng = np.random.default_rng(seed)
    u = np.zeros((nc, 4)); u[:, 3] = amp * rng.standard_normal(nc); L = np.vstack([np.eye(3), np.zeros((1, 3))])
    for it in range(its):
        E = e3 @ L.T + u[ib] - u[ia]; r = (E * E).sum(1) - 1
        if np.abs(r).max() < 1e-14: break
        J = np.zeros((ne, 12 + nc * 4))
        for i in range(ne):
            J[i, :12] = 2 * np.outer(E[i], e3[i]).ravel(); J[i, 12 + 4 * ib[i]:16 + 4 * ib[i]] = 2 * E[i]; J[i, 12 + 4 * ia[i]:16 + 4 * ia[i]] = -2 * E[i]
        dx = np.linalg.lstsq(J, r, rcond=1e-10)[0]; L = L - dx[:12].reshape(4, 3); u = u - dx[12:].reshape(nc, 4)
    E = e3 @ L.T + u[ib] - u[ia]; R = np.zeros((ne, nc * 4))
    for i in range(ne): R[i, 4 * ib[i]:4 * ib[i] + 4] = E[i]; R[i, 4 * ia[i]:4 * ia[i] + 4] = -E[i]
    return L, u - u.mean(0), E, np.linalg.svd(R, compute_uv=False)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('surface'); ap.add_argument('--amp', type=float, default=0.3); ap.add_argument('--seeds', type=int, default=6)
    ap.add_argument('--out', default=''); ap.add_argument('--periods', type=int, default=3); a = ap.parse_args()
    S = Surface(*lattice(a.surface, a.periods)); cls, nc, btris = closed_surface(S); M, gens, worst, size = connection(nc, btris, 0.15, 0); Pb = Problem(S, cls, nc, M, 0.2)
    e3 = Pb.e[:, :3]; ed = Pb.edges; P = np.array(S.P, float); T = np.array(S.T); c = np.array([cls[v] for v in range(len(P))])
    L, u, E, sv = find(e3, ed, nc, 0.0, 0); print(f'{a.surface}: {nc} corners, {len(ed)} edges. Flat: rigidity rank {(sv > 1e-9).sum()} of {len(ed)}', flush=True)
    M3 = geom.Mesh(T, len(P)); M4 = MeshD([tuple(t) for t in T], len(P)); best = None
    for seed in range(a.seeds):
        L, u, E, sv = find(e3, ed, nc, a.amp, seed); err = np.abs(np.linalg.norm(E, axis=1) - 1).max(); x = P @ L.T + u[c]
        ok3 = M3.crossings(x[:, :3].copy()) == 0; g3 = M3.gap(x[:, :3].copy()); ok4 = M4.crossings(x) == 0; g4 = gap_of(M4, x)
        print(f'  seed {seed}: edge error {err:.1e}; edges rise up to {np.abs(E[:, 3]).max():.3f} along w; periods scaled {np.linalg.svd(L, compute_uv=False).round(4)}; rigidity rank {(sv > 1e-9).sum()}, '
              f'smallest singular values {sv[-1]:.4f} {sv[-2]:.4f} {sv[-3]:.4f}; block of {len(T)} triangles: in R^4 crossings {"none" if ok4 else "SOME"}, gap {g4:.3f}; with w dropped crossings {"none" if ok3 else "SOME"}, gap {g3:.3f}', flush=True)
        if err < 1e-12 and ok3 and ok4 and (best is None or sv[-1] > best[0]): best = (sv[-1], seed, L, u)
    if best and a.out: np.savez(a.out, L=best[2], u=best[3], surface=a.surface, amp=a.amp, seed=best[1]); print(f'kept seed {best[1]}: smallest singular value {best[0]:.4f} -> {a.out}')
