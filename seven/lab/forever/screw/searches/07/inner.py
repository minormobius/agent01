"""Exact checks for inner.md. Run with python3 -BS, no external packages."""
from fractions import Fraction as Q
from itertools import combinations, product

from fourchain import (POINTS, SCALE, SHIFT, RADIUS, band, cross, dot,
                       edges, inverse_bound, minus, plus, strip)

# The new rim, 19..26. Same scale as POINTS. The six dual rows below
# are instead divided by 10^10, with comparisons first, then bars.
EXTRA = (
    (-261297704657369, -521214427974943, -13796525191464),
    (-401280028242791, -433147205260621, -518010349279646),
    (-1290496855454151, 66750510139027, -284672279632579),
    (-184566394781610, -432930884559926, 628133588809408),
    (514038769308382, 91084714945907, 140939093580514),
    (533686303177465, -785404393994102, -559877186945440),
    (-1012228618495615, -91318715866200, -1232079746401813),
    (-1089373813824643, -713391613806722, 307719304179272),
)

WEIGHTS = (
    (
        8258899132, 2000000, 73766079, 2000000, 2000000, 2046303939,
        2000000, 2317959500, 18296439, 2000000, 2000000, 2000000,
        18296439, 2317959499, 2000000, 2046303939, 2000000, 2000000,
        73766079, 2000000, 8258899133, 3549663003, 4683539324, -323414979,
        -2901158916, -4077264084, 392811352, -4077264085, -2901158916, -323414979,
        4683539324, 3549663003,
    ),
    (
        400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
        2000000, 63590829, 15980310, 10715546978, 2000000, 10715546978,
        15980310, 63590828, 2000000, 102133349, 2000000, 2000000,
        2000000, 2000000, 400718379, 171697219, 228305331, -15632068,
        -138758953, -222335353, 67824777, -222335352, -138758952, -15632068,
        228305330, 171697218,
    ),
    (
        400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
        240628359, 2000000, 29947168, 2000000, 2000000, 9886949006,
        8026813, 2152220348, 2000000, 1875259468, 2000000, 2000000,
        67452234, 2000000, 7567551172, 171697219, 228305331, -15632068,
        -138758953, -252025392, 333216816, -3722613292, -2658128164, -296336817,
        4291576218, 3252475928,
    ),
    (
        7567551174, 2000000, 67452234, 2000000, 2000000, 1875259469,
        2000000, 2152220348, 8026814, 9886949004, 2000000, 2000000,
        29947168, 2000000, 240628361, 102133349, 2000000, 2000000,
        2000000, 2000000, 400718379, 3252475929, 4291576219, -296336817,
        -2658128165, -3722613293, 333216817, -252025390, -138758952, -15632068,
        228305330, 171697218,
    ),
    (
        400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
        2000000, 63590829, 15980310, 17724792098, 2000000, 3706301857,
        15980310, 63590828, 2000000, 102133349, 2000000, 2000000,
        2000000, 2000000, 400718379, 171697219, 228305331, -15632068,
        -138758953, -222335353, 67824777, -222335352, -138758952, -15632068,
        228305330, 171697218,
    ),
    (
        400718381, 2000000, 2000000, 2000000, 2000000, 102133349,
        2000000, 63590829, 15980310, 3706301858, 2000000, 17724792100,
        15980310, 63590828, 2000000, 102133349, 2000000, 2000000,
        2000000, 2000000, 400718379, 171697219, 228305331, -15632068,
        -138758953, -222335353, 67824777, -222335352, -138758952, -15632068,
        228305330, 171697218,
    ),
)

POINT = POINTS + EXTRA
R = Q('1e-7')
DELTA = Q('1e-7')


def pos(i):
    k, j = divmod(i, 27)
    return plus(POINT[j], tuple(k*x for x in SHIFT))


def inside():
    faces = []
    for j in range(4):
        v = 2*j
        faces.extend([(v, (v+2) % 8, 19+j), (v, 19+j, 23+j),
                      (v, 23+j, 19+(j-1) % 4)])
    return faces


def links():
    for v in (*range(8), *range(19, 27)):
        arcs = [(f[(j+1) % 3], f[(j+2) % 3]) for f in band()+inside()
                for j in range(3) if f[j] == v]
        link = dict(arcs)
        assert len(arcs) == len(link) == len(set(link.values()))
        if v < 8:
            assert len(arcs) == 7
            start = min(link)
        else:
            assert len(arcs) == (3 if v < 23 else 2)
            start, = set(link)-set(link.values())
        x = start
        for _ in arcs:
            x = link.pop(x)
        assert not link and (x == start) == (v < 8)


def correction():
    new = sorted(set(edges(inside()))-set(edges(band())))
    assert len(new) == 20
    mat = []
    for a, b in new:
        d = minus(pos(a), pos(b))
        assert abs(dot(d, d)-SCALE**2)*10**13 < 2*SCALE**2
        assert sum(map(abs, d)) < 2*SCALE
        mat.append([Q(((v == a)-(v == b))*x, SCALE)
                    for v in range(19, 27) for x in d])
    L = inverse_bound(mat)
    print('new bars', len(mat), 'right inverse norm <=', -(-L//1))
    assert L*(Q('1e-13')+2*RADIUS+6*R**2) < R


def separates(f, g):
    if len(set(f) & set(g)) == 2:
        a, b = set(f) ^ set(g)
        return max(map(abs, minus(pos(a), pos(b)))) > 2*R*SCALE
    diffs = [minus(pos(i), pos(j)) for i in f for j in g if i != j]
    # Sum supporting rays to get a strict separator. Only the final
    # dot products matter, no completeness of this search is needed.
    normal = (0, 0, 0)
    for u, v in combinations(diffs, 2):
        r = cross(u, v)
        values = [dot(r, w) for w in diffs]
        if min(values) >= 0:
            normal = plus(normal, r)
        elif max(values) <= 0:
            normal = minus(normal, r)
    margin = 2*R*SCALE*sum(map(abs, normal))
    return min(dot(normal, w) for w in diffs) > margin


def embedded():
    old = band()+[tuple(i if i < 19 else i+8 for i in f) for f in strip()]
    new = inside()
    for f in old+new:
        for i in f:
            assert -1+R < Q(pos(i)[1], SCALE) < 4-R
    assert SHIFT[1] > 4*SCALE
    pairs = list(combinations(new, 2))
    pairs.extend(product(new, old))
    for step in (-27, 27):
        pairs.extend((f, tuple(j+step for j in g)) for f in new for g in old+new)
    for f, g in pairs:
        assert separates(f, g), (f, g)
    print('extension checks', len(pairs), 'pairs including adjacent periods')


def rotate():
    t = Q('.505819933')
    c, s = (1-t*t)/(1+t*t), 2*t/(1+t*t)
    assert c*c+s*s == 1
    Y = []
    for row in POINTS[:8]:
        x, y, z = minus(row, POINTS[0])
        Y.append(((c*x-s*y)/SCALE, (s*x+c*y)/SCALE, Q(z, SCALE)))
    return Y


def dual(Y):
    centers = range(-3, 4)

    def row(data):
        return [x for j in centers for x in data.get(j, (0, 0, 0))]

    normals = []
    for f in band()[:8]:
        a, b, c = (Y[i] for i in f)
        u, v = minus(b, a), minus(c, a)
        assert max(dot(u, u), dot(v, v)) < Q('1.001')**2
        normals.append(cross(u, v))
    rows = []
    for j in centers:
        block = [normals[i % 8] for i in range(j-2, j+1)]
        assert inverse_bound(block) < Q('5.5')
        rows.extend(row({j: n}) for n in block)
    for i, j in combinations(centers, 2):
        if j-i <= 2:
            rows.append(row({i: minus(Y[i], Y[j]), j: minus(Y[j], Y[i])}))
    assert len(rows) == 32
    targets = ((1, 0, 45), (-1, 0, 40), (0, 1, 40), (0, -1, 40),
               (-1, -1, 40), (-1, 1, 40))
    for weights, (x, y, z) in zip(WEIGHTS, targets, strict=True):
        w = [Q(k, 10**10) for k in weights]
        assert min(w[:21]) >= Q('.00019') and sum(map(abs, w)) < 6
        target = row({0: (x, y, Q(z, 1000))})
        result = [dot(w, col) for col in zip(*rows, strict=True)]
        assert sum(map(abs, minus(result, target))) < Q('1e-7')
    assert Q('5.5')/(1-Q('5.5')*30*DELTA) < 6
    assert Q('.00019')/6 > Q('1e-7')+6*30*DELTA
    print('six strict bounds from 21 comparisons and 11 bars on a lifted path')


def side(Y, sign):
    def orient(j):
        x, y, z = Y[sign*j]
        return x, sign*y, z

    A, U, B, C = map(orient, range(1, 5))
    m = minus(A, tuple(x/2 for x in U))
    n = cross(U, m)
    slack = 100*DELTA
    for a, b in product((Q('-.045'), Q('.04')), (Q('-.04'), Q('.04'))):
        d = (a, b, 1)
        assert dot(m, d) > Q('.68')+slack
        assert dot(n, d) > Q('-.068')+slack
        ux, uy = U[0]-a*U[2], U[1]-b*U[2]
        assert ux > uy+slack and uy > slack and A[0]-a*A[2] > slack

    # Radial sector blocked at U.
    for other, floor in [(B, '.86'), (C, '.61')]:
        assert dot(U, minus(U, other)) > Q(floor)+slack
    L, K = minus(B, U), minus(C, U)
    assert dot(m, L) > slack and dot(n, L) < -slack
    assert dot(m, K) < Q('-.68')-slack and -Q('.053')+slack < dot(n, K) < -slack
    assert Q('.053')/Q('.68') < Q(40, 399)
    assert Q('.068') < 2*Q('.68')/16

    # (1+t^2) P = U-A - 2nt + A t^2. Enclose the terms separately.
    def upper(v):
        linear = -2*dot(v, n)
        return (dot(v, minus(U, A)) + max(-linear/16, linear/20)
                + max(0, dot(v, A))/256 + slack)
    assert upper((1, 1, 0)) < Q('-.05')*257/256
    for h in (-1, 1):
        assert max(upper((h, 0, 0)), upper((0, h, 0))) < Q('.115')
    assert upper((0, 0, 1)) < 0
    assert 2*Q('.115')**2 < Q('.17')**2 < 1-Q('.98')**2
    assert -Q('.05')+Q('.04') < 0


def piercing(Y):
    def det(a, b, c):
        return dot(cross(a, b), c)

    assert Q('.50')-Q('.17') > Q('.30')
    assert Q('.50')+Q('.17') < Q('.70')*Q('.98')
    assert 1-Q('.70')**2 > Q('.714')**2
    assert Q('.045')**2+Q('.04')**2 < Q('.061')**2
    assert (Q('.714')-Q('.70')*Q('.061'))**2 > 2*(Q('.44')+Q('.70')*Q('.045'))**2
    a, b, c = Y[3:6]
    assert all(abs(x) < 1-DELTA for v in (a, b, c) for x in v)
    D = det(a, b, c)
    assert D > 100*DELTA
    for w in product((-1, Q('-.44')), (-1, 1), (Q('-.70'), Q('-.30'))):
        cramer = det(w, b, c), det(a, w, c), det(a, b, w)
        assert min(cramer) > 100*DELTA
        assert sum(cramer)-D > 100*DELTA
    print('both link sectors and all eight box corners force piercing of 345')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    links()
    correction()
    embedded()
    points = rotate()
    dual(points)
    for orientation in (1, -1):
        side(points, orientation)
    piercing(points)
