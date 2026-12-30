"""A fourth active mark at the shut hinge. Run python3 -BS fourth.py."""
from itertools import combinations

import peak
import series
import shift
from arc07 import Arc, N, P, ZERO, ONE, exact, segment
from fringe import inverse as precondition, norm
from neighbor import I, SCALE, cross, dot, minus, mul, plus, point
from shift import EDGES

E = tuple(tuple(ONE if i == j else ZERO for j in range(5)) for i in range(5))
LEFT, RIGHT = -372600000000, -372350000000  # in units of 10^-12
LO, HI = -372530645671, -372530645670
RADIUS = 300000000  # same units


def outward(a):
    unit = P//SCALE
    return I(a.lo//unit, -(-a.hi//unit))


def restrict(a, t):
    # Evaluate a polynomial on a smaller interval, preserving its error.
    v = ZERO
    for m in a.c[::-1]:
        v = v*t+Arc((m,)+(0,)*(N-1))
    return Arc(v.c, v.err+a.err)


def part(a, lo, hi):
    assert LEFT <= lo <= hi <= RIGHT
    return restrict(a, segment(2*lo-LEFT-RIGHT, 2*hi-LEFT-RIGHT, RIGHT-LEFT))


def bounds(label, a, lo, hi, scale):
    assert lo*P < a.lo*scale and a.hi*scale < hi*P, (label, a.lo, a.hi)
    print(label, 'in', (lo, hi), '/', scale)


def target(pars, directions=E):
    args = [peak.Jet(x, d, (ZERO,)*7) for x, d in zip(pars, directions, strict=True)]
    X = peak.geometry(*args)
    return dot(peak.normal(X, 'ART'), peak.inverse(X)['T'])


def system(x, r):
    s = target((*x, r, ZERO))
    a, b, c, d, e = s.dd[:5]
    return (s.v, *s.d[:2]), (s.d[:3], (a, b, d), (b, c, e))


def root():
    r = segment(LEFT, RIGHT, SCALE)
    dr = r+exact(372359, 10**6)
    start = (341683934331, 466961401795, 858877961911)
    slope = (-1193200, 1496220, 249254)
    x = tuple(exact(m, SCALE)+dr*exact(n, 10**6)
              for m, n in zip(start, slope, strict=True))
    # Only predictors. The contraction check below certifies the result.
    for _ in range(3):
        f, J = system(x, r)
        x = tuple(v.polynomial() for v in minus(x, peak.solve(*J, *f)))
    f, J = system(x, r)
    C = [tuple(t.polynomial() for t in peak.solve(*zip(*J, strict=True), *b[:3]))
         for b in E[:3]]
    rad = P//10**21
    box = tuple(t.polynomial(rad) for t in x)
    _, B = system(box, r)
    for j, row in enumerate(C):
        res = dot(row, f).norm
        lip = sum((dot(row, col)-int(i == j)).norm
                  for i, col in enumerate(zip(*B, strict=True)))
        assert res*P+lip*rad < rad*P
    # In the original overlap, identify the root by peak §3.
    for a, b in zip(box, peak.REGION[:3], strict=True):
        val = outward(part(a, peak.RB.lo, peak.RB.hi))
        assert b.lo < val.lo and val.hi < b.hi
    return (*box, r, ZERO)


def derivatives(args):
    p = target(args)
    up, tp, k = shift.slopes(p)
    # The first two coordinates of S'' times the exact tangent vanish.
    # Use polynomial anchors as in shift §6.
    row = [(d, ZERO, ZERO, ZERO, ZERO)
           for d in (up.polynomial(), tp.polynomial(), k, ONE, ZERO)]
    a, b, c = p.dd[:3]
    s, t = up-up.polynomial(), tp-tp.polynomial()
    k2 = (a*s*s+2*b*s*t+c*t*t-target(args, row).dd[0])*p.d[2].reciprocal()
    return k, k2


def response(X, v, m, force, rhs):
    # Solve the differentiated three-ball system. First eliminate the
    # unknown edge coefficients at A and U in the force equations.
    force = list(force)
    for i, group in [(1, (0, 2, 3)), (0, (2, 3, 4))]:
        rows = [minus(X[i], X[j]) for j in group]
        y = peak.solve(*zip(*rows, strict=True), *force[i])
        for j, t, r in zip(group, y, rows, strict=True):
            force[j] = plus(force[j], mul(r, t))

    def tangent(i, y):
        return mul(minus(y, mul(v[i], dot(v[i], y))), m[i-2].reciprocal())

    e = minus(X[2], X[4])
    b, c = tangent(2, force[2]), tangent(4, force[4])
    p, q = tangent(2, e), tangent(4, e)
    t = (dot(e, minus(b, c))-rhs[6])*dot(e, plus(p, q)).reciprocal()
    x = [None, None, minus(b, mul(p, t)), tangent(3, force[3]), plus(c, mul(q, t))]
    for i, group in [(0, (2, 3, 4)), (1, (0, 2, 3))]:
        rows = [minus(X[i], X[j]) for j in group]
        right = [dot(row, x[j])+rhs[EDGES.index(tuple(sorted((i, j))))]
                 for j, row in zip(group, rows, strict=True)]
        x[i] = peak.solve(*rows, *right)
    return dot(v[1], x[1])


def tight(X, v, m, g):
    # Jacobian at zero tolerance. Center the four-ball solve at the
    # exact three-ball optimizer with fourth multiplier zero.
    def band(a):
        return outward(part(a, LEFT, -372530640000))

    J = [[point(0)]*26 for _ in range(26)]
    for i, (a, b) in enumerate(EDGES, 15):
        for j, d in enumerate(minus(X[a], X[b])):
            J[i][3*a+j] = J[3*a+j][i] = band(d)
            J[i][3*b+j] = J[3*b+j][i] = -band(d)
    pad = I(-RADIUS, RADIUS)
    for j, (i, w) in enumerate(zip([2, 3, 4, 1], [*m, ZERO], strict=True), 22):
        for a in range(3):
            l = 3*i+a
            J[l][l] = band(w)+pad
            J[j][l] = J[l][j] = band(v[i][a])+pad
    C = precondition(J)
    residual = band(g)
    for i, row in enumerate(C):
        lip = sum(norm(dot(row, col)-int(i == j))
                  for j, col in enumerate(zip(*J, strict=True)))
        err = norm(row[25]*residual)
        assert lip*100 < 2*SCALE
        assert err*SCALE+lip*RADIUS < RADIUS*SCALE//2


def coefficients(Y, v, z, m, k, k2):
    # Enclose both candidates at the zero-tolerance peak. Add the
    # contraction radius to every component, including edge multipliers.
    pad = ZERO.polynomial(RADIUS*(P//SCALE))
    x = [tuple(t+pad for t in a) for a in v]
    edges = [t+pad for t in z]
    assert dot(x[0], x[0]).hi*2 < P
    assert all((t+pad).lo*10 > P for t in m)
    assert dot(x[2], peak.inverse(Y)['B']).hi < -2*P
    c, a, o, h = Y['C'], Y['A'], Y['O'], Y['B'][1]
    speed = dot(minus(o, Y['B']), minus(x[3], x[2]))
    dr = -dot(minus(a, c), minus(x[1], x[4]))
    speed += k*dr

    def square(i, j):
        d = minus(x[i], x[j])
        return dot(d, d)

    bend = square(3, 2)-k*square(1, 4)+k2*dr*dr
    bend -= sum(t*square(*e) for t, e in zip(edges, EDGES, strict=True))
    od = ZERO, h.reciprocal(), -o[1]*(h*o[2]).reciprocal()
    dw = dot(od, minus(x[3], x[2]))
    for i, t in enumerate(edges[3:5]):
        dw -= t*dot(od, minus(x[3], x[i]))
    gamma = bend*exact(1, 2)+speed*dw
    bounds('first coefficient', speed, 133, 135, 100)
    bounds('second coefficient', gamma, -55, -52, 10)


def change(args):
    k, k2 = derivatives(args)
    Y = peak.geometry(*args)
    X = [Y[i] for i in 'UABOC']
    v, z, m = shift.bars(X, k)
    g = (dot(v[1], v[1])-1)*exact(1, 2)
    origin = X[0]
    h, o, c = X[2][1], X[3], X[4]
    od = ZERO, h.reciprocal(), -o[1]*(h*o[2]).reciprocal()
    y = -(2*h).reciprocal()
    cd = ONE, y, -(c[0]+c[1]*y)*c[2].reciprocal()

    def vary(T, eta):
        j = minus(T[1], T[4])
        ac = minus(X[1], X[4])
        A = minus(mul(ac, k2*dot(ac, j)), mul(j, k))
        O = minus(T[3], T[2])
        F = [origin, A, mul(O, -1), O, mul(A, -1)]
        rhs = []
        for t, (i, j) in zip(z, EDGES, strict=True):
            d = minus(T[i], T[j])
            F[i] = minus(F[i], mul(d, t))
            F[j] = plus(F[j], mul(d, t))
            e = minus(v[i], v[j])
            rhs.append(-dot(d, e)+dot(e, e)*eta*exact(1, 2))
        return response(X, v, m, F, rhs)

    D = response(X, v, m, [origin, v[1], origin, origin, origin], [ZERO]*7)
    gr = vary([origin]*3+[mul(od, k), cd], 0)
    T = list(v)
    T[3] = plus(T[3], mul(od, sum(m)))
    ge = vary(T, 1)
    bounds('g_r on full interval', gr, -255, -254, 100)
    assert part(g, LO, LO).lo > 0 and part(g, HI, HI).hi < 0
    print('r at change in', (LO, HI), '/', SCALE)
    bounds('w at change', part(args[2], LO, HI), 858835124182, 858835124184, SCALE)
    bounds('g_r at change', part(gr, LO, HI), -25467050, -25467048, 10**7)
    bounds('g_eta at change', part(ge, LO, HI), -38609709, -38609707, 10**7)
    bounds('response', part(D, LO, HI), 121512604, 121512605, 10**7)
    bounds('dr/deta', part(-ge*gr.reciprocal(), LO, HI), -15160653, -15160652, 10**7)
    bounds('curvature jump', part(gr*gr*D.reciprocal(), LO, HI), 53374758, 53374760, 10**8)
    tight(X, v, m, g)
    coefficients(Y, v, z, m, k, k2)


def finish(X, Y):
    assert dot(cross(X['B'], X['C']), minus(Y['C'], Y['Z'])).lo > 0
    det = dot(peak.normal(X, 'BGE'), minus(X['F'], X['B']))
    assert det.lo > 0 or det.hi < 0


def single(a, b, w, r):
    # shift.single on this moving cell.
    X = peak.geometry(*peak.data((a, b, w, r, point(0))))
    Q = [peak.ONE]+[peak.Bound(peak.P//10000) if k == 'gap' else peak.ZERO
                    for k in peak.KEYS[1:]]
    Y = peak.inverse(X, Q)
    finish(X, Y)
    X, Y = peak.enclose(X), peak.enclose(Y)
    peak.finish(X, Y)
    alt = Y | {'E': plus(Y['C'], cross(X['B'], X['C']))}
    for f, g in combinations(peak.FACES, 2):
        ce = ('E' in f and 'C' in g) or ('C' in f and 'E' in g)
        assert series.separates(X, alt if ce else Y, f, g, False, peak.LIMIT), (f, g)


def lower(a, b, w, r):
    # The geometric sequence in peak §5.
    delta = I(0, 3000000)
    j = peak.jet((a, b, w-delta, r, 4*delta))
    assert j.d[2].hi < -900*peak.P and j.d[4].lo > -20*peak.P
    u, t, w, r, dt = peak.data((a, b, w, r, delta))
    X = peak.geometry(u, t, w-dt, r, 4*dt)
    art, ajg = peak.coeff(X)
    assert sum(v.lo for v in art[1:]) > -900*peak.P
    assert (ajg[3]+ajg[11]).lo > -3*peak.P
    Q = [peak.ONE]+[peak.ZERO if k == 'strain' else dt*(4*peak.ONE).reciprocal()
                    for k in peak.KEYS[1:]]
    Y = peak.inverse(X, Q)
    finish(X, Y)
    peak.check_all(X, Y)


def links(args):
    for i in range(-8, 8):
        cell = segment(i, i+1, 8)
        a, b, c, r, _ = (outward(restrict(v, cell)) for v in args)
        w = c+I(-3000000, 25000000)
        box = (a+I(-50000000, 50000000), b+I(-10**9, 10**9), w, r, peak.Z)
        peak.high(box)
        peak.hessian((*box[:4], point(0)))
        X = peak.geometry(*peak.data((a, b, c, r, point(0))))
        Y = peak.inverse(X)
        assert dot(Y['B'], Y['B']).lo > 0
        n, h = peak.normal(X, 'UBC'), peak.normal(X, 'UZP')
        assert dot(n, Y['U']).lo > 0 and dot(h, Y['U']).lo > 0 and dot(h, n).lo > 0
        l, f = [dot(minus(X[j], X['C']), Y['C']) for j in 'LF']
        assert (2*l-f).lo > 0 and (2*f-l).lo > 0
        single(a, b, w, r)
        lower(a, b, c, r)
    print('16 moving cells, including the separate 325 single-copy checks per cell')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    args = root()
    change(args)
    links(args)
