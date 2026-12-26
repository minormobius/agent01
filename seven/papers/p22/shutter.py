"""Five faces that exclude every direction for a new triangle on edge 536--329."""

from math import isqrt

from fourth import cross
from verify22 import dot, norm2, sub

sites = (536, 329, 121, 328, 200, 535, 201, 537, 538)
faces = (
    (121, 328, 536),
    (200, 535, 328),
    (201, 537, 538),
    (201, 329, 537),
    (121, 329, 201),
)
order = ((0, 2), (2, 1), (0, 1), (2, 4), (4, 3), (2, 3), (4, 5), (5, 6), (6, 0))


def lock(C, T, R, sample, evaluate):
    assert all(any(set(f) == set(g) for g in T) for f in faces)
    # Midpoint approximation on the 10^-15 grid. Homogeneous point
    # coordinates have a further denominator 20 for convex combinations.
    G = 10**15
    S = 20 * G

    def test(k, m):
        H = sample(k, m)
        den = R * m ** (len(H) - 1)
        a, b, w, l, j, r, h, f, g = (
            [x * G // den for x in evaluate(C[i], H)] for i in sites
        )
        d = [20 * x for x in sub(b, a)]

        def combo(*args):
            return [sum(v * p[i] for v, p in args) - 20 * a[i] for i in range(3)]

        pts = [
            combo((20, w)),
            combo((10, a), (10, l)),
            combo((15, j), (5, l)),
            combo((20, r)),
            combo((5, h), (14, f), (1, g)),
            combo((10, h), (10, f)),
            combo((10, h), (10, b)),
        ]
        # Arbitrary unit refit up to 0.0001, path error below 0.000001,
        # rounding, and displacement from the midpoint.
        e = 102 * S // 10**6 + 17 * S // (100 * m)
        if 100 * e >= S:
            return False
        # Norms of the grid vectors used in product expansions.
        if max(map(norm2, [d, *pts])) * 1000**2 > 1001**2 * S * S:
            return False
        for p in pts[1:]:
            z = dot(d, p)
            t = min(z, S * S - z) - 5 * S * e
            if t <= 0 or 3 * t * t <= (isqrt(norm2(cross(d, p))) + 1 + 5 * S * e) ** 2:
                return False
        return all(dot(d, cross(pts[i], pts[j])) > 7 * S * S * e for i, j in order)

    def split(k, m):
        if test(k, m):
            return m
        assert m < 8192, (k, m)
        return max(split(2 * k - 1, 2 * m), split(2 * k + 1, 2 * m))

    return split(0, 1)
