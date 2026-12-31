"""Exact identities for uniform244.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from check import cross, dot, sub, vsum
from tetra244 import row

# Vectors scaled by sqrt(2), cross products by 2.
O = (0, 0, 0)
B, C, E = (1, 0, 1), (1, 1, 0), (0, 1, 1)
K = cross(B, C)


def mul(s, v):
    return tuple(s * x for x in v)


def triple(a, b, c):
    return dot(cross(a, b), c)


def intersection():
    for v, w in product((B, C, E), repeat=2):
        assert dot(v, w) == 1 + (v == w)
    assert dot(K, E) == 2 and dot(K, K) == 3
    a, g, z = (sub(v, B) for v in (O, C, E))
    # Solve q + r a + 2 g = t g + h z in the limiting cone.
    rhs = mul(-2, vsum((K, g)))
    det = triple(a, g, z)
    assert det and triple(rhs, g, z) == det
    assert triple(a, rhs, z) == -det and triple(a, g, rhs) == -3 * det
    assert dot(cross(z, g), K) == -1  # N.k = -1/4
    assert dot(K, a) == dot(K, g) == 0 and dot(K, z) == 2


def axial():
    # Identity in l of degree <= 4 and affine in w and x.
    for l, w, x in product(range(1, 6), (0, 1), (0, 1)):
        u = x + F(1 - w, 2)
        f9 = 4 * l**4 - 2 * l**2 + 3 * l + 4
        m = F(2 * (2 * l**2 + 1), 3)
        assert row(-l, u, w, -1) == 9 * l * (w + m * x) - f9
        assert f9 - 9 * l * F(7, 8) == (2 * l**2 - 1) ** 2 + 2 * l**2 - F(39, 8) * l + 3
    assert F(39, 8) ** 2 < 24
    assert 1 < 2 * (2 * F(64, 100) ** 2 + 1) / 3 and F(2 * (2 + 1), 3) == 2
    xb = (F(7, 8) - F(1, 3)) / (2 + F(2, 3))
    xc = (1 - F(7, 8)) / 3
    assert xb == F(13, 64) and xc == F(1, 24)
    return xc / xb


def tip():
    a, g, z = (sub(v, C) for v in (O, B, E))
    # Inward normals of Bce, Cec at the two ends of ce.
    nb, nc = cross(C, E), cross(sub(E, B), sub(C, B))
    for i, j in ((C, E), (E, C)):
        toward_b, toward_c, other = (sub(v, i) for v in (O, B, j))
        assert [dot(nb, v) for v in (toward_b, toward_c, other)] == [0, 2, 0]
        assert [dot(nc, v) for v in (toward_b, toward_c, other)] == [2, 0, 0]
        # Twice the product toward B minus the product toward the other tip.
        assert [
            dot(sub(mul(2, toward_b), other), v) for v in (toward_b, toward_c, other)
        ] == [3, 1, 0]
    for u, w in product((0, 1), repeat=2):
        d = sub(vsum((mul(u, B), mul(w, E))), C)
        n = cross(d, C)
        assert dot(K, n) == 3 * u + w and dot(g, n) == -2 * w
        h, e = F(dot(a, d), 2), F(dot(E, d), 2)
        assert 2 * h == 2 - u - w and 2 * e == u - 1 + 2 * w
        assert 3 * h - 2 * e == 4 - F(5 * u + 7 * w, 2)
    # On u >= w >= 0 the numerator 4w <= 3u+w on both rays.
    for u, w in ((1, 0), (1, 1)):
        assert 0 <= 4 * w <= 3 * u + w
    for alpha, gamma, zeta in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):
        v = vsum((mul(alpha, a), mul(gamma, g), mul(zeta, z)))
        h = F(dot(a, v), 2)
        assert dot(K, v) == 2 * zeta
        assert 2 * h + zeta - dot(z, v) == alpha
        assert dot(g, v) == 4 * h - 3 * alpha - zeta
    lower = F(2, 3)
    cost = max(2 - lower, 4 - 5 * lower / 2)
    assert cost == F(7, 3)
    return F(1, 2) / cost


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    intersection()
    upper, lower = axial(), tip()
    assert lower == F(3, 14) and upper == F(8, 39) and lower - upper == F(5, 546)
    print("244 crossing and shared-tip identities pass")
    print(f"BC requires beta/chi < {upper}, tip requires >= {lower}")
