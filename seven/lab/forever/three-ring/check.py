"""Exact check of the finite hypotheses for an endless strip with three complete rings (README.md). Integers and fractions only, no packages.
   python3 check.py [template.json]          Stops at the first thing that fails."""
import json
import os
import sys
from fractions import Fraction as Fr
from itertools import combinations

D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'template.json')))
Q, P, U, T = D['Q'], D['points'], D['rates'], D['faces']; n = len(P)
RHO = Fr(1, 10**10)                                                         # how far the exact points may be from the listed ones, each coordinate


def need(ok, what):
    if not ok: raise SystemExit('FAILED: ' + what)


def sub(a, b): return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def one(a): return abs(a[0]) + abs(a[1]) + abs(a[2])
def ints(rows, k): return all(len(r) == k and all(type(x) is int for x in r) for r in rows)


need(type(Q) is int and Q > 0 and n % 3 == 0 and len(U) == n and all(ints(D[k], w) for k, w in (('points', 3), ('rates', 3), ('faces', 3), ('order', 5), ('apart', 5))), 'form of the data')
need(all(len(set(t)) == 3 and 0 <= min(t) and max(t) < n for t in T) and len({frozenset(t) for t in T}) == len(T) and T[0] == [0, 1, 2], 'faces')
E = sorted({tuple(sorted(e)) for t in T for e in combinations(t, 2)})
half = [(t[k], t[(k + 1) % 3]) for t in T for k in range(3)]; need(len(set(half)) == len(half), 'one orientation for all faces, at most two at an edge')

# 1. The endless complex. Label 3k + r: type k, place i = r mod 3. A face other than the middle one spans places that differ by 0 or 2.
step = {0: 0, 1: -2, 2: 2}; types = n // 3; lift = []
for t in T[1:]:
    m = [t[0] % 3 + step[(x - t[0]) % 3] for x in t]
    need(max(m) - min(m) <= 2 and all((a - x) % 3 == 0 for a, x in zip(m, t)), 'places in a face'); lift.append([(x // 3, a) for x, a in zip(t, m)])
strip = [[(0, i), (0, i + 1), (0, i + 2)] for i in range(-9, 8)] + [[(k, i + 3 * s) for k, i in f] for f in lift for s in range(-4, 5)]
need(len({frozenset(f) for f in strip}) == len(strip), 'no face twice')


def link(v, keep=lambda w: True):
    g = {}
    for f in strip:
        if v in f:
            a, b = [w for w in f if w != v]
            if keep(a) and keep(b): g.setdefault(a, []).append(b); g.setdefault(b, []).append(a)
    if not g: return 0, 'none'
    seen = [next(iter(g))]
    for w in seen: seen += [x for x in g[w] if x not in seen]
    d = sorted(len(set(x)) for x in g.values()); need(len(seen) == len(g) and all(len(set(x)) == len(x) for x in g.values()), 'a link is not connected')
    return sum(map(len, g.values())) // 2, 'cycle' if d[0] == d[-1] == 2 else 'path' if d[:2] == [1, 1] and d[-1] <= 2 and d.count(1) == 2 else 'other'


near = {k: {w[0] for f in strip if (k, 0) in f for w in f} for k in range(types)}; dist = {0: 0}; todo = [0]
for k in todo:
    for w in sorted(near[k]):
        if w not in dist: dist[w] = dist[k] + 1; todo.append(w)
need(len(dist) == types, 'every type is reached'); rings = max(dist.values()); full = 0
for r in range(3):
    for k in range(types):
        c, kind = link((k, r))
        need((c, kind) == (7, 'cycle') if dist[k] < rings else kind == 'path' and c <= 3, 'corner of type %d: %d faces, %s' % (k, c, kind)); full += dist[k] < rings
        if k:
            need(not any(w[0] == k and w != (k, r) for f in strip if (k, r) in f for w in f), 'an edge inside a type')
            c, kind = link((k, r), lambda w: w[0] < k); need(kind == 'path' and c in (1, 2), 'earlier neighbours are a path of two or three')
print('1. complex: %d types, %d faces in the piece, %d complete rings; %d of %d corners have seven faces, the rest at most three' % (types, len(T), rings, full, n))

# 2. Exact unit edges near the listed points, and an exact motion there that stretches no edge.
need(all(P[v][2] == 0 and U[v][0] == U[v][1] == 0 and U[v][2] > 0 for v in range(3)) and P[0] == [0, 0, 0] and P[1][1] == 0 and P[1][0] > 0 and P[2][1] > 0, 'the middle triangle is level and goes straight up')
big = Fr(max(abs(x) for r in U for x in r), Q); B = [Fr(0)]; e0 = e1 = Fr(0); pivot = []
for v in range(1, n):
    low = [a for a, b in E if b == v]; R = [sub(P[v], P[a]) for a in low]; need(len(low) == (1 if v == 1 else 2) if v < 3 else len(low) in (2, 3), 'two or three earlier neighbours')
    if len(R) == 1: C, d = [R[0]], dot(R[0], R[0])
    elif len(R) == 2: z = cross(*R); C, d = [cross(R[1], z), cross(z, R[0])], dot(z, z)
    else: C, d = [cross(R[1], R[2]), cross(R[2], R[0]), cross(R[0], R[1])], dot(R[0], cross(R[1], R[2]))
    need(d != 0, 'independent edges')
    for i, c in enumerate(C):
        for j, r in enumerate(R): need(dot(c, r) == (d if i == j else 0), 'inverse')
    if v > 2: pivot.append(Fr(abs(d), Q**(4 if len(R) == 2 else 3)))
    rhs = [1 + Fr(one(r), Q) * B[a] for r, a in zip(R, low)]; B.append(max(sum(Fr(abs(c[k]) * Q, abs(d)) * y for c, y in zip(C, rhs)) for k in range(3)))
    for r, a in zip(R, low): e0 = max(e0, Fr(abs(dot(r, r) - Q * Q), 2 * Q * Q)); e1 = max(e1, Fr(abs(dot(r, sub(U[v], U[a]))), Q * Q))
L = max(B); need(L * (e0 + 6 * RHO**2) < RHO, 'the fixed point argument'); need(12 * RHO * L < Fr(1, 2), 'the inverse at the exact points')
DEL = L / (1 - 12 * RHO * L) * (e1 + 12 * RHO * big)                          # how far the exact rates may be from the listed ones
need(min(pivot) > 1000 * RHO, 'the pivots stay away from 0'); need(Fr(1, 2) < Fr(P[2][1], Q), 'the middle triangle keeps its side')
print('2. edges: inverse at most %.0f, exact points within %.0e, exact motion within %.1e, least pivot %.3f' % (L, RHO, DEL, min(pivot)))

# 3. Every face moves to its own side.
low = []
for t in T:
    N = cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]])); low += [Fr(dot(N, U[v]), Q**3) for v in t]
need(min(low) > 30 * RHO * big + 4 * DEL, 'a face moves to the wrong side'); print('3. speeds: least normal speed %.4f of the unit triangle' % (float(min(low)) / .75**.5))

# 4. Order. Faces with no common corner are apart. For each ordered pair with a common corner a plane has the first below it, the second above, and the motion going up.
ERR = 6 * RHO + 12 * RHO * (1 + 2 * big) + 3 * DEL; F = [set(t) for t in T]; got = {}; worst = []; k3 = [0, 0]
for i, j, *c in D['order']:
    com = [x for x in T[i] if x in F[j]]; need(i != j and com and (i, j) not in got and any(c), 'order list'); got[i, j] = 1; o = P[com[0]]
    if len(com) == 2: t = sub(P[com[1]], o); c = cross(t, cross(c, t)); need(dot(c, t) == 0 and any(c), 'plane through the edge')
    s = max(map(abs, c)); k3[len(com) - 1] += 1
    worst += [Fr(dot(c, r), s * Q) for r in [sub(o, P[a]) for a in T[i] if a not in com] + [sub(P[b], o) for b in T[j] if b not in com] + [U[x] for x in com]]
    need(min(worst[-5:]) > ERR, 'faces %d and %d are not in order' % (i, j))
gaps = []
for i, j, *c in D['apart']:
    need(i < j and not F[i] & F[j] and (i, j) not in got and any(c), 'list of pairs apart'); got[i, j] = 1
    gaps.append(Fr(min(dot(c, P[b]) for b in T[j]) - max(dot(c, P[a]) for a in T[i]), Q * one(c))); need(gaps[-1] > 2 * RHO, 'faces %d and %d are not apart' % (i, j))
need(all((i, j) in got if F[i] & F[j] else (min(i, j), max(i, j)) in got for i in range(len(T)) for j in range(len(T)) if i != j), 'a pair is missing')
print('4. order: %d pairs with a common corner and %d with a common edge, least margin %.4f against an error of %.1e; %d pairs apart, least gap %.4f' % (*k3, min(worst), ERR, len(gaps), min(gaps)))
print('PASS: all finite hypotheses hold')
