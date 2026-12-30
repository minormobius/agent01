"""Exact check of the finite facts behind README.md: a piece of unit triangles with two holes, a graph over the plane, that can carry endless exact layers with two independent loops.
Whole numbers and fractions decide everything; floating point only proposes inverse matrices, which are then verified.   python3 check.py [piece.json]     no packages"""
import json
import os
import sys
from fractions import Fraction as Fr
from itertools import combinations

D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'piece.json')))
Q, P, T, RINGS = D['Q'], D['points'], D['faces'], D['rings']; n = len(P); K = 10**9; RHO = Fr(1, 10**10)


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


def sub(a, b): return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def flat(a, b): return a[0] * b[1] - a[1] * b[0]


# 1. The complex: a disk with two holes, seven faces round every corner next to a hole ring, at most four at the others.
need(all(len(p) == 3 and all(type(x) is int for x in p) for p in P) and all(len(set(t)) == 3 and 0 <= min(t) and max(t) < n for t in T) and len({frozenset(t) for t in T}) == len(T), 'form of the data')
half = {(t[k], t[(k + 1) % 3]) for t in T for k in range(3)}; need(len(half) == 3 * len(T), 'one orientation, at most two faces at an edge')
E = sorted({tuple(sorted(e)) for e in half}); need(n - len(E) + len(T) == -1, 'Euler number of a disk with two holes'); link = {}; full = []
for v in range(n):
    nxt = {t[(t.index(v) + 1) % 3]: t[(t.index(v) + 2) % 3] for t in T if v in t}; a = next((x for x in nxt if x not in nxt.values()), min(nxt)); l = [a]
    while l[-1] in nxt and nxt[l[-1]] != l[0]: l.append(nxt[l[-1]])
    closed = l[-1] in nxt; need(len(nxt) == len(l) - (not closed), 'faces round a corner'); link[v] = l, closed; full += [v] * closed
    need(len(nxt) == 7 if closed else len(nxt) <= 4, 'number of faces at a corner')
need(len(full) == 12, 'twelve complete corners'); rim = {b: a for a, b in half if (b, a) not in half}; loops = []; left = set(rim)
while left:
    c = [min(left)]
    while rim[c[-1]] != c[0]: c.append(rim[c[-1]])
    left -= set(c); loops.append(c)
need(len(loops) == 3 and all(any(set(r) == set(c) for c in loops) for r in RINGS) and len(RINGS) == 2, 'three rims, two of them the rings')
print('1. piece: %d corners, %d edges, %d faces; %d corners have seven faces, the others at most four; rims of %s corners' % (n, len(E), len(T), len(full), ', '.join(str(len(c)) for c in sorted(loops, key=len))))


# 2. Exact unit edges near the listed points.
def inverse(rows):
    """rows: {corner: vector} each. A bound for the norm (largest entries) of a right inverse, from an approximate one that is checked in integers"""
    m = len(rows); f = [{k: [x / Q for x in v] for k, v in r.items()} for r in rows]; at = {}
    for i, r in enumerate(f):
        for k in r: at.setdefault(k, []).append(i)
    G = [[0.] * m + [float(i == j) for j in range(m)] for i in range(m)]
    for k, l in at.items():
        for i in l:
            for j in l: G[i][j] += dot(f[i][k], f[j][k])
    for c in range(m):
        p = max(range(c, m), key=lambda i: abs(G[i][c])); need(abs(G[p][c]) > 1e-9, 'dependent equations'); G[c], G[p] = G[p], G[c]; g = G[c]; y = 1 / g[c]; g[c:] = [x * y for x in g[c:]]
        for i in range(m):
            if i != c and G[i][c]: h = G[i]; y = h[c]; h[c:] = [a - y * b for a, b in zip(h[c:], g[c:])]
    R = {(k, q): [round(K * sum(f[i][k][q] * G[i][m + j] for i in l)) for j in range(m)] for k, l in at.items() for q in range(3)}; norm = Fr(max(sum(map(abs, r)) for r in R.values()), K); off = 0
    for i, r in enumerate(rows):
        s = [0] * m
        for k, v in r.items():
            for q in range(3): y = v[q]; s = [a + y * b for a, b in zip(s, R[k, q])]
        s[i] -= Q * K; off = max(off, sum(map(abs, s)))
    off = Fr(off, Q * K); need(off < Fr(1, 100), 'inverse'); return norm / (1 - off)


def rows(pinned=()): return [{v: r for v, r in ((a, sub(P[a], P[b])), (b, sub(P[b], P[a]))) if v not in pinned} for a, b in E if a not in pinned or b not in pinned]


e0 = max(abs(Fr(dot(r, r) - Q * Q, 2 * Q * Q)) for r in (sub(P[a], P[b]) for a, b in E)); L = inverse(rows()); need(L * (e0 + 6 * RHO**2) < RHO, 'the fixed point argument')
print('2. exact unit edges within %.0e of the listed points (inverse at most %.0f)' % (RHO, L))

# 3. A graph over the plane: seen from above all faces are turned the same way and no two overlap.
up = [Fr(flat(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]])), Q * Q) for t in T]; need(min(up) > 100 * RHO, 'a face is turned over'); F = [set(t) for t in T]; apart = []; n2 = 0
for i, j in combinations(range(len(T)), 2):
    com = F[i] & F[j]; best = -1
    for t, o in ((T[i], T[j]), (T[j], T[i])):                                # a side of one triangle with the whole other one beyond it
        for k in range(3):
            a, b = t[k], t[(k + 1) % 3]
            if com <= {a, b}: best = max([best] + [min(-Fr(flat(sub(P[b], P[a]), sub(P[x], P[a])), Q * Q) for x in o if x not in com)])
    need(best > 100 * RHO, 'faces %d and %d overlap from above' % (i, j)); apart.append(best)
print('3. seen from above: least face area %.4f, all %d pairs of faces side by side, least margin %.5f' % (min(up) / 2, len(apart), min(apart)))


# 4. Two cuts, each from a hole to the outer rim, whose corners can be held while every other edge still adjusts freely.
outer = set(next(c for c in loops if not any(set(r) == set(c) for r in RINGS))); near = [{w for e in E if v in e for w in e if w != v} for v in range(n)]; x, y = D['cuts']
need(all(len(c) == 3 and c[0] in r and c[1] in full and c[1] in near[c[0]] and c[2] in near[c[1]] & outer and c[2] not in near[c[0]] for c, r in zip((x, y), RINGS)), 'a cut runs from its ring over a complete corner to the outer rim')
need(not set(x) & set(y) and not any(b in near[a] for a in x for b in y), 'the cuts are apart'); L4 = inverse(rows(set(x + y)))
need(12 * RHO * L4 < Fr(1, 2), 'the inverse at the exact points')
print('4. cuts %s and %s held: the other edges are still independent (inverse at most %.0f)' % ('-'.join(map(str, x)), '-'.join(map(str, y)), L4)); print('PASS')
