"""Finite checks for both334.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import combinations, permutations, product

from check import cross, dot, sub
from motion import add, scale


def orders():
    # Label the two X exits by the other end of their strand.
    for other in permutations("Cx"):
        allowed = []
        for pair in permutations("Cx"):
            a, b, c, d = pair + other
            if not (a == c and b == d):
                allowed.append(pair)
        assert allowed == [other[::-1]]
        assert allowed[0][::-1] not in allowed


def det(p, q, r):
    return dot(cross(p, q), r)


def cone(center, first, second, third):
    rays = tuple(sub(p, center) for p in (first, second, third))
    for i in range(3):
        normal = cross(rays[(i + 1) % 3], rays[(i + 2) % 3])
        for j, ray in enumerate(rays):
            assert dot(ray, normal) == (det(*rays) if i == j else 0)
            assert dot(rays[i], ray) == 1 + int(i == j)
    return det(*rays)


def tetrahedra():
    # Cartesian coordinates with edge sqrt(2).
    A, B, C, top = (0, 0, 0), (1, 0, 1), (1, 1, 0), (0, 1, 1)
    center = scale(F(1, 3), add(B, C))
    tips = (top, sub(scale(2, center), top))
    for H in tips:
        for p, q in combinations((A, B, C, H), 2):
            assert dot(sub(p, q), sub(p, q)) == 2
        altitude = sub(H, center)
        assert dot(altitude, altitude) == F(4, 3)
        for D, E, L in permutations((A, B, C)):
            d, e, v = (sub(p, L) for p in (D, E, H))
            assert dot(altitude, d) == dot(altitude, e) == 0
            assert sub(v, altitude) == scale(F(1, 3), add(d, e))
            assert abs(det(d, e, v)) == 2
    for W, N in product(tips, repeat=2):
        at_c = cone(C, B, W, A)
        at_b = cone(B, C, N, A)
        assert at_c == det(B, C, W)
        assert at_b == -det(B, C, N)
        assert (at_c * at_b < 0) == (W == N)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    orders()
    tetrahedra()
    print(
        "334 joint contact: exit orders, centroid intersections and both axial signs pass"
    )
