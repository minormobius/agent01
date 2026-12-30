"""The five-star motion in fifth.md. Run with python3 -BS fifth.py."""
from collections import Counter
from itertools import combinations

from neighbor import (R, SCALE, a, b, common, cross, dot, frame, h, half,
                      minus, mul, plus, point, q, span, split, spoke, tip_speed, zero)
from fourstars import ADD, OLD, WBOX, distinct, link, normal, nxt, turn

NEW = 'DEX DXY DYW DWI'.split()
BOUNDARY = 'SZPORTJGFEXYWILV'
FACES = OLD+ADD+NEW
SPEED = q(1, 250)
TIME = span(point(0), SPEED)
TILT = span(point(0), q(1, 100))
GAP = SPEED*SPEED
TWO = span(point(-2), point(2))


def topology():
    edges = Counter(e for f in FACES for e in nxt(f))
    assert max(edges.values()) == 1
    assert {e for e in edges if e[::-1] not in edges} == set(nxt(BOUNDARY))
    assert set(''.join(FACES)) == set(BOUNDARY+'UBACD')
    for center, cycle in zip('UBACD', ('OABCSZP', 'AGFEDCU', 'GBUORTJ', 'SUBDILV', 'ICBEXYW'),
                             strict=True):
        assert {(i, j) for f in FACES if center in f for i, j in nxt(f)
                if center not in (i, j)} == set(nxt(cycle))


def enclose(p, derivative):
    """Enclose a relative spoke by integrating its velocity over TIME."""
    y = plus(p, mul((TWO,)*3, TIME))
    for _ in range(3):
        v = derivative(y)
        assert all(TWO.lo < x.lo and x.hi < TWO.hi for x in v)
        y = plus(p, mul(v, TIME))
    return y, v


def rotate(p, axis, speed, omega):
    angular = plus(cross(axis, speed), mul(axis, omega))
    return enclose(p, lambda y: cross(angular, y))


def bridge(p, l, r, lp, rp):
    return enclose(p, lambda y: tip_speed(l, r, y, lp, rp))


def height_at_o(e, w, depth=0):
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    if dot(e, o).hi >= 3*SCALE//2:
        assert depth < 5
        for u in split(w):
            height_at_o(e, u, depth+1)


def build(r, w):
    c, e, n, _ = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    p = minus(mul(o, half), cross(o, a))
    s = turn(c, b, point(-20))
    z = common(s, p)[0]
    l = spoke(point(-1))
    X = dict(U=zero, O=o, A=a, B=b, C=c, D=zero, P=p, S=s, Z=z, G=plus(a, b),
             F=plus(b, l), E=plus(b, common(l, mul(b, -1))[1]))
    link(X, 'AOUBGRTJ', (q(17, 20), point(3), -1))
    *_, i0, l0, v = link(X, 'CDBUSILV', (q(-3, 2), point(-5), 1))
    *_, x0, y0, w0 = link(X, 'DEBCIXYW', (point(6), point(-10), 1))

    # Position and velocity before common translation.
    t = TIME
    u = t*t*q(1, 4)
    inv = (1+u).reciprocal()
    d = mul(minus(mul(e, u), mul(n, t)), inv)
    dp = mul(minus(mul(e, t*half), mul(n, 1-u)), inv*inv)
    m, mp = bridge(minus(X['E'], b), l, minus(d, b), zero, dp)
    i, ip = rotate(i0, minus(d, c), dp, 0)
    g, gp = bridge(l0, i, v, ip, zero)
    X.update(D=d, E=plus(b, m), I=plus(c, i), L=plus(c, g))
    x, xp = rotate(x0, minus(X['E'], d), minus(mp, dp), half)
    sw, wp = rotate(w0, minus(X['I'], d), minus(ip, dp), q(-4, 5))
    sy, yp = bridge(y0, x, sw, xp, wp)
    X.update(X=plus(d, x), W=plus(d, sw), Y=plus(d, sy))
    V = dict.fromkeys(X, zero)
    V.update(D=dp, E=mp, I=ip, L=gp, X=plus(dp, xp), W=plus(dp, wp), Y=plus(dp, yp))

    # The two fans and the exterior plane.
    height_at_o(e, w)
    assert dot(n, o).lo > 0
    for i in 'ASZP':
        assert dot(n, X[i]).lo > 0 and dot(e, X[i]).hi < 3*SCALE//2
    slope = 2*t*(1-u).reciprocal()
    for i in 'EIXYW':
        z1 = dot(n, X[i])*q(4, 3)
        x1 = dot(e, X[i])*q(1, 3)
        assert z1.hi < 0 and (z1+slope*(half-x1)).hi < 0

    # Any two offsets can be joined linearly, up to a common translation.
    tp = plus(e, mul(n, TILT))
    tr = mul(tp, t)
    pos = {i: plus(val, tr) for i, val in X.items()}
    vel = {i: plus(val, tp) for i, val in V.items()}
    norms = {f: normal(X, f) for f in FACES}
    return pos, vel, norms


def separator(strict, margins):
    # Rows give lower and upper bounds for each coordinate, in grid units.
    rows = [(tuple((x.lo, x.hi) for x in v), 0) for v in strict]
    rows += [(tuple((x.lo, x.hi) for x in v), m.hi) for v, m in margins]
    for j in range(3):
        if all(v[j][0] > m for v, m in rows) or all(-v[j][1] > m for v, m in rows):
            return True

    def passes(axis):
        co = [(i, int(x < 0), x) for i, x in enumerate(axis)]
        size = sum(abs(x) for x in axis)
        return all(sum(x*v[i][j] for i, j, x in co) > m*size for v, m in rows)

    mids = [tuple(x+y for x, y in v) for v, _ in rows]
    axis = (0, 0, 0)
    for u, v in combinations(mids, 2):
        x, y, z = cross(u, v)
        vals = [x*i+y*j+z*l for i, j, l in mids]
        if min(vals) >= 0:
            axis = plus(axis, (x, y, z))
        elif max(vals) <= 0:
            axis = minus(axis, (x, y, z))
    return passes(axis)


def pair(data, f, g):
    X, V, J = data
    if f == g:
        return all(dot(J[f], V[i]).lo > SPEED.hi for i in f)
    joint = set(f)&set(g)
    if not joint:
        return separator([], [(minus(X[j], X[i]), GAP) for j in g for i in f])
    if len(joint) == 1:
        p, = joint
        rays = [minus(X[j], X[p]) for j in g if j != p]
        rays += [minus(X[p], X[i]) for i in f if i != p]
        return separator(rays, [(V[p], SPEED)])

    if not distinct(X, f, g):
        return False
    i, = set(f)-joint
    j, = set(g)-joint
    p = min(joint)
    if f not in ('UBC', 'BDC') and dot(J[f], minus(X[j], X[p])).lo > GAP.hi:
        return True
    if g not in ('UBC', 'BDC') and dot(J[g], minus(X[i], X[p])).hi < -GAP.hi:
        return True
    return (g not in ('UBC', 'BDC') and
            all(dot(J[f], V[k]).lo > SPEED.hi for k in g))


def special(f, g):
    return (('D' in f and 'U' in g) or ('U' in f and 'D' in g) or
            (f == 'UBC' and 'U' in g) or (f == 'BDC' and 'D' in g))


JOBS = [(f, g) for f in FACES for g in FACES if not special(f, g)]


def verify(r, w, jobs=JOBS, depth=0):
    try:
        data = build(r, w)
        jobs = [(f, g) for f, g in jobs if not pair(data, f, g)]
        if not jobs:
            return 1
    except AssertionError:
        if depth >= 22:
            print('failed construction', r.lo, r.hi, w.lo, w.hi)
            raise
    if depth >= 22:
        raise AssertionError((r.lo, r.hi, w.lo, w.hi, jobs[:6]))
    return sum(verify(u, w, jobs, depth+1) for u in split(r))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    topology()
    print('five links and boundary passed')
    print(len(JOBS), 'ordered pairs,', len(FACES)**2-len(JOBS), 'by height')
    print(verify(R, WBOX), 'cells passed')
