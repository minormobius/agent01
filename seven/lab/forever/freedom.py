"""How freely can the centre of a patch move once every motion must be one-sided?   (loops.md, section 4)

A patch is a disk of unit triangles from outward.py, with n rings. On its fixed shape we look at ALL fields that stretch no edge
and have N.U >= 0 for every face at every corner, scaled so that the gap at the centre is 1. Printed are
  - the least possible mean gap at distance n - 1, over all those fields, and
  - the freedom: the width of the range of the centre's sideways velocity, over the fields whose mean gap is at most a factor times that least one.
Linear programmes in floating point on a few patches: evidence, not a proof.

  python3 freedom.py ../sheets/outward_4.json 4                       the saved patch, first 4 rings
  python3 freedom.py ../sheets/outward_4.json 4 --open                first opened as wide as small moves allow
  python3 freedom.py ../sheets/outward_4.json 4 --open --floor 0.08   then pushed to slow growth with that much room kept"""
import argparse
import os
import sys
import tempfile
import time

import numpy as np
import scipy.sparse as sp
from scipy.optimize import linprog

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import outward                                                            # noqa: E402
from side import Side, disk, step                                         # noqa: E402

q = argparse.ArgumentParser()
q.add_argument('patch'); q.add_argument('rings', type=int); q.add_argument('--open', action='store_true')
q.add_argument('--floor', type=float); q.add_argument('--minutes', type=float, default=3)
a = q.parse_args()
n = a.rings
V, T, R = disk(n)
P, U, _ = outward.load(a.patch)
P, U = P[:V], U[:V]
M = Side(T, V)
if a.open:
    one, nil = np.ones(len(M.E)), np.zeros(len(M.E)); rho, g, end = .1, M.margins(P, U).min(), time.time() + 60 * a.minutes
    while rho > 1e-4 and time.time() < end:
        y, m = step(M, P, U, one, nil, rho, 2 * g + .05, 1.0005 * g)
        if y is None: rho /= 2; continue
        (P, U), g, rho = y, m, min(.2, 1.3 * rho)
if a.floor:
    p = outward.Patch(P, U / np.linalg.norm(U[0]), 1.)
    p.push(a.floor, time.time() + 60 * a.minutes, os.path.join(tempfile.mkdtemp(), 'x.json'), 0); P, U = p.X, p.W
T = np.array(T)
N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]
if np.median([N[i] @ U[t[0]] for i, t in enumerate(T)]) < 0: N = -N
E = sorted({tuple(sorted(e)) for t in T for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))})
H = np.array([N[(T == v).any(1)].mean(0) for v in range(V)])
rows = [(k, 3 * v + j, s * (P[y] - P[x])[j]) for k, (x, y) in enumerate(E) for v, s in ((y, 1), (x, -1)) for j in range(3)]
rows += [(len(E), j, H[0][j]) for j in range(3)]
i, j, x = zip(*rows); A = sp.csr_matrix((x, (i, j)), (len(E) + 1, 3 * V)); b = np.r_[np.zeros(len(E)), 1]
i, j, x = zip(*[(3 * f + k, 3 * v + c, -N[f][c]) for f, t in enumerate(T) for k, v in enumerate(t) for c in range(3)])
G = sp.csr_matrix((x, (i, j)), (3 * len(T), 3 * V)); zero = np.zeros(3 * len(T))
rim = [v for v in range(V) if R[v] == n - 1]; mean = np.zeros((V, 3)); mean[rim] = H[rim] / len(rim); mean = mean.ravel()


def lp(c, G=G, h=zero):
    y = linprog(c, G, h, A, b, bounds=(None, None), method='highs')
    return y.fun if y.status == 0 else np.nan


least = lp(mean); one = np.cross(H[0], [.3, .5, .8]); one /= np.linalg.norm(one); two = np.cross(H[0], one); two /= np.linalg.norm(two)
print(f'{os.path.basename(a.patch)}, {n} rings: room {M.margins(P, U).min():.1e}, unknowns {3 * V}, edges {len(E)}, least mean gap at distance {n - 1}: {least:.3g}')
for f in (1.1, 10, 1e4):
    G2, h2 = sp.vstack([G, sp.csr_matrix(mean)]), np.r_[zero, f * least]
    print(f'   mean gap up to {f:g} times the least: freedom {max(-lp(-c, G2, h2) - lp(c, G2, h2) for d in (one, two) for c in [np.r_[d, np.zeros(3 * V - 3)]]):.1e}')
