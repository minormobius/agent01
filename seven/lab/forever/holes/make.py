"""Write piece.json for check.py: the flat triangle grid with every seventh point removed, two holes refilled with a wavy ring each, bent a little so that its edges are independent. Floating point; nothing here is trusted.   python3 make.py   (numpy)"""
import itertools, json, math, os
import numpy as np

STEP = [(1, 0), (0, 1), (-1, 1), (-1, 0), (0, -1), (1, -1)]; xy = lambda p: np.array([p[0] + p[1] / 2, p[1] * 3**.5 / 2]); hole = lambda p: (3 * p[0] + p[1]) % 7 == 0


def build(centres):
    around = [[(c[0] + d[0], c[1] + d[1]) for d in STEP] for c in centres]; P, idx, T, seen = [], {}, [], set()
    def at(key, pos):
        if key not in idx: idx[key] = len(P); P.append(pos)
        return idx[key]
    for r in around:
        for p in r: at(p, np.r_[xy(p), 0.])
    for p in [p for r in around for p in r]:
        for k in range(6):
            t = [p] + [(p[0] + STEP[j % 6][0], p[1] + STEP[j % 6][1]) for j in (k, k + 1)]
            if hole(t[1]) or hole(t[2]) or frozenset(t) in seen: continue
            seen.add(frozenset(t)); T.append([at(q, np.r_[xy(q), 0.]) for q in t])
    rho = (4 * 3**.5 - 6) / 6; h = math.sqrt(3**.5 * rho - rho * rho); rings = []
    for n, (c, r) in enumerate(zip(centres, around)):
        ring = [at(('ring', n, k), np.r_[xy(c) + rho * np.array([math.cos((k + .5) * math.pi / 3), math.sin((k + .5) * math.pi / 3)]), h * (-1)**k]) for k in range(6)]; v = [idx[p] for p in r]; rings.append(ring)
        for k in range(6): T += [[v[k], v[(k + 1) % 6], ring[k]], [v[k], ring[k], ring[k - 1]]]
    return np.array(P), T, rings


P, T, rings = build([(0, 0), (2, 1)]); T = np.array(T); E = np.array(sorted({tuple(sorted(e)) for t in T.tolist() for e in itertools.combinations(t, 2)})); n = len(P); print('flat piece: edges right to %.0e' % abs(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) - 1).max())


def rig(X):
    M = np.zeros((len(E), 3 * n)); d = X[E[:, 0]] - X[E[:, 1]]; i = np.arange(len(E))
    for k in range(3): M[i, 3 * E[:, 0] + k] = d[:, k]; M[i, 3 * E[:, 1] + k] = -d[:, k]
    return M


best = None
for seed in range(400):
    rng = np.random.default_rng(seed); X = P + np.c_[np.zeros((n, 2)), rng.normal(size=n) * rng.choice([.1, .2, .3])]
    for _ in range(60):
        d = X[E[:, 0]] - X[E[:, 1]]; r = ((d * d).sum(1) - 1) / 2
        if abs(r).max() < 1e-15: break
        s = -np.linalg.lstsq(rig(X), r, rcond=1e-10)[0].reshape(-1, 3); X = X + s * min(1, .3 / np.abs(s).max())
    N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); up = (N[:, 2] / np.linalg.norm(N, axis=1)).min()
    if abs(r).max() > 1e-13 or up < .05: continue
    sv = np.linalg.svd(rig(X))[1][-1]
    if best is None or min(up, sv) > best[0]: best = (min(up, sv), up, sv, seed, X)
print('bent piece: seed %d, least upward part of a normal %.3f, least singular value %.4f' % (best[3], best[1], best[2])); X = best[4]; Q = 10**15
cut = [[33, 4, 19], [40, 11, 29]]                                        # from the first ring to the rim, from the second ring to the rim; found by trying all, the choice with the best inverse
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'piece.json'), 'w') as o:
    o.write('{"Q": %d, "rings": %s, "cuts": %s,\n"points": [\n%s],\n"faces": [\n%s]}\n' % (Q, json.dumps(rings), json.dumps(cut), ',\n'.join(json.dumps([round(float(x) * Q) for x in p]) for p in X), ',\n'.join(json.dumps(T[i:i + 12].tolist())[1:-1] for i in range(0, len(T), 12))))
