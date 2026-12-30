"""Two directed edge representatives, via the Gram matrices of raw normals."""

from itertools import product
from sympy import Matrix as V, Rational as F, expand, sqrt, eye, radsimp


def sq(v):
    return expand(v.dot(v))


def pos(x):
    # Exact rational lower enclosure on the radicals used below.
    from math import isqrt

    x = expand(x)
    r = x
    lo = 0
    for m in (2, 3, 5, 10):
        c = x.coeff(sqrt(m))
        assert c.is_Rational
        r -= c * sqrt(m)
        lo += c * F(isqrt(m * 10**16) + int(bool(c < 0)), 10**8)
    assert r.is_Rational
    assert r + lo > 0, (x, r + lo)


def main():
    phi = (1 + sqrt(5)) / 2
    a = V([0, 1, phi]) / 2
    b = V([1, phi, 0]) / 2
    c = V([phi, 0, 1]) / 2
    solid = []
    for i, j in product((-1, 1), repeat=2):
        z = [0, i, j * phi]
        solid.extend(V(z[k:] + z[:k]) / 2 for k in range(3))
    s = (1 + phi + sqrt(2)) / 3
    x, y, z = (r - V([s] * 3) / 2 for r in (a, b, c))
    R = V.hstack(x, y, z)
    assert (R.T * R).applyfunc(expand) == eye(3) / 2
    raw = [
        V([phi - 1, 0, phi]) / 2,
        V([0, phi, phi - 1]) / 2,
        V([1 - phi, 0, phi]) / 2,
        V([-1, 1, 1]) / 2,
    ]
    for m in raw:
        support = [expand(m.dot(a - v)) for v in solid]
        assert support.count(0) == 3
        for val in support:
            if val:
                pos(val)
    raw.extend([(x - y + z) / sqrt(2), (x + y - z) / sqrt(2), (x - y - z) / sqrt(2)])
    axis = V([-1, F(1, 4), 1])
    for m in raw:
        assert sq(m) == F(3, 4)
        pos(m.dot(axis))
        pos(25 * m.dot(axis) ** 2 - 4 * sq(axis) * sq(m))
    gram = None
    for i, w in enumerate([b, c]):
        e = w - a
        assert sq(e) == 1
        pos(-e.dot(axis))
        N = V.hstack(raw[i], raw[4 + i], raw[5 - i])
        G = (N.T * N).applyfunc(expand)
        assert gram is None or G == gram
        gram = G
        t = (-N.T * e).applyfunc(expand)
        assert t == V([F(1, 2), sqrt(2) / 2, 0])
    # D=N G^-1 has N^T D=I. Inspect the exact slack on each dual ray.
    H = G.inv().applyfunc(lambda v: radsimp(v).expand())
    q = (H * t).applyfunc(expand)
    assert (G * H).applyfunc(expand) == eye(3)
    slack = [expand(4 * q[i] ** 2 - H[i, i]) for i in range(3)]
    for x in q:
        pos(x)
    for x in slack:
        if x:
            pos(x)
    # Project to e-perp. A positive kernel puts 0 inside the triangle.
    K = (G - t * t.T).applyfunc(expand)
    assert (K * q).applyfunc(expand) == V([0, 0, 0])
    ds = []
    for i, j in [(0, 1), (1, 2), (2, 0)]:
        h = K[i, i] + K[j, j] - 2 * K[i, j]
        area2 = K[i, i] * K[j, j] - K[i, j] ** 2
        pos(h)
        gap = expand(12 * area2 - h)
        if gap:
            pos(gap)
        ds.append(radsimp(area2 / h).expand())
    print("Two orientations, common off-diagonal Gram entries", G[0, 1], G[0, 2], G[1, 2])
    print("4 q_i^2 - H_ii", slack)
    print("Squared projected edge distances before normalization", ds)
    k = F(463, 10000)
    m = F(49, 1000)
    assert 16 * F(1, 50) ** 2 < 3 * k * k and k / (1 - k) < m
    assert F(17, 10) * m < F(1, 10)
    assert F(13, 5) * m < F(8, 25) * F(2, 5)
    pos((1 - F(8, 25) ** 2) / 4 - (F(196, 1000) + sqrt(3) * F(4, 25)) ** 2)
    assert (F(196, 1000) - F(1, 25)) / (1 + F(1, 25)) == F(3, 20)
    assert 35 - 6 - 12 > 0 and (35 - 6 - 12) ** 2 > 4 * 6 * 12
    print("Mouth estimates pass at 1/50 and 1/12")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
