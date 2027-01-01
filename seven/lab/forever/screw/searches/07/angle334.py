"""Exact identities for angle334.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from back334 import B as a
from back334 import C as b
from back334 import P, R, trig
from check import cross, dot, sub
from motion import add, gram4, scale


# Coordinates in a,b,h k. The output is the physical cross product.
def normal(x, y):
    i, j, e = cross(x, y)
    return i - j / 2, j - i / 2, e


def frame(T, V):
    c, s = trig(T)
    d, u = trig(V)
    p, q = P(c, s), R(d, u)
    m, D = normal(a, p), normal(b, q)  # h m and h D
    assert m == (s / 2, -s, c) and D == (u, -u / 2, -d)
    assert gram4(m, m) == gram4(D, D) == 3
    assert gram4(a, D) == 3 * u
    assert 2 * gram4(p, q) == 1 + 3 * c + 3 * d - 3 * c * d + 6 * s * u
    delta = s * u / 2 - c * d
    assert gram4(m, D) == 3 * delta
    J = s * u + d * (1 - c) / 2
    I = (1 + 3 * c) / 4 - J / 2
    H = u * (1 - c) / 2 - d * s
    assert a == add(add(scale((1 - d) / 2, b), scale(d, q)), scale(u, D))
    assert p == add(add(scale(I, b), scale(J, q)), scale(H, D))
    assert delta == (1 - d) * J / 2 - d * I
    assert scale(d, p) == add(add(scale(J, a), scale(-delta, b)), scale(-s, D))
    # Relative signs of the two ray systems at J=0.
    assert dot(p, cross(b, a)) == d * dot(p, cross(b, q)) - u * J * dot(D, cross(b, q))
    # The three oriented normals used at X and C.
    assert normal(sub(b, a), scale(-1, a)) == (0, 0, 1)
    assert normal(scale(-1, a), sub(p, a)) == scale(-1, m)
    assert normal(scale(-1, b), sub(q, b)) == scale(-1, D)


def end(c, s, L, mu):
    p = P(c, s)
    U = add(scale(-L, a), scale(mu, sub(p, scale(F(1, 2), a))))
    assert U[2] == s * mu and gram4(a, U) == -4 * L
    assert gram4(sub(b, a), U) == 2 * L + 3 * c * mu
    assert gram4(scale(F(-1, 2), add(a, p)), U) == 3 * L - F(3, 2) * mu


def center(T, L, M, g):
    c, s = trig(T)
    # -a.U=L, -b.U=M, k.U=h g
    U = ((2 * M - 4 * L) / 3, (2 * L - 4 * M) / 3, g)
    assert gram4(a, U) == -4 * L and gram4(b, U) == -4 * M
    assert gram4(normal(a, P(c, s)), U) == 3 * c * g - 2 * s * (L - 2 * M)
    assert gram4(normal(R(c, s), b), U) == 3 * c * g - 2 * s * (M - 2 * L)
    assert gram4(normal(P(c, -s), a), U) == -3 * c * g - 2 * s * (L - 2 * M)
    assert gram4(normal(b, R(c, -s)), U) == -3 * c * g - 2 * s * (M - 2 * L)


def bounds(v):
    U = (1 - v * v) / (2 * v)
    V = (4 - v * v) / (4 * v)
    c, s = trig(v)
    d, u = trig(2 / v)
    assert U * s == c and V * u == -d
    assert V - 2 * U == 3 * v / 4 and 2 * V - U == 3 / (2 * v)
    assert v * v * (1 + c) == 1 - c
    r = v
    assert (1 - r * r) - (1 + 3 * r * r) * (1 - 2 * r * r) ** 2 == 4 * r**4 * (
        2 - 3 * r * r
    )
    assert (3 * (1 - 2 * r * r) - 1) * (1 - r) - 2 * (1 + r) * (
        1 - 3 * r
    ) == 2 * r + 6 * r**3


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    # After clearing denominators the frame identities have degree <= 6
    # per tangent. The displacement equations are affine in each input.
    grid = list(map(F, range(1, 10)))
    for t, v in product(grid, repeat=2):
        frame(t, v)
    for t in grid:
        bounds(t)
        for L, M, g in product((F(0), F(1)), repeat=3):
            center(t, L, M, g)
            end(*trig(t), L, M)
    print(
        "334 X=C: projection, shared edge, displacement rows and strict angle bound pass"
    )
