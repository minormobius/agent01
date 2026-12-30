"""Certify the original fourchain tolerance. Run with python3 -BS radius.py."""
from eight import common, det
from fourchain import POINTS, SCALE as DEN
from fringe import EDGES, backward, inverse, norm
from neighbor import (I, SCALE, a, b, cross, dot, frame, h, half, minus,
                      mul, plus, point, q, span, zero)


# U,A,B,C,D, seven edges, five balls, radius. Original frame, units 10^-11.
SEED = (94258873781, 32309284891, 8448362166, 98118566481, -18246513261, 6309648611,
        -25620288359, -84102370138, 47597587956, 37528412097, -90232051403, 21208375354,
        -98362435079, 15260984584, -9588207075, 28495753177, -32134587519, -80076863223,
        20061693297, -15544410160, -107575789870, 13033545334, 41502825197, 96382507365,
        0, 19624302017, 143402223625, 304092445)
ACTIVE = (0, 1, 3, 4)
PAD = q(31, 10000)
UNIT = [tuple(point(int(j == i % 3)) for j in range(3)) for i in range(15)]


def cube(radius):
    return span(-radius, radius)


def original():
    return [tuple(q(y, DEN)+cube(q(1, 10**9)) for y in POINTS[i])
            for i in (2, 1, 3, 4, 5, 0)]


def unpack(x):
    return [tuple(x[i:i+3]) for i in range(0, 15, 3)]


def moved(Y, x):
    return [plus(Y[i], mul(v, x[-1])) for i, v in enumerate(unpack(x))]


def spokes(X):
    u, a0, b0, c, d = X[:5]
    return minus(a0, u), minus(b0, u), minus(d, b0), minus(c, b0)


def geometry(X):
    # Value, gradient and Hessian of the cross product polynomial.
    A, B, L, J = spokes(X)
    K, M = cross(A, B), cross(L, J)
    scale = q(4, 3)

    def blocks(s, t, v, w):
        return [scale*z for d in (mul(plus(s, t), -1), s, minus(t, plus(v, w)), w, v)
                for z in d]

    g = blocks(cross(B, M), cross(M, A), cross(J, K), cross(K, L))
    H = []
    for i in range(15):
        V = [zero]*5
        V[i//3] = UNIT[i]
        a1, b1, l1, j1 = spokes(V)
        k1 = plus(cross(a1, B), cross(A, b1))
        m1 = plus(cross(l1, J), cross(L, j1))
        H.append(blocks(plus(cross(b1, M), cross(B, m1)),
                        plus(cross(m1, A), cross(M, a1)),
                        plus(cross(j1, K), cross(J, k1)),
                        plus(cross(k1, L), cross(K, l1))))
    assert all(H[i][j].lo <= H[j][i].hi for i in range(15) for j in range(15))
    return scale*dot(K, M), g, H


def bars(X):
    rows = []
    for i, j in EDGES:
        v = [zero]*5
        v[i], v[j] = minus(X[i], X[j]), minus(X[j], X[i])
        rows.append([u for d in v for u in d])
    return rows


def stress(x, H):
    S = [[-v for v in row] for row in H]
    for z, (i, j) in zip(x[15:22], EDGES, strict=True):
        for t in range(3):
            a0, b0 = 3*i+t, 3*j+t
            S[a0][a0] += z
            S[b0][b0] += z
            S[a0][b0] -= z
            S[b0][a0] -= z
    return S


def equations(Y, x):
    eta = x[27]
    V = unpack(x)
    X = moved(Y, x)
    phi, g, H = geometry(X)
    S, E = stress(x, H), bars(X)
    f = [point(0)]*28
    J = [[point(0)]*28 for _ in f]
    for i in range(15):
        row = i//3+22
        f[i] = x[row]*x[i]-g[i]
        J[i][:15] = [eta*v for v in S[i]]
        J[i][i] += x[row]
        J[i][row] = x[i]
        J[i][27] = dot(S[i], x[:15])
        J[27][i] = eta*g[i]
    for i, ((j, l), e) in enumerate(zip(EDGES, E, strict=True), 15):
        dv = minus(V[j], V[l])
        J[i][27] = half*dot(dv, dv)
        f[i] = dot(minus(Y[j], Y[l]), dv)+eta*J[i][27]
        for t in range(15):
            f[t] += x[i]*e[t]
            J[t][i] = J[i][t] = e[t]
    for i in ACTIVE:
        f[22+i] = half*(dot(V[i], V[i])-1)
        J[22+i][3*i:3*i+3] = V[i]
    f[24], J[24][24] = x[24], point(1)
    f[27], J[27][27] = phi, dot(g, x[:15])
    return f, J


def certify(Y):
    center = [q(i, 10**11) for i in SEED]
    radii = [q(1, 10**6)]*27+[q(1, 10**8)]
    box = [u+cube(e) for u, e in zip(center, radii, strict=True)]
    f, _ = equations(Y, center)
    _, J = equations(Y, box)
    C = inverse(J)
    result = []
    for i, row in enumerate(C):
        value = center[i]-dot(row, f)
        err = sum(norm(dot(row, col)-int(i == j))*radii[j].hi
                  for j, col in enumerate(zip(*J, strict=True)))
        err = (err+SCALE-1)//SCALE
        t = I(value.lo-err, value.hi+err)
        assert box[i].lo < t.lo and t.hi < box[i].hi
        result.append(t)
    result[24] = point(0)
    return result


def positive(Y, x):
    # The whole coordinate box, including segments and bar midpoints.
    wide = [tuple(y+cube(PAD) for y in v) for v in Y[:5]]
    _, _, H = geometry(wide)
    S = stress(x, H)
    # A bar at the midpoint annihilates the endpoint difference.
    E = list(zip(*bars(wide), strict=True))
    B = [[x[27]*S[i][j]+dot(E[i], E[j])*q(1, 10) for j in range(15)]
         for i in range(15)]
    for i in range(15):
        B[i][i] += x[22+i//3]
    pivots(B)


def pivots(B):
    for j in range(len(B)):
        assert B[j][j].lo > 0
        inv = B[j][j].reciprocal()
        for i in range(j+1, len(B)):
            for l in range(j+1, len(B)):
                B[i][l] -= B[i][j]*B[j][l]*inv


def interval(lo, hi, den=1000):
    return span(q(lo, den), q(hi, den))


def inside(x, interval):
    assert interval.lo < x.lo <= x.hi < interval.hi, (x.lo, x.hi)


def square(v):
    return dot(v, v)


def coords(X):
    A, B, _, _ = spokes(X)
    return A, mul(minus(B, mul(A, half)), h.reciprocal()), mul(cross(A, B), h.reciprocal())


def range_tests(Y):
    # The angular estimate in radius.md handles the two movable chord ends.
    A, B, _, _ = spokes(Y)
    c, o = minus(Y[3], Y[0]), minus(Y[5], Y[0])
    r0, w0 = dot(A, c), dot(B, o)
    inside(r0, interval(-37236, -37235, 100000))
    inside(w0, interval(86332, 86334, 100000))
    z = (r0-q(1, 4))*q(4, 3)
    s = (1-z*z).sqrt()
    d = 2*PAD*h.reciprocal()
    inside(r0+cube(q(3, 4)*(2*s*d+2*d*d)), interval(-400, -365))
    inside(w0+cube(2*PAD*((2-2*w0).sqrt()+PAD)), interval(860, 867))
    wide = [tuple(y+cube(PAD) for y in v) for v in Y]
    A, B, _, _ = spokes(wide)
    c, o, d = (minus(wide[i], wide[0]) for i in (3, 5, 4))
    assert min(det(A, B, c).lo, det(A, B, o).lo, det(B, c, d).lo) > 0


def contact(Y, x):
    X, V = moved(Y, x), unpack(x)
    assert all(x[22+i].lo > 0 for i in ACTIVE)
    assert square(V[2]).hi < q(9998, 10000).lo**2//SCALE
    # Seven bars and the four tight radius constraints have full rank.
    rows = bars(X)
    for i in ACTIVE:
        row = [point(0)]*15
        row[3*i:3*i+3] = V[i]
        rows.append(row)
    pivots([[dot(u, v) for u in rows] for v in rows])
    A, B, L, J = spokes(X)
    c = minus(X[3], X[0])
    # Nearest point on the O circle for this particular optimizer.
    e = minus(Y[5], X[0])
    radial = minus(e, mul(A, dot(e, A)))
    o = plus(mul(A, half), mul(radial, h*square(radial).sqrt().reciprocal()))
    assert square(minus(o, e)).hi < (q(283, 100000)*q(283, 100000)).lo
    r, w = dot(A, c), dot(B, o)
    inside(r, interval(-37258, -37256, 100000))
    inside(w, interval(86505, 86507, 100000))
    axes = coords(X)
    P = mul(minus(B, mul(c, half)), -dot(axes[2], c)*q(4, 3))
    assert dot(V[3], P).lo > q(1, 5).hi
    assert dot(V[3], cross(B, c)).lo > half.hi
    assert dot(V[4], cross(L, J)).hi < -q(3, 5).hi
    v = [dot(axis, d) for d in V for axis in axes]
    slopes(v[:3])
    assert not backward(r, w, v)


def slopes(v):
    x, y, z = v
    assert x.lo > 0 and max(y.hi, z.hi) < 0
    assert (x+q(42, 100)*y).hi < 0 and (x+q(13, 100)*z).hi < 0
    assert (x+q(32, 100)*y+q(3, 100)*z).hi < 0


def small_limit():
    # At the shifted angle of fringe.md with shrinking positive tolerances.
    from fringe import R, system
    from rectangle import kkt, solve
    C = inverse(system(R, solve(R))[1])
    slopes(kkt(R, q(3, 1000), C)[:3])


def radial(w):
    # Extend the forbidden directions at U to the limiting outward half-space.
    r = interval(-37258, -37230, 100000)
    c, _, _, _ = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    z = (q(3, 4)-y*y).sqrt()
    o = (half, y, z)
    n = cross(a, o)
    m = minus(a, mul(o, half))
    large = q(42, 100)
    assert dot(m, b).lo > 0 and dot(n, b).hi < 0
    assert dot(m, c).hi < -q(6, 10).hi
    inside(dot(n, c), interval(-170, 0))
    assert dot(o, c).lo > half.hi
    assert min((y-q(36, 100)*z).lo, (z-q(36, 100)*y).lo) > 0
    assert (r+q(32, 100)*(c[1]+c[2]*z*y.reciprocal())).hi < 0
    assert (r+large*c[1]+q(3, 100)*c[2]).hi < 0
    assert (r+q(32, 100)*c[1]).lo > -q(12, 100).lo
    for slope, bound in [(q(32, 100), q(32, 100)), (large, q(385, 1000))]:
        assert slope.hi < (2*y).lo and (q(3, 2)-y*slope-z*q(13, 100)).lo > 0
        t = -z*slope*(q(3, 2)-y*slope).reciprocal()
        assert t.lo > -q(18, 100).lo
        p = mul(plus(plus(minus(o, a), mul(n, -2*t)), mul(a, t*t)), (1+t*t).reciprocal())
        assert square(minus(p, c)).hi < (bound*bound).lo
    for i, s in enumerate(common(o, c)):
        assert square(minus(s, b)).lo > 0
        l, j, t = cross(c, s) if i == 0 else cross(s, o)
        assert max(l.hi, (l+j*large).hi, (l+(j+t*z*y.reciprocal())*large).hi) < 0
    neg, pos = common(c, mul(a, -1))
    assert det(c, neg, a).hi < 0
    p, t = minus(o, a), mul(pos, -1)
    inv = det(p, o, t).reciprocal()
    assert all((v*inv).lo > 0 for v in (det(c, o, t), det(p, c, t), det(p, o, c)))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    Y = original()
    range_tests(Y)
    x = certify(Y)
    inside(x[27], interval(3040920, 3040929, 10**9))
    print('critical radius in', (x[27].lo, x[27].hi), '/', SCALE)
    positive(Y, x)
    contact(Y, x)
    print('global comparison, inactive B and O, two projections and backward motion passed')
    small_limit()
    for i in range(8600, 8670):
        radial(interval(i, i+1, 10000))
    print('outward directions excluded at U')
