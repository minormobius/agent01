"""The change of contact at B. Run with python3 -BS release.py."""
from curvature import apply, remainder, template
from fringe import SEED, backward, norm
from neighbor import (I, SCALE, a, b, cross, dot, h, half, minus, mul, plus,
                      point, q, span, zero)
from radius import (ACTIVE, PAD, bars, coords, cube, equations, geometry, inside,
                    interval, moved, original, pivots, positive, range_tests, slopes,
                    spokes, square, stress, unpack)


RBOX = interval(-37235901, -37235899, 10**8)
WBOX = interval(86332768, 86332771, 10**8)
LAST = q(1045, 10**5)


def marks(r, s):
    Y, _, _, _ = template(r)
    c, D = Y[3:]
    center = mul(plus(b, c), half)
    M = cross(minus(D, b), minus(c, b))
    p = minus(D, center)
    t = (1-s*s).sqrt()
    d = plus(center, plus(mul(p, t), mul(M, s)))
    dp = minus(M, mul(p, s*t.reciprocal()))
    dpp = mul(p, -(t*t*t).reciprocal())
    return (zero, a, b, c, d), dp, dpp


def system(Y, x, tight):
    f, J = equations(Y, x)
    if tight:
        f[24] = (square(x[6:9])-1)*half
        J[24] = [point(0)]*28
        J[24][6:9] = x[6:9]
    return f, J


def middle(x):
    return (x.lo+x.hi)/(2*SCALE)


def approx(J):
    # Approximate inverse only. Nonsingularity follows from the interval test.
    n = len(J)
    rows = [[middle(v) for v in row]+[float(i == j) for j in range(n)]
            for i, row in enumerate(J)]
    for j in range(n):
        pivot = max(range(j, n), key=lambda i: abs(rows[i][j]))
        rows[j], rows[pivot] = rows[pivot], rows[j]
        rows[j] = [v/rows[j][j] for v in rows[j]]
        for i in range(n):
            if i != j:
                row = rows[i]
                rows[i] = [v-row[j]*w for v, w in zip(row, rows[j], strict=True)]
    return [[q(round(t*SCALE), SCALE) for t in row[n:]] for row in rows]


def midpoint(r):
    return I((r.lo+r.hi)//2, (r.lo+r.hi)//2)


def suggest(Y, tight):
    x = [q(t, 10**10) for t in SEED]+[point(0)]
    for _ in range(4):
        f, J = system(Y, x, tight)
        C = approx(J)
        x = [midpoint(t) for t in minus(x, apply(C, f))]
    return x, C


def name(x):
    return (x.lo/SCALE, x.hi/SCALE)


def rates(Y, delta, x):
    flat = [v for row in delta for v in row]
    _, g, H = geometry(moved(Y, x))
    return ([-p for p in apply(stress(x, H), flat)]
            + [-p for p in apply(bars(delta), x[:15])]
            + [point(0)]*5 + [-dot(g, flat)])


def partials(r, s):
    Y, dp, _ = marks(r, s)
    T, Tr, _, _ = template(r)
    e = mul(Tr[3], half)
    mp = plus(cross(Tr[4], minus(T[3], b)), cross(minus(T[4], b), Tr[3]))
    dr = plus(e, plus(mul(minus(Tr[4], e), (1-s*s).sqrt()), mul(mp, s)))
    return Y, (zero, zero, zero, Tr[3], dr), (zero, zero, zero, zero, dp)


def check_inner(x, box):
    for i, (u, v) in enumerate(zip(x, box, strict=True)):
        assert v.lo < u.lo and u.hi < v.hi, (i, name(u), name(v))


def velocity(y, T):
    z = [cube(point(6))]*28
    for step in range(4):
        nxt = plus(y, apply(T, z))
        if step == 0:
            check_inner(nxt, z)
        z = nxt
    return z


def enclose(s, tight, rad=None):
    # The center and preconditioner are suggestions. All tests use intervals.
    rm, sm = midpoint(RBOX), midpoint(s)
    Y0 = marks(rm, sm)[0]
    Y, Yr, Ys = partials(RBOX, s)
    x, C = suggest(Y0, tight)
    f, _ = system(Y0, x, tight)
    center = minus(x, apply(C, f))
    # Mean value bound in both parameters at the fixed center x.
    d0 = [mul(apply(C, rates(Y, V, x)), t) for V, t in [(Yr, RBOX-rm), (Ys, s-sm)]]
    val = plus(plus(center, d0[0]), d0[1])
    if rad is None:
        rad = max(500000, s.hi-s.lo)
    box = plus(x, [I(-rad, rad)]*28)
    _, J = system(Y, box, tight)
    T = remainder(C, J)
    assert all(sum(map(norm, row)) < SCALE for row in T)
    image = plus(val, apply(T, minus(box, x)))
    check_inner(image, box)
    if not tight:
        image = list(image)
        image[24] = point(0)
    dx = velocity(apply(C, rates(Y, Ys, image)), T)
    dr = velocity(apply(C, rates(Y, Yr, image)), T)
    return image, box, dx, dr


def second(x, dx, s):
    _, dp, dpp = marks(RBOX, s)
    v = x[12:15]
    mu = sum(x[22:27])
    first = -x[26]*dot(v, dp)*mu.reciprocal()
    return -(sum(dx[22:27])*first+dx[26]*dot(v, dp)
             + x[26]*(dot(dx[12:15], dp)+dot(v, dpp)))*mu.reciprocal()


def o_spoke():
    y = (WBOX-q(1, 4))*h.reciprocal()
    return half, y, (q(3, 4)-y*y).sqrt()


def check_marks(Y, x):
    X, V = moved(Y, x), unpack(x)
    A, B, L, J = spokes(X)
    v, eta = V[0], x[27]
    o = o_spoke()
    va = minus(V[1], v)
    alpha = dot(o, va)-dot(v, A)
    p = minus(o, mul(a, half))
    p1 = minus(minus(mul(v, -1), mul(va, half)), mul(A, alpha))
    radial = plus(p, mul(p1, eta))
    length = square(radial).sqrt()
    delta = (2*dot(p, p1)+eta*square(p1))*(length+h).reciprocal()
    assert (alpha*alpha+delta*delta).hi < q(9, 10).lo
    O = plus(mul(A, half), mul(radial, h*length.reciprocal()))
    c = minus(X[3], X[0])
    r = RBOX + eta*(dot(va, c)+dot(a, minus(V[3], v)))
    w = dot(B, O)
    rows = bars(X)
    for i in range(5):
        row = [point(0)]*15
        row[3*i:3*i+3] = V[i]
        rows.append(row)
    pivots([[dot(u, v) for u in rows] for v in rows])
    inside(r, interval(-37258, -37230, 100000))
    inside(w, interval(860, 867))
    axes = coords(X)
    P = mul(minus(B, mul(c, half)), -dot(axes[2], c)*q(4, 3))
    assert dot(V[3], P).lo > q(19, 100).hi
    assert dot(V[3], cross(B, c)).lo > q(49, 100).hi
    assert dot(V[4], cross(L, J)).hi < -q(59, 100).hi
    u = [dot(axis, d) for d in V for axis in axes]
    slopes(u[:3])
    pending = backward(r, w, u)
    assert not pending, pending[:2]


def test(tight, s, x, dx):
    Y = marks(RBOX, s)[0]
    inside(dx[27], interval(285, 300))
    inside(second(x, dx, s), interval(70, 120))
    assert all(x[i+22].lo > 0 for i in ACTIVE)
    assert sum(x[22:27]).lo > 0
    assert x[27].hi < PAD.lo
    if tight:
        inside(dx[24], interval(-9, -7, 10))
    else:
        inside(dot(x[6:9], dx[6:9]), interval(-5, -3, 10))
    positive(Y, x)
    check_marks(Y, x)


def hull(bounds):
    return [I(min(v.lo for v in row), max(v.hi for v in row))
            for row in zip(*bounds, strict=True)]


def excess(s, x, y, diff):
    # R_T - R_F, divided by (s - s_B)^2, via comparison at the free root.
    Y = marks(RBOX, s)[0]
    X, V = moved(Y, x), moved(Y, y)
    W = [hull(pair) for pair in zip(X, V, strict=True)]
    _, _, H = geometry(W)
    S = stress(y, H)
    R, m = y[27], sum(y[22:27])
    Q = [list(mul(row, R)) for row in S]
    for i in range(15):
        Q[i][i] += y[22+i//3]
    u = x[:15]
    qv = apply(Q, u)
    den = ((x[27]+R)*m-2*R*dot(minus(u, y[:15]), qv)
           - (x[27]-R)*dot(u, qv))
    assert den.lo > 0
    return R*R*dot(diff, apply(Q, diff))*den.reciprocal()


def sweep(tight, first):
    prev = None
    boxes, tail = {}, {}
    for n in range(first, 10450, 50):
        s = interval(n, n+50, 10**6)
        x, box, dx, _ = enclose(s, tight, 10**8)
        if prev is not None:
            # At the common endpoint the new box contains the previous root.
            check_inner(prev, box)
        prev = x
        test(tight, s, x, dx)
        boxes[n] = box
        if n >= 9850:
            tail[n] = (x, dx[:15])
    print('tight' if tight else 'free', len(boxes), 'cells passed', flush=True)
    return boxes, tail


def origin(box):
    x = list(enclose(point(0), True)[0])
    check_inner(x, box)
    # Both ends have zero polynomial, with strictly positive slope along v.
    x[27] *= interval(0, 1, 1)
    Y = marks(RBOX, point(0))[0]
    assert dot(geometry(moved(Y, x))[1], x[:15]).lo > 0


def degrees(s):
    # asin(s) = atan(t). Two successive alternating partial sums.
    t = s*(1-s*s).sqrt().reciprocal()
    assert 0 < t.lo <= t.hi < SCALE
    angle = t-t*t*t*q(1, 3)+t*t*t*t*t*interval(0, 1, 5)
    return angle*180*interval(314159265, 314159266, 10**8).reciprocal()


def switch(tbox, fbox):
    lo, hi = 9853520, 9853560
    s = interval(lo, hi, 10**9)
    inside(s, interval(9850, 9900, 10**6))
    for n, sign in [(lo, 1), (hi, -1)]:
        x = enclose(q(n, 10**9), True)[0]
        check_inner(x, tbox)
        assert (sign*x[24]).lo > 0
    x, _, dx, dr = enclose(s, True)
    y, box, dy, _ = enclose(s, False)
    check_inner(x, tbox)
    check_inner(y, fbox)
    # Where mu_B vanishes the tight solution solves the free system too.
    check_inner(x, box)
    inside(x[27], interval(2872094, 2872107, 10**9))
    dsdr = -dr[24]*dx[24].reciprocal()
    inside(dsdr, interval(-1344, -1343))
    inside(dr[27]+dx[27]*dsdr, interval(-392, -391))
    inside(second(x, dx, s), interval(9477, 9484, 100000))
    inside(second(y, dy, s), interval(9445, 9450, 100000))
    jump = x[27]*dx[24]*dot(y[6:9], dy[6:9])*sum(x[22:27]).reciprocal()
    inside(jump, interval(3231, 3234, 10**7))
    angle = degrees(s)
    inside(angle, interval(564574, 564577, 10**6))
    print('switch angle deficit (degrees), radius and curvature drop /', SCALE)
    for val in (angle, x[27], jump):
        print(val.lo, val.hi)
    return s, angle


def reference(box, sw, angle, coeff):
    Y = original()
    range_tests(Y)
    A, B, L, J = spokes(Y)
    c = minus(Y[3], Y[0])
    inside(dot(A, c), RBOX)
    inside(dot(B, minus(Y[5], Y[0])), WBOX)
    f = dot(c, cross(A, B))*h.reciprocal()
    s = -dot(cross(A, B), cross(L, J))*q(4, 3)*(1-f*f).sqrt().reciprocal()
    inside(s, interval(1043175, 1043179, 10**8))
    inside(s, interval(10400, 10450, 10**6))
    diff = degrees(s)-angle
    inside(diff, interval(33129, 33134, 10**6))
    x = enclose(s, False)[0]
    check_inner(x, box)
    gap = x[27]*(1-square(x[6:9]).sqrt())
    inside(gap, interval(739, 740, 10**9))
    extra = coeff*(s-sw)*(s-sw)
    # SCALE is 10^12. Check the tiny excess directly in grid units.
    assert 52 < extra.lo <= extra.hi < 63
    print('degrees beyond switch, B slack and excess /', SCALE)
    for val in (diff, gap, extra):
        print(val.lo, val.hi)


def compare(tail_t, tail_f):
    # Enclose the divided difference of v_T - v_F by its derivatives
    # on every cell between the switch and the current parameter.
    bounds = []
    for n in range(9850, 10450, 50):
        x, dx = tail_t[n]
        y, dy = tail_f[n]
        bounds.append(minus(dx, dy))
        coeff = excess(interval(n, n+50, 10**6), x, y, hull(bounds))
        inside(coeff, interval(150, 184, 10**6))
    return coeff  # Last cell contains the original fourchain angle.


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    range_tests((*marks(RBOX, span(point(0), LAST))[0], o_spoke()))
    tight, tail_t = sweep(True, 0)
    free, tail_f = sweep(False, 9800)
    origin(tight[0])
    sw, angle = switch(tight[9850], free[9850])
    reference(free[10400], sw, angle, compare(tail_t, tail_f))
