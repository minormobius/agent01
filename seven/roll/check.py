# An independent check of a sheet or a patch, from the corner positions alone: python3 -I check.py FILE.bin...
# Shares no code with the solver. A file holds the layer count, then a position for every corner of disk(n); NaN = corner absent.
# Tested, every edge against every triangle and every edge against every edge (no grid): unit edges, no crossing, smallest distance
# between parts that share no corner. Also counted: complete corners, Euler number, whether the patch is in one piece round the hub.
import os, sys, collections
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
from geom import pt_tri, seg_seg

def check(path):
    n = int(np.fromfile(path, dtype=np.int32, count=1)[0]); x = np.fromfile(path, dtype=np.float64, offset=8).reshape(-1, 3)
    V, T = disk(n)[:2]; T = np.array(T); assert len(x) == V, (len(x), V)
    on = np.isfinite(x).all(1); T = T[on[T].all(1)]
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1), axis=0)
    used = np.zeros(V, bool); used[T] = True; loose = int((on & ~used).sum())
    deg = np.bincount(T.ravel(), minlength=V); length = np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1)
    a, b, c = x[T[:, 0]], x[T[:, 1]], x[T[:, 2]]; nrm = np.cross(b - a, c - a); nn = (nrm * nrm).sum(1); tlo, thi = np.minimum(np.minimum(a, b), c), np.maximum(np.maximum(a, b), c)
    P, Q = x[E[:, 0]], x[E[:, 1]]; elo, ehi = np.minimum(P, Q), np.maximum(P, Q)
    cross, dmin = 0, np.inf; far = .5                                     # boxes further apart than `far` cannot hold the smallest distance (it is below that, or reported as such)
    for e in range(len(E)):
        p, q = P[e], Q[e]
        i = np.where((T != E[e, 0]).all(1) & (T != E[e, 1]).all(1) & (tlo <= ehi[e]).all(1) & (thi >= elo[e]).all(1))[0]
        sp, sq = ((p - a[i]) * nrm[i]).sum(1), ((q - a[i]) * nrm[i]).sum(1); k = (sp * sq <= 0) & (sp != sq); i, sp, sq = i[k], sp[k], sq[k]
        if len(i):
            h = p + (sp / (sp - sq))[:, None] * (q - p)
            w = [(np.cross(v[i] - u[i], h - u[i]) * nrm[i]).sum(1) / nn[i] for u, v in ((a, b), (b, c), (c, a))]
            cross += int(((w[0] >= -1e-12) & (w[1] >= -1e-12) & (w[2] >= -1e-12)).sum())
        j = np.arange(e + 1, len(E)); j = j[(elo[j] <= ehi[e] + far).all(1) & (ehi[j] >= elo[e] - far).all(1)]
        j = j[(E[j] != E[e, 0]).all(1) & (E[j] != E[e, 1]).all(1)]
        if len(j):
            P1, Q1 = np.broadcast_to(p, (len(j), 3)), np.broadcast_to(q, (len(j), 3)); s, t = seg_seg(P1, Q1, P[j], Q[j])
            dmin = min(dmin, np.linalg.norm(P1 + s[:, None] * (Q1 - P1) - (P[j] + t[:, None] * (Q[j] - P[j])), axis=1).min())
    for v in np.where(used)[0]:
        k = np.where((T != v).all(1) & (tlo <= x[v] + far).all(1) & (thi >= x[v] - far).all(1))[0]
        if len(k):
            w = pt_tri(np.broadcast_to(x[v], (len(k), 3)), a[k], b[k], c[k]); dmin = min(dmin, np.linalg.norm(x[v] - (w[:, [0]] * a[k] + w[:, [1]] * b[k] + w[:, [2]] * c[k]), axis=1).min())
    count = collections.Counter(map(tuple, np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1).tolist())); assert max(count.values()) <= 2
    root = np.arange(V)                                                   # one piece?
    def find(i):
        while root[i] != i: root[i] = root[root[i]]; i = root[i]
        return i
    for u, v in E: root[find(u)] = find(v)
    pieces = len({find(v) for v in np.where(used)[0]})
    full = 0
    for m in range(1, n + 1):
        if m == n and len(T) == len(disk(n)[1]): full = n
        elif m < n and (deg[:(disk(m - 1)[0] if m > 1 else 1)] == 7).all(): full = m
    bad = np.abs(length - 1).max()
    print(f'{path}: {"PASS" if cross == 0 and bad < 1e-12 and pieces == 1 and not loose else "FAIL"}: {full} full layers of {n}; {len(T)} triangles, {int(used.sum())} corners, {int((deg == 7).sum())} with all seven triangles; '
          f'euler {int(used.sum()) - len(E) + len(T)}, pieces {pieces}, loose corners {loose}; worst edge error {bad:.1e}; crossings {cross}; smallest distance {dmin:.6f}', flush=True)
    return cross == 0

if __name__ == '__main__': sys.exit(not all([check(p) for p in sys.argv[1:]]))
