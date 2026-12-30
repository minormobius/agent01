"""Repeating surfaces over the plane with unit edges: 5 triangles at each corner of some disjoint special triangles, 7 at every other corner.
python3 base.py V SEED SECONDS"""
import sys, time, random, math, json, collections
import numpy as np
V, seed, secs = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]); rnd = random.Random(seed); npr = np.random.default_rng(seed)
def grid(a, b):
    H = {}
    idx = lambda i, j: ((i % a) * b + j % b, (i // a, j // b))
    def add(p, q, r):
        P = [idx(*p), idx(*q), idx(*r)]
        for k in range(3):
            (u, x), (v, y), (w, z) = P[k], P[(k + 1) % 3], P[(k + 2) % 3]
            H[u, v, (y[0] - x[0], y[1] - x[1])] = (w, (z[0] - x[0], z[1] - x[1]))
    for i in range(a):
        for j in range(b): add((i, j), (i + 1, j), (i, j + 1)); add((i + 1, j), (i + 1, j + 1), (i, j + 1))
    return H
A = lambda p, q: (p[0] + q[0], p[1] + q[1]); N = lambda p: (-p[0], -p[1])
def flip(H, e, deg):
    u, v, d = e; w, a = H[e]; x, b = H[v, u, N(d)]; b = A(d, b); n = A(b, N(a))
    if (w == x and n == (0, 0)) or (w, x, n) in H or deg[u] <= 4 or deg[v] <= 4: return None
    for k in ((u, v, d), (v, u, N(d))): del H[k]
    def face(P):
        for k in range(3):
            (p, i), (q, j), (r, l) = P[k], P[(k + 1) % 3], P[(k + 2) % 3]; H[p, q, A(j, N(i))] = (r, A(l, N(i)))
    face([(u, (0, 0)), (x, b), (w, a)]); face([(v, d), (w, a), (x, b)])
    deg[u] -= 1; deg[v] -= 1; deg[w] += 1; deg[x] += 1
    return (w, x, n)
def faces(H):
    out = set()
    for (u, v, d), (w, a) in H.items():
        t = [(u, (0, 0)), (v, d), (w, a)]; k = min(range(3), key=lambda i: (t[i][0], t[(i + 1) % 3][0], t[(i + 2) % 3][0], A(t[(i + 1) % 3][1], N(t[i][1]))))
        t = t[k:] + t[:k]; o = t[0][1]; out.add(tuple((p, A(q, N(o))) for p, q in t))
    return out
def matching(H, deg):
    five = [v for v in range(V) if deg[v] == 5]; T = [f for f in faces(H) if all(deg[p] == 5 for p, _ in f) and len({p for p, _ in f}) == 3]
    res = []
    def go(left, pick):
        if not left: res.append(list(pick)); return
        v = min(left)
        for f in T:
            s = {p for p, _ in f}
            if v in s and s <= left and len(res) < 20: go(left - s, pick + [f])
    go(frozenset(five), []); return res
def energy(H, deg): return sum(min(abs(d - 5), abs(d - 7)) for d in deg) + .5 * abs(sum(d <= 5 for d in deg) - V // 2)
def solve(H, tries=6):
    E = sorted({min((u, v, d), (v, u, N(d))) for u, v, d in H}); I = np.array([e[0] for e in E]); J = np.array([e[1] for e in E]); D = np.array([e[2] for e in E], float); m = len(E)
    # plan start: Tutte-like relaxation, then random heights
    L = np.array([[a0, 0, 0], [0, b0 * 3 ** .5 / 2, 0]], float); L[1, 0] = b0 / 2
    M = np.zeros((V, V)); R = np.zeros((V, 2))
    for u, v, d in H: M[u, u] += 1; M[u, v] -= 1; R[u] += np.array(d) @ L[:, :2]
    M[0] = 0; M[0, 0] = 1; R[0] = 0; xy = np.linalg.solve(M, R)
    F = faces(H); out = []
    for _ in range(tries):
        X = np.c_[xy, npr.normal(size=V) * rnd.choice([.1, .3, .6])]; LL = L * rnd.uniform(.75, 1); X[:, :2] *= LL[0, 0] / L[0, 0]; lam = 1e-2; q = np.r_[X.ravel(), LL.ravel()]
        def res(q): X = q[:3 * V].reshape(V, 3); return X[J] + D @ q[3 * V:].reshape(2, 3) - X[I]
        d = res(q); r = (d ** 2).sum(1) - 1; c = r @ r
        for it in range(150):
            Jm = np.zeros((m, 3 * V + 6)); k = np.arange(m)
            for s in range(3): np.add.at(Jm, (k, 3 * J + s), 2 * d[:, s]); np.add.at(Jm, (k, 3 * I + s), -2 * d[:, s]); Jm[k, 3 * V + s] = 2 * d[:, s] * D[:, 0]; Jm[k, 3 * V + 3 + s] = 2 * d[:, s] * D[:, 1]
            G = Jm.T @ Jm; st = np.linalg.solve(G + lam * np.eye(len(q)), -Jm.T @ r); d2 = res(q + st); r2 = (d2 ** 2).sum(1) - 1; c2 = r2 @ r2
            if c2 < c: q, d, r, c = q + st, d2, r2, c2; lam = max(lam * .3, 1e-12)
            else: lam *= 4
            if c < 1e-24 or lam > 1e8: break
        if c < 1e-20:
            X = q[:3 * V].reshape(V, 3); LL = q[3 * V:].reshape(2, 3); nn = []
            for f in F: a, b, e = (X[p] + np.array(o) @ LL for p, o in f); nn.append(np.cross(b - a, e - a))
            nn = np.array(nn); ax = np.cross(LL[0], LL[1]); ax /= np.linalg.norm(ax); z = nn @ ax / (3 ** .5 / 2)
            out.append((float(z.min()), int((z > 0).sum()), len(z), q.copy()))
        else: out.append((None, c))
    return out
fac = {6: (2, 3), 12: (3, 4), 18: (3, 6), 24: (4, 6)}[V]; a0, b0 = fac
t0 = time.time(); seen = set(); stat = collections.Counter(); best = None
while time.time() - t0 < secs:
    H = grid(a0, b0); deg = [6] * V; T = 1.; e = 0
    for _ in range(rnd.randrange(5, 3 * V)): flip(H, rnd.choice(list(H)), deg)
    cur = energy(H, deg)
    for k in range(6000):
        T = max(.15, T * .999); q = rnd.choice(list(H)) if k % 1 == 0 else None; old = dict(H); od = list(deg)
        if flip(H, q, deg) is None: continue
        n = energy(H, deg)
        if n <= cur or rnd.random() < math.exp((cur - n) / T): cur = n
        else: H, deg = old, od
        if cur == 0 and matching(H, deg): break
        if time.time() - t0 > secs: break
    if cur or not matching(H, deg): stat['no pattern'] += 1; continue
    key = tuple(sorted(sorted(deg[x] for x in f_) for f_ in [[p for p, _ in f] for f in faces(H)]).__str__()); stat['patterns'] += 1
    for r in solve(H):
        if r[0] is None: stat['no unit edges'] += 1; continue
        stat['unit edges'] += 1
        if best is None or r[0] > best[0]:
            best = r; json.dump({"V": V, "z": r[0], "q": list(r[3]), "faces": [list(map(list, f)) for f in faces(H)], "special": [list(map(list, f)) for f in matching(H, deg)[0]]}, open(f"base_{V}_{seed}.json", "w"))
        if r[0] > 0: stat['GRAPH'] += 1
print(V, seed, dict(stat), 'best lowest slope', best and (round(best[0], 4), best[1], best[2]))
