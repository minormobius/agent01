"""Eight one-face deletions in eight.md, certified with rational intervals."""
from fractions import Fraction as Q
from itertools import combinations, product

from eight import REFERENCE, RADIUS, common, det
from fourchain import RADIUS as OLD_RADIUS, cross, dot, edges, inverse_bound, minus, plus
from inner import rotate
from shut import Box, box, mul
from twostars import spoke

# U O A B C D S Z P are 0..8. BDC has the opposite order on BC to UBC.
FACES = [(0, 1, 2), (0, 2, 3), (0, 3, 4), (3, 5, 4),
         (0, 4, 6), (0, 6, 7), (0, 7, 8), (0, 8, 1)]
NAMES = ('UOA', 'UAB', 'UBC', 'BDC', 'UCS', 'USZ', 'UZP', 'UPO')

# Tangents of half the rotations taking B to S about UC, A to P about UO,
# and the sign of (S x P) dot Z. The first three rows also need velocities.
ROTATIONS = (
    ('-37.391023', '-.71716578', 1),
    ('-39.305073', '-.76189897', -1),
    ('162.137817', '-1.08226744', 1),
    ('-148.194278', '-.99109171', -1),
)
VELOCITIES = (
    (
        (-235325, -132957, 73771), (-198028, -170196, 87355),
        (320138, -76807, 39233), (64024, -871256, 551710),
        (62612, -1000000, 626027), (1000000, -871256, 718185),
        (-226405, -124395, 68622), (-230520, -134914, 61423),
        (-197455, -156396, 14578),
    ),
    (
        (-272563, -116034, 97333), (-272563, -116034, 97333),
        (-272563, -116034, 97333), (49081, -1000000, 613895),
        (49081, -1000000, 613895), (1000000, -1000000, 631966),
        (-209587, -133542, 110626), (-237937, -81398, 144981),
        (-272563, -116034, 97333),
    ),
    (
        (-999028, -202689, 503868), (-992852, -175979, 534856),
        (-793690, -436500, 495792), (-892013, -1000000, 692535),
        (-604271, -1000000, 698003), (-113127, -1000000, 707336),
        (-748652, -131016, 467248), (-888902, -250241, 278586),
        (-1000000, -194385, 544389),
    ),
)


def old():
    # Use the exact fourchain solution in its original small box.
    Y = rotate()
    err = 8*OLD_RADIUS
    X = [(box(0),)*3]
    for i, listed in zip((0, 1, 3, 4, 5), REFERENCE, strict=True):
        v = minus(Y[i], Y[2])
        assert all(abs(x-Q(y, 10**6))+err < RADIUS for x, y in zip(v, listed, strict=True))
        X.append(tuple(Box(x-err, x+err) for x in v))
    return X


def turn(axis, v, t):
    t = Q(t)
    return mul(plus(plus(v, mul(minus(axis, v), t*t)),
                    mul(cross(axis, v), 2*t)), 1/(1+t*t))


def patch(omit):
    X = old()
    _, o, a, b, c, _ = X
    if omit < 4:
        t, u, sign = ROTATIONS[omit]
        s, p = turn(c, b, t), turn(o, a, u)
        z = common(s, p)[int(sign > 0)]
        X.extend((s, z, p))
    else:
        # Choose S,Z,P along a chain starting from either end of the gap.
        k = omit-4
        rays = [c, None, None, None, o]
        slopes = ('.625', '.661', '.698')
        for i in [*range(k), *reversed(range(k, 3))]:
            neighbor = rays[i if i < k else i+2]
            sign = 1 if (5, 4, 5, 1)[k] & (1 << i) else -1
            rays[1+i] = spoke(neighbor, slopes[i], sign)
        X.extend(rays[1:4])
    faces = [f for i, f in enumerate(FACES) if i != omit]
    if omit == 2:
        # The exterior face has no common edge with the remaining fan.
        faces[2] = faces[2][::-1]
    return X, faces


def size(x):
    return max(abs(x.lo), abs(x.hi))


def middle(x):
    return (x.lo+x.hi)/2


def motion(X, faces, omit):
    if omit >= 3:
        v = (-865882, -357070, 350357) if omit == 3 else (0, 0, 1)
        return [tuple(map(box, v))]*9
    # Bound a right inverse of the exact derivative at the true points.
    mat = []
    for a, b in edges(faces):
        r = minus(X[a], X[b])
        mat.append([x*((j == a)-(j == b)) for j in range(9) for x in r])
    L = inverse_bound([[middle(x) for x in r] for r in mat])
    delta = max(sum((x.hi-x.lo)/2 for x in r) for r in mat)
    assert L*delta < Q('.01')
    trial = [tuple(Q(t, 10**6) for t in v) for v in VELOCITIES[omit]]
    residual = max(size(dot(r, sum(trial, ()))) for r in mat)
    err = L*residual/(1-L*delta)
    print('rows', len(mat), 'L <=', -(-L//1), 'correction <', int(err*10**6)+1, 'times 1e-6')
    return [tuple(Box(t-err, t+err) for t in v) for v in trial]


def apart(X, f, g):
    # Search with integer midpoints. Certify on the entire interval.
    diffs = [minus(X[i], X[j]) for i, j in product(f, g)]
    approximate = [tuple(round(middle(x)*10**10) for x in v) for v in diffs]
    h = (0, 0, 0)
    for a, b in combinations(approximate, 2):
        n = cross(a, b)
        values = [dot(n, v) for v in approximate]
        if min(values) >= 0:
            h = plus(h, n)
        elif max(values) <= 0:
            h = minus(h, n)
    return all(dot(h, v).lo > 0 for v in diffs)


def check(omit):
    X, faces = patch(omit)
    V = motion(X, faces, omit)

    def area(i, j, k, v):
        return det(minus(X[j], X[i]), minus(X[k], X[i]), v)

    for f in faces:
        for i in f:
            assert area(*f, V[i]).lo > 0, (omit, f, i)
    for f, g in combinations(faces, 2):
        common_vertices = set(f) & set(g)
        if not common_vertices:
            assert apart(X, f, g), (omit, f, g)
        elif len(common_vertices) == 1:
            u, = common_vertices
            assert any(u in (i, j) and
                       all(area(i, j, z, V[u]).hi < 0 for z in b if z != u)
                       for a, b in ((f, g), (g, f))
                       for i, j in zip(a, a[1:]+a[:1], strict=True)), (omit, f, g)
        else:
            assert any((j, i) in zip(g, g[1:]+g[:1])
                       for i, j in zip(f, f[1:]+f[:1]))
    print('omit', NAMES[omit], 'all corner signs and 21 face pairs pass')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    for omitted in range(8):
        check(omitted)
