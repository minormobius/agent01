"""Shut-hinge packing near the fourchain shape. Run python3 -BS narrow.py."""
import fan
import series
from fourstars import ADD, OLD, link, normal, speeds
from neighbor import common, cross, dot, minus, mul, plus, split, tip_speed
from pole import A, B, H, K, basis, interval, positive, remove, rigid, shape, val
from shrink import form

RB = interval(-37235901, -37235899, 10**8)
LOW = interval(854000, 858875, 10**6)
# Rates at w = .854 and .858875. Divide by 10^9.
ENDS = (
    (-1000000000, 2200902908, 1612900997, 2913731145, 575979715, -782453193,
     -2913731145, 2428757512, 70000000, 3965906490, 1000000000, 5041377,
     -263507923, -4000000000, 580000000, -429528250, 363272412),
    (-1000000000, 2155597257, 1550350892, 2763035330, 539019140, -749446434,
     -2763035330, 2350878503, 70000000, 3706082660, 1000000000, 3032,
     -469610203, -4000000000, 580000000, -408115189, 220443613),
)


def build(rb, wb):
    r, w = form(rb, 1), form(wb, 2)
    z = (w-val(854, 1000))*val(8000, 39)  # (.858875 - .854)^-1 = 8000/39
    t = [(a+(b-a)*z)*val(1, 10**9) for a, b in zip(*ENDS, strict=True)]
    X, Y = series.motion(r, w, val(34167, 10**5), t)
    data = link(X, 'AOUBGRTJ', (val(466, 1000), val(-409, 100), -1))
    speeds(Y, data, t[15], t[16])
    return X, Y


def spokes(w, r):
    y = (w-val(1, 4))*H.reciprocal()
    o = (val(1, 2), y, (val(3, 4)-y*y).sqrt())
    v = (1-r)*(2*H).reciprocal()
    c = (r, v, (1-r*r-v*v).sqrt())
    return o, c


def old_rows(o, c):
    p, n = common(c, o)[0], cross(B, c)
    n0, h1, r0 = cross(o, A), cross(c, p), cross(p, o)
    cols = []
    for e in basis(9):
        vel = rigid(e)
        vu = (-e[0], e[3], e[4])
        vo = plus(vel(o), mul(cross(A, o), e[6]))
        vz = plus(vel(c), plus(mul(n, e[7]), mul(minus(c, mul(B, 2)), val(2, 3)*e[8])))
        vp = plus(vu, tip_speed(o, c, p, minus(vo, vu), minus(vz, vu)))
        cols.append((dot(r0, vp), dot(h1, vz), dot(n0, vo), dot(r0, vo)))
    p1, z, o1, t = zip(*cols, strict=True)
    assert p1[7].hi < 0 < z[7].lo
    s = remove(p1, z, 7)
    assert s[6].lo > 0 and s[8].hi < 0
    assert max(o1[6].hi, t[6].hi) < 0
    return {'Q': remove(s, o1, 6)[:6], 'T': remove(s, t, 6)[:6]}, n0, h1, r0, p


def exit_row(F, G, c, p, k1, j):
    x, g, ell, z = minus(A, B), minus(G, B), minus(F, B), minus(c, B)
    fc, pc = minus(F, c), minus(p, c)
    l2 = cross(fc, common(pc, fc)[int(j > 0)])
    h1, n = cross(c, p), cross(B, c)
    cols = []
    for e in basis(8):
        vel = rigid(e)
        vb = vel(B)
        vc = plus(vel(c), mul(n, e[6]))
        vg = plus(vel(G), mul(cross(x, g), e[7]))
        vf = plus(vb, tip_speed(g, z, ell, minus(vg, vb), minus(vc, vb)))
        cols.append((dot(k1, vf), dot(k1, vg), dot(l2, vc), dot(h1, vc)))
    f, g, l, h = zip(*cols, strict=True)
    if j < 0:
        assert l[6].hi < 0 < h[6].lo
        return remove(h, l, 6)[:6]
    assert f[7].hi < 0 < g[7].lo
    assert f[6].hi < 0 < l[6].lo
    return remove(remove(f, g, 7), l, 6)[:6]


def rows(ub, wb, j):
    # Same linear forms as pole §2, with variable r,w and an extended u range.
    o, c = spokes(form(wb, 2), form(RB, 3))
    forms, n0, h1, r0, p = old_rows(o, c)
    F, G, J = shape(form(ub, 1), c)
    k1 = cross(minus(G, B), minus(F, B))
    M = cross(minus(F, B), minus(c, B))
    V = [rigid(e) for e in basis(6)]
    origin = mul(A, 0)
    for key, n, pt in (
        ('a', n0, A), ('u', n0, origin), ('h', h1, origin), ('r', r0, origin),
        ('z', K, A), ('j', J, A), ('k', k1, B), ('m', M, B),
    ):
        forms[key] = tuple(dot(n, f(pt)) for f in V)
    if j:
        forms['e'] = exit_row(F, G, c, p, k1, j)
    return forms, o


def target(o, cap):
    z = val(0)
    if cap == 0:
        return z, z, z, z, z, val(-1)
    if cap < 0:
        slope = val(-cap, 1000)
        return 2*(o[1]+slope*o[2]), val(-1), -slope, z, z, z
    return val(cap, 100), val(-1), z, z, z, z


HIGH = interval(860445, 870000, 10**6)
# u endpoints in thousandths, exit sign or zero, target, alternative bases.
BANDS = [
    (327, 342, -1, 0, 'auhzke'),
    (327, 342, 1, -55, 'Qaujke'),
    (342, 348, 0, 140, 'Qauhkm Qaujkm Qauhjk'),
    (348, 400, 0, 132, 'Qauhkm Qaujkm Qauhjk QTaujk QTauhk'),
    (400, 420, 0, 122, 'QTaujk QTaurk QTaujr QTauhk'),
    (420, 500, 0, 100, 'QTaujk QTaurk QTaujr QTauhk'),
    (500, 690, 0, 0, 'Tauhzk'),
    (690, 1000, 0, 0, 'Tauzjm Tauhzk Tauzjk Taurzm'),
]


def bisect(test, boxes, *args, depth=0):
    try:
        test(*boxes, *args)
        return 1
    except AssertionError:
        if depth >= 32:
            print(test.__name__, [(x.lo, x.hi) for x in boxes], args, flush=True)
            raise
    i = max(range(len(boxes)), key=lambda j: boxes[j].hi-boxes[j].lo)
    return sum(bisect(test, boxes[:i]+(t,)+boxes[i+1:], *args, depth=depth+1)
               for t in split(boxes[i]))


def dual(u, w, j, cap, bases):
    M, o = rows(u, w, j)
    for keys in bases.split():
        try:
            positive([M[k] for k in keys], target(o, cap))
            return
        except AssertionError:
            pass
    raise AssertionError(bases)


def linear():
    for lo, hi, j, cap, bases in BANDS:
        n = bisect(dual, (interval(lo, hi), HIGH), j, cap, bases)
        print('linear', lo, hi, j, n, flush=True)


def check_gap(points, l, g, pole):
    # Polarized quadratic inequalities on the clipped triangle.
    t = dot(l, g)
    z = cross(l, g)
    c = val(865, 1000)
    for i, d in enumerate(points):
        for e in points[i:]:
            D = dot(d, e)
            mix = dot(d, l)*dot(e, g)+dot(e, l)*dot(d, g)
            assert (2*c*D-mix).lo > 0
            assert (dot(d, l)*dot(e, l)+dot(d, g)*dot(e, g)-c*mix-(1-c*c)*D).lo > 0
            if pole and i == 2:
                continue  # Pair (2l, 2l) gives equality, and 2l is excluded.
            assert (2*t*D-mix-dot(d, z)*dot(e, e).sqrt()-dot(e, z)*dot(d, d).sqrt()).lo > 0


def triangle(ub, wb, cap):
    o, c = spokes(form(wb, 2), form(RB, 3))
    _, G, J = shape(form(ub, 1), c)
    g, l, bp = minus(G, A), minus(o, A), minus(B, A)
    assert (dot(l, g)-val(1, 2)).lo > 0 and (dot(l, g)-val(86, 100)).hi < 0
    assert J[0].hi < 0 and dot(J, l).lo > 0
    zero = val(0)
    y, z = l[1:]
    tilted = cap < 0
    top = 2*(y+val(-cap, 1000)*z) if tilted else val(cap, 100)
    assert (top-2*H).hi < 0
    d0 = mul(A, -1)
    d1 = (val(-1), top, zero)
    d2 = mul(l, 2) if tilted else (val(-1), top, top*z*y.reciprocal())
    for i, d in enumerate((d0, d1, d2)):
        assert dot(J, d).lo > 0
        if tilted and i == 2:
            continue
        assert dot(cross(bp, l), d).hi < 0
    axis = cross(l, g)
    f = [dot(axis, d) for d in (d0, d1, d2)]
    assert f[0].hi < 0 < f[1].lo
    assert tilted or f[2].hi < 0

    def meet(i, d):
        return plus(d1, mul(minus(d, d1), f[1]*(f[1]-f[i]).reciprocal()))

    x, y0 = meet(0, d0), d2 if tilted else meet(2, d2)
    try:
        check_gap([d1, x, y0], l, g, tilted)
    except AssertionError:
        mid = mul(plus(d1, y0), val(1, 2))
        check_gap([d1, x, mid], l, g, False)
        check_gap([mid, x, y0], l, g, tilted)


def geometry():
    for lo, hi, _, cap, _ in BANDS:
        if cap:
            n = bisect(triangle, (interval(lo, hi), HIGH), cap)
            print('angles', lo, hi, n, flush=True)


# A relaxed example. Complete only the old motion, then inspect the link at A.
MIDDLE = interval(858875, 860444, 10**6)
START = (
    -10000000000, 21374210383, 15343329178, 26795025288, 5187371024,
    -7212465064, -26795025288, 24244826265, 700000000, 36828159012,
    10000000000, 20737221, -15065454227, -40000000000, 5400000000,
)
END = (
    -10000000000, 21323822419, 15220660363, 26676414339, 5157957231,
    -7226183318, -26676414339, 24137461665, 700000000, 36558586264,
    10000000000, 8002, -15033767695, -40000000000, 5400000000,
)


def relaxed(rb, wb):
    r, w = form(rb, 1), form(wb, 2)
    z = (10**6*w-858875)*val(1, 1569)
    t = [(a+(b-a)*z)*val(1, 10**10) for a, b in zip(START, END, strict=True)]
    return series.motion(r, w, val(33946, 100000), t)


def obstruction(X, Y, data):
    # Constant terms and the two columns in the free angular rates.
    cols = []
    for a, b in ((0, 0), (1, 0), (0, 1)):
        speeds(Y, data, val(a), val(b))
        cols.append([dot(normal(X, f), Y[f[2]]) for f in ADD[:3]])
    p, q1, q2 = cols
    m, n = minus(q1, p), minus(q2, p)
    assert m[0].lo > 0 and m[1].hi < 0 < n[1].lo and n[2].hi < 0
    # R is independent of the second rate, J of the first.
    bound = p[1]-p[0]*m[1]*m[0].reciprocal()-p[2]*n[1]*n[2].reciprocal()
    assert bound.hi < 0


def example(w):
    X, Y = relaxed(RB, w)
    data = link(X, 'AOUBGRTJ', (val(9, 20), val(-47, 10), -1))
    # At the limit every incidence of the four new faces is literal.
    fan.extend(X, Y)
    old = series.TRIS + fan.LEFT + fan.RIGHT
    limit = {f: f.translate(fan.LABEL) for f in old+ADD[:4]}
    for i, f in enumerate(ADD[:4]):
        for other in old+ADD[:i]:
            assert set(f) & set(limit[other]) == set(f) & set(other)
            assert series.separates(X, Y, f, other, False, limit), (f, other)
    d = Y['A']
    l = minus(X['O'], A)
    for f in ADD[:4]+['AGB', 'UAB', 'UOA']:
        assert dot(normal(X, f), d).lo > 0, f
    for i in 'RTJGBU':
        v = minus(X[i], A)
        z = dot(cross(l, v), d)
        assert (z.lo > 0 if i in 'RTJG' else z.hi < 0), i
    g = minus(X['G'], A)
    t = dot(cross(l, d), cross(g, d))
    z = dot(cross(l, g), d)
    assert t.hi < 0
    assert (-t*val(17, 10)-z*dot(d, d).sqrt()).lo > 0
    obstruction(X, Y, data)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    fan.verify(OLD+ADD, build, RB, LOW)
    fan.verify(series.TRIS, relaxed, RB, MIDDLE)
    print('relaxed link', bisect(example, (MIDDLE,)), flush=True)
    linear()
    geometry()
