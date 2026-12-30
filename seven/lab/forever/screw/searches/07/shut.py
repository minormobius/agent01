"""Rational interval checks for shut.md, including both exact opening paths."""
from fractions import Fraction as Q
from itertools import combinations, product
from math import isqrt

from fourchain import band, cross, dot, minus, plus
from inner import DELTA, rotate


class Box:
    """Closed rational interval. Round outwards to keep fractions small."""
    scale = 10**12

    def __init__(self, lo, hi=None):
        if hi is None:
            hi = lo
        assert lo <= hi
        self.lo = Q(lo*self.scale//1, self.scale)
        self.hi = Q(-(-hi*self.scale//1), self.scale)

    def __neg__(self):
        return Box(-self.hi, -self.lo)

    def __add__(self, other):
        b = box(other)
        return Box(self.lo+b.lo, self.hi+b.hi)

    __radd__ = __add__

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return other + (-self)

    def __mul__(self, other):
        b = box(other)
        candidates = [x*y for x in (self.lo, self.hi) for y in (b.lo, b.hi)]
        return Box(min(candidates), max(candidates))

    __rmul__ = __mul__

    def reciprocal(self):
        assert self.lo*self.hi > 0
        return Box(1/self.hi, 1/self.lo)

    def sqrt(self):
        assert self.lo > 0
        a = isqrt(self.lo*self.scale**2//1)
        b = isqrt(self.hi*self.scale**2//1)+1
        return Box(Q(a, self.scale), Q(b, self.scale))


def box(x):
    return x if isinstance(x, Box) else Box(x)


def mul(a, k):
    return tuple(x*k for x in a)


def points(sign):
    out = []
    reference = rotate()
    for i in range(8):
        x, y, z = reference[sign*i]
        e = DELTA if i else 0
        out.append(tuple(Box(w-e, w+e) for w in (x, sign*y, z)))
    return out


def tips(X):
    # T is the southern choice. R is the other common tip.
    _, A, U, _, _, _, V, H = X
    c = dot(U, V)
    assert Q('.53') < c.lo and c.hi < Q('.54')
    assert dot(A, V).hi < Q('.02') and dot(H, U).hi < Q('.02')
    k = (2+2*c).reciprocal()
    base = mul(plus(U, V), k)
    shift = mul(cross(U, V), ((1-k)*(1-c*c).reciprocal()).sqrt())
    T, R = plus(base, shift), minus(base, shift)
    assert T[2].hi < Q('-.99') and R[0].lo > Q('.95')
    assert dot(U, cross(V, T)).lo > Q('.6')
    for a, b in product((Q('-.045'), Q('.04')), (Q('-.04'), Q('.04'))):
        d = (a, b, 1)
        for S in (cross(U, R), cross(R, V)):
            assert dot(S, d).hi < Q('-.40')
        for S, L in [(cross(U, T), cross(A, U)), (cross(T, V), cross(V, H))]:
            assert dot(minus(S, L), d).lo > Q('.017')
    return T


REDUCED = band()[:8]+[(0, 2, 8), (0, 8, 6)]
FAN = [(0, 2, 8), (0, 8, 9), (0, 9, 10), (0, 10, 6)]


def projection(Y):
    def area(i, j, k):
        return cross(minus(Y[j], Y[i]), minus(Y[k], Y[i]))[2]

    assert all(area(*f).lo > Q('.01') for f in REDUCED)
    for f, g in combinations(REDUCED, 2):
        common = set(f) & set(g)
        assert any(common <= {i, j} and
                   all(area(i, j, z).hi < Q('-.001') for z in b if z not in common)
                   for a, b in ((f, g), (g, f))
                   for i, j in zip(a, a[1:]+a[:1], strict=True)), (f, g)


def separator(Y, common, seed):
    # Project the seed off the affine span directions of the common
    # feature. For a triangle choose the sign of its normal instead.
    i, *rest = sorted(common)
    if not rest:
        return seed
    u = minus(Y[rest[0]], Y[i])
    if len(rest) == 1:
        return minus(seed, mul(u, dot(seed, u)))  # exactly unit edge
    h = cross(u, minus(Y[rest[1]], Y[i]))
    return h if dot(h, seed).lo > 0 else mul(h, -1)


def opening(Y, first):
    # Indices of the limiting positions. P tends to A or T.
    ids = list(range(8))+[1 if first else 8, 2, 8]
    U, V, T = Y[2], Y[6], Y[8]
    p = cross(U, Y[ids[8]])
    w = p if first else mul(p, -1)
    vt = cross(V, T)
    q = mul(vt, -dot(T, w)*dot(U, vt).reciprocal())
    velocity = [(0, 0, 0)]*8+[p, w, q]
    # Seeds indexed by sorted limiting common feature. Two vertex
    # cases at U need different normals depending on the old face.
    seeds = {(1, 2): (3, -10, 0), (0, 1): (5, 2, -10),
             (0, 2): (1, -10, -8), (0, 8): (0, -1, 0),
             (0, 1, 2): (1, -1, 0), (0, 2, 8): (1, -1, 0)}
    counts = [0, 0, 0]
    for i, f in enumerate(FAN):
        for g in REDUCED[:8]+FAN[:i]:
            common = {ids[a] for a in f} & {ids[b] for b in g}
            if len(common) == len(set(f) & set(g)):
                continue  # already strict by projected separation
            key = tuple(sorted(common))
            if key == (2,):
                if g == REDUCED[1]:
                    seed = (1, -8, -2)
                else:
                    assert g == REDUCED[2]
                    seed = (10, -10, 9) if first and i == 1 else (635, -1000, -46)
            else:
                seed = seeds[key]
            h = separator(Y, common, seed)
            counts[len(common)-1] += 1
            for a, b in product(f, g):
                if ids[a] in common and ids[b] in common:
                    if a == b or ids[a] != ids[b]:
                        continue
                    gap = minus(velocity[a], velocity[b])
                else:
                    gap = minus(Y[ids[a]], Y[ids[b]])
                assert dot(h, gap).lo > Q('.001'), (i, g, key, a, b, seed)
    print('UP' if first else 'PW', 'split point / edge / triangle pairs', counts)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    for orientation in (1, -1):
        X = points(orientation)
        Y = X+[tips(X)]
        projection(Y)
        print('side', orientation, 'tip bounds and 45 projected face pairs pass')
        for first in (True, False):
            opening(Y, first)
