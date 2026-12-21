# The shadow of the lattice base is embedded: an exact check (integers and fractions only).
#
# d4base.py keeps a periodic seven-around surface whose corners are points of D4 (coordinates scaled by sqrt 2) and whose
# three periods lie across the fourth axis.  The sheet's storeys are stacked along that axis, so what the construction
# needs is that the surface is embedded after the fourth coordinate is dropped: its "shadow", a periodic surface in R^3
# with integer corners.  Here every pair of triangles of the shadow is examined:
#   - sharing an edge: they must not lie in one plane on the same side of that edge;
#   - sharing one corner: the two angles at that corner must meet only there;
#   - sharing nothing: a separating axis is exhibited (integer vector, strict gap).
# One triangle of each of the 56 classes against every triangle of every translate that could reach it.  It also
# reports the least distance between two triangles with no common corner, as an exact number, and runs the stronger
# test described before it below.
#   python3 shadow_exact.py [sheets/base_d4.npz]
import numpy as np, sys, itertools
from fractions import Fraction as F
from d4base import structure

z = np.load(sys.argv[1] if len(sys.argv) > 1 else 'sheets/base_d4.npz'); q = [tuple(int(x) for x in r) for r in z['q']]; p = [tuple(int(x) for x in r) for r in z['p']]
assert [int(x) for x in z['nu']] == [0, 0, 0, 1] and all(pi[3] == 0 for pi in p), 'expected the normal to the periods on the fourth axis'
S, cls, nc, btris, rep, edges, flat = structure(str(z['surface']))
add = lambda x, y: tuple(a + b for a, b in zip(x, y)); sub = lambda x, y: tuple(a - b for a, b in zip(x, y)); dot = lambda x, y: sum(a * b for a, b in zip(x, y))
cross = lambda x, y: (x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0])
shift = lambda n: tuple(sum(n[i] * p[i][k] for i in range(3)) for k in range(4))
def hop(a, b):                                                              # the periods crossed going from class a to class b along their edge
    return edges[a, b] if a < b else tuple(-x for x in edges[b, a])
tri4 = []                                                                   # each triangle as three lattice points, with the name (class, periods) of each corner
for (a, b, c) in btris:
    A = q[a]; nb = hop(a, b); nc_ = hop(a, c); B = add(q[b], shift(nb)); C = add(q[c], shift(nc_))
    for X, Y in ((A, B), (A, C), (B, C)): d = sub(Y, X); assert sorted(abs(x) for x in d) == [0, 0, 1, 1], 'an edge is not a root'
    tri4.append(((A, B, C), ((a, (0, 0, 0)), (b, nb), (c, nc_))))
tris = [(tuple(P[:3] for P in pts), names) for pts, names in tri4]          # the shadow
# all translates that can come near: |n . p| is bounded by the size of the block, and n is recovered exactly from n . p
allp = [P for pts, _ in tris for P in pts]; lo = [min(P[k] for P in allp) for k in range(3)]; hi = [max(P[k] for P in allp) for k in range(3)]; size = [h - l for h, l in zip(hi, lo)]
Pm = np.array([pi[:3] for pi in p], dtype=object); det = int(round(np.linalg.det(Pm.astype(float)))); assert det != 0
ns = []; M = 12
for n in itertools.product(range(-M, M + 1), repeat=3):
    s = shift(n)[:3]
    if all(abs(s[k]) <= size[k] + 2 for k in range(3)): ns.append(n)       # +2: a margin, so the least distance below is not cut short
assert max(max(abs(x) for x in n) for n in ns) < M, 'widen the range of translates'
# why that range is enough: n = s . inverse(p), and |s| <= size + 2 bounds n; check the bound itself
inv = np.linalg.inv(Pm.astype(float)); bound = max(sum(abs(inv[k, i]) * (size[k] + 2) for k in range(3)) for i in range(3)); assert bound < M, bound

def separated(T1, T2):
    """a separating axis with a strict gap, or None.  Exact: integers only"""
    e = [sub(T1[(i + 1) % 3], T1[i]) for i in range(3)]; f = [sub(T2[(i + 1) % 3], T2[i]) for i in range(3)]; n1 = cross(e[0], e[1]); n2 = cross(f[0], f[1])
    axes = [n1, n2] + [cross(a, b) for a in e for b in f] + [cross(n1, a) for a in e] + [cross(n2, b) for b in f]
    for ax in axes:
        if ax == (0, 0, 0): continue
        a = [dot(ax, P) for P in T1]; b = [dot(ax, P) for P in T2]
        if max(a) < min(b) or max(b) < min(a): return ax
    return None
def in_angle(x, u, v):
    """is the point x (a vector from the corner) in the closed angle spanned by u and v?  x = s u + t v with s, t >= 0"""
    n = cross(u, v)
    if dot(n, x) != 0: return False
    nn = dot(n, n); s = F(dot(cross(x, v), n), nn); t = F(dot(cross(u, x), n), nn); return s >= 0 and t >= 0
def angles_meet(u1, v1, u2, v2):
    """do two angles with a common corner (at 0), spanned by (u1, v1) and (u2, v2), meet anywhere else?  exact"""
    n2 = cross(u2, v2); a, b = dot(n2, u1), dot(n2, v1)
    if a == 0 and b == 0:                                                   # in one plane: two angles under 180 degrees overlap exactly when a side of one lies in the other
        return in_angle(u1, u2, v2) or in_angle(v1, u2, v2) or in_angle(u2, u1, v1) or in_angle(v2, u1, v1)
    if a == 0: return in_angle(u1, u2, v2)
    if b == 0: return in_angle(v1, u2, v2)
    if (a > 0) == (b > 0): return False                                     # the first angle stays on one side of the plane of the second
    t = F(a, a - b); x = tuple(u1[k] + t * (v1[k] - u1[k]) for k in range(3))  # where the segment u1 v1 crosses that plane; the ray through it is where the first angle meets the plane
    n = n2; nn = dot(n, n); s = dot(cross(x, v2), n) / nn; r = dot(cross(u2, x), n) / nn; return s >= 0 and r >= 0
def dist2(T1, T2):
    """the squared distance between two disjoint triangles: the least over corner-to-triangle and edge-to-edge"""
    best = None
    def pt_tri(P, T):
        u, v = sub(T[1], T[0]), sub(T[2], T[0]); n = cross(u, v); w = sub(P, T[0]); nn = dot(n, n); s = F(dot(cross(w, v), n), nn); t = F(dot(cross(u, w), n), nn)
        if s >= 0 and t >= 0 and s + t <= 1: return F(dot(n, w) ** 2, nn)
        return None
    def pt_seg(P, A, B):
        d = sub(B, A); t = max(F(0), min(F(1), F(dot(sub(P, A), d), dot(d, d)))); x = tuple(A[k] + t * d[k] - P[k] for k in range(3)); return dot(x, x)
    def seg_seg(A, B, C, D):
        d1, d2, r = sub(B, A), sub(D, C), sub(A, C); a, e, f, c, b = dot(d1, d1), dot(d2, d2), dot(d2, r), dot(d1, r), dot(d1, d2); den = a * e - b * b; out = []
        if den != 0:
            s = F(b * f - c * e, den); t = F(a * f - b * c, den)
            if 0 <= s <= 1 and 0 <= t <= 1: x = tuple(r[k] + s * d1[k] - t * d2[k] for k in range(3)); out.append(dot(x, x))
        out += [pt_seg(A, C, D), pt_seg(B, C, D), pt_seg(C, A, B), pt_seg(D, A, B)]; return min(out)
    c = [pt_tri(P, T2) for P in T1] + [pt_tri(P, T1) for P in T2] + [seg_seg(T1[i], T1[(i + 1) % 3], T2[j], T2[(j + 1) % 3]) for i in range(3) for j in range(3)]
    return min(x for x in c if x is not None)

count = dict(edge=0, corner=0, apart=0); bad = []; least = None; least_nb = None
for i, (T1, N1) in enumerate(tris):
    names1 = {nm: k for k, nm in enumerate(N1)}
    for n in ns:
        s = shift(n)[:3]
        for j, (T0, N0) in enumerate(tris):
            if n == (0, 0, 0) and j == i: continue
            T2 = tuple(add(P, s) for P in T0); N2 = tuple((c, add(m, n)) for c, m in N0); common = [nm for nm in N2 if nm in names1]
            if len(set(T1) & set(T2)) != len(common): bad.append(('two different corners at one point', i, j, n)); continue
            if len(common) == 3: bad.append(('a triangle twice', i, j, n)); continue
            if len(common) == 2:
                A, B = (T1[names1[nm]] for nm in common); C = next(P for P in T1 if P not in (A, B)); D = next(P for P in T2 if P not in (A, B))
                nrm = cross(sub(B, A), sub(C, A))
                if dot(nrm, sub(D, A)) == 0:                                # in one plane: C and D must be on opposite sides of the line AB
                    side = cross(nrm, sub(B, A))
                    if dot(side, sub(C, A)) * dot(side, sub(D, A)) > 0: bad.append(('folded flat along an edge', i, j, n))
                count['edge'] += 1
            elif len(common) == 1:
                A = T1[names1[common[0]]]; u1, v1 = (sub(P, A) for P in T1 if P != A); u2, v2 = (sub(P, A) for P in T2 if P != A)
                if angles_meet(u1, v1, u2, v2): bad.append(('meet beyond a shared corner', i, j, n))
                count['corner'] += 1
            else:
                if separated(T1, T2) is None: bad.append(('meet', i, j, n))
                else:
                    count['apart'] += 1
                    box = sum(max(0, min(P[k] for P in T1) - max(P[k] for P in T2), min(P[k] for P in T2) - max(P[k] for P in T1)) ** 2 for k in range(3))
                    if least is None or box < least:                    # the boxes round them are already further apart than the least so far: skip
                        d = dist2(T1, T2)
                        if least is None or d < least: least = d
# A stronger form, used in the star estimate of Proposition E (the test is Astra's, from the third audit): take two triangles,
# the same one included, give each corner they share to one side or the other, and drop it from the other side.  What is
# left on the two sides is separated by at least sqrt(1/6) of an edge: an integer normal n with projection gap g and
# 3 g^2 >= n . n (lattice units).  Then for two points p, q of the shadow with barycentric weights lam, mu on the corners
# of their triangles, |p - q| >= sqrt(1/6) * m, m = half the sum of |lam_i - mu_i|: cancel the common weight and what
# remains is m times a point of one residue minus m times a point of the other.
NORMALS = sorted((n for n in itertools.product(range(-3, 4), repeat=3) if n != (0, 0, 0)), key=lambda n: dot(n, n))
def apart(A, B):
    for n in NORMALS:
        a = [dot(n, P) for P in A]; b = [dot(n, P) for P in B]; g = max(min(a) - max(b), min(b) - max(a))
        if g > 0 and 3 * g * g >= dot(n, n): return True
    return False
resid = 0; weak = []
for i, (T1, N1) in enumerate(tris):
    for n in ns:
        s = shift(n)[:3]
        for j, (T0, N0) in enumerate(tris):
            T2 = tuple(add(P, s) for P in T0); N2 = tuple((c, add(m, n)) for c, m in N0); common = [nm for nm in N1 if nm in N2]
            own1 = [P for P, nm in zip(T1, N1) if nm not in common]; own2 = [P for P, nm in zip(T2, N2) if nm not in common]; shared = [P for P, nm in zip(T1, N1) if nm in common]
            for give in itertools.product((0, 1), repeat=len(shared)):
                A = own1 + [P for P, g in zip(shared, give) if g == 0]; B = own2 + [P for P, g in zip(shared, give) if g == 1]
                if not A or not B: continue
                resid += 1
                if not apart(A, B): weak.append((i, j, n, give))
print(f'residues after sharing out common corners: {resid} pairs, each separated by at least sqrt(1/6) of an edge; failures: {len(weak)}' + (f'  first: {weak[:3]}' if weak else ''))
print(f'{len(tris)} triangles a period, corners integer, periods {[pi[:3] for pi in p]}; {len(ns)} translates in reach')
print(f'pairs examined: {count["edge"]} sharing an edge, {count["corner"]} sharing a corner, {count["apart"]} sharing nothing')
print(f'failures: {len(bad)}' + (f'  first: {bad[:3]}' if bad else ''))
if least is not None: print(f'least distance between two triangles with no common corner: sqrt({least}) in lattice units = {float(least) ** .5 / 2 ** .5:.6f} edge lengths')
print('the shadow is embedded, and |p - q| >= sqrt(1/6) m for any two of its points: exact' if not bad and not weak else 'FAILED')
