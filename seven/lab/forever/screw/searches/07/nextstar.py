"""Interval verification of the two linear combinations in nextstar.md."""
from fractions import Fraction as Q
from itertools import combinations

from fourchain import band, cross, dot, minus, plus
from shut import box, mul, points, tips

# Divide by 10^9. First 21 coefficients on normal comparisons in
# inner.py order, last 11 on bar equations in lexicographic order.
WEIGHTS = (
    (
        400718381, 2000000, 2000000, 2000000, 107341634, 188278605,
        2000000, 202231213, 2000000, 102652775, 334432906, 134835786,
        650402764, 2000000, 2000000, 2000000, 278542710, 2000000,
        2000000, 2000000, 400718379, 171697219, 228305331, -45946482,
        -78130125, -136565345, -73400826, 171790622, -350594908,
        -662658413, 228305330, 171697218,
    ),
    (
        400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
        2000000, 108862849, 2000000, 2000000, 2000000, 318209237,
        793960606, 596927336, 548954373, 2000000, 2000000, 47581809,
        9986175, 2000000, 1275181724, 171697219, 228305331, -15632068,
        -138758953, -200805683, 24765437, 85182553, 32692107,
        -971456832, 724086598, 547599395,
    ),
)
J = range(-3, 4)


def row(entries):
    return [x for j in J for x in entries.get(j, (0, 0, 0))]


def old(X):
    normals = []
    for f in band()[:8]:
        a, b, c = (X[i] for i in f)
        normals.append(cross(minus(b, a), minus(c, a)))
    rows = [row({j: normals[i % 8]}) for j in J for i in range(j-2, j+1)]
    rows += [row({i: minus(X[i], X[j]), j: minus(X[j], X[i])})
             for i, j in combinations(J, 2) if j-i <= 2]
    assert len(rows) == 32
    return rows


def check(X):
    O, A, U, B, C = X[:5]
    T = tips(X)
    assert dot(B, B).lo > Q('.25')
    a, b = minus(O, U), minus(C, U)
    c = dot(a, b)
    assert Q('.61') < c.lo and c.hi < Q('.62')
    t = (2+2*c).reciprocal()
    base = plus(U, mul(plus(a, b), t))
    offset = mul(cross(a, b), ((1-t)*(1-c*c).reciprocal()).sqrt())
    rows = old(X)
    for sign, weights in zip((-1, 1), WEIGHTS, strict=True):
        S = plus(base, mul(offset, sign))
        for other in (O, A, B, T):
            delta = minus(S, other)
            assert dot(delta, delta).lo > Q('.30')
        su = minus(S, U)
        n = cross(b, su) if sign == -1 else cross(su, a)
        coeff = [Q(w, 10**9) for w in weights]
        assert min(coeff[:21]) >= Q('.002')
        total = list(map(box, row({2: n})))
        for w, r in zip(coeff, rows, strict=True):
            total = plus(total, mul(r, w))
        residual = sum(max(abs(x.lo), abs(x.hi)) for x in total)
        assert residual < Q('1e-4') < Q('.002')/6
        print('tip', sign, 'face', 'UCS' if sign == -1 else 'USZ',
              'absolute row error <', 1+int(residual*10**6), 'times 1e-6')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    for orientation in (1, -1):
        print('orientation', orientation)
        check(points(orientation))
