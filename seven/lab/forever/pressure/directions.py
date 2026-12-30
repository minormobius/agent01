"""The search of lattice.py for any finite set of edge directions, in floating point.  See lattice.md.   python3 directions.py ico | mix [star ...] | control   (numpy, scipy)
ico: the 30 edge directions of the icosahedron (seconds). mix: the 54 directions in the surface of icosahedra and tunnels, closed under its symmetries (42 stars, one second to nine minutes each).
Parts of the surface may cross or touch each other here; only the seven triangles round one corner may not cross. That only makes it harder to block."""
import collections, itertools, json, os, sys, time
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog

HERE = os.path.dirname(os.path.abspath(__file__)); g = (1 + 5 ** .5) / 2


def dirs(name):
    if name == 'fcc': return np.array([d for d in itertools.product((-1, 0, 1), repeat=3) if sum(map(abs, d)) == 2]) / 2 ** .5
    if name == 'ico': return np.array([np.roll(v, k) for k in range(3) for v in [(1, 0, 0), (-1, 0, 0)] + [(a / 2, b * g / 2, c / g / 2) for a, b, c in itertools.product((1, -1), repeat=3)]])
    E = json.load(open(os.path.join(HERE, '..', 'squeeze', 'bases.json')))['icosahedra']; D = np.array([[s * (x + y * g + z * 2 ** .5) / 6 for x, y, z in e[2]] for e in E for s in (1, -1)])
    while True:
        Y = np.vstack([D * s for s in itertools.product((1, -1), repeat=3)] + [D[:, [1, 2, 0]]]); Y = Y[np.unique(np.round(Y, 9) + 0., axis=0, return_index=True)[1]]
        if len(Y) == len(D): return D
        D = Y


class Set:
    def __init__(s, X):
        s.X = X; G = X @ X.T; n = len(X); s.NB = [[j for j in range(n) if abs(G[i, j] - .5) < 1e-7] for i in range(n)]; arcs = [(i, j) for i in range(n) for j in s.NB[i] if i < j]
        s.CR = {(a, b) for a, b in itertools.combinations(arcs, 2) if not set(a) & set(b) and s.meet(*a, *b)}; i, j = 0, s.NB[0][0]; A = np.linalg.inv(np.array([X[i], X[j], np.cross(X[i], X[j])]).T); s.SY = []
        for i in range(n):
            for j in s.NB[i]:
                for q in (1, -1):
                    d = np.abs((X @ (np.array([X[i], X[j], q * np.cross(X[i], X[j])]).T @ A).T)[:, None] - X[None]).sum(2)
                    if (d.min(1) < 1e-6).all(): s.SY.append(d.argmin(1).tolist())
        s.FROM = {d: s.cycles([d]) for d in range(n)}

    def meet(s, p, q, r, t):
        X = s.X; n, m = np.cross(X[p], X[q]), np.cross(X[r], X[t]); l = np.cross(n, m); L = np.linalg.norm(l)
        if L < 1e-9: return False                                          # same great circle: allowed, which only adds cases
        return any(all(np.cross(X[u], z) @ w > 1e-9 and np.cross(z, X[v]) @ w > 1e-9 for u, v, w in ((p, q, n), (r, t, m))) for z in (l / L, -l / L))

    def cycles(s, p):
        key = lambda i, j: (min(i, j), max(i, j)); out = []

        def ok(p, e): a = key(p[-1], e); return not any((min(a, b), max(a, b)) in s.CR for b in (key(p[i], p[i + 1]) for i in range(len(p) - 1)))

        def go(p):
            if len(p) == 7:
                if p[0] in s.NB[p[-1]] and ok(p, p[0]): out.append(tuple(p))
                return
            for e in s.NB[p[-1]]:
                if e not in p and ok(p, e): go(p + [e])
        go(p); return out

    def canon(s, c):
        b = None
        for y in s.SY:
            q = [y[d] for d in c]
            for r in (q, q[::-1]): i = r.index(min(r)); t = tuple(r[i:] + r[:i]); b = t if b is None or t < b else b
        return b

    def stars(s): return sorted({s.canon(c) for d in range(len(s.X)) if d == min(y[d] for y in s.SY) for c in s.FROM[d]})

    def way(s, v): d = np.abs(s.X - v).sum(1); i = d.argmin(); return int(i) if d[i] < 1e-6 else None


WORST = [0, 0., 0.]


def moves(X, T):
    """False only with a certificate in hand, as in lattice.py, that corner 0 stands still: numbers y for the edges, p >= 0 for the face corners. Asking the solver for a motion
    instead is not safe: it twice called a patch blocked that does move"""
    X, T = np.array(X), np.array(T); n, f = len(X), len(T); ed = np.array(sorted({tuple(sorted(e)) for t in T.tolist() for e in itertools.combinations(t, 2)})); d = X[ed[:, 1]] - X[ed[:, 0]]; m = len(ed); I = np.repeat(np.arange(m), 3); at = lambda v: (3 * v[:, None] + np.arange(3)).ravel()
    R = sp.csr_matrix((np.r_[d.ravel(), -d.ravel()], (np.r_[I, I], np.r_[at(ed[:, 1]), at(ed[:, 0])])), (m, 3 * n)); N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]
    G = sp.csr_matrix((np.repeat(N, 3, 0).ravel(), (np.repeat(np.arange(3 * f), 3), at(T.ravel()))), (3 * f, 3 * n)); c = np.asarray(G[T.ravel() == 0].sum(0)).ravel(); A = sp.vstack([R, G]).T.tocsr()
    z = linprog(np.r_[np.zeros(m), np.ones(3 * f)], A_eq=A, b_eq=-c, bounds=[(None, None)] * m + [(0, None)] * (3 * f), method='highs')
    if z.status: return True
    y = np.r_[z.x[:m], np.maximum(z.x[m:], 0)]; e, b = np.abs(A @ y + c).max(), np.abs(y).max()
    if e > 1e-6 or b > 1e5: return True
    WORST[:] = WORST[0] + 1, max(WORST[1], e), max(WORST[2], b); return False


def search(S, C):
    X = S.X; st = collections.Counter()

    def options(v, P, T):
        nx = {}
        for t in T:
            if v in t: j = t.index(v); nx[t[(j + 1) % 3]] = t[(j + 2) % 3]
        path = [x for x in nx if x not in nx.values()]; assert len(path) == 1
        while path[-1] in nx: path.append(nx[path[-1]])
        d = [S.way(P[x] - P[v]) for x in path]; k = len(d); out = []
        if None in d: return out
        for c in S.FROM[d[0]]:
            if list(c[:k]) == d: P2 = P + [P[v] + X[e] for e in c[k:]]; ids = path + list(range(len(P), len(P2))); out.append((P2, T + [(v, ids[i], ids[(i + 1) % 7]) for i in range(k - 1, 7)]))
        return out

    def go(P, T, done):
        he = {(t[i], t[(i + 1) % 3]) for t in T for i in range(3)}; assert len(he) == 3 * len(T)
        near = {b for a, b in he if a == 0} | {a for a, b in he if b == 0}; todo = [v for v in sorted(near) if v not in done] or [v for v in sorted({b for a, b in he if a in near} - near - {0}) if v not in done]
        if not todo: return True
        best = None
        for v in todo:
            o = options(v, P, T)
            if best is None or len(o) < len(best[1]): best = v, o
            if len(o) < 2: break
        v, o = best; st['deepest'] = max(st['deepest'], len(done)); st['no star fits'] += not o
        for P2, T2 in o:
            if not moves(P2, T2): st['cannot move'] += 1; continue
            if go(P2, T2, done | {v}): return True
        return False
    return go([np.zeros(3)] + [X[d] for d in C], [(0, 1 + i, 1 + (i + 1) % 7) for i in range(7)], {0}), dict(st)


if __name__ == '__main__':
    name = sys.argv[1] if len(sys.argv) > 1 else 'ico'
    if name == 'control':
        S = Set(dirs('fcc')); ok = len(S.stars()) == 4; print('lattice: 4 stars, as in lattice.py:', ok)
        for f in ('02/patch.json',):
            d = json.load(open(os.path.join(HERE, '..', 'screw', 'searches', f))); T = d['faces']; cnt = collections.Counter(v for t in T for v in t); near = collections.defaultdict(set)
            for t in T:
                for v in t: near[v] |= set(t)
            o = max((v for v in cnt if cnt[v] == 7), key=lambda v: sum(cnt[w] == 7 for w in near[v])); s = lambda v: 0 if v == o else o if v == 0 else v
            m = moves([[x / d['Q'] for x in d['points'][s(v)]] for v in range(len(d['points']))], [[s(v) for v in t] for t in T]); print('movable patch of thread 02 found movable:', m); ok &= m
        print('PASS' if ok else 'FAILED'); sys.exit(not ok)
    S = Set(dirs(name)); st = S.stars(); print(name, len(S.X), 'directions,', len(S.SY), 'symmetries,', len(st), 'stars', flush=True)
    for i in map(int, sys.argv[2:]) if len(sys.argv) > 2 else range(len(st)):
        t = time.time(); ok, c = search(S, st[i]); print('star', i, 'SOMETHING GETS THROUGH' if ok else 'blocked', c, '%.0f s' % (time.time() - t), flush=True)
        if ok: sys.exit('FAILED')
    print('%d certificates, largest error %.0e, largest number %.0f' % tuple(WORST)); print('PASS')
