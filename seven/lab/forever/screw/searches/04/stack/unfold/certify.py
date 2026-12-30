"""Is there a sheet with exactly unit edges next to this one, and is it embedded?   certify.py FILE...

Newton-Kantorovich on F(x) = (|x_i - x_j|^2 - 1)/2 over the edges: with b = 1/(smallest singular value of F'), L = sqrt(28) a Lipschitz constant of F'
(at most 7 edges a corner) and r = |F(x)|, if b*b*L*r <= 1/2 there is an exact solution within 2*b*r of x.
Two parts that share no corner stay apart if their distance D exceeds twice that. Any crossing of two faces brings two such parts to distance 0, so D > 0 is embedding.
r is computed exactly in fractions; b and D in double precision, with room to spare (see the printed margins)."""
import sys, json, math
from fractions import Fraction as Fr
import numpy as np
sys.path.insert(0, __import__("os").environ["SEVEN_LAB"])
from geom import Mesh
for f in sys.argv[1:]:
    d = json.load(open(f)); x = np.array(d['P'], float); M = Mesh([tuple(t) for t in d['T']], len(x)); E = M.E; m = len(E)
    X = [[Fr(c) for c in p] for p in x.tolist()]; r = math.sqrt(float(sum(((sum((a - b) ** 2 for a, b in zip(X[i], X[j])) - 1) / 2) ** 2 for i, j in E.tolist()))) * (1 + 1e-12)
    assert np.bincount(E.ravel()).max() <= 7
    w = x[E[:, 0]] - x[E[:, 1]]; J = np.zeros((m, 3 * len(x)))
    for k in range(3): J[np.arange(m), 3 * E[:, 0] + k] = w[:, k]; J[np.arange(m), 3 * E[:, 1] + k] = -w[:, k]
    s = math.sqrt(np.linalg.eigvalsh(J @ J.T)[0] - 1e-11); h = r * math.sqrt(28) / s ** 2; move = 2 * r / s
    I, _, D, _ = M.contacts(x, .3); D = D.min() if len(D) else .3      # no two parts closer than the search distance
    print(f.split('/')[-1], len(M.T), 'faces: smallest singular value', f'{s:.4f}', 'residual', f'{r:.1e}', 'criterion', f'{h:.1e} (needs 0.5)', 'exact sheet within', f'{move:.1e}', 'closest parts', f'{D:.2e}', 'PASS' if h < .5 and D > 1000 * move else 'FAIL', flush=True)
