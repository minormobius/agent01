"""Exact checks for close334.md. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import cross, dot, sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch

K = (0, 0, 1)  # B, C, h k coordinates
half = F(1, 2)


def incidences():
    faces = patch()
    assert {"CBy", "Cyz", "CzA", "zAC", "zCy", "AIZ", "AVI"} <= faces
    for edge, triangle in (("yC", "AIZ"), ("AZ", "Cyz"), ("yN", "AjV"), ("Aj", "Cyz")):
        assert triangle in faces and not set(edge).intersection(triangle)
        assert any(set(edge) <= set(face) for face in faces)
    assert all(
        any(set(edge) <= set(face) for face in faces)
        for edge in ["BC", "CA", "By", "Cy", "yz", "Az", "Cz", "zM", "Mj", "AV"]
    )


def rays(s, u):
    # tan(T/2)=2/s, tan(beta/2)=-u on the negative sine side.
    T, i = trig(2 / s)
    S, j = trig(s)
    X, Z = P(T, i), R(S, j)
    den = 4 * s * (s * s + 1)
    r, v = (s**4 - s * s + 4) / den, (s * s - 1) * (s * s + 4) / den
    assert add(K, scale(r, C)) == add(scale(v, X), scale(1 / s, Z))
    assert det(scale(-1, C), X, Z) == i and det(B, X, Z) == -j

    a = (s * s - 2) / (s * s + 4)
    co, sigma = trig(u)
    p, z = -co, R(co, -sigma)
    assert gram4(C, X) == 4 * a and gram4(B, z) == 1 - 3 * p
    assert gram4(z, X) == 2 * a - 2 * p * (1 - a) - 3 * sigma * i
    assert 1 + a - 3 * i / 2 == 2 * (s * s - 3 * s + 1) / (s * s + 4)
    # The C direction has vertical component -1 and inward U=-p/sigma.
    # Multiply by h so it has rational coordinates.
    U = -p / sigma
    for V in (0, 1):
        d = add(sub(scale(U, sub(B, C)), scale(V, C)), scale(-1, K))
        ra, rb = -gram4(d, C) / 4, gram4(d, sub(B, C)) / 4
        assert 2 * ra == U + 2 * V and 2 * rb == 2 * U + V
        assert 2 * (2 * rb - ra) == 3 * U
        assert gram4(sub(z, C), d) == 2 * ra + 3 / sigma
    # h times the A' direction and all four face inequalities.
    for L, J, e in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):
        d = (-L, J, e)
        assert gram4(z, d) == 2 * J - (1 - 3 * p) * L - 3 * sigma * e
        assert det(B, X, d) == T * e - i * J
        assert det(Z, C, d) == S * e + j * L
        assert det(C, z, d) == p * e + sigma * L
        assert det(P(co, -sigma), B, d) == -co * e - sigma * J


def middle(s, q, U, V):
    # As in back334.middle, first and last coordinates of the tip are
    # divided by 2h, while the second component of the direction is too.
    l = 2 * s * s - 1
    for sign in (1, -1):
        row = scale(sign, cross((1, -sign * l, 2 * s), (-q, 0, 1)))
        assert dot(row, (U + V, U - V, -1)) == l * (q - U - V) - sign * (
            1 + 2 * s * q
        ) * (U - V)


def bounds():
    assert (2 * F("3.2") ** 2 - 1) ** 2 > 3 * (1 + F("3.2") ** 2) ** 2
    assert F(".71") ** 2 > half
    for lo, hi, q in (
        (None, "2.2", ".71"),
        ("2.2", "2.6", ".56"),
        ("2.6", "3.2", ".40"),
    ):
        s, q = F(hi), F(q)
        if lo:
            x = F(lo)
            assert x * x - q * x > 1
            assert 3 * (2 * x - q) ** 2 < (1 + q * q) * (1 + x * x) ** 2
        P0 = (1 + 2 * s * q) / (2 * s * s - 1)
        f = q / (1 + 3 * P0)
        assert f < F({"2.2": ".293", "2.6": ".290", "3.2": ".259"}[hi])
        assert f < F(".30")
        if lo == "2.6":
            assert max(2 * q / (1 + P0), 3 * f) < F(".78")
    assert 1 - F(".30") ** 2 > F(".95") ** 2
    assert F(".25") + F(".30") ** 2 < 2
    assert (F("3.2") ** 2 - 4) / (4 * F("3.2")) < half
    assert (F("3.2") ** 2 - 2) / (F("3.2") ** 2 + 4) < F(".58")
    assert 3 * F(".30") / (4 * (1 + F(".95"))) < F(".12") < F(".21")
    s = F("2.6")
    assert s * s - 3 * s + 1 < 0
    a = F(".44")
    assert (s * s - 2) / (s * s + 4) > a
    assert 3 * a / (2 - a) > F(".84")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidences()
    samples = list(map(F, range(1, 14)))
    for s, u in product(samples, repeat=2):
        rays(s, u)
    for s, q, U, V in product(samples, (0, 1), (0, 1), (0, 1)):
        middle(s, q, U, V)
    bounds()
    print(
        "334 on three stars: incidence, transverse rays, bars, normals and rational bounds pass"
    )
