"""Outward integer interval checks for neighbor.md. Python 3.10+."""
from math import isqrt

from eight import common, det
from fourchain import cross, dot, minus, plus
from shut import mul


# Endpoints are integer multiples of 10^-12. Keep the integer numerators.
SCALE = 10**12


class I:
    __slots__ = ('lo', 'hi')

    def __init__(self, lo, hi):
        assert lo <= hi
        self.lo, self.hi = lo, hi

    def __neg__(self):
        return I(-self.hi, -self.lo)

    def __add__(self, y):
        y = point(y)
        return I(self.lo+y.lo, self.hi+y.hi)

    __radd__ = __add__

    def __sub__(self, y):
        return self+(-y)

    def __rsub__(self, y):
        return -self+y

    def __mul__(self, y):
        y = point(y)
        p = (self.lo*y.lo, self.lo*y.hi, self.hi*y.lo, self.hi*y.hi)
        return I(min(p)//SCALE, -(-max(p)//SCALE))

    __rmul__ = __mul__

    def reciprocal(self):
        assert self.lo*self.hi > 0
        return I(SCALE**2//self.hi, -(-SCALE**2//self.lo))

    def sqrt(self):
        assert self.lo > 0
        return I(isqrt(self.lo*SCALE), isqrt(self.hi*SCALE)+1)


def point(x):
    if isinstance(x, I):
        return x
    assert isinstance(x, int)
    return I(x*SCALE, x*SCALE)


def q(n, d):
    assert d > 0
    return I(n*SCALE//d, -(-n*SCALE//d))


def span(x, y):
    return I(x.lo, y.hi)


def split(x):
    m = (x.lo+x.hi)//2
    return I(x.lo, m), I(m, x.hi)


half = q(1, 2)
h = q(3, 4).sqrt()
a = (point(1), point(0), point(0))
b = (half, h, point(0))
k = (point(0), point(0), point(1))
zero = mul(a, 0)
R = span(q(-4, 10), q(-365, 1000))
unit = span(point(0), point(1))


def frame(r):
    v = (1-r)*(2*h).reciprocal()
    c = (r, v, (1-r*r-v*v).sqrt())
    return c, plus(b, c), cross(b, c), minus(c, b)


def spoke(t):
    # B to F. Rotate b around a with tangent t of half the angle.
    fac = h*(1+t*t).reciprocal()
    return half, (1-t*t)*fac, 2*t*fac


def static(r, w, old_turn):
    c, e, n, j = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    p = minus(mul(o, half), cross(o, a))
    s = mul(plus(plus(b, mul(j, old_turn**2)), mul(n, -2*old_turn)),
            q(1, 1+old_turn**2))
    z = common(s, p)[0]
    if old_turn > 0:
        for x in (zero, c, o, p, s, z):
            assert x[1].hi < h.lo
            assert dot(plus(a, b), x).hi < 3*SCALE//2
        assert dot(o, n).lo > 0 and dot(o, c).hi < w.lo
        t0 = (2*dot(o, c)-w)*dot(o, n).reciprocal()
        assert q(65, 100).hi < t0.lo and t0.hi < SCALE
        # At t0 the sum of the ray coefficients minus one, times 3 mu.
        diff = 1-2*w+2*dot(o, c)
        assert (2-2*w-diff*diff).lo > 0
        assert dot(n, p).lo > 0 and det(a, b, c).lo > 0
        assert dot(minus(minus(mul(c, 2), b), mul(n, t0)), p).hi < 0
        assert all(dot(minus(mul(b, 2), c), x).hi < 0 for x in (s, z, p))
    else:
        for x in (zero, c, o, p, s, z):
            assert det(minus(a, b), minus(x, b), e).hi < 0


def single(r, t):
    # On the gap between contact and the accumulation threshold.
    c, e, n, j = frame(r)
    d = mul(plus(minus(mul(c, t*t), b), mul(n, 2*t)), (1+t*t).reciprocal())
    f = spoke(q(17, 20))
    u = common(f, d)[0]
    assert u[1].lo > 0 and u[2].lo > 0
    assert dot(minus(mul(b, 2), c), plus(b, u)).lo > 0
    assert dot(minus(minus(mul(c, 2), b), mul(n, t)), u).lo > 0
    assert det(d, j, u).hi < 0
    assert (d[0]-q(3, 10)*d[2]).hi < 0
    assert (u[0]-q(3, 10)*u[2]).hi < 0


def reference():
    from dial import Q, atan, box, old
    _, o, a0, b0, c, d = old()
    t = (2*dot(o, c)-dot(o, b0))*det(o, b0, c).reciprocal()
    pi = 16*atan(box(Q(1, 5)))-4*atan(box(Q(1, 239)))
    angle = 90-360*atan((1-t)*(1+t).reciprocal())*pi.reciprocal()
    assert Q('85.80979') < angle.lo and angle.hi < Q('85.80984')
    print('reference contact angle inside 85.80979..85.80984 degrees')


def tip_speed(x, d, u, xp, dp):
    # u is the tip common to x,d. u' has products -u.x', -u.d', 0.
    rhs = plus(mul(cross(d, u), -dot(u, xp)), mul(cross(u, x), -dot(u, dp)))
    return mul(rhs, det(x, d, u).reciprocal())


def positive(r, param):
    c, e, n, j = frame(r)
    tau = c[2]*(2*n[2]).reciprocal()
    top = (1+tau*tau).sqrt()-tau
    assert q(2, 3).hi < top.lo and top.hi < q(4, 5).lo
    critical = param is None
    if critical:
        x = top
    else:
        if param.lo > top.hi:
            return
        x = I(param.lo, min(param.hi, top.hi))
    fac = (1+x*x).reciprocal()
    d = mul(plus(minus(c, mul(b, x*x)), mul(n, 2*x)), fac)
    m = mul(minus(mul(n, 1-x*x), mul(e, x)), fac)
    f = spoke(q(17, 20))
    u = common(f, d)[0]
    assert d[0].hi < 0 and u[1].lo > 0 and dot(e, u).lo > 0
    nf, nu = cross(f, u), cross(u, d)
    assert nf[2].lo > 0 and nu[2].lo > 0
    # The seven-star at U uses the +10 choice in dial.
    s = mul(plus(plus(b, mul(j, 100)), mul(n, -20)), q(1, 101))
    l = cross(c, s)
    cp = mul(l, -c[2]*dot(b, l).reciprocal())
    if critical:
        rho = half-h*c[2]*(1-c[2]*c[2]).sqrt().reciprocal()
        sigma = rho*dot(m, cp)*half
        assert sigma.lo > 0
        rate = q(1, 4)
    else:
        sigma = q(7, 5)
        y = 6*x-q(21, 10)
        rate = I(max(0, y.lo), max(0, y.hi))
    # Relative D speed in the orthogonal basis j-d/2, m of d-perp.
    dp = mul(plus(mul(minus(j, mul(d, half)), dot(d, minus(k, cp))),
                  mul(m, sigma-m[2])), q(4, 3))
    fp = mul(cross(a, f), rate)
    up = tip_speed(f, d, u, fp, dp)
    assert dot(cross(a, f), plus(k, fp)).lo > 0
    assert dot(nf, plus(k, fp)).lo > 0
    assert dot(nf, plus(k, up)).lo > 0
    assert dot(nu, plus(k, up)).lo > 0
    assert dot(nu, plus(k, dp)).lo > 0


def other(r, x, last, shut=False):
    c, e, n, j = frame(r)
    fac = (1+x*x).reciprocal()
    if last:
        d = mul(minus(minus(mul(c, x*x), b), mul(n, 2*x)), fac)
        f = spoke(point(-1))
    else:
        d = mul(minus(minus(c, mul(b, x*x)), mul(n, 2*x)), fac)
        f = spoke(-half)
    u = common(f, d)[int(last)]
    nf, nu = cross(f, u), cross(u, d)
    assert det(a, f, e).lo > 0 and dot(nf, e).lo > 0 and dot(nu, e).lo > 0
    assert dot(n, f).hi < 0 and dot(n, u).hi < 0
    if shut:
        dp = mul(n, -1)
        up = tip_speed(f, d, u, zero, dp)
        assert dot(nf, plus(e, up)).lo > 0
        assert dot(nu, plus(e, up)).lo > 0 and dot(nu, plus(e, dp)).lo > 0


def cover(fn, r, x, depth=0):
    try:
        fn(r, x)
        return 1
    except AssertionError:
        if depth > 32:
            print(r.lo, r.hi, None if x is None else (x.lo, x.hi))
            raise
    if x is None or x.hi-x.lo < 2*(r.hi-r.lo):
        return sum(cover(fn, y, x, depth+1) for y in split(r))
    return sum(cover(fn, r, y, depth+1) for y in split(x))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    tests = (
        ('static', lambda r, w: (static(r, w, 10), static(r, w, -20)),
         span(q(83, 100), q(87, 100))),
        ('single', single, span(q(65, 100), q(3, 2))),
        ('shut', lambda r, _: other(r, point(0), True, True), None),
        ('pi to 3pi/2', lambda r, x: other(r, x, False), unit),
        ('3pi/2 to 2pi', lambda r, x: other(r, x, True), unit),
        ('critical', positive, None),
        ('above critical', positive, span(point(0), q(4, 5))),
    )
    for name, test, param in tests:
        print(name, cover(test, R, param), 'cells passed', flush=True)
    reference()
