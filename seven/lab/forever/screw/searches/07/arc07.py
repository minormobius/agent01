"""Polynomials on [-1,1] with a uniform error. Integer units 10^-30."""
from math import isqrt

P = 10**30
N = 9  # number of retained coefficients


class Arc:
    __slots__ = ('c', 'err', 'lo', 'hi', 'norm')

    def __init__(self, c, err=0):
        assert len(c) == N and err >= 0
        self.c, self.err = c, err
        rad = sum(map(abs, c[1:]))+err
        self.lo, self.hi = c[0]-rad, c[0]+rad
        self.norm = abs(c[0])+rad

    def polynomial(self, radius=0):
        return Arc(self.c, radius)

    def __neg__(self):
        return Arc(tuple(-x for x in self.c), self.err)

    def __add__(self, y):
        if isinstance(y, int):
            return Arc((self.c[0]+y*P,)+self.c[1:], self.err)
        return Arc(tuple(a+b for a, b in zip(self.c, y.c, strict=True)), self.err+y.err)

    __radd__ = __add__

    def __sub__(self, y):
        return self+(-y)

    def __rsub__(self, y):
        return -self+y

    def __mul__(self, y):
        if isinstance(y, int):
            return Arc(tuple(a*y for a in self.c), self.err*abs(y))
        if not self.norm or not y.norm:
            return ZERO
        w = [0]*(2*N-1)
        for i, a in enumerate(self.c):
            if a:
                for j, b in enumerate(y.c):
                    w[i+j] += a*b
        rem = sum(map(abs, w[N:])) + self.norm*y.err + (y.norm-y.err)*self.err
        return Arc(tuple(t//P for t in w[:N]), rem//P+N+1)

    __rmul__ = __mul__

    def reciprocal(self):
        if self.hi < 0:
            return -(-self).reciprocal()
        assert self.lo > 0
        a = self.c
        b = [P*P//a[0]]
        for i in range(1, N):
            b.append(-sum(b[j]*a[i-j] for j in range(i))//a[0])
        p = Arc(tuple(b))
        return p.polynomial((1-self*p).norm*P//self.lo+1)

    def sqrt(self):
        assert self.lo > 0
        a = self.c
        b = [isqrt(a[0]*P)]
        for i in range(1, N):
            b.append((a[i]*P-sum(b[j]*b[i-j] for j in range(1, i)))//(2*b[0]))
        p = Arc(tuple(b))
        assert p.lo > 0
        return p.polynomial((self-p*p).norm*P//(isqrt(self.lo*P)+p.lo)+1)


def exact(n, d=1):
    assert d > 0 and (P*n) % d == 0
    return Arc((P*n//d,)+(0,)*(N-1))


def segment(a, b, d):
    assert a <= b and d > 0 and P % (2*d) == 0
    k = P//(2*d)
    return Arc(((a+b)*k, (b-a)*k)+(0,)*(N-2))


ZERO, ONE = exact(0), exact(1)
