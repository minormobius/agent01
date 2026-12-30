"""Exact checks for pole.md. Run with python3 -BS pole.py."""

from fractions import Fraction
from itertools import combinations, product
from math import isqrt

import fan
import series
from fourstars import normal

from eight import det
from eight_open import old
from neighbor import (
    SCALE, I, a, b, common, cross, dot, frame, h, minus, mul,
    plus, q, span, split, tip_speed,
)
from shrink import Form, form


def val(n, d=1):
    return form(q(n, d))


def interval(l, h, d=1000):
    return span(q(l, d), q(h, d))


RB = interval(-37239, -37233, 100000)
WB = interval(86330, 86336, 100000)
A, B = [tuple(map(form, v)) for v in (a, b)]
r, w = form(RB, 2), form(WB, 3)
H = form(h)
y = (w - val(1, 4)) * H.reciprocal()
O = (val(1, 2), y, (val(3, 4) - y*y).sqrt())
v = (1 - r) * (2*H).reciprocal()
C = (r, v, (1 - r*r - v*v).sqrt())
N = cross(B, C)
P = common(C, O)[0]
H1, R, N0 = cross(C, P), cross(P, O), cross(O, A)
K = (val(0), val(0), val(1))


def reference():
    _, o, a0, b0, c, _ = old()
    for box, z in ((RB, dot(a0, c)), (WB, dot(o, b0))):
        assert Fraction(box.lo, SCALE) < z.lo <= z.hi < Fraction(box.hi, SCALE)
    assert (O[2] - y*val(703, 1000)).lo > 0
    assert (O[2] - y*val(705, 1000)).hi < 0


def contact(ub, sign):
    # Here the two common tips may merge. Clip x.l + 1/2 at zero.
    c, e, n, _ = frame(RB)
    u2 = ub*ub
    num = RB + 2*n[0]*ub + u2
    if num.hi < 0:
        return
    inv = (1 + u2).reciprocal()
    f = minus(mul(plus(e, mul(n, 2*ub)), inv), b)
    x = minus(a, b)
    pos = I(max(0, num.lo), num.hi)*inv
    t = pos - q(1, 2)
    m = (2 + 2*t).reciprocal()
    d = 2*pos*m*(1 - t*t).reciprocal()
    assert d.lo >= 0
    skew = I(isqrt(d.lo*SCALE), isqrt(d.hi*SCALE) + 1)
    g = plus(mul(plus(x, f), m), mul(cross(x, f), sign*skew))
    den = det(x, g, b)
    assert den.hi < 0 or den.lo > 0
    s = 1 if den.lo > 0 else -1
    assert all((s*det(i, j, n)).lo > 0 for i, j in ((x, g), (g, b), (b, x)))


def shape(u, c=C):
    F = mul(plus(plus(B, c), mul(cross(B, c), 2*u)), (1 + u*u).reciprocal())
    G = plus(B, common(minus(A, B), minus(F, B))[0])
    J = cross(minus(A, B), minus(G, B))
    return F, G, J


def basis(n):
    return [tuple(val(int(i == j)) for i in range(n)) for j in range(n)]


def rigid(e):
    d, Y, Z, alpha, beta, gamma = e[:6]
    T = (-d, alpha, beta)
    omega = ((gamma - (beta + Z)*val(1, 2))*H.reciprocal(), beta-Z, Y-alpha)
    return lambda x: plus(T, cross(omega, x))


def remove(x, b, i):
    return minus(x, mul(b, x[i]*b[i].reciprocal()))


def base_rows():
    # Last columns are the turns at O and Z and the BZ strain.
    cols = []
    for e in basis(9):
        vel = rigid(e)
        vo = plus(vel(O), mul(cross(A, O), e[6]))
        vz = plus(vel(C), plus(mul(N, e[7]), mul(minus(C, mul(B, 2)), val(2, 3)*e[8])))
        vu = (-e[0], e[3], e[4])
        vp = plus(vu, tip_speed(O, C, P, minus(vo, vu), minus(vz, vu)))
        cols.append((dot(R, vp), dot(H1, vz), dot(N0, vo), dot(R, vo)))
    p, z, o, t = zip(*cols, strict=True)
    assert p[7].hi < 0 < z[7].lo
    s = remove(p, z, 7)
    assert s[6].lo > 0 and s[8].hi < 0
    assert max(o[6].hi, t[6].hi) < 0
    return {'Q': remove(s, o, 6)[:6], 'T': remove(s, t, 6)[:6]}


BASE = base_rows()


def extra(F, G, L2, k1, j):
    # Last two columns are the turns at C (also E) and G.
    cols = []
    x, g, l, z = minus(A, B), minus(G, B), minus(F, B), minus(C, B)
    for e in basis(8):
        vel = rigid(e)
        vb = vel(B)
        vc = plus(vel(C), mul(N, e[6]))
        vg = plus(vel(G), mul(cross(x, g), e[7]))
        vf = plus(vb, tip_speed(g, z, l, minus(vg, vb), minus(vc, vb)))
        cols.append((dot(k1, vf), dot(k1, vg), dot(L2, vc), dot(H1, vc)))
    f, g, l, c = zip(*cols, strict=True)
    if j < 0:
        assert l[6].hi < 0 < c[6].lo
        return remove(c, l, 6)[:6]
    assert f[7].hi < 0 < g[7].lo
    assert f[6].hi < 0 < l[6].lo
    return remove(remove(f, g, 7), l, 6)[:6]


def positive(rows, target):
    # Solve for the six coefficients. All six pivots must avoid zero.
    mat = [list(row) for row in zip(*rows, target, strict=True)]
    for i in range(6):
        k = max(range(i, 6), key=lambda j: abs(mat[j][i].c))
        mat[i], mat[k] = mat[k], mat[i]
        inv = mat[i][i].reciprocal()
        for j in range(i+1, 7):
            mat[i][j] = mat[i][j]*inv
        for k in range(i+1, 6):
            for j in range(i+1, 7):
                mat[k][j] -= mat[k][i]*mat[i][j]
    for i in reversed(range(6)):
        assert mat[i][6].lo > 0
        for j in range(i):
            mat[j][6] -= mat[j][i]*mat[i][6]


def balance(ub, cap, keys, j=0):
    F, G, J = shape(form(ub, 1))
    k1 = cross(minus(G, B), minus(F, B))
    M = cross(minus(F, B), minus(C, B))
    V = [rigid(e) for e in basis(6)]
    origin = mul(A, 0)
    rows = BASE.copy()
    for key, n, pt in (
        ('a', N0, A), ('u', N0, origin), ('h', H1, origin), ('r', R, origin),
        ('z', K, A), ('j', J, A), ('k', k1, B), ('m', M, B),
    ):
        rows[key] = tuple(dot(n, f(pt)) for f in V)
    if j:
        pc, fc = minus(P, C), minus(F, C)
        l = common(pc, fc)[int(j > 0)]
        rows['e'] = extra(F, G, cross(fc, l), k1, j)
    zero = val(0)
    target = (val(cap, 100), val(-1), zero, zero, zero, zero) if cap else (
        zero, zero, zero, zero, zero, val(-1))
    assert len(keys) == 6
    positive([rows[k] for k in keys], target)


def cover(test, u, *args, depth=0):
    try:
        test(u, *args)
        return 1
    except AssertionError:
        if depth >= 21:
            print(test.__name__, u.lo / SCALE, u.hi / SCALE, args)
            raise
    return sum(cover(test, part, *args, depth=depth+1) for part in split(u))


BANDS = [(333, 360, 130), (360, 400, 120), (400, 430, 114), (430, 500, 85)]


def linear():
    for sign, hi in ((1, 1000), (-1, 327)):
        print('contact', sign, cover(contact, interval(0, hi), sign), flush=True)
    for lo, hi, cap, keys, j in [
        (327, 333, 0, 'uazhke', -1),
        (327, 333, 0, 'uahkQe', 1),
        (333, 351, 130, 'uahkmQ', 0),
        (351, 360, 130, 'uahjkQ', 0),
        (360, 400, 120, 'uahkQT', 0),
        (400, 430, 114, 'uajkQT', 0),
        (430, 500, 85, 'uarkQT', 0),
        (500, 690, 0, 'uazhkT', 0),
        (690, 1000, 0, 'uazjmT', 0),
    ]:
        print(lo, hi, cap, keys, cover(balance, interval(lo, hi), cap, keys, j), flush=True)


def angles(ub, yb, tb):
    # Azimuth test in d = (-1,Y,tY). Here r and w are passive intervals.
    u = form(ub, 1)

    def passive(v):
        # Reserve the second and third slots for Y and t in this test.
        return tuple(Form(x.c, e=x.width) for x in v)

    _, G, J = shape(u, passive(C))
    l, g, b0 = minus(passive(O), A), minus(G, A), minus(B, A)
    assert dot(l, g).lo > SCALE//2 and dot(l, g).hi < 86*SCALE//100
    assert J[0].hi < 0 and dot(J, l).lo > 0
    Y, t = form(yb, 2), form(tb, 3)
    d = (val(-1), Y, t*Y)
    assert dot(J, d).lo > 0
    assert det(b0, l, d).hi < 0
    z = det(l, g, d)
    if z.hi < 0:
        return
    assert tb.hi < 703*SCALE//1000 and yb.lo > 0
    D, L, G0 = dot(d, d), dot(d, l), dot(d, g)
    T = D*dot(l, g) - L*G0
    assert (69*T - 100*z*D.sqrt()).lo > 0
    assert (865*D - 1000*L*G0).lo > 0
    assert (1000000*(L*L + G0*G0) - 1730000*L*G0 - 251775*D).lo > 0


def sectors(domain, level=0):
    try:
        angles(*domain)
        return 1
    except AssertionError:
        if level >= 30:
            print([(x.lo/SCALE, x.hi/SCALE) for x in domain])
            raise
    weights = (12, 1, 1)
    i = max(range(3), key=lambda j: (domain[j].hi-domain[j].lo)*weights[j])
    return sum(sectors(domain[:i]+(part,)+domain[i+1:], level+1) for part in split(domain[i]))


# Independent partial paths at A and D. Distinct lower case labels are primes.
AL = ['AOR', 'ART', 'ATJ']
AR = ['AjG', 'Atj', 'Art']
LABEL = fan.LABEL | str.maketrans(dict(R='U', T='O', J='U', j='B', t='G', r='B'))


def paths(rb, wb):
    X, Y = series.build(rb, wb)
    for tips, face in (('RTJ', 'UOA'), ('jtr', 'AGB')):
        delta = mul(normal(X, face), val(1, 10))
        for i, tip in enumerate(tips):
            base = tip.translate(LABEL)
            X[tip] = X[base]
            Y[tip] = plus(Y[base], mul(delta, 2 if i == 2 else 1))
    return X, Y


def deletions():
    for i, j in product(range(4), repeat=2):
        left = AL[:i] + AR[:3-i]
        right = fan.LEFT[:j] + fan.RIGHT[:3-j]
        selected = left + right
        assert {f.upper() for f in left} == set('AOR ART ATJ AJG'.split()) - {AL[i] if i < 3 else 'AJG'}
        assert {f.upper() for f in right} == set('DEX DXY DYW DWI'.split()) - {
            fan.LEFT[j] if j < 3 else 'DWI'
        }
        tips = set(''.join(selected)) - set(''.join(series.TRIS))
        assert sorted(t.upper() for t in tips) == list('JRTWXY')
    # fan.cover appends the six D faces to the motion returned by paths.
    faces = series.TRIS + fan.LEFT + fan.RIGHT + AL + AR
    limit = {f: f.translate(LABEL) for f in faces}
    assert len(faces) == len(limit) == 28 and all(len(set(f)) == 3 for f in limit.values())
    pairs = [(f, g, False) for f, g in combinations(faces, 2)]
    pairs += [(f, g, True) for f, g in product(faces, repeat=2)]
    print('deletions', len(pairs), 'tests over',
          fan.cover(paths, limit, series.R, series.WBOX, pairs), 'cells')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    reference()
    linear()
    for lo, hi, cap in BANDS:
        cells = sectors((interval(lo, hi), interval(0, cap, 100), interval(0, 705)))
        print('angles', lo, hi, cap, cells, flush=True)
    deletions()
