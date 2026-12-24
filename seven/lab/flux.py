# What a one-sided velocity costs. Two measurements on a finished disk of side.py (it needs its velocity U).
#
# 1. The balance.  At a full corner i let C_i = 1/2 sum over its seven edges of (signed fold angle) x (unit edge direction). Along the edge ij the
#    two ends together contribute  angle/2 . e . (Ui - Uj), which is 0 because U stretches no edge. So over any set of corners
#        sum of Ui . Ci  =  a term on the edges that leave the set, and nothing else.
#    C is the corner's curvature as a vector, signed so that a peak or a pit counts positive. On a smooth saddle surface every Ui . Ci is negative.
# 2. How fast the centre can go.  The sheet held still, the largest normal speed at a corner when nothing within k rings of it goes faster than 1 in
#    any coordinate: a linear programme over every velocity the sheet allows, so a small answer is forced by the shape.
#   python3 flux.py <side_N.json> [k,k,... corners]
import collections, json, sys
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
from side import Side, unit
from disk import disk

def balance(X, U, T, ring):
    V = len(X); face = {(t[j], t[(j + 1) % 3]): f for f, t in enumerate(T.tolist()) for j in range(3)}; C = np.zeros((V, 3)); half = []
    N = unit(np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]))
    for (p, q), f in face.items():
        if p < q and (q, p) in face:
            g = face[q, p]; e = unit(X[q] - X[p]); h = .5 * np.arctan2(np.cross(N[g], N[f]) @ e, N[g] @ N[f]) * e; C[p] += h; C[q] -= h; half.append((p, q, h))
    full = np.bincount(T.ravel(), minlength=V) == 7; s = (unit(U) * C).sum(1)[full]
    print(f'  U.C / |U| at the {full.sum()} full corners: mean {s.mean():.2f}, from {s.min():.2f} to {s.max():.2f}; above zero at {(s > 0).sum()}')
    for k in range(1, ring.max()):
        inn = ring < k; total = (U * C)[inn].sum(); rim = sum(h @ U[p] if inn[p] else -h @ U[q] for p, q, h in half if inn[p] != inn[q])
        print(f'  inside ring {k}: sum of U.C {total:.6e}, the edges leaving {rim:.6e}')

def fastest(X, U, T, nb, full, c, k):
    d = {c: 0}; line = [c]
    for v in line:
        if d[v] < k:
            for w in nb[v]:
                if w not in d: d[w] = d[v] + 1; line.append(w)
    if not all(full[v] for v in d if d[v] < k): return None
    ids = sorted(d); at = {v: i for i, v in enumerate(ids)}; n = len(ids); x = X[ids]; i = at[c]; best = None
    M = Side([[at[v] for v in f] for f in T.tolist() if all(v in at for v in f) and min(d[v] for v in f) < k], n); E = M.E; e = x[E[:, 0]] - x[E[:, 1]]
    N = unit(np.cross(x[M.cj] - x[M.ci], x[M.ck] - x[M.ci])); col = lambda v: (3 * v[:, None] + np.arange(3)).ravel(); g = np.arange(len(N)).repeat(3); j = np.arange(len(E)).repeat(3)
    r = np.linalg.norm(U[ids], axis=1); r = np.minimum(1, r / r.max()); h = unit(N[M.ci == i].sum(0))
    for _ in range(4):                                                  # rescaled by the last answer, so that slow corners are resolved
        s = np.maximum(r[E[:, 0]], r[E[:, 1]])[:, None]; c0 = np.zeros(3 * n); c0[3 * i:3 * i + 3] = -h; B = np.repeat(1 / r, 3)
        A = sp.csr_matrix((np.r_[(e * r[E[:, [0]]] / s).ravel(), -(e * r[E[:, [1]]] / s).ravel()], (np.r_[j, j], np.r_[col(E[:, 0]), col(E[:, 1])])), shape=(len(E), 3 * n))
        z = linprog(c0, A_ub=sp.csr_matrix((-N.ravel(), (g, col(M.ci))), shape=(len(N), 3 * n)), b_ub=np.zeros(len(N)), A_eq=A, b_eq=np.zeros(len(E)), bounds=np.c_[-B, B], method='highs-ds')
        if z.x is None: return float('nan')
        v = -z.fun * r[i]
        if best and abs(v / best - 1) < .02: return v
        best = v; r = np.clip(np.linalg.norm(z.x.reshape(-1, 3) * r[:, None], axis=1), 1e-14, 1)
    return best

if __name__ == '__main__':
    m = json.load(open(sys.argv[1])); X = np.array(m['P']); T = np.array(m['T']); V = len(X); U = np.array(m['U']) * np.exp(np.array(m['logU']))[:, None]
    n = next(k for k in range(1, 12) if disk(k)[0] == V); r = disk(n)[2]; ring = np.array([r[i] for i in range(V)]); print(sys.argv[1]); balance(X, U, T, ring)
    nb = collections.defaultdict(set); full = np.bincount(T.ravel(), minlength=V) == 7; rng = np.random.default_rng(0)
    for t in T.tolist():
        for v in t: nb[v] |= set(t) - {v}
    for k in [int(q) for q in sys.argv[2].split(',')] if len(sys.argv) > 2 else (1, 2, 3):
        got = []
        for c in [0] + (1 + rng.permutation(V - 1)).tolist():
            v = fastest(X, U, T, nb, full, c, k)
            if v is not None: got.append(v)
            if len(got) == (int(sys.argv[3]) if len(sys.argv) > 3 else 20): break
        y = np.array(got); ok = np.isfinite(y); print(f'  nothing within {k} rings faster than 1: the centre at most {y[0]:.3g}; {ok.sum()} corners solved of {len(y)}: median {np.median(y[ok]):.2g}, from {y[ok].min():.2g} to {y[ok].max():.2g}', flush=True)
