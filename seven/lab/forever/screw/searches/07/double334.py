"""Exact checks of the 13-face argument in double334.md. Standard library."""

from fractions import Fraction as F
from itertools import permutations, product

from back334 import trig
from check import cross, dot, sub
from ends334 import hinge
from motion import add, scale
from three334 import patch, rotations
from uniform334 import a, b, g, simple, tetra, top, zero


def incidences():
    # A,U,V,I,j stand for A',A,B',X',x'. Keep B,C and just A'ZX'.
    all_faces = patch()
    faces = {s for s in all_faces if "B" in s or "C" in s} | rotations("AIZ")
    assert faces <= all_faces and len(faces) == 3 * 13
    assert set("".join(faces)).isdisjoint("VjM")
    assert {"CAZ", "AIZ", "CBy", "BNy", "CYB", "BYX", "BXU", "BUx"} <= faces
    edges = {s[:2] for s in faces}
    edges |= {s[::-1] for s in edges}
    for edge, face in (("YW", "CBy"), ("CW", "BYX"), ("yN", "BCY"), ("xN", "ByC")):
        assert edge in edges and face in faces and set(edge).isdisjoint(face)
    flip = str.maketrans("ABUVXIxjYZyzMN", "BAVUIXjxZYzyNM")
    assert "AIZ".translate(flip)[::-1] in rotations("BYX")


def orders():
    # Complete stars. A change must have an adjacent change.
    for rim, shut, fixed in (
        ("AZWYByz", "Bz", ""),
        ("CYXUxNy", "CXy", "C"),  # N=C
        ("CYXUxNy", "CXUy", "C"),  # also allow X=x
        ("CYXUxNy", "CX", "C"),
        ("CYXUxNy", "CXU", "C"),
    ):
        possible = []
        for other in product((0, 1), repeat=6):
            signs = (0, *other)
            changes = {rim[j] for j in range(7) if signs[j] != signs[j - 1]}
            if changes - set(shut) or changes.intersection(fixed):
                continue
            if any(
                t in changes and not {rim[j - 1], rim[(j + 1) % 7]} & changes
                for j, t in enumerate(rim)
            ):
                continue
            possible.append("".join(t for t in rim if t in changes))
        assert sorted(possible) == (["", "XU"] if "U" in shut else [""])
    # The C cluster in (4) is Z,y,Y. The far ends may include ties.
    assert ["".join(w) for w in permutations("ZyY") if simple("ZyY" + "".join(w))] == [
        "YyZ"
    ]
    # If alpha < T, the single exits are Y toward C, U toward x.
    assert [w for w in ("UY", "YU") if simple("YU" + w)] == ["UY"]


def central():
    # Basis a=A-C, b=B-C, sqrt(2/3) k. Determinants omit one positive factor.
    w = tetra(a, b, 1)
    z = sub(a, b)
    assert dot(cross(b, w), a) == 1
    assert cross(a, b) == cross(z, a) == top
    assert cross(a, z) == cross(b, a) == scale(-1, top)
    assert g(z, z) == 1 and g(a, z) == F(1, 2)
    m = sub(a, scale(F(1, 2), b))
    assert (g(m, a), g(m, b)) == (F(3, 4), 0)
    assert g(sub(a, scale(F(1, 2), z)), b) == F(3, 4)
    # x=C and N=C tests
    assert dot(cross(scale(-1, b), sub(w, b)), sub(a, b)) == -1
    assert cross(scale(-1, b), sub(a, b)) == top
    assert g(add(a, b), b) == F(3, 2)
    hinge(b, a)


def spoke(T):
    # B,h f,h k axes, now with origin B.
    c, s = trig(T)
    return -F(1, 2), c, s


def metric(v, w):
    return v[0] * w[0] + F(3, 4) * (v[1] * w[1] + v[2] * w[2])


def triangle(t, u, v):
    i, e = (-1, 0, 0), spoke(F(0))
    j, l, L = map(spoke, (t, u, v))
    assert dot(cross(i, j), l) == -(j[1] * l[2] - j[2] * l[1])
    assert 4 * metric(j, l) == 1 + 3 * (j[1] * l[1] + j[2] * l[2])
    # Normal at BYX has transverse components h(sin T, -cos T).
    assert cross(i, L) == (0, L[2], -L[1])
    for ray in (e, L):
        m = sub(i, scale(F(1, 2), ray))
        assert metric(m, i) == F(3, 4)
        for x in (j, l):
            assert metric(m, x) == (1 - metric(ray, x)) / 2
    assert metric(e, (F(1, 2), 1, 0)) == F(1, 2)  # -l at theta=pi


def rows():
    # B,h f,H k basis with A=0. Check the bar equations and normal bounds.
    B, C, W = (1, 0, 0), (F(1, 2), 1, 0), (F(1, 2), F(1, 3), 1)
    b0 = sub(B, C)
    n = cross(sub(W, C), sub(zero, C))
    assert n == (1, -F(1, 2), -F(1, 3))
    for r, tau, v in product((F(0), F(1)), repeat=3):
        VB, VC = scale(r, B), scale(tau, b0)
        VY = (r, -2 * (r + tau) / 3, v)
        assert metric(b0, sub(VB, VC)) == r / 2 - tau
        assert metric(B, sub(VY, VB)) == metric(C, sub(VY, VC)) == 0
        assert 3 * dot(n, VY) == 4 * r + tau - v
    h2, H2 = F(3, 4), F(2, 3)
    assert 1 / (36 * h2 * H2 + 1) == F(1, 19)
    assert 2 * h2 * (1 - F(1, 3)) == 1


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidences()
    orders()
    central()
    rows()
    # Cleared identities are of degree at most four per half-angle tangent.
    for args in product(map(F, range(5)), repeat=3):
        triangle(*args)
    print(
        "334 double: 13 faces, two cuts, cone and hinge tests, Y bound and chord pass"
    )
