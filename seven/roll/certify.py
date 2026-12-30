# A certificate that a sheet can move outwards:  python3 -I certify.py SHEET.bin[:K]...     (numpy, scipy; seconds)
# Speeds differ by factors of millions from corner to corner, so a linear programme's own verdict is not to be trusted: HiGHS's interior-point
# method calls sheets impossible that do move, lab/side_5 among them. Here every corner has its own scale. A candidate motion, from SHEET.bin.motion
# (outward.cpp writes it) or else from movable.py's programme, has its length rates corrected to zero in long double; then everything is
# measured: the worst length rate over the speed of the faster of its two corners, and the least outward cosine of any corner of any face,
# velocity . outer side / speed. The rate must be about 1e-19 and the cosine clearly above 0. Two more passes look for a larger cosine.
# "no candidate" says nothing about the sheet.
import os, sys
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.optimize import linprog
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
L = np.longdouble; at = lambda v: (3 * v[:, None] + np.arange(3)).ravel()

def sheet(p, k=None):
    n = int(np.fromfile(p, np.int32, 1)[0]); k = k or n; V, T = disk(k)[:2]; T = np.array(T); x = np.fromfile(p, np.float64, offset=8).reshape(-1, 3)[:V]
    return n, k, V, T, x, np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)

def rates(d, ed, V, s):                       # length rates, each over the faster corner, for velocities in units of s
    m = len(ed); I = np.repeat(np.arange(m), 3); big = np.maximum(s[ed[:, 0]], s[ed[:, 1]])
    return sp.csr_matrix((np.r_[(d * (s[ed[:, 1]] / big)[:, None]).ravel(), -(d * (s[ed[:, 0]] / big)[:, None]).ravel()].astype(float), (np.r_[I, I], np.r_[at(ed[:, 1]), at(ed[:, 0])])), (m, 3 * V)), big

def programme(V, T, x, ed, s=None):           # without scales: least largest speed for outward speed 1; with: largest cosine
    m = len(ed); F = 3 * len(T); N = np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]; R = rates(x[ed[:, 1]] - x[ed[:, 0]], ed, V, np.ones(V) if s is None else s)[0]
    G = sp.csr_matrix((np.repeat(N, 3, 0).ravel(), (np.repeat(np.arange(F), 3), at(T.ravel()))), (F, 3 * V)); Q = sp.hstack([R, sp.csr_matrix((m, 1))]).tocsr(); one = np.ones((3 * V, 1)); I = sp.eye(3 * V); o = dict(A_eq=Q, b_eq=np.zeros(m), method='highs', options=dict(time_limit=45))
    if s is None: z = linprog(np.r_[np.zeros(3 * V), 1], A_ub=sp.bmat([[-G, None], [I, -one], [-I, -one]]).tocsr(), b_ub=np.r_[-np.ones(F), np.zeros(6 * V)], bounds=[(None, None)] * (3 * V) + [(0, None)], **o)
    else: z = linprog(np.r_[np.zeros(3 * V), -1], A_ub=sp.hstack([-G, np.ones((F, 1))]).tocsr(), b_ub=np.zeros(F), bounds=[(-1, 1)] * (3 * V) + [(None, None)], **o)
    return None if z.x is None else z.x[:3 * V].reshape(-1, 3) * (1 if s is None else s[:, None])

def certify(V, T, x, ed, u):
    X, U = x.astype(L), u.astype(L); d = X[ed[:, 1]] - X[ed[:, 0]]; s0 = np.sqrt((U * U).sum(1)); A, b0 = rates(d, ed, V, s0); lu = sl.splu((A @ A.T + 1e-13 * sp.eye(len(ed))).tocsc())
    worst = lambda: float(abs(((U[ed[:, 1]] - U[ed[:, 0]]) * d).sum(1) / np.maximum(*np.sqrt((U * U).sum(1))[ed.T])).max()); before = worst()
    for _ in range(8):
        if worst() < 1e-18: break
        U = U - (A.T @ lu.solve((((U[ed[:, 1]] - U[ed[:, 0]]) * d).sum(1) / b0).astype(float))).reshape(-1, 3).astype(L) * s0[:, None]
    s = np.sqrt((U * U).sum(1)); N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N /= np.sqrt((N * N).sum(1))[:, None]
    return before, worst(), float(((N[:, None, :] * U[T]).sum(2) / s[T]).min()), float(s.max() / s.min()), (U / s.max()).astype(float)

if __name__ == '__main__':
    for a in sys.argv[1:]:
        f, _, k = a.partition(':'); n, k, V, T, x, ed = sheet(f, int(k) if k else None); m = f + '.motion'; own = os.path.exists(m); u = np.fromfile(m, np.float64).reshape(-1, 3)[:V] if own else programme(V, T, x, ed); best = None
        for _ in range(3):
            if u is None or not np.linalg.norm(u, axis=1).min() > 0: break
            q = certify(V, T, x, ed, u)
            if best is None or (q[1] < 1e-17 and q[2] > best[2]): best = q
            u = programme(V, T, x, ed, np.linalg.norm(q[4], axis=1))
        print(f'{f}, first {k} of {n} layers: ' + ('no candidate' if best is None else f'{"MOVES" if best[1] < 1e-17 and best[2] > 1e-6 else "not shown"}: length rates {best[1]:.1e} (before correction {best[0]:.1e}), least outward cosine {best[2]:.4f}, speeds from 1 to {best[3]:.3g}'), flush=True)
