"""Affine enclosures with integer residual checks for roots and division."""

from fractions import Fraction as Fr
from math import isqrt
from itertools import combinations
from ast import Assign, literal_eval, parse
from pathlib import Path
from vec import add, sub, mul, cross, dot, det, norm2

unit = 2**84


def ceildiv(a, b):
    return -((-a) // b)


class T:
    # (c + x*X + y*Y + z*Z + [-e,e])/unit for X,Y,Z in [-1,1].
    __slots__ = ("c", "x", "y", "z", "e", "width")

    def __init__(self, c, x=0, y=0, z=0, e=0):
        self.c, self.x, self.y, self.z, self.e = c, x, y, z, e
        self.width = abs(x) + abs(y) + abs(z) + e

    @property
    def lo(self):
        return self.c - self.width

    @property
    def hi(self):
        return self.c + self.width

    def __add__(self, d):
        if isinstance(d, int):
            return T(self.c + d * unit, self.x, self.y, self.z, self.e)
        return T(self.c + d.c, self.x + d.x, self.y + d.y, self.z + d.z, self.e + d.e)

    __radd__ = __add__

    def __neg__(self):
        return T(-self.c, -self.x, -self.y, -self.z, self.e)

    def __sub__(self, d):
        return self + (-d)

    def __rsub__(self, d):
        return -self + d

    def __mul__(self, d):
        if isinstance(d, int):
            return T(self.c * d, self.x * d, self.y * d, self.z * d, self.e * abs(d))
        return T(
            self.c * d.c // unit,
            (self.c * d.x + self.x * d.c) // unit,
            (self.c * d.y + self.y * d.c) // unit,
            (self.c * d.z + self.z * d.c) // unit,
            4 + ceildiv(abs(self.c) * d.e + self.e * abs(d.c) + self.width * d.width, unit),
        )

    __rmul__ = __mul__

    def widen(self, r):
        return T(self.c, self.x, self.y, self.z, self.e + r)

    def absolute(self):
        return abs(self.c) + self.width

    def inv(self):
        bottom = abs(self.c) - self.width
        assert bottom > 0
        s = unit**2
        c2 = self.c**2
        q = T(s // self.c, -s * self.x // c2, -s * self.y // c2, -s * self.z // c2)
        # |1/x-q| <= |1-xq| / min |x|
        return q.widen(ceildiv(unit * (1 - self * q).absolute(), bottom))

    def sqrt(self):
        assert self.lo > 0
        r = isqrt(self.c * unit)
        q = T(r, self.x * unit // (2 * r), self.y * unit // (2 * r), self.z * unit // (2 * r))
        bottom = isqrt(self.lo * unit) + q.lo
        assert bottom > 0
        # |sqrt(x)-q| <= |x-q^2| / min(sqrt(x)+q)
        return q.widen(ceildiv(unit * (self - q * q).absolute(), bottom))


def rat(a, d=1):
    return T(a * unit // d, e=int(a * unit % d != 0))


def box(lo, hi, index=0):
    low, high = int(Fr(lo) * unit // 1), int(-(-Fr(hi) * unit // 1))
    center = (low + high) // 2
    args = [center, 0, 0, 0, 0]
    args[index or 4] = high - center
    return T(*args)


def split(v):
    i = max(range(1, 4), key=lambda i: abs((0, v.x, v.y, v.z)[i]))
    delta = (0, v.x, v.y, v.z)[i]
    assert delta > 0
    args = [v.c, v.x, v.y, v.z, v.e + delta % 2]
    args[i] = delta // 2
    return tuple(T(v.c + s * args[i], *args[1:]) for s in (-1, 1))


def cover(domain, test, weights, remaining=None, depth=0):
    try:
        more = test(*domain, remaining)
        if not more:
            return 1
    except AssertionError:
        if depth >= 33:
            raise
        more = remaining
    assert depth < 33, ([z.c / unit for z in domain], more and str(more)[:160])
    j = max(range(len(weights)), key=lambda i: weights[i] * domain[i].width)
    return sum(
        cover(domain[:j] + (x,) + domain[j + 1 :], test, weights, more, depth + 1)
        for x in split(domain[j])
    )


def literals(path, key):
    return next(
        literal_eval(d.value)
        for d in parse(Path(path).read_text()).body
        if isinstance(d, Assign) and getattr(d.targets[0], "id", None) == key
    )


half = rat(1, 2)
h = rat(3).sqrt() * half
zero = (rat(0),) * 3
a = (rat(1), rat(0), rat(0))
b = (half, h, rat(0))
k = (rat(0), rat(0), rat(1))


def frame(r, w):
    v = (1 - r) * (2 * h).inv()
    y = (w - rat(1, 4)) * h.inv()
    return (r, v, (1 - r * r - v * v).sqrt()), (half, y, (rat(3, 4) - y * y).sqrt())


def tip(p, q, s, allowed=False):
    t = dot(p, q)
    assert t.hi < unit
    # Handle the square root boundary by ignoring infeasible inputs.
    delta = t + half
    if allowed and delta.lo <= 0:
        assert delta.hi >= 0
        upper = isqrt(delta.hi * unit) + 1
        root = T(upper // 2, e=(upper + 1) // 2)
    else:
        root = delta.sqrt()
    return mul(
        add(mul(add(p, q), half), mul(cross(p, q), s * root * (1 - t).sqrt().inv())), (1 + t).inv()
    )


def velocity(p, q, z, dp, dq):
    # Dual vectors for the differentiated three bars.
    return mul(
        add(mul(cross(q, z), -dot(z, dp)), mul(cross(z, p), -dot(z, dq))), det(p, q, z).inv()
    )


def positive(v, group):
    for x, y, z in combinations(group, 3):
        d = det(x, y, z)
        if d.lo > 0 or d.hi < 0:
            co = [det(v, y, z), det(x, v, z), det(x, y, v)]
            if all(w.lo > 0 for w in co) if d.lo > 0 else all(w.hi < 0 for w in co):
                return True
    return False


def exit_tip(c, u):
    return mul(add(b, c, mul(cross(b, c), 2 * u)), (1 + u * u).inv())


__all__ = [
    "T",
    "rat",
    "box",
    "cover",
    "literals",
    "half",
    "h",
    "zero",
    "a",
    "b",
    "k",
    "frame",
    "tip",
    "velocity",
    "positive",
    "exit_tip",
    "unit",
    "add",
    "sub",
    "mul",
    "cross",
    "dot",
    "det",
    "norm2",
]
