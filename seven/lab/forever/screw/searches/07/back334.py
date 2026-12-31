"""Exact identities in back334.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from check import K, cross, dot, root, sub
from motion import add, gram4, scale

B, C = (1, 0, 0), (0, 1, 0)


def trig(x):
    return (1 - x * x) / (1 + x * x), 2 * x / (1 + x * x)


def P(c, s):
    # Coordinates in basis B, C, h k.
    return (1 - c) / 2, c, s


def R(c, s):
    return c, (1 - c) / 2, s


def frame(t, b):
    T, i = trig(t)
    S, j = trig(2 / t)
    c, k = trig(b)
    assert j * (4 + t * t) == i * 2 * (1 + t * t)
    assert (T + S) * (5 + t * t + 4 / (t * t)) == -6
    X, Z, z = P(T, i), R(S, j), R(c, k)
    # h times the unit normal n in §3.
    N = (k, -k / 2, -c)
    assert gram4(N, N) == 3 and gram4(N, z) == gram4(N, C) == 0
    assert gram4(N, B) == 3 * k
    assert B == add(add(scale((1 - c) / 2, C), scale(c, z)), scale(k, N))
    # Decompose Z into C,z and the normal.
    cosdif, sindif = S * c + j * k, k * S - c * j
    assert Z == add(add(scale((1 - cosdif) / 2, C), scale(cosdif, z)), scale(sindif, N))
    # Intersection multiplied by h.
    L, Fold = -S / j, -c / k
    r = k * (F(1, 2) + Fold * T / i)
    u = k * (1 - t * Fold / 2)
    v = -c / i
    assert add(N, scale(r, C)) == add(scale(u, B), scale(v, X))
    assert t * L == 1 - t * t / 4
    assert 8 * L * T / i == (t - 2 / t) ** 2 - 1
    # Chord in the tetrahedron loop about the AB direction.
    assert gram4(X, P(T, i)) == 4 and gram4(X, B) == 2
    assert gram4(X, P(c, k)) == 1 + 3 * (T * c + i * k)


def middle(s, q, V):
    # Cross product Z x W, divided by n0 and scaled by 2(1+s^2).
    # Divide the second normal component by 2h to pair with L-V.
    L = (s * s - 1) / (2 * s)
    p = (1 + 2 * s * q) / (2 * s * s - 1)
    z = (1, -(2 * s * s - 1), 2 * s)
    # x,z components of Z both lack a factor 2h, W/n0 = (-q,0,1).
    n = cross(z, (-q, 0, 1))
    assert dot(n, (L + V, L - V, -1)) == (2 * s * s - 1) * (q - L - V - p * (L - V))
    assert (1 + 3 * p) * L / 2 - q == (s * s + 1) * (s * s - 1 - s * q) / (
        2 * s * (2 * s * s - 1)
    )


def boundary():
    # Cartesian, scaled by 6. Angle 2pi-delta has sine -2 sqrt(2)/3.
    x = (K(3), root(3), -2 * root(6))
    Z = (K(0), 2 * root(3), 2 * root(6))
    other = (K(3), 3 * root(3), K(0))
    assert dot(x, Z) == K(-18) and add(x, Z) == other
    assert dot(sub(Z, other), sub(Z, other)) == K(36)
    assert dot(Z, Z) == dot(x, x) == K(36)
    assert dot(x, other) == dot(Z, other) == K(18)
    for c in (-1, 0, 1):
        for k in (-1, 0, 1):
            tip = (K(3), 3 * c * root(3), 3 * k * root(3))
            assert dot(tip, Z) == K(18 * c) + 18 * k * root(2)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    # Degree at most eight in each variable after clearing denominators.
    samples = list(map(F, range(1, 10)))
    for t, b in product(samples, repeat=2):
        frame(t, b)
    for s, q, v in product(samples, (F(0), F(1)), (F(0), F(1))):
        middle(s, q, v)
    boundary()
    print(
        "334 back contact: angular bounds, both projections, middle row and boundary pass"
    )
