"""Exact row checks for tetra244.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from check import cross, dot

B, C, E = basis = ((1, 0, 0), (0, 1, 0), (0, 0, 1))


def gram(a, b):
    # In the unit tetrahedral basis the off-diagonal entries are 1/2.
    return F(dot(a, b) + sum(a) * sum(b), 2)


def row(t, u, v, w):
    return (4 * t**4 - 2 * t**2 + 4) * w - 3 * t * (
        (4 * t**2 + 2) * u + (2 * t**2 + 4) * v + (2 * t**2 + 2) * w
    )


def fan(t):
    # Both spokes are multiplied by their positive denominators.
    a, f = 2 * t**2 + 1, t**2 + 2
    p = (2 * t**2 - t, 1 - 2 * t**2 - t, 3 * t)
    q = (t**2 - 2 - t, 2 - t, 3 * t)
    assert gram(p, p) == a * a and gram(q, q) == f * f
    assert 2 * gram(p, B) == a and 2 * gram(q, C) == f
    assert 2 * gram(p, q) == a * f
    for d in basis:
        u, v, w = d
        assert dot(cross(B, p), d) == -(2 * t - 1) * (t + 1) * w - 3 * t * v
        assert dot(cross(q, C), d) == (t - 2) * (t + 1) * w - 3 * t * u
        assert 2 * dot(cross(p, q), d) == row(t, u, v, w)
    if not t:
        return
    A = F((2 * t - 1) * (t + 1), 3 * t)
    D = F((t - 2) * (t + 1), 3 * t)
    assert A - D == F((t + 1) ** 2, 3 * t)
    assert A - 1 - F(2, 3) * D == F((2 * t - 1) ** 2, 9 * t)
    assert F(3, 2) * (1 + D) - A == F(-((t - 2) ** 2), 6 * t)


def middle(t):
    for w, x in product((0, 1), repeat=2):
        u = x + F(1 - w, 2)
        assert row(t, u, w, -1) == (
            -4 * t**4 + 2 * t**2 + 3 * t - 4 - 9 * t * w - 6 * t * (2 * t**2 + 1) * x
        )
    assert 4 * t**4 - 2 * t**2 - 6 * t + 4 == 2 * (t - 1) * (
        2 * t**3 + 2 * t**2 + t - 2
    )
    # Lower bound at w=3/4 with L=-t, and at w=0 with L=t.
    for k in (3, F(15, 4)):
        # 4t^4 - 2t^2 - k t + 4 = (2t^2-1)^2 + 2t^2 - k t + 3.
        assert (
            2 * t**2 - 1
        ) ** 2 + 2 * t**2 - k * t + 3 == 4 * t**4 - 2 * t**2 - k * t + 4
        assert k * k < 24


def signs():
    """Superset of the two local change lists after excluding changes at BC."""
    count = 0
    for pc, re, apex in product((False, True), repeat=3):
        for q, s in product("be-", "bc-"):
            # A change at the A spoke cannot use a face with both
            # that spoke and its outer tip shut at this center.
            shut = (False, q == "b", pc, q == "e", s == "c", re, s == "b")
            for bits in product((False, True), repeat=5):
                # Negative face comparisons, starting with b -> p.
                f = (False, *bits, False)
                change = tuple(f[j] != f[j - 1] for j in range(7))
                if any(
                    c and (not shut[j] or not (change[j - 1] or change[(j + 1) % 7]))
                    for j, c in enumerate(change)
                ):
                    continue
                if (apex and pc and change[3]) or (not apex and re and change[4]):
                    continue
                if not pc and not re:
                    assert not any(f[i] for i in (1, 2, 4, 5))
                    assert not f[3] or (q == "e" and s == "c")
                if pc and re:
                    assert not f[3]
                if pc and not re:
                    assert not f[4] and not f[5]
                    assert not f[3] or s == "c"
                count += 1
    print("local sign lists after BC", count)


def geometry():
    for d in basis:
        u, v, w = d
        assert 2 * (gram(d, C) + gram(d, E)) == 2 * u + 3 * (v + w)
        assert gram(d, B) + gram(d, E) == F(3, 2) * (u + w) + v
        assert 4 * (gram(d, B) - gram(d, C) / 2) == 3 * u + w
    # Nesting at the double return. Compare the two transverse terms.
    assert 3 * F(1, 4) ** 2 < F(2, 3) * F(3, 4) ** 2

    def wedge(a, b, c, d):
        return gram(a, c) * gram(b, d) - gram(a, d) * gram(b, c)

    eb = tuple(x - y for x, y in zip(E, B))
    cb = tuple(x - y for x, y in zip(C, B))
    for m in (B, E):
        u, _, w = m
        assert 4 * wedge(C, E, m, C) == -u - 3 * w
        assert 4 * wedge(eb, cb, m, C) == w - u


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    # Degree at most four in t after clearing denominators.
    for sample in range(-3, 4):
        fan(sample)
        middle(sample)
    signs()
    geometry()
    print("244 tetrahedral rows, middle signs, nesting bounds and exit products pass")
