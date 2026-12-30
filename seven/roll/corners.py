# Which corners can move outwards, looking two steps round them, and how sharply is the sheet folded there?  python3 -I corners.py SHEET.bin...
# For every corner with two full steps of triangles round it: is there a velocity a corner that keeps every edge of that patch to first
# order, moves no corner of any face to the face's inner side, and does move the middle one outwards? A linear programme each (scipy), about
# 20 s for a 7-layer sheet. The same question as seven/lab/forever/slow/typical.py on claude/brave-allen-3un2fh, by separate code.
import collections, os, sys
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk

def corners(path):                                                       # rows: layer of the corner, 1 if it can move, rms fold in degrees over the edges of its star's corners
    n = int(np.fromfile(path, dtype=np.int32, count=1)[0]); X = np.fromfile(path, dtype=np.float64, offset=8).reshape(-1, 3); T = np.array(disk(n)[1]); ring = np.zeros(len(X), int); at = collections.defaultdict(list); es = collections.defaultdict(list); out = []
    for k in range(n, 0, -1): ring[:disk(k)[0]] = k
    ring[0] = 0; N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]
    for i, t in enumerate(T.tolist()):
        for j in range(3): at[t[j]].append(i); es[frozenset((t[j], t[(j + 1) % 3]))].append(i)
    for o in np.flatnonzero(ring <= n - 2):
        star = {w for i in at[o] for w in T[i].tolist()}; F = sorted({i for v in star for i in at[v]}); ids = sorted({w for i in F for w in T[i].tolist()}); m = {v: i for i, v in enumerate(ids)}; V = len(ids)
        ed = [tuple(e) for e in {frozenset((T[i][j], T[i][(j + 1) % 3])) for i in F for j in range(3)}]; R = sp.lil_matrix((len(ed) + 1, 3 * V)); G = sp.lil_matrix((3 * len(F), 3 * V))
        for r, (a, b) in enumerate(ed): d = X[b] - X[a]; R[r, 3 * m[b]:3 * m[b] + 3] = d; R[r, 3 * m[a]:3 * m[a] + 3] = -d
        for r, i in enumerate(F):
            for j in range(3): G[3 * r + j, 3 * m[T[i][j]]:3 * m[T[i][j]] + 3] = N[i]
        R[len(ed), 3 * m[o]:3 * m[o] + 3] = N[at[o]].sum(0); rhs = np.zeros(len(ed) + 1); rhs[-1] = 1
        z = linprog(np.zeros(3 * V), A_ub=-G.tocsr(), b_ub=np.zeros(3 * len(F)), A_eq=R.tocsr(), b_eq=rhs, bounds=(None, None), method='highs')
        fold = [np.degrees(np.arccos(np.clip(N[p[0]] @ N[p[1]], -1, 1))) for v in star for w in {w for i in at[v] for w in T[i].tolist()} - {v} for p in [es[frozenset((v, w))]] if len(p) == 2]
        out.append((ring[o], z.status == 0, np.sqrt(np.mean(np.square(fold)))))
    return np.array(out, float)

if __name__ == '__main__':
    for f in sys.argv[1:]:
        A = corners(f); L = range(int(A[:, 0].max()) + 1)
        print(f'{f}: {int(A[:, 1].sum())} of {len(A)} corners can move; share by layer ' + ' '.join(f'{A[A[:, 0] == r, 1].mean():.2f}' for r in L) + '; rms fold ' + ' '.join(f'{A[A[:, 0] == r, 2].mean():.0f}' for r in L), flush=True)
