"""Rational interval checks for eight.md. No optimizer or third-party packages."""
from fractions import Fraction as Q

from fourchain import cross, dot, minus, plus
from shut import Box, mul

REFERENCE = (
    (-681528, -481605, 550977),   # O
    (60197, 18395, 998017),       # A
    (-834317, 18395, 550977),    # B
    (-817863, -481605, -314892), # C
    (-834317, -981605, 550977),  # D
)
RADIUS = Q('.0003')


def points(radius=RADIUS):
    return [tuple(Box(Q(x, 10**6)-radius, Q(x, 10**6)+radius) for x in v)
            for v in REFERENCE]


def det(a, b, c):
    return dot(cross(a, b), c)


def cramer(a, b, c, v):
    r = det(a, b, c).reciprocal()
    return tuple(d*r for d in (det(v, b, c), det(a, v, c), det(a, b, v)))


def positive(basis, v):
    weights = cramer(*basis, v)
    assert min(x.lo for x in weights) > 0


def common(a, b):
    c = dot(a, b)
    k = (2+2*c).reciprocal()
    mid = mul(plus(a, b), k)
    skew = mul(cross(a, b), ((1-k)*(1-c*c).reciprocal()).sqrt())
    return minus(mid, skew), plus(mid, skew)


def tests(X):
    o, a, b, c, d = X
    N0, N1, N2 = cross(o, a), cross(a, b), cross(b, c)
    ND = cross(minus(d, b), minus(c, b))
    for n in (N0, N1, N2, ND):
        assert n[2].lo > 0
    x, y = Q('.5'), Q('-.753')
    # The first coefficient vanishes identically by a·b = 1/2.
    _, left, right = cramer(a, N0, N1, plus(mul(a, x-1), b))
    assert min(left.lo, right.lo) > 0
    positive((N1, N2, ND), plus(a, mul(b, y-1)))
    g = plus(mul(a, x), mul(b, y))
    basis = N0, N1, g
    m = minus(a, mul(o, Q('1/2')))
    n = mul(N0, -1)
    for v in (mul(c, -1), o, minus(mul(m, Q('.15')), N0)):
        positive(basis, v)
    positive((N0, N1, o), plus(c, mul(a, Q('.38'))))
    assert dot(o, b).lo > Q('.86') and dot(o, c).lo > Q('.61')
    assert dot(m, b).lo > 0 and dot(n, b).hi < 0
    assert dot(m, c).hi < Q('-.67') and -Q('.054') < dot(n, c).lo <= dot(n, c).hi < 0
    assert Q('.054')/Q('.67') < Q(40, 399)
    assert dot(a, c).hi < 0
    print('old cone, tip shadow and velocity inequalities pass')
    for sign, s in zip((-1, 1), common(o, c), strict=True):
        delta = minus(s, b)
        assert dot(delta, delta).lo > Q('.25')
        face = cross(c, s) if sign == -1 else cross(s, o)
        positive(basis, mul(face, -1))
    print('both tips in the changed-sign case pass')
    for i in range(-75, 50):
        t = Box(Q(i, 1000), Q(i+1, 1000))
        p = mul(plus(plus(minus(o, a), mul(n, -2*t)), mul(a, t*t)), (1+t*t).reciprocal())
        delta = minus(c, p)
        assert dot(delta, delta).hi < Q('.24')**2
        u, v, _ = cramer(N0, N1, o, plus(p, mul(a, Q('.5'))))
        assert min(u.lo, v.lo) > 0
    print('125 intervals cover the entire remaining hinge range')
    z = mul(a, -1)
    p = minus(o, a)
    neg, pos = common(c, z)
    assert det(c, neg, a).hi < 0
    positive((p, o, mul(pos, -1)), c)
    print('boundary case excluded by sign or transverse link crossing')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    tests(points())
