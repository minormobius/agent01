"""Quadratic shift of the critical angle. Run with python3 -BS curvature.py."""
from fringe import EDGES, critical, inverse, norm, system, W
from neighbor import (I, R, SCALE, a, b, cross, dot, h, half, k, minus, mul,
                      plus, point, q, split, zero)
from radius import bars, cube, geometry, inside, interval, original, spokes, unpack
from rectangle import cells, solve


def template(r):
    c, _, j, L, D, _ = critical(r, W)
    f = c[2]
    y1 = -(2*h).reciprocal()
    f1 = -(r+c[1]*y1)*f.reciprocal()
    c1 = (point(1), y1, f1)
    L1 = -f*f1*L.reciprocal()
    # D-b = rho j + t k at criticality.
    t = h*L.reciprocal()
    t1 = -t*L1*L.reciprocal()
    rho, rho1 = half-t*f, -t1*f-t*f1
    D1 = plus(plus(mul(j, rho1), mul(c1, rho)), mul(k, t1))
    return (zero, a, b, c, D), (zero, zero, zero, c1, D1), L, L1


def rate_inputs(data):
    Y, dY, _, _ = data
    _, _, H = geometry(Y)
    coeff = [u for row in dY for u in row]
    return [dot(row, coeff) for row in H], bars(dY)


def rhs(x, inputs):
    # Negative partial derivative of the 27 residuals in r.
    G1, E1 = inputs
    out = [g-dot(col, x[15:22]) for g, col in zip(G1, zip(*E1, strict=True), strict=True)]
    out.extend(-dot(row, x[:15]) for row in E1)
    return out+[point(0)]*5


def shift(data, x, xp):
    Y, dY, L, Lp = data
    lam = sum(x[22:])*L.reciprocal()
    lamp = (sum(xp[22:])-lam*Lp)*L.reciprocal()
    _, _, l, j = spokes(Y)
    _, _, lp, jp = spokes(dY)
    M = cross(l, j)
    Mp = plus(cross(lp, j), cross(l, jp))
    u, up = unpack(x), unpack(xp)
    u[4] = plus(u[4], mul(M, lam))
    up[4] = plus(up[4], plus(mul(Mp, lam), mul(M, lamp)))
    A, B, D, C = spokes(u)
    Ap, Bp, Dp, Cp = spokes(up)
    K1 = plus(cross(A, b), cross(a, B))
    K1p = plus(cross(Ap, b), cross(a, Bp))
    M1 = plus(cross(D, j), cross(l, C))
    M1p = plus(plus(cross(Dp, j), cross(l, Cp)), plus(cross(D, jp), cross(lp, C)))
    # Coefficient of eta^2 in the cross product polynomial, then its r derivative.
    second = (dot(cross(A, B), M)+dot(K1, M1)+h*dot(k, cross(D, C)))*q(4, 3)
    deriv = (dot(plus(cross(Ap, B), cross(A, Bp)), M)+dot(cross(A, B), Mp)
             + dot(K1p, M1)+dot(K1, M1p)
             + h*dot(k, plus(cross(Dp, C), cross(D, Cp))))*q(4, 3)
    for row, (i, n) in enumerate(EDGES, 15):
        du, dp = minus(u[i], u[n]), minus(up[i], up[n])
        cost = half*(dot(du, du) - (q(3, 4)*lam*lam if n == 4 else 0))
        costp = dot(du, dp) - (q(3, 4)*lam*lamp if n == 4 else 0)
        second -= x[row]*cost
        deriv -= xp[row]*cost+x[row]*costp
    beta = -second*L.reciprocal()
    return beta, -(deriv+beta*Lp)*L.reciprocal()


def apply(C, v):
    return [dot(row, v) for row in C]


def remainder(C, J):
    cols = [[(i, t) for i, t in enumerate(col) if norm(t)] for col in zip(*J, strict=True)]
    return [[int(i == j)-sum(row[k]*t for k, t in col)
             for j, col in enumerate(cols)] for i, row in enumerate(C)]


def bound(r, C):
    x = solve(r)
    mid = I((r.lo+r.hi)//2, (r.lo+r.hi)//2)
    data = template(r)
    inputs = rate_inputs(data)
    # Bound x-C f(x,r) by the mean value theorem for fixed x.
    f, _ = system(mid, x)
    val = plus(minus(x, apply(C, f)), mul(apply(C, rhs(x, inputs)), r-mid))
    rho = max(10**4, 6*(r.hi-r.lo))
    box = [u+I(-rho, rho) for u in x]
    _, J = system(r, box)
    T = remainder(C, J)
    assert all(sum(map(norm, row)) < SCALE for row in T)
    image = plus(val, apply(T, minus(box, x)))
    for t, v in zip(image, box, strict=True):
        inside(t, v)
    assert min(t.lo for t in image[22:]) > 0
    # Enclose x' = C rhs + (Id-CJ) x' by the same fixed point argument.
    d = apply(C, rhs(image, inputs))
    velocity = [cube(point(12))]*27
    for step in range(4):
        result = plus(d, apply(T, velocity))
        if step == 0:
            for t, v in zip(result, velocity, strict=True):
                inside(t, v)
        velocity = result
    return shift(data, image, velocity)


def verify(r, C, depth=0):
    try:
        _, derivative = bound(r, C)
        assert derivative.hi < 0
        return 1
    except AssertionError:
        if depth >= 8:
            print('failed r range', r.lo, r.hi)
            raise
        return sum(verify(t, C, depth+1) for t in split(r))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    u0, a0, _, c0, _, _ = original()
    reference = dot(minus(a0, u0), minus(c0, u0))
    for r, lo, hi in [(I(R.lo, R.lo), 1945244, 1945245),
                      (I(R.hi, R.hi), 1840367, 1840368),
                      (reference, 1862214, 1862218)]:
        beta, _ = bound(r, inverse(system(r, solve(r))[1]))
        inside(beta, interval(lo, hi, 10**6))
        print('beta in', (beta.lo, beta.hi), '/', SCALE)
    n = 0
    for group in cells(R, 4):
        C = inverse(system(group, solve(group))[1])
        n += sum(verify(t, C) for t in cells(group, 4))
    print('strict decrease on', n, 'cells')
