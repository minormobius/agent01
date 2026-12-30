"""Rational checks for twostars.md. Python 3.10+, no external packages."""
from fractions import Fraction as Q
from itertools import combinations, product

from fourchain import cross, dot, minus, plus
from nextstar import old, row
from shut import FAN, REDUCED, box, mul, points, separator, tips

# Same row order as nextstar.py. Divide by 10^9.
WEIGHTS = (
    400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
    2000000, 108862849, 2000000, 2000000, 2000000, 318209237,
    198271276, 2838138984, 2394363971, 663862369, 2000000, 2000000,
    25327370, 2000000, 2954998751, 171697219, 228305331, -15632068,
    -138758953, -200805683, 24765437, 85182553, 32692107,
    -1022715912, 1676467074, 1269695848,
)
# O=0, A=1, U=2, B=3, C=4. New vertices P,W,Q,S,Z are 8..12.
ADDED = [(2, 4, 11), (2, 11, 12), (2, 12, 8)]


def det(a, b, c):
    return dot(cross(a, b), c)


def comparison(X, T):
    O, A, U, B, C = X[:5]
    o, a, b, c, t = [minus(x, U) for x in (O, A, B, C, T)]
    assert Q('.25') < dot(B, B).lo and dot(B, B).hi < Q('.30')
    assert dot(a, c).hi < 0
    diff = minus(t, c)
    assert dot(diff, diff).hi < Q('.15')**2
    for x, y in product((Q('-.045'), Q('.04')), (Q('-.04'), Q('.04'))):
        assert dot(o, (x, y, 1)).lo > Q('.49')

    # Cramer's rule, taking o as the third column.
    n, m = cross(o, a), cross(a, b)
    inverse = det(n, m, o).reciprocal()
    for target in (plus(c, mul(a, Q('.38'))), plus(t, mul(a, Q('.5')))):
        ratios = [det(target, m, o), det(n, target, o), det(n, m, target)]
        assert min((r*inverse).lo for r in ratios) > Q('.0004')

    coeff = [Q(w, 10**9) for w in WEIGHTS]
    assert min(coeff[:21]) >= Q('.002')
    total = list(map(box, row({2: c})))
    for w, r in zip(coeff, old(X), strict=True):
        total = plus(total, mul(r, w))
    residual = sum(max(abs(x.lo), abs(x.hi)) for x in total)
    assert residual < Q('1e-4') < Q('.002')/6
    print('three direction bounds, dual error <', int(residual*10**6)+1, 'times 1e-6')


def fan_constants():
    assert Q('.75')**2-Q('.40')**2 > Q('.63')**2
    assert Q('.15')/Q('.63') < Q('.24')
    assert 1-Q('.15')**2/2-Q('.24')*Q('.65') > Q('.83')
    assert Q('.88') > Q('.38')*Q('1.24')
    assert Q('.38')-Q('.35') == (Q('.5')-Q('.38'))/4
    assert 4*Q('.35')-1 == Q('.40')
    assert 1-4*Q('.35')**2 == Q('.51')
    assert Q('.40') > Q('.51')/4 and Q('.83') > Q('1.24')/2


def spoke(x, slope, sign):
    # A unit spoke with dot product 1/2 against x, pointing in a
    # prescribed horizontal direction (unscaled vector h).
    h = (-1, -Q(slope), 0)
    h = mul(h, box(dot(h, h)).sqrt().reciprocal())
    a, b = dot(x, h), x[2]
    rr = a*a+b*b
    k = sign*(rr-Q('.25')).sqrt()
    length = (a*Q('.5')+k*b)*rr.reciprocal()
    assert length.lo > 0
    return plus(mul(h, length), (0, 0, (b*Q('.5')-k*a)*rr.reciprocal()))


def projected(Y, faces):
    def area(i, j, k):
        return cross(minus(Y[j], Y[i]), minus(Y[k], Y[i]))[2]

    assert all(area(*f).lo > Q('.005') for f in faces)
    for f, g in combinations(faces, 2):
        common = set(f) & set(g)
        assert any(common <= {i, j} and
                   all(area(i, j, z).hi < Q('-.005') for z in b if z not in common)
                   for a, b in ((f, g), (g, f))
                   for i, j in zip(a, a[1:]+a[:1], strict=True)), (f, g)


def deletion(X, T, omit):
    U, B, C = X[2:5]
    # Limit labels for the PW opening of shut.md. Q'(0) is exactly zero.
    ids = list(range(8))+[8, 2, 8]
    p = cross(U, T)
    zero = (0, 0, 0)
    velocity = [zero]*8+[p, mul(p, -1), zero]
    Y = X+[T]
    kept = [f for i, f in enumerate(ADDED) if i != omit]
    if omit == 2:
        ids += [3, 4]
        velocity += [cross(minus(C, U), minus(B, U))]*2
        projected(Y, REDUCED)
    else:
        z = spoke(minus(T, U), '.623', -1)
        s = spoke(z, '.603', 1) if omit == 0 else spoke(minus(C, U), '.603', -1)
        ids += [9, 10]
        Y += [plus(U, s), plus(U, z)]
        # S and Z have no split labels, so no velocity needed.
        projected(Y, REDUCED+[tuple(ids[i] for i in f) for f in kept])

    seeds = {(2,): (648, -1000, -47) if omit == 0 else (635, -1000, -46),
             (2, 8): (649, -1000, -18), (8,): (610, -1000, -16),
             (2, 3): (655, -221, 1000), (2, 3, 4): (364, -1000, 584),
             (3, 4): (-600, -1000, 566), (4,): (8, -1000, -21)}
    count = 0
    for i, g in enumerate(kept):
        for f in REDUCED[:8]+FAN+kept[:i]:
            common = {ids[a] for a in f} & {ids[b] for b in g}
            if len(common) == len(set(f) & set(g)):
                continue
            count += 1
            h = separator(Y, common, seeds[tuple(sorted(common))])
            for a, b in product(f, g):
                if ids[a] in common and ids[b] in common:
                    if a == b or ids[a] != ids[b]:
                        continue
                    gap = minus(velocity[a], velocity[b])
                else:
                    gap = minus(Y[ids[a]], Y[ids[b]])
                assert dot(h, gap).lo > Q('.5'), (omit, f, g, a, b)
    assert count == (5, 5, 12)[omit]
    print('omit', ('UCS', 'USZ', 'UZP')[omit], 'projection and', count,
          'additional split pairs pass')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    fan_constants()
    for sign in (1, -1):
        print('orientation', sign)
        X = points(sign)
        T = tips(X)
        comparison(X, T)
        for omitted in range(3):
            deletion(X, T, omitted)
