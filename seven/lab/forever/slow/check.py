"""Slow surfaces that bend: checks on the saved set in bent.json. Floating point. See README.md.   python3 check.py [walk|block k n]   (numpy, scipy)
Each surface repeats: corners X, periods H, edges (a, b, shift), faces (a, shift, b, shift, c, shift).
  shape: edges are 1, seven faces round every corner, no two faces cross, and the surface can bend further (period free)
  walk:  the mean of |x_n - x_0|^2 - n over all corners, from the walk itself and from the formula -2 <m, q_n(P) m>
  block: a numerical certificate for every corner that it stands still in every outward motion of the unrolled surface within three steps"""
import itertools, json, os, sys
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog

HERE = os.path.dirname(os.path.abspath(__file__))


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


class Surface:
    def __init__(s, d):
        s.X, s.H, s.E = np.array(d['X']), np.array(d['H']), [(a, b, tuple(k)) for a, b, *k in d['E']]; s.F = [[(f[i], tuple(f[i + 1])) for i in (0, 2, 4)] for f in d['F']]; s.n = len(s.X); link = [{} for _ in range(s.n)]
        for f in s.F:
            for i in range(3):
                (a, p), (b, q), (c, r) = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; u, v = (b, tuple(x - y for x, y in zip(q, p))), (c, tuple(x - y for x, y in zip(r, p))); link[a].setdefault(u, []).append(v); link[a].setdefault(v, []).append(u)
        s.star = []
        for l in link:                                                       # the seven neighbours in cyclic order
            need(len(l) == 7 and all(len(v) == 2 for v in l.values()), 'seven faces in one ring'); c = [min(l)]; c.append(l[c[0]][0])
            while len(c) < 7: c.append(next(x for x in l[c[-1]] if x != c[-2]))
            need(c[0] in l[c[-1]] and len(set(c)) == 7, 'one ring'); s.star.append(c)

    def at(s, a, k): return s.X[a] + np.array(k) @ s.H

    def shape(s):
        need(max(abs(np.linalg.norm(s.at(b, k) - s.X[a]) - 1) for a, b, k in s.E) < 1e-12, 'edges of length 1'); need(2 * len(s.E) == 7 * s.n and 3 * len(s.F) == 7 * s.n, 'counts')
        R = np.zeros((len(s.E), 3 * s.n + 9))
        for r, (a, b, k) in enumerate(s.E):
            d = s.at(b, k) - s.X[a]; R[r, 3 * b:3 * b + 3] += d; R[r, 3 * a:3 * a + 3] -= d
            for j in range(3): R[r, 3 * s.n + 3 * j:3 * s.n + 3 * j + 3] += k[j] * d
        sv = np.linalg.svd(R)[1]; return 3 * s.n + 9 - int((sv > 1e-7).sum()) - 6

    def crossing(s):
        T = np.array([[s.at(*c) for c in f] for f in s.F]); cen = T.mean(1); Hi = np.linalg.inv(s.H); span = [int(np.ceil(1.2 * np.linalg.norm(Hi[:, k]) + np.ptp(cen @ Hi, axis=0)[k])) for k in range(3)]

        def cut(P, Q):
            for A, B in ((P, Q), (Q, P)):
                n = np.cross(B[1] - B[0], B[2] - B[0])
                for i in range(3):
                    a, b = A[i], A[(i + 1) % 3]; u, v = n @ (a - B[0]), n @ (b - B[0])
                    if u * v < -1e-12:
                        p = a + (b - a) * u / (u - v)
                        if min(np.cross(B[(j + 1) % 3] - B[j], p - B[j]) @ n for j in range(3)) > 1e-7: return True
            return False
        for k in itertools.product(*[range(-r, r + 1) for r in span]):
            S = np.array(k) @ s.H; near = np.linalg.norm(cen[:, None] - (cen + S)[None], axis=2) < 1.16                 # farther apart they cannot meet
            for i, j in zip(*np.where(near)):
                if k == (0, 0, 0) and i >= j: continue
                if len(set(s.F[i]) & {(a, tuple(x + y for x, y in zip(q, k))) for a, q in s.F[j]}) < 2 and cut(T[i], T[j] + S): return True
        return False

    def walk(s, nmax):
        """both sides of the walk law, averaged over the corners"""
        P = np.zeros((s.n, s.n)); m = np.zeros((s.n, 3))
        for a in range(s.n):
            for b, k in s.star[a]: P[a, b] += 1 / 7; m[a] += (s.at(b, k) - s.X[a]) / 7
        out = []; here = [{(a, (0, 0, 0)): 1.} for a in range(s.n)]
        for n in range(1, nmax + 1):
            new = []
            for h in here:
                g = {}
                for (a, k), w in h.items():
                    for b, q in s.star[a]: c = b, tuple(x + y for x, y in zip(k, q)); g[c] = g.get(c, 0) + w / 7
                new.append(g)
            here = new; seen = np.mean([sum(w * np.sum((s.at(*c) - s.X[a]) ** 2) for c, w in h.items()) for a, h in enumerate(here)]) - n; q = sum(((n - k) * np.linalg.matrix_power(P, k - 1) for k in range(1, n)), np.zeros_like(P)); out.append((seen, -2 * np.sum(m * (q @ m)) / s.n))
        return out

    def ball(s, o, n):
        """the unrolled surface within n steps of corner o"""
        pt, rot, nb, dist = [(o, (0, 0, 0))], [s.star[o]], [[None] * 7], [0]

        def step(v, i):
            a, k = pt[v]; b, q = rot[v][i]; back = a, tuple(-x for x in q); pb, pq = rot[v][i - 1]; want = pb, tuple(x - y for x, y in zip(pq, q)); c = list(s.star[b]); j = c.index(back)
            if c[(j + 1) % 7] != want: c = c[::-1]; j = c.index(back)
            need(c[(j + 1) % 7] == want, 'gluing'); return (b, tuple(x + y for x, y in zip(k, q))), c, j

        def link(v, i, w, j): need(nb[v][i] in (None, w) and nb[w][j] in (None, v), 'one surface'); nb[v][i] = w; nb[w][j] = v
        v = 0; T = {}
        while v < len(pt) and dist[v] < n:
            for i in range(7):
                if nb[v][i] is None: p, c, j = step(v, i); pt.append(p); rot.append(c); nb.append([None] * 7); dist.append(dist[v] + 1); link(v, i, len(pt) - 1, j)
                for a in (i, i - 1):
                    p, q = nb[v][a], nb[v][(a + 1) % 7]
                    if p is not None and q is not None: link(p, (nb[p].index(v) - 1) % 7, q, (nb[q].index(v) + 1) % 7)
            for i in range(7): t = v, nb[v][i], nb[v][(i + 1) % 7]; T.setdefault(frozenset(t), t)
            v += 1
        return np.array([s.at(*p) for p in pt]), np.array(list(T.values()))


def certificate(X, T):
    """as in ../pressure/directions.py: numbers for edges and numbers >= 0 for face corners that force corner 0 to stand still. Returns (error, largest number) or None"""
    n, f = len(X), len(T); ed = np.array(sorted({tuple(sorted(e)) for t in T.tolist() for e in itertools.combinations(t, 2)})); d = X[ed[:, 1]] - X[ed[:, 0]]; m = len(ed); I = np.repeat(np.arange(m), 3); at = lambda v: (3 * v[:, None] + np.arange(3)).ravel()
    R = sp.csr_matrix((np.r_[d.ravel(), -d.ravel()], (np.r_[I, I], np.r_[at(ed[:, 1]), at(ed[:, 0])])), (m, 3 * n)); N = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None]
    G = sp.csr_matrix((np.repeat(N, 3, 0).ravel(), (np.repeat(np.arange(3 * f), 3), at(T.ravel()))), (3 * f, 3 * n)); c = np.asarray(G[T.ravel() == 0].sum(0)).ravel(); A = sp.vstack([R, G]).T.tocsr()
    z = linprog(np.r_[np.zeros(m), np.ones(3 * f)], A_eq=A, b_eq=-c, bounds=[(None, None)] * m + [(0, None)] * (3 * f), method='highs')
    if z.status: return None
    y = np.r_[z.x[:m], np.maximum(z.x[m:], 0)]; e = np.abs(A @ y + c).max(); return (e, np.abs(y).max()) if e < 1e-7 else None


if __name__ == '__main__':
    S = [Surface(d) for d in json.load(open(os.path.join(HERE, 'bent.json')))]; job = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if job in ('all', 'walk'):
        for i, s in enumerate(S):
            free = s.shape(); need(free > 0, 'can bend'); need(not s.crossing(), 'no crossing'); w = s.walk(4); need(max(abs(a - b) for a, b in w) < 1e-9 and max(a for a, _ in w) < 1e-9, 'walk law')
            print('surface %d: %d corners a period, no crossing, %d bend, mean walk excess at 2, 3, 4 steps %.3f %.3f %.3f = formula' % (i, s.n, free, *[a for a, _ in w[1:]]), flush=True)
    if job in ('all', 'block'):
        k, of = (int(sys.argv[2]), int(sys.argv[3])) if job == 'block' and len(sys.argv) > 3 else (0, 1)
        for i, s in list(enumerate(S))[k::of]:
            depth = []; worst = [0, 0]
            for o in range(s.n):
                for n in (1, 2, 3):
                    c = certificate(*s.ball(o, n))
                    if c: depth.append(n); worst = [max(worst[0], c[0]), max(worst[1], c[1])]; break
                else: raise SystemExit('FAILED: surface %d corner %d is not blocked in three steps' % (i, o))
            print('surface %d: all %d corners blocked, within %s steps; largest error %.0e, largest number %.1f' % (i, s.n, sorted(set(depth)), *worst), flush=True)
    print('PASS')
