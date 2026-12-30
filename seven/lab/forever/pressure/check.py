"""The bookkeeping of the pressure law in README.md, on saved exact patches, from raw vectors. Floating point.   python3 check.py   (numpy)
For a part A of a patch: at each inner corner the longitudes add to 2 pi, every edge with two faces cancels, and the sum of the face rule is what is left on the boundary."""
import json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); AL = 2 * np.pi / 7
QUARTER = [(1.013, 1, 1), (.1, 3, 0), (-1.107, 3, 1), (1.557, 4, 0), (-.705, 6, 0)]; UPPER = [(.91, 1, 1), (.732, 3, 0), (-1, 3, 1), (.594, 4, 0), (-.352, 6, 0)]      # Paper 11: at s = 1/4, and for 0.2612 <= s <= 1


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


def terms(X, V, T, s, rule):
    """per face and corner: speed^s, the longitude step, and the term of the edge from this corner to the next"""
    X, W = X[T], V[T]; n = np.cross(X[:, 1] - X[:, 0], X[:, 2] - X[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None]; r = np.linalg.norm(W, axis=2); phi, edge = np.zeros_like(r), np.zeros_like(r)
    for i in range(3):
        j, k = (i + 1) % 3, (i + 2) % 3; u = W[:, i] / r[:, i, None]; a, b, e = X[:, j] - X[:, i], X[:, k] - X[:, i], X[:, j] - X[:, i]; a, b = (c - (c * u).sum(1)[:, None] * u for c in (a, b)); phi[:, i] = np.arctan2((np.cross(a, b) * u).sum(1), (a * b).sum(1))
        f = np.cross(n, e); t = (e * W[:, i]).sum(1); lean = lambda v: np.arctan2((f * v).sum(1), (n * v).sum(1)); m, M = np.minimum(r[:, i], r[:, j]), np.maximum(r[:, i], r[:, j]); x, q = np.minimum(1, abs(t) / m), m / M
        edge[:, i] = -np.sign(t) * m**s * sum(c * x**p * q**l for c, p, l in rule) * (lean(W[:, i]) - lean(W[:, j]))
    return r**s, phi, edge


g = np.linspace(0, 1, 1001); x, q = np.meshgrid(g, g)
for rule in (QUARTER, UPPER): need(abs(sum(c * x**p * q**l for c, p, l in rule)).max() < .98, 'size of an edge weight')
for name in ('outward_4', 'outward_5', 'outward_6'):
    d = json.load(open(os.path.join(HERE, '..', '..', 'sheets', name + '.json'))); X, V, T = np.array(d['P']), np.array(d['U']) * np.exp(np.array(d['logU']))[:, None], np.array(d['T']); full = np.bincount(T.ravel(), minlength=len(X)) == 7; rng = np.random.default_rng(1)
    for s, rule in ((.25, QUARTER), (.27, UPPER), (.5, UPPER), (1., UPPER)):
        w, phi, edge = terms(X, V, T, s, rule); face = (w * (phi - AL) + edge).sum(1); need((face > .001 * w.sum(1)).all(), 'the face rule'); worst = [0, 0]; ratio = 0
        for A in [full] + [full & (np.linalg.norm(X - X[rng.integers(len(X))], axis=1) < rng.uniform(.5, 3)) for _ in range(40)]:
            if not A.any(): continue
            on = A[T].any(1); Tn = T[on]; sums = np.bincount(Tn.ravel(), phi[on].ravel(), len(X)); worst[0] = max(worst[0], abs(sums[A] - 2 * np.pi).max()); D = np.zeros(len(X), bool); D[Tn.ravel()] = True; D &= ~A
            ends = np.sort(np.stack([Tn, np.roll(Tn, -1, 1)], 2).reshape(-1, 2), 1); _, back, count = np.unique(ends[:, 0] * len(X) + ends[:, 1], return_inverse=True, return_counts=True); es = np.bincount(back, edge[on].ravel()); two = count == 2
            left = ((w * (phi - AL))[on] * D[Tn]).sum() + es[~two].sum(); worst[1] = max(worst[1], abs(face[on].sum() - left) / abs(edge[on]).sum()); v = np.linalg.norm(V, axis=1)**s; ratio = max(ratio, v[A].sum() / v[D].sum())
        need(worst[0] < 1e-9 and worst[1] < 1e-9, 'bookkeeping'); print('%s  s = %.2f  %d inner corners: angles right to %.0e, sum equals boundary terms to %.0e, least face value %.4f, largest speed inside / speed on the boundary %.2f' % (name, s, full.sum(), *worst, (face / w.sum(1)).min(), ratio))
print('PASS')
