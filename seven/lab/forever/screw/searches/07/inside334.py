"""Exact arithmetic for inside334.md. Standard library, assertions required."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch, rotations
from tips334 import changes
from uniform334 import simple, top, zero


def incidence():
    # A,V,I,j here are A', B', X', x'.
    faces = {f for f in patch() if "A" in f or "C" in f} | rotations("BYX")
    assert len(faces) == 3 * 13
    assert set("UxN").isdisjoint("".join(faces))
    assert {"AVI", "AIZ", "AZC", "ACz", "AzM", "AMj", "AjV"} <= faces
    assert {"zMA", "zAC", "ZWC", "CZW", "CWY", "CYB", "BYX"} <= faces
    # Only the hinges on z, M and j can still change.
    for moving, expected in [
        ("Mj", ["", "Mj"]),  # M=b, zM still positive
        ("z", [""]),  # M=c but z != j
        ("M", [""]),  # M neither, z=j allowed
    ]:
        assert list(changes("VIZCzMj", moving)) == expected
    # Transverse crossings in §§2 and 4.
    for edge, face in [("CB", "AzM"), ("jV", "AzM"), ("Mj", "ACz")]:
        assert any(f.startswith((edge, edge[::-1])) for f in faces)
        assert face in faces and set(face).isdisjoint(edge)
    assert not simple("YAYA")  # B passage on zM


def hinge(u):
    c, s = trig(u)
    p = R(c, s)
    E = sub(C, scale(F(1, 2), p))
    n = (s, -s / 2, -c)  # c spoke crossed with p, unnormalized
    assert gram4(E, E) == gram4(n, n) == 3
    assert gram4(E, n) == gram4(E, p) == gram4(n, p) == 0
    for m in (B, C, top):
        assert gram4(n, m) == 3 * det(C, p, m) == 3 * (s * m[0] - c * m[2])
        for v in (B, C, top):
            # Both sides of the normal identity dotted with v, times 16.
            assert 9 * det(p, m, v) == gram4(m, n) * gram4(E, v) - gram4(m, E) * gram4(
                n, v
            )
    for w, l, z in product((B, C, top, zero), (0, 1), (B, C, top, zero)):
        # Bar residuals without imposing zero. V_C = l c spans the line.
        v = scale(l, C)
        err_c = gram4(C, sub(v, w))
        err_p = gram4(p, sub(z, w))
        err_cp = gram4(sub(C, p), sub(z, v))
        assert 2 * gram4(E, z) - gram4(add(p, C), w) == err_c + err_p + 2 * err_cp
    for r in (F(1, 3), F(2, 3), F(1)):
        co, si = trig(r)
        j = R(c * co + s * si, s * co - c * si)
        proj = add(scale((1 - co) / 2, C), scale(co, p))
        assert j == add(proj, scale(si, n))
        assert det(C, p, j) == si


def chart(t, a):
    T, i = trig(t)
    s = 2 / t
    S, w = trig(s)
    g, r = trig(a)
    X, Z, j = P(T, i), R(S, w), P(g, r)
    assert X == scale(i, (t / 2, T / i, 1))
    assert Z == scale(w, (S / w, s / 2, 1))
    assert j == scale(r, (a / 2, g / r, 1))
    assert det(X, Z, B) == -w and det(X, Z, C) == -i
    assert det(Z, X, B) > 0
    assert -det(X, Z, j) * (1 + t * t) * (4 + t * t) * (1 + a * a) == (
        2 * (t - a) * (t * t + 4 - a * t * (t * t - 2))
    )
    assert (gram4(j, Z) - 2) * (1 + a * a) * (1 + s * s) == 6 * a * s * (2 - a * s)
    assert gram4(X, j) == 1 + 3 * (T * g + i * r)
    assert gram4(C, j) == 1 + 3 * g
    # The diagonals meet in this ray.
    assert add(C, X) == scale(i, (t / 2, s / 2, 1))
    assert add(B, Z) == scale(w, (t / 2, s / 2, 1))
    # In these rows the independent parameter s can be any positive number.
    assert 2 * a * (g / r - s / 2) == 1 - a * a - a * s
    assert 2 * s * (S / w - a / 2) == 1 - s * s - a * s
    # Crossings when the projection degenerates.
    assert det(B, j, C) == -r
    assert det(B, j, X) == r * i * (g / r - T / i)
    p = R(g, r)
    assert det(C, p, B) == r
    assert det(C, p, Z) == r * w * (S / w - g / r)


def displacements(a):
    g, r = trig(a)
    j, p = P(g, r), R(g, r)
    for d in (B, C, top):
        U, V, e = d
        assert det(j, B, d) == V * r - e * g
        assert det(B, j, d) == e * g - V * r
        assert det(C, p, d) == U * r - e * g
    for L, H in product((0, 1), repeat=2):
        q = L, H, 1
        assert add(q, scale(g / r - H, C)) == add(scale(L - a / 2, B), scale(1 / r, j))
        assert add(q, scale(g / r - L, B)) == add(scale(H - a / 2, C), scale(1 / r, p))
        for M in (B, C, top):
            m, n, v = M
            assert det(M, j, q) == r * (
                (m - L * v) * (g / r - H) - (n - H * v) * (a / 2 - L)
            )
            assert det(p, M, q) == r * (
                (n - H * v) * (g / r - L) - (m - L * v) * (a / 2 - H)
            )


def endpoints():
    d = F(1, 3)  # cos(delta)
    g2 = (1 - d) / (1 + d)
    assert g2 == F(1, 2) and (1 - d * d) / (d * d) == 8
    assert 2 * d * d - 1 == trig(F(2))[0] - F(8, 45)  # cos(2δ) < cos(2 atan 2)
    assert 4 / F(8) == g2
    # For t² >= 8 the numerator of the derivative of the bound in (3)
    # is -t^4-14t²+8. The denominator is a square.
    assert 8**2 + 14 * 8 > 8
    assert F((8 + 4) ** 2, 8 * (8 - 2) ** 2) == g2
    assert (1 + 3 * d) / 4 == F(1, 2)
    assert (1 + 3 * (2 * d * d - 1)) / 4 > -F(1, 2)
    # At coincident tips p=j=Z and M=X, use basis b,c,h*k*sqrt(2)
    # to keep all coordinates rational. The cross product toward b is
    # divided by h^2*sqrt(2).
    p = d, d, 2 * d
    X = 8 * d * d, -7 * d * d, 4 * d * d

    def inner(v, w):
        return (gram4(v, w) + 3 * v[2] * w[2]) / 4

    assert inner(p, p) == inner(X, X) == 1
    assert inner(p, B) == inner(X, B) == inner(X, p) == F(1, 2)
    assert det(p, X, B) > 0 and det(C, p, X) != 0
    assert inner(sub(p, scale(F(1, 2), X)), scale(-1, p)) == -F(3, 4)
    assert det(C, p, B) > 0
    # The two opposite spokes at z give the same transverse vector E.
    assert sub(sub(C, p), scale(-F(1, 2), p)) == sub(C, scale(F(1, 2), p))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    endpoints()
    # Clear the half-angle denominators and monomials. Degree < 15
    # per variable (at most six quadratic factors and two extra powers).
    grid = list(map(F, range(1, 16)))
    for a in grid:
        hinge(a)
        displacements(a)
    for t, a in product(grid, repeat=2):
        chart(t, a)
    print(
        "334 inside: 13 faces, z bars and signs, projected steps, diagonal and angle tests pass"
    )
