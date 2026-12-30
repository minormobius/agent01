"""Centered interval arithmetic with five linear terms in units of 10^-24."""
from math import isqrt

from neighbor import SCALE

P = 10**24


class Bound:
    __slots__ = ('c', 'a', 'e', 'lo', 'hi', 'width')

    def __init__(self, c, a=(0,)*5, e=0):
        self.c, self.a, self.e = c, a, e
        self.width = w = sum(map(abs, a))+e
        self.lo, self.hi = c-w, c+w

    def __neg__(self):
        return Bound(-self.c, tuple(-x for x in self.a), self.e)

    def __add__(self, t):
        if isinstance(t, int):
            return Bound(self.c+t*P, self.a, self.e)
        return Bound(self.c+t.c, tuple(x+y for x, y in zip(self.a, t.a, strict=True)), self.e+t.e)

    __radd__ = __add__

    def __sub__(self, t):
        return self+(-t)

    def __rsub__(self, t):
        return -self+t

    def __mul__(self, t):
        if isinstance(t, int):
            return Bound(self.c*t, tuple(x*t for x in self.a), self.e*abs(t))
        a = tuple((x*t.c+y*self.c)//P for x, y in zip(self.a, t.a, strict=True))
        err = self.e*abs(t.c)+t.e*abs(self.c)+self.width*t.width
        return Bound(self.c*t.c//P, a, 7+err//P)

    __rmul__ = __mul__

    def reciprocal(self):
        if self.hi < 0:
            return -(-self).reciprocal()
        assert self.lo > 0
        m = self.c**2
        e = P**2*(self.e*self.lo+self.width**2)//(m*self.lo)
        return Bound(P**2//self.c, tuple(-P**2*x//m for x in self.a), 7+e)

    def sqrt(self):
        assert self.lo > 0
        m = isqrt(self.c*P)
        delta = self.c*P-m*m
        w = (self.width*P+delta)//(isqrt(self.lo*P)+m)+1
        return Bound(m, tuple(x*P//(2*m) for x in self.a),
                     6+(self.e*P+delta+w*w)//(2*m))


def variable(x, i):
    c = (x.lo+x.hi)*(P//(2*SCALE))
    w = x.hi*(P//SCALE)-c
    return Bound(c, tuple(w*int(j == i) for j in range(5)))
