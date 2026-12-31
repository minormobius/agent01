# A whole sheet of n layers at once, as a stack:  python3 stack.py N OUT.bin [--surface plain|mixed|icosa] [--delta .1] [--seed 1] [--sigma .3]
# The endless sheet lies on a repeating surface in many copies (../lab/surf.py develop). The copies get an order that agrees everywhere
# (../lab/unzip.py stack), every corner goes off the surface by delta x (its rank, -1 to 1) along a direction that is on the outer side
# of all seven faces there. Nothing crosses if delta is small; the edges are off by at most about 2 delta (THREE.md, section 2). press.cpp brings them back.
import argparse, os, sys, numpy as np
from scipy.optimize import linprog
LAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'); sys.path.insert(0, LAB); os.chdir(os.path.dirname(os.path.abspath(__file__)) if False else os.getcwd())
p = argparse.ArgumentParser(); p.add_argument('n', type=int); p.add_argument('out'); p.add_argument('--surface', default='plain'); p.add_argument('--delta', type=float, default=.1); p.add_argument('--seed', type=int, default=1); p.add_argument('--sigma', type=float, default=.3); p.add_argument('--size', type=int, default=3); a = p.parse_args(); a.out = os.path.abspath(a.out); os.chdir(LAB)
from surf import Surface, icosa, lattice; from unzip import stack
S = Surface(*(icosa(a.size) if a.surface == 'icosa' else lattice(a.surface, a.size))); st = stack(S, a.n, a.sigma, a.seed); V = st['V']; H = np.array([st['H'][v] for v in range(V)]); img = np.array([st['img'][v] for v in range(V)])
m = {}
for v in set(img.tolist()):
    N = S.N[S.ring(v)[1]]; r = linprog([0, 0, 0, -1], A_ub=np.hstack([-N, np.ones((7, 1))]), b_ub=np.zeros(7), bounds=[(-1, 1)] * 3 + [(None, None)], method='highs'); d = r.x[:3] / np.linalg.norm(r.x[:3]); q = (N @ d).min(); assert q > 1e-6, 'no direction off the surface'; m[v] = d
M = np.array([m[v] for v in img.tolist()]); rank = np.empty(V); rank[np.argsort(H, kind='stable')] = np.linspace(-1, 1, V); x = S.P[img] + a.delta * rank[:, None] * M
np.array([a.n, V], np.int32).tofile(a.out); open(a.out, 'ab').write((x - x[0]).astype(np.float64).tobytes())
T = np.array(st['tris']); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); c = np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1) - 1; n = np.bincount(img)
print(f'{a.n} layers over {a.surface}: {V} corners on {len(m)} places, at most {n.max()} on one; least step in height {st["mingap"]:.1e}; edges off by {abs(c).max():.3f} at most, rms {np.sqrt((c * c).mean()):.4f}; farthest corner {np.linalg.norm(x - x[0], axis=1).max():.2f}')
