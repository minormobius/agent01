"""Outward integer checks for rim.md. Run python3 -BS rim.py."""
from itertools import combinations, product
from math import isqrt

from neighbor import (I, R, SCALE, a, b, common, cross, dot, h, half, frame,
                      minus, mul, plus, point, q, span, split, zero)
from fourstars import ADD, OLD, WBOX, link, normal, turn
from eight import det
from fifth import separator

V = (q(3, 10), point(1), q(41, 100))
GAP = q(1, 200)
BASE = 'UOA UAB UBC UCS USZ UZP UPO AGB BGF BFC AOR ART ATJ AJG C1S C21 C32'.split()
CUT = {
    'CDI': dict(I='3', L='2', V='1'),
    'CIL': dict(I='S', L='2', V='1'),
    'CLV': dict(I='S', L='1', V='1'),
    'CVS': dict(I='S', L='1', V='2'),
}


def build(r, w):
    c, _, _, _ = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    p = minus(mul(o, half), cross(o, a))
    s = turn(c, b, point(-20))
    z = common(s, p)[0]
    g = turn(minus(a, b), mul(b, -1), half)
    f = common(g, minus(c, b))[1]
    X = dict(U=zero, O=o, A=a, B=b, C=c, P=p, S=s, Z=z,
             G=plus(b, g), F=plus(b, f))
    link(X, 'AOUBGRTJ', (q(7, 2), q(7, 10), -1))
    for (j, k, i), u in zip(('US1', 'S12', '123'), (-4, -5, q(-3, 4)), strict=True):
        X[i] = plus(c, turn(minus(X[k], c), minus(X[j], c), point(u)))
    # First derivatives on the moving copies of the repeated vertices.
    axis = minus(b, c)
    lower = {j: cross(axis, minus(X[j], c)) for j in 'US12'}
    for j in '12':
        lower[j] = plus(lower[j], cross(minus(s, c), minus(X[j], c)))
    return X, lower


def along(edge, rays, margins):
    rows = [(v, 0) for v in rays] + [(v, m.hi) for v, m in margins]
    # Use the extremal rays to suggest an axis perpendicular to the edge.

    def mid(v):
        return tuple(x.lo+x.hi for x in v)
    axis = (0, 0, 0)
    mids = [mid(v) for v, m in rows]
    for r in mids:
        t = cross(mid(edge), r)
        vals = [dot(t, z) for z in mids]
        if min(vals) >= 0:
            axis = plus(axis, t)
        elif max(vals) <= 0:
            axis = minus(axis, t)
    # Project the suggested integer vector onto the perpendicular plane.
    t = minus(axis, mul(edge, dot(edge, axis)))
    size = sum(max(abs(x.lo), abs(x.hi)) for x in t)
    return all(dot(t, v).lo*SCALE > m*size for v, m in rows)


def separate(X, f, g, margins):
    # Positive side for g. The rays separate all the nonshared corners.
    shared = sorted(set(f) & set(g))
    if not shared:
        return separator([minus(X[j], X[i]) for i in f for j in g], margins)
    p = shared[0]
    rays = [minus(X[j], X[p]) for j in g if j not in shared]
    rays += [minus(X[p], X[i]) for i in f if i not in shared]
    if len(shared) == 1:
        return separator(rays, margins)
    if len(shared) == 2:
        return along(minus(X[shared[1]], X[p]), rays, margins)
    n = normal(X, f)
    return any(all((dot(n, v)*s).lo > m.hi for v, m in margins) for s in (-1, 1))


def check(r, w):
    X, lower = build(r, w)
    for f, g in product(BASE, repeat=2):
        assert separate(X, f, g, [(V, GAP)]), ('stack', f, g)
    # The four deletions retain all but one of the last four faces.
    assert tuple(CUT) == tuple(ADD[4:])
    for missing, repl in CUT.items():
        key = dict(D='U', E='C', **repl)
        # F also moves, but no other vertex limits to F.
        speed = dict.fromkeys(''.join(ADD+OLD), zero)
        speed['D'] = speed['E'] = lower['U']
        for j in 'ILV'[:ADD[4:].index(missing)]:
            speed[j] = lower[key[j]]
        tab = str.maketrans(key)
        pairs = [(f, f.translate(tab)) for f in OLD+ADD if f != missing]
        assert len(pairs) == 19
        for f, g in pairs:
            assert len(set(g)) == 3 and any(set(g) == set(h0) for h0 in BASE)
        for (a0, f), (b0, g) in combinations(pairs, 2):
            # For two distinct vertices separating from one limit,
            # use their relative velocity as an additional strict row.
            overlap = [(i, j) for i, x in zip(a0, f) for j, y in zip(b0, g) if x == y and i != j]
            if not overlap:
                continue
            assert all("F" not in (i, j) for i, j in overlap)
            strict = [(minus(speed[j], speed[i]), point(0)) for i, j in overlap]
            assert separate(X, f, g, strict), ('open', missing, a0, b0, f, g, overlap)


def cover(r, w, level=0):
    try:
        check(r, w)
    except AssertionError:
        if level == 17:
            print(r.lo/SCALE, w.lo/SCALE)
            raise
        if r.hi-r.lo > w.hi-w.lo:
            return sum(cover(x, w, level+1) for x in split(r))
        return sum(cover(r, x, level+1) for x in split(w))
    return 1


def spans(x, y, z, w):
    # A dependence with four strictly same-sign coefficients, of rank three.
    co = det(y, z, w), -det(x, z, w), det(x, y, w), -det(x, y, z)
    return all(t.lo > 0 for t in co) or all(t.hi < 0 for t in co)


def blocked(r, u):
    c, e, n, _ = frame(r)
    y = (q(83, 100)-q(1, 4))*h.reciprocal()
    n0 = (point(0), (q(3, 4)-y*y).sqrt(), -y)
    u2 = u*u
    num = r+2*n[0]*u+u2
    if num.hi < 0:
        return True  # No G.
    inv = (1+u2).reciprocal()
    x = minus(a, b)
    f = mul(minus(plus(c, mul(n, 2*u)), mul(b, u2)), inv)
    M = minus(mul(n, 1-u2), mul(e, u))
    # On the feasible part, x.f + 1/2 is nonnegative. Include equality.
    positive = I(max(0, num.lo), num.hi)*inv
    z = positive-half
    if z.hi >= SCALE:
        return False
    m = (2+2*z).reciprocal()
    d = 2*positive*m*(1-z*z).reciprocal()
    assert d.lo >= 0
    skew = I(isqrt(d.lo*SCALE), isqrt(d.hi*SCALE)+1)
    for sign in (1, -1):
        g = plus(mul(plus(x, f), m), mul(cross(x, f), sign*skew))
        J = cross(x, g)
        if not any(spans(*four) for four in combinations((n0, cross(a, b), n, J, M), 4)):
            return False
    return True


def cone_cover(r, u, level=0):
    if blocked(r, u):
        return 1
    assert level < 25
    if r.hi-r.lo > u.hi-u.lo:
        return sum(cone_cover(x, u, level+1) for x in split(r))
    return sum(cone_cover(r, x, level+1) for x in split(u))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    print('Normal cones at B:', cone_cover(R, span(point(0), point(1))), 'cells')
    print('Four deletions and 289 ordered comparisons:', cover(R, WBOX), 'cells')
