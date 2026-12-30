"""Exact check of the finite facts behind README.md, theorem 2: a disk of unit triangles with complete rings whose layers can use two matchings across one zigzag.
Integers and fractions decide everything; floating point only proposes an inverse matrix, which is then verified.   python3 check.py [patch.json]     no packages"""
import json
import os
import sys
from fractions import Fraction as Fr
from itertools import combinations

D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'patch.json')))
Q, P, V, T, Z = D['Q'], D['points'], D['tangents'], D['faces'], D['zigzag']; n = len(P); K = 10**9; RHO = Fr(1, 10**10)


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


def sub(a, b): return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


need(all(all(type(x) is int for x in r) and len(r) == w for k, w in (('points', 3), ('tangents', 3), ('faces', 3), ('order', 5), ('apart', 5)) for r in D[k]) and len(V) == n, 'form of the data')

# 1. The disk, its complete corners, and the two sides of the zigzag.
F = [set(t) for t in T]; need(all(len(f) == 3 and min(f) >= 0 and max(f) < n for f in F) and len({frozenset(f) for f in F}) == len(F), 'faces')
half = [(t[k], t[(k + 1) % 3]) for t in T for k in range(3)]; need(len(set(half)) == len(half), 'one orientation, at most two faces at an edge')
E = sorted({tuple(sorted(e)) for e in half}); need(n - len(E) + len(T) == 1, 'Euler number of a disk')
full = 0
for v in range(n):
    nxt = {t[(t.index(v) + 1) % 3]: t[(t.index(v) + 2) % 3] for t in T if v in t}; first = next((a for a in nxt if a not in nxt.values()), next(iter(nxt))); a, k = first, 0
    while a in nxt and (k == 0 or a != first): a = nxt[a]; k += 1
    need(k == len(nxt) and k <= 7 and (a != first or k == 7), 'faces round a corner'); full += a == first
need(all({Z[i - 1], Z[i], Z[i + 1]} in F for i in range(1, len(Z) - 1)) and len(set(Z)) == len(Z), 'three corners in a row of the zigzag are a face')
X = {tuple(sorted(Z[i:i + 2])) for i in range(len(Z) - 1)}; side = {Z[0]: 0, Z[1]: 1}; todo = [Z[0], Z[1]]
for v in todo:
    for e in E:
        if v in e and e not in X:
            w = sum(e) - v
            if w not in side: side[w] = side[v]; todo.append(w)
            need(side[w] == side[v], 'the zigzag does not separate')
need(len(side) == n and all(side[a] != side[b] for a, b in X), 'two sides'); inner = sum(sum(v in f for f in F) == 7 for v in Z)
print('1. disk: %d corners, %d complete, %d faces; zigzag of %d corners, %d of them complete, with %d corners on one side and %d on the other' % (n, full, len(T), len(Z), inner, sum(side.values()), n - sum(side.values())))

# 2. An exact solution near the data of: unit edges; no edge stretched; on each edge of the zigzag BOTH tangents square to it.
def system():
    rows, res = [], []
    for a, b in E: e = sub(P[a], P[b]); rows.append({(0, a): e, (0, b): sub([0] * 3, e)}); res.append(Fr(dot(e, e) - Q * Q, 2 * Q * Q))
    for a, b in E:
        e = sub(P[a], P[b])
        if (a, b) in X:
            for v in (a, b): rows.append({(0, a): V[v], (0, b): sub([0] * 3, V[v]), (1, v): e}); res.append(Fr(dot(e, V[v]), Q * Q))
        else: w = sub(V[a], V[b]); rows.append({(0, a): w, (0, b): sub([0] * 3, w), (1, a): e, (1, b): sub([0] * 3, e)}); res.append(Fr(dot(e, w), Q * Q))
    return rows, res


def inverse(rows):
    """a bound for the norm of a right inverse (largest entries), from an approximate one that is checked in integers"""
    m = len(rows); f = [{k: [x / Q for x in v] for k, v in r.items()} for r in rows]
    at = {}
    for i, r in enumerate(f):
        for k in r: at.setdefault(k, []).append(i)
    G = [[0.] * m + [float(i == j) for j in range(m)] for i in range(m)]
    for k, l in at.items():
        for i in l:
            for j in l: G[i][j] += dot(f[i][k], f[j][k])
    for c in range(m):
        p = max(range(c, m), key=lambda i: abs(G[i][c])); need(abs(G[p][c]) > 1e-9, 'dependent equations'); G[c], G[p] = G[p], G[c]; g = G[c]; y = 1 / g[c]; g[c:] = [x * y for x in g[c:]]
        for i in range(m):
            if i != c and G[i][c]:
                h = G[i]; y = h[c]; h[c:] = [a - y * b for a, b in zip(h[c:], g[c:])]
    R = {(k, q): [round(K * sum(f[i][k][q] * G[i][m + j] for i in l)) for j in range(m)] for k, l in at.items() for q in range(3)}
    norm = Fr(max(sum(map(abs, r)) for r in R.values()), K); off = 0
    for i, r in enumerate(rows):
        s = [0] * m
        for k, v in r.items():
            for q in range(3):
                if v[q]: y = v[q]; s = [a + y * b for a, b in zip(s, R[k, q])]
        s[i] -= Q * K; off = max(off, sum(map(abs, s)))
    off = Fr(off, Q * K); need(off < Fr(1, 100), 'inverse'); return norm / (1 - off)


rows, res = system(); L = inverse(rows); e0 = max(map(abs, res)); need(L * (e0 + 12 * RHO**2) < RHO, 'fixed point argument')
M = [{k: v for k, v in r.items() if k[0] == 1} for r in rows[len(E):]]; L1 = inverse(M); need(12 * RHO * L1 < Fr(1, 2), 'the linear step at the exact points')
print('2. exact points and tangents within %.0e of the data (inverse at most %.0f); the equations of every higher order are independent (inverse at most %.0f)' % (RHO, L, L1))

# 3. Every face moves to its own side, and all layers are in strict order whatever the two step sizes are.
size = [max(map(abs, v)) for v in V]; low = []
for t in T:
    N = cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]])); low += [Fr(dot(N, V[v]), Q * Q * size[v]) for v in t]
tiny = Fr(min(size), Q); need(min(low) > 40 * RHO / tiny, 'a face moves to the wrong side'); got = {}; worst = []; k3 = [0, 0]
for i, j, *c in D['order']:
    com = [x for x in T[i] if x in F[j]]; need(i != j and com and (i, j) not in got and any(c), 'order list'); got[i, j] = 1; o = P[com[0]]
    if len(com) == 2: t = sub(P[com[1]], o); c = cross(t, cross(c, t)); need(dot(c, t) == 0 and any(c), 'plane through the edge')
    s = max(map(abs, c)); k3[len(com) - 1] += 1
    now = [Fr(dot(c, r), s * Q) for r in [sub(o, P[a]) for a in T[i] if a not in com] + [sub(P[b], o) for b in T[j] if b not in com]] + [Fr(dot(c, V[x]), s * size[x]) for x in com]
    need(min(now) > 60 * RHO / tiny, 'faces %d and %d are not in order' % (i, j)); worst.append(min(now))
gaps = []
for i, j, *c in D['apart']:
    need(i < j and not F[i] & F[j] and (i, j) not in got and any(c), 'list of pairs apart'); got[i, j] = 1
    gaps.append(Fr(min(dot(c, P[b]) for b in T[j]) - max(dot(c, P[a]) for a in T[i]), Q * sum(map(abs, c)))); need(gaps[-1] > 2 * RHO, 'faces %d and %d are not apart' % (i, j))
need(all((i, j) in got if F[i] & F[j] else (min(i, j), max(i, j)) in got for i in range(len(T)) for j in range(len(T)) if i != j), 'a pair is missing')
print('3. order: least normal speed %.3f, %d + %d ordered pairs with least margin %.3f, %d pairs apart with least gap %.3f; error at most %.0e' % (min(low), *k3, min(worst), len(gaps), min(gaps), 60 * RHO / tiny))
print('PASS')
