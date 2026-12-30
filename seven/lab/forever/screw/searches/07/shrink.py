"""Upper bound in series.md. Run python3 -BS shrink.py."""

from itertools import combinations
from math import isqrt

from neighbor import (
    R,
    I,
    SCALE,
    a,
    b,
    k,
    h,
    point,
    half,
    q,
    span,
    split,
    frame,
    dot,
    cross,
    minus,
    plus,
    mul,
    common,
)
from fourstars import WBOX
from eight import det

# Multipliers on UA, UB, UC, AB, BC and the extra inequality at P.
TABLE = {
    (-1, -1): (-323, 445, -1000, -995, -1000, 820),
    (1, -1): (-925, 725, -1000, -1000, -1000, 10),
    (-1, 1): (-154, 73, -447, -513, -516, 1000),
    (1, 1): (-1, -259, -305, -172, -535, 1000),
}


def interior(t, group):
    # Certify that t has strictly positive product with every nonzero vector
    # whose products with these normals are nonnegative.
    for x, y, z in combinations(group, 3):
        d = det(x, y, z)
        if d.lo > 0 or d.hi < 0:
            s = 1 if d.lo > 0 else -1
            if all((s * det(i, j, t)).lo > 0 for i, j in ((x, y), (y, z), (z, x))):
                return True
    return False


# Three centered variables in [-1,1] with a symmetric remainder.
# Each of c, x, y, z, e is an integer in units of 1/SCALE.
class Form:
    __slots__ = ('c', 'x', 'y', 'z', 'e', 'width')

    def __init__(self, c, x=0, y=0, z=0, e=0):
        self.c, self.x, self.y, self.z, self.e = c, x, y, z, e
        self.width = abs(x) + abs(y) + abs(z) + e

    @property
    def lo(self):
        return self.c - self.width

    @property
    def hi(self):
        return self.c + self.width

    def __neg__(self):
        return Form(-self.c, -self.x, -self.y, -self.z, self.e)

    def __add__(self, b):
        if isinstance(b, int):
            return Form(self.c + b * SCALE, self.x, self.y, self.z, self.e)
        return Form(self.c + b.c, self.x + b.x, self.y + b.y, self.z + b.z, self.e + b.e)

    __radd__ = __add__

    def __sub__(self, b):
        return self + (-b)

    def __rsub__(self, b):
        return b + (-self)

    def __mul__(self, b):
        if isinstance(b, int):
            return Form(self.c * b, self.x * b, self.y * b, self.z * b, self.e * abs(b))
        e = abs(self.c) * b.e + abs(b.c) * self.e + self.width * b.width
        return Form(
            self.c * b.c // SCALE,
            (self.c * b.x + b.c * self.x) // SCALE,
            (self.c * b.y + b.c * self.y) // SCALE,
            (self.c * b.z + b.c * self.z) // SCALE,
            5 + e // SCALE,
        )

    __rmul__ = __mul__

    def reciprocal(self):
        if self.hi < 0:
            return -(-self).reciprocal()
        assert self.lo > 0
        m = self.c
        # Linearize at the center. Bound the remainder by width²/(m² lo).
        v = m * m
        e = (self.e * SCALE**2 + self.width**2 * SCALE**2 // self.lo) // v
        return Form(
            SCALE**2 // m,
            -self.x * SCALE**2 // v,
            -self.y * SCALE**2 // v,
            -self.z * SCALE**2 // v,
            5 + e,
        )

    def sqrt(self):
        assert self.lo > 0
        m = isqrt(self.c * SCALE)
        t = isqrt(self.lo * SCALE)
        # sqrt(X) = m + (X-m²)/(2m) - (sqrt(X)-m)²/(2m).
        d = self.c * SCALE - m * m
        w = (self.width * SCALE + d) // (t + m) + 1
        return Form(
            m,
            self.x * SCALE // (2 * m),
            self.y * SCALE // (2 * m),
            self.z * SCALE // (2 * m),
            4 + (self.e * SCALE + d + w * w) // (2 * m),
        )


def form(x, idx=None):
    mid = (x.lo + x.hi) // 2
    out = [mid, 0, 0, 0, 0]
    out[4 if idx is None else idx] = x.hi - mid
    return Form(*out)


def c_test(r, w, u, i, j):
    r, w, u = (form(v, idx) for idx, v in enumerate((r, w, u), 1))
    H = form(h)
    B = tuple(form(x) for x in b)
    y = (w - form(q(1, 4))) * H.reciprocal()
    o = (form(half), y, (form(q(3, 4)) - y * y).sqrt())
    v = (1 - r) * (2 * H).reciprocal()
    c = (r, v, (1 - r * r - v * v).sqrt())
    e, n = plus(B, c), cross(B, c)
    u2 = u * u
    if (r + 2 * n[0] * u + u2).hi < 0:
        return
    p = common(c, o)[0]
    f = mul(plus(e, mul(n, 2 * u)), (1 + u2).reciprocal())
    m = minus(mul(n, 1 - u2), mul(e, u))
    pc, fc = minus(p, c), minus(f, c)
    L = common(pc, fc)[int(j > 0)]
    assert any(v.lo > 0 or v.hi < 0 for v in minus(plus(c, L), B))
    assert any(v.lo > 0 or v.hi < 0 for v in plus(c, L))
    _, _, z, _, s, weight = TABLE[i, j]
    tc = plus(plus(mul(c, z), mul(minus(c, B), s)), mul(pc, weight))
    assert interior(tc, [n, cross(c, p), m, cross(L, pc), cross(fc, L)]), 'C'


def check(r, w, u, i, j, who):
    # C uses centered forms to keep the dependence of both common tips.
    if who == 'C':
        return c_test(r, w, u, i, j)
    c, e, n, _ = frame(r)
    u2 = u * u
    num = r + 2 * n[0] * u + u2
    if num.hi < 0:
        return
    y = (w - q(1, 4)) * h.reciprocal()
    o = (half, y, (q(3, 4) - y * y).sqrt())
    n0 = cross(o, a)
    x, y, z, t, s, weight = TABLE[i, j]
    edge = minus(b, a)
    if who == 'U':
        p, other = common(c, o)
        n3 = cross(c, p)
        n4 = cross(p, o)
        assert dot(n, cross(c, other)).hi < 0 and dot(n, other).hi < 0
        assert dot(n, n3).lo > 0 and dot(n, p).lo > 0
        assert dot(n3, n4).hi < 0
        assert det(n3, n4, p).lo > 0 and det(c, n4, p).lo > 0 and det(n3, c, p).lo > 0
        tu = plus(plus(mul(a, -x), mul(b, -y)), plus(mul(c, -z), mul(p, q(-weight, 2))))
        assert interior(tu, [n0, k, n, n3, n4]), 'U'
        return
    inv = (1 + u2).reciprocal()
    m = minus(mul(n, 1 - u2), mul(e, u))
    pos = I(max(0, num.lo), num.hi) * inv
    g0 = pos - half
    assert g0.hi < SCALE
    scale = (2 + 2 * g0).reciprocal()
    d = 2 * pos * scale * (1 - g0 * g0).reciprocal()
    assert d.lo >= 0
    skew = I(isqrt(d.lo * SCALE), isqrt(d.hi * SCALE) + 1)
    fa = mul(minus(plus(c, mul(n, 2 * u)), mul(b, u2)), inv)
    g = plus(mul(minus(fa, edge), scale), mul(cross(fa, edge), skew * i))
    J = cross(mul(edge, -1), g)
    if who == 'A':
        assert interior(minus(mul(a, x), mul(edge, t)), [n0, k, J]), 'A'
        return
    tb = plus(mul(b, y), plus(mul(edge, t), mul(minus(b, c), s)))
    assert interior(tb, [k, n, J, cross(g, fa), m]), 'B'


def cover(args, i, j, who, level=0):
    try:
        check(*args, i, j, who)
        return 1
    except AssertionError:
        if level >= 27:
            print(i, j, who, [(x.lo / SCALE, x.hi / SCALE) for x in args])
            raise
    idx = max(
        {'U': (0, 1), 'A': (0, 1, 2), 'B': (0, 2), 'C': (0, 1, 2)}[who],
        key=lambda k: args[k].hi - args[k].lo,
    )
    return sum(
        cover(args[:idx] + (q0,) + args[idx + 1 :], i, j, who, level + 1) for q0 in split(args[idx])
    )


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    assert set(TABLE) == {(-1, -1), (-1, 1), (1, -1), (1, 1)}
    for i, j in TABLE:
        assert TABLE[i, j][-1] > 0
        counts = [cover((R, WBOX, span(point(0), point(1))), i, j, k0) for k0 in 'UABC']
        print(i, j, 'cells for U,A,B,C', counts)
