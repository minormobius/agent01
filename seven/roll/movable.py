# Can a whole sheet move outwards?  python3 -I movable.py SHEET.bin[:K]...     (numpy, scipy; seconds for 5 layers, under a minute for 6)
# Looks for one velocity a corner that keeps every edge length to first order and moves every corner of every face to the face's
# outer side, in the first K layers (default all): what a second layer lying closely over the sheet would give. Prints the least
# possible ratio of the largest speed to the least outward speed, or that there is no such motion. A linear programme, floating point.
# For one corner at a time see seven/lab/forever/slow/typical.py on claude/brave-allen-3un2fh; tojson.py writes what it reads.
import os, sys
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk

def motion(path, k=None):
    n = int(np.fromfile(path, dtype=np.int32, count=1)[0]); x = np.fromfile(path, dtype=np.float64, offset=8).reshape(-1, 3); k = k or n; V, T = disk(k)[:2]; T = np.array(T); x = x[:V]; F = 3 * len(T)
    ed = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); d = x[ed[:, 1]] - x[ed[:, 0]]; m = len(ed); at = lambda v: (3 * v[:, None] + np.arange(3)).ravel(); I = np.repeat(np.arange(m), 3)
    R = sp.csr_matrix((np.r_[d.ravel(), -d.ravel()], (np.r_[I, I], np.r_[at(ed[:, 1]), at(ed[:, 0])])), (m, 3 * V)); N = np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]
    G = sp.csr_matrix((np.repeat(N, 3, 0).ravel(), (np.repeat(np.arange(F), 3), at(T.ravel()))), (F, 3 * V)); one = np.ones((3 * V, 1)); I3 = sp.eye(3 * V)
    z = linprog(np.r_[np.zeros(3 * V), 1], A_ub=sp.bmat([[-G, None], [I3, -one], [-I3, -one]]).tocsr(), b_ub=np.r_[-np.ones(F), np.zeros(6 * V)], A_eq=sp.hstack([R, sp.csr_matrix((m, 1))]).tocsr(), b_eq=np.zeros(m), bounds=[(None, None)] * (3 * V) + [(0, None)], method='highs', options={'time_limit': 50})
    return n, k, z.status, (z.x[-1] if z.status == 0 else None)

for a in sys.argv[1:]:
    f, _, k = a.partition(':'); n, k, s, b = motion(f, int(k) if k else None)
    print(f'{f}, first {k} of {n} layers: ' + (f'moves outwards as a whole, speeds from 1 to {b:.3g}' if s == 0 else 'no such motion' if s == 2 else f'undecided (solver status {s})'), flush=True)
