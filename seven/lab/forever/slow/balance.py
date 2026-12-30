"""Checks balance_3.npz: patches of three steps, with weights, that rule out every law made of the 94 terms of ../../zero_duel.py at power 0. See README.md, section 4.
   python3 balance.py        (numpy, scipy; a few seconds)
Each patch: unit edges, seven faces round every inner corner, no crossing (tested here, apart from the search), no edge stretched by the velocity, every face moving to its own side.
Then the weighted mean of every term is printed. A law with coefficients up to 1 in size has at most the sum of those means as its margin."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from disk import disk
from zero_duel import Terms

z = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'balance_3.npz')); X, W, y = z['X'], z['W'], z['y']; T = np.asarray(disk(3)[1])
E = np.array(sorted({tuple(sorted((int(t[i]), int(t[i - 1])))) for t in T for i in range(3)})); a, b = E.T; ok = np.array([[not {p, q} & set(t) for t in T.tolist()] for p, q in E.tolist()])
dot = lambda p, q: (p * q).sum(-1); r = np.linalg.norm(W, axis=-1)


def crossings(x):
    """pairs of an edge and a triangle that share no corner and meet"""
    p, d = x[a][:, None], (x[b] - x[a])[:, None]; o, u, v = x[T[:, 0]], x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]; n = np.cross(u, v)[None]; den = dot(n, d)
    with np.errstate(divide='ignore', invalid='ignore'):
        t = dot(n, o[None] - p) / den; h = p + t[..., None] * d - o[None]; N = dot(n, n); s1 = dot(np.cross(h, v[None]), n) / N; s2 = dot(np.cross(u[None], h), n) / N
        return int((ok & (t >= 0) & (t <= 1) & (s1 >= 0) & (s2 >= 0) & (s1 + s2 <= 1)).sum())


err = abs(np.linalg.norm(X[:, a] - X[:, b], axis=-1) - 1).max(); rate = (abs(dot(X[:, a] - X[:, b], W[:, a] - W[:, b])) / np.maximum(r[:, a], r[:, b])).max()
N = np.cross(X[:, T[:, 1]] - X[:, T[:, 0]], X[:, T[:, 2]] - X[:, T[:, 0]]) / .75 ** .5; out = min((dot(N, W[:, T[:, i]]) / r[:, T[:, i]]).min() for i in range(3)); cross = sum(crossings(x) for x in X)
t = Terms(3); F = np.array([t(x, w) for x, w in zip(X, W)]); m = y @ F
print(len(X), 'patches of', X.shape[1], 'corners; edge error %.0e, edge rate %.0e, least outward product %.1e, crossings %d' % (err, rate, out, cross))
print('weights add up to %.12f, least %.1e; terms %d; largest mean %.1e, sum of means %.4f; typical size of a term in one patch %.2f' % (y.sum(), y.min(), F.shape[1], abs(m).max(), abs(m).sum(), np.median(abs(F).max(1))))
good = err < 1e-12 and rate < 1e-12 and out > 0 and not cross and abs(y.sum() - 1) < 1e-12 and y.min() > 0 and abs(m).sum() < .004; print('PASS' if good else 'FAIL'); sys.exit(not good)
