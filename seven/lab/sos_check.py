# Checks a sum-of-squares certificate from sos.py with integers only, and states what it proves.
#
# Given: the lattice base (integer coordinates), and 24 lower triangular integer matrices L_c.  Put P_c = L_c L_c^T / 4^bits,
# positive semidefinite by its form.  In lattice units (edges are roots of D4, of length sqrt 2) R R* is an integer
# matrix on the edges of the never-rejoining sheet: 4 on the diagonal, +-(e . f) for two edges at a common corner.  Let
#       r  =  R R*  -  sum over corners v of  P_{class of v} placed on the edges within d steps of v.
# r is symmetric and invariant under the deck group, so in any unitary representation the norm of its part off the
# diagonal is at most the largest row sum of absolute values (Schur's test).  Hence, in every unitary representation,
#       R R*  >=  min_e r_ee  -  max_e sum_{f != e} |r_ef|   =: mu        (lattice units),
# and with unit edges (R divided by sqrt 2) R R* >= mu / 2: every stress s has |R* s| >= sqrt(mu / 2) |s|.
# Every row of r is examined for one edge of each of the 84 classes; the windows are rebuilt here from the sheet.
#   python3 sos_check.py [sheets/sos_d4_2.npz]
import numpy as np, sys, collections, math
from fractions import Fraction as F
from surf import Surface, lattice, develop
from leaf4 import closed_surface

z = np.load(sys.argv[1] if len(sys.argv) > 1 else 'sheets/sos_d4_2.npz'); d = int(z['d']); bits = int(z['bits']); zb = np.load('sheets/' + str(z['base']))
L = [[[int(x) for x in row] for row in Lc] for Lc in z['L']]; m = len(L[0]); assert len(L) == 24 and all(L[c][i][j] == 0 for c in range(24) for i in range(m) for j in range(i + 1, m)), 'not lower triangular'
P = [[[sum(Lc[i][k] * Lc[j][k] for k in range(min(i, j) + 1)) for j in range(m)] for i in range(m)] for Lc in L]      # L L^T, exact; the true block is this over 4^bits
# the sheet: combinatorics from surf.develop, positions on the lattice
n = 5 + 2 * d; S = Surface(*lattice(str(zb['surface']), 3)); cls0, nc, btris = closed_surface(S); V, tris, ringno, img, timg = develop(S, n)
X = np.array([S.P[img[v]] for v in range(V)]) @ zb['L'].T + zb['u'][[cls0[img[v]] for v in range(V)]]; Zf = X * np.sqrt(2); Z = [tuple(int(round(x)) for x in row) for row in Zf]
assert max(abs(a - b) for row, r2 in zip(Zf, Z) for a, b in zip(row, r2)) < 1e-9; cls = [int(cls0[img[v]]) for v in range(V)]
nb = collections.defaultdict(set)
for t in tris:
    for i in range(3): nb[t[i]].add(t[(i + 1) % 3]); nb[t[(i + 1) % 3]].add(t[i])
vec = lambda a, b: tuple(y - x for x, y in zip(Z[a], Z[b])); dot = lambda x, y: sum(a * b for a, b in zip(x, y))
nb = {v: sorted(s, key=lambda u: vec(v, u)) for v, s in nb.items()}
star = {}                                                                        # the sheet is a lattice sheet, the same at every corner of a class
for v in nb:
    for u in nb[v]: assert sorted(abs(x) for x in vec(v, u)) == [0, 0, 1, 1], 'an edge is not a root of D4'
    if len(nb[v]) == 7: assert star.setdefault(cls[v], [(vec(v, u), cls[u]) for u in nb[v]]) == [(vec(v, u), cls[u]) for u in nb[v]], 'corners of one class differ'
assert len(star) == 24
def ball(v, r):
    lab = {v: ()}; dist = {v: 0}; q = [v]
    for u in q:
        if dist[u] == r: continue
        assert len(nb[u]) == 7, 'the sheet is too small'
        for x in nb[u]:
            if x not in lab: lab[x] = lab[u] + (vec(u, x),); dist[x] = dist[u] + 1; q.append(x)
    return lab
def window(v):
    lab = ball(v, d); return {(u, x): tuple(sorted([lab[u], lab[x]])) for u in lab for x in nb[u] if x in lab and u < x}
core = ball(0, 4); table = {}
for v in core:
    if cls[v] not in table: table[cls[v]] = {k: i for i, k in enumerate(sorted(window(v).values()))}
assert len(table) == 24 and all(len(t) == m for t in table.values())
reps = {}
for v in core:
    for u in nb[v]:
        if (cls[v], vec(v, u)) not in reps and (cls[u], vec(u, v)) not in reps: reps[cls[v], vec(v, u)] = (min(u, v), max(u, v))
assert len(reps) == 84
def gram2(e, f):
    if e == f: return 4
    s = set(e) & set(f)
    if not s: return 0
    w = s.pop(); return dot(vec(*e), vec(*f)) * (1 if (e[0] == w) == (f[0] == w) else -1)
den = 4 ** bits; diag = []; off = []; nwin = []; terms = 0
for e0 in sorted(reps.values()):
    row = collections.defaultdict(int); near = sorted(set(ball(e0[0], d)) & set(ball(e0[1], d)))
    for v in near:
        W = window(v); t = table[cls[v]]; assert set(W.values()) == set(t), 'windows of one class differ'
        Pc = P[cls[v]]; i0 = t[W[e0]]
        for f, name in W.items(): row[f] += Pc[i0][t[name]]; terms += 1
    for u in e0:                                                                 # every edge that R R* joins to e0 is in the row (they share a corner, whose window holds both)
        for x in nb[u]: assert (min(u, x), max(u, x)) in row
    r = {f: gram2(e0, f) * den - s for f, s in row.items()}                      # times 4^bits
    diag.append(F(r[e0], den)); off.append(F(sum(abs(x) for f, x in r.items() if f != e0), den)); nwin.append(len(near))
mu = min(diag) - max(off)
print(f'certificate {sys.argv[1] if len(sys.argv) > 1 else "sheets/sos_d4_2.npz"}: windows of radius {d} ({m} edges), 24 blocks L L^T / 4^{bits}; {len(reps)} rows of the remainder examined, {terms} terms; each edge lies in {min(nwin)} to {max(nwin)} windows')
print(f'remainder: diagonal between {float(min(diag)):.9f} and {float(max(diag)):.9f}; off the diagonal, row sums at most {float(max(off)):.3e}')
print(f'exactly: least diagonal entry {min(diag) * den} / 4^{bits}, largest off-diagonal row sum {max(off) * den} / 4^{bits}, so with unit edges R R* >= {mu / 2}')
print(f'PROVED (given the sheet as built here): in every unitary representation of the surface group R R* >= {float(mu):.9f} in lattice units,')
print(f'   that is R R* >= {float(mu) / 2:.9f} with unit edges: every stress s has |R* s| >= {math.isqrt(int(mu / 2 * 10 ** 16)) / 10 ** 8:.8f} |s| (rounded down)')
