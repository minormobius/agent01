# Check a sheet in R^4 from scratch, with no code shared with four.py's contact search:
#   is it the {3,7} disk of n layers, are all edges unit, how close do two triangles that share no corner come.
# The distance between two triangles is found by trying every pair of faces (corner, edge or inside of one against
# corner, edge or inside of the other, 49 pairs): the closest points of the two flats, kept when both lie in their
# faces.  The least such distance is the distance between the triangles; zero means they meet.
# Every pair of triangles whose bounding boxes come within `cut` is tried; the rest are further apart than `cut`.
# The triangles are dealt out to several processes, each taking its own against all later ones: the same pairs and the
# same tests as one process, only sooner.
#   python3 verify4.py <sheet.json> [cut] [processes]        # cut defaults to 1.0, processes to the number of cores
import os
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')            # the matrices are tiny; the cores go to the processes
import numpy as np, sys, json, collections, itertools, multiprocessing
from disk import disk

FACES = [f for k in (1, 2, 3) for f in itertools.combinations(range(3), k)]

def tri_tri(A, B):
    """distance between triangles A[n] and B[n] (each n x 3 x D)"""
    best = np.full(len(A), np.inf)
    for fa in FACES:
        for fb in FACES:
            a0 = A[:, fa[0]]; b0 = B[:, fb[0]]
            cols = [A[:, i] - a0 for i in fa[1:]] + [-(B[:, j] - b0) for j in fb[1:]]
            if cols:
                Mx = np.stack(cols, 2); z = np.einsum('nij,nj->ni', np.linalg.pinv(Mx), b0 - a0)
                ka = len(fa) - 1; al = z[:, :ka]; be = z[:, ka:]
                ok = (al >= -1e-12).all(1) & (al.sum(1) <= 1 + 1e-12) & (be >= -1e-12).all(1) & (be.sum(1) <= 1 + 1e-12)
                d = np.linalg.norm(np.einsum('nij,nj->ni', Mx, z) - (b0 - a0), axis=1)
            else:
                ok = np.ones(len(A), bool); d = np.linalg.norm(b0 - a0, axis=1)
            best = np.where(ok & (d < best), d, best)
    return best

def share(job):
    """triangles first, first + step, ... each against all later ones: the least distance, pairs tried, pairs meeting"""
    P, T, cut, first, step = job; D = P.shape[2]
    lo = P.min(1); hi = P.max(1); dmin = np.inf; tried = 0; meet = 0
    for i in range(first, len(T) - 1, step):
        j = np.arange(i + 1, len(T))
        sep = np.maximum(np.maximum(lo[j] - hi[i], lo[i] - hi[j]), 0); j = j[(sep * sep).sum(1) < cut * cut]
        j = j[(T[j][:, :, None] != T[i][None, None, :]).all((1, 2))]
        if not len(j): continue
        d = tri_tri(np.broadcast_to(P[i], (len(j), 3, D)), P[j]); tried += len(j); meet += int((d < 1e-9).sum()); dmin = min(dmin, d.min())
    return dmin, tried, meet

def verify(path, cut=1.0, procs=None):
    m = json.load(open(path)); x = np.array(m['P'], float); T = np.array(m['T']); V, D = x.shape
    n = next(k for k in range(1, 12) if disk(k)[0] == V)
    same = {tuple(sorted(t)) for t in disk(n)[1]} == {tuple(sorted(map(int, t))) for t in T}
    E = np.array(sorted({tuple(sorted((int(t[i]), int(t[(i + 1) % 3])))) for t in T for i in range(3)}))
    deg = collections.Counter(T.ravel().tolist()); full = sum(1 for v in range(V) if deg[v] == 7)
    lens = np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1)
    procs = procs or os.cpu_count() or 1; jobs = [(x[T], T, cut, k, procs) for k in range(procs)]
    if procs == 1: got = [share(jobs[0])]
    else:
        with multiprocessing.Pool(procs) as pool: got = pool.map(share, jobs, chunksize=1)
    assert len(got) == procs
    dmin = min(g[0] for g in got); tried = sum(g[1] for g in got); meet = sum(g[2] for g in got)
    print(f'{path}: {n} layers in R^{D}, the abstract sheet matches: {same}; {len(T)} triangles, {V} corners ({full} full), {len(E)} edges, '
          f'euler {V-len(E)+len(T)}; worst edge error {np.abs(lens-1).max():.1e}; pairs of triangles sharing no corner tried: {tried}, '
          f'meeting: {meet}; closest approach: {(f"{dmin:.5f}" if dmin >= 1e-3 else f"{dmin:.3e}")}{"" if dmin < cut else " or more"}; extent {" ".join(f"{v:.2f}" for v in np.ptp(x, axis=0))}', flush=True)

if __name__ == '__main__':
    verify(sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 1.0, int(sys.argv[3]) if len(sys.argv) > 3 else None)
