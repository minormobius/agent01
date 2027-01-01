"""Exact checks for middle334.md on the B,C,A' patch. Standard library."""

from fractions import Fraction as F
from itertools import permutations, product

from angle334 import a, b, frame, normal
from back334 import P, trig
from check import sub
from ends334 import g
from motion import add, scale
from three334 import patch
from uniform334 import simple

zero = (0, 0, 0)
top = (0, 0, 1)  # h k
i = sub(a, b)
q = sub(b, a)


def incidences():
    # A,V,I,j are the primed A,B,X,x. U is the unprimed A.
    faces = patch()
    assert {
        "AIZ",
        "CAZ",
        "CzA",
        "Cyz",
        "AVI",
        "CBy",
        "AjV",
        "BNy",
        "BCY",
        "BYX",
        "CWY",
    } <= faces
    assert "UXZ" not in faces and "UZX" not in faces
    edges = {s[:2] for s in faces}
    edges |= {s[::-1] for s in edges}
    # Each single-copy intersection uses disjoint simplices.
    for e, face in (
        ("zM", "CAZ"),
        ("AM", "Cyz"),
        ("Nx", "CBy"),
        ("NB", "CZW"),
        ("CZ", "BXU"),
        ("CZ", "BYX"),
    ):
        assert e in edges and face in faces and set(e).isdisjoint(face)
    assert {"Mj", "Az", "AM"} <= edges
    assert {"CY", "BY", "CB", "Cy", "By", "Cz", "Az", "UX", "IV"} <= edges
    assert set("CAZ").isdisjoint("BYX")


def orders():
    # Increasing bearings. The two C exits at AB have strand names 0,3.
    ab = [w for w in ("03", "30") if simple(w + "30")]
    assert ab == ["03"]
    # At Cz letters P,Q label the copies, 2,3 the faces. Heights along m.
    folds = []
    for w in permutations(("P2", "P3", "Q2", "Q3")):
        if any(w.index("P" + t) > w.index("Q" + t) for t in "23"):
            continue
        if simple("".join(s[0] for s in w)):
            folds.append(w)
    assert len(folds) == 4 and all(w.index("P2") < w.index("Q3") for w in folds)
    # At CA the b exits come first. At p use 0,1,2 in copy 1, 3 in copy 2.
    allowed = []
    for perm in permutations("0123"):
        w = "".join(perm)
        if w.index("2") < w.index("3") and simple(ab[0] + w.replace("2", "1")):
            allowed.append(w)
    assert set(allowed) == {"1230", "2130"}


def bars():
    # Identity (1) modulo the three literal bars, without matching primed rates.
    for pos, v in product(range(3), (a, b, top)):
        C, B, Y = (v if pos == j else zero for j in range(3))
        Q, R, Pc = -g(b, C), g(i, B), g(a, C)
        bc = g(b, sub(B, C))
        by = g(a, sub(Y, B))
        cy = g(q, sub(Y, C))
        assert g(add(a, b), B) / 2 == R / 2 - Q + bc
        assert g(add(a, b), Y) == 2 * R - 3 * Q - Pc + 2 * (bc + by) + cy
    # k and m are independent for s>0. Products with a and i kill
    # the horizontal part, by this nonzero Gram determinant.
    assert g(a, a) * g(i, i) - g(a, i) ** 2 == F(3, 4)


def flat(T):
    c, s = trig(T)
    p = P(c, s)
    m = normal(a, p)  # h m
    point = dict.fromkeys("CIX", zero)
    point.update(dict.fromkeys("AUy", a))
    point.update(dict.fromkeys("VB", b))
    point.update(Z=p, z=p, Y=q)

    def n(face):
        x, y, z = map(point.get, face)
        return normal(sub(y, x), sub(z, x))

    assert n("CAZ") == n("Cyz") == m
    assert n("AIZ") == n("CzA") == scale(-1, m)
    assert n("AVI") == n("BYX") == top and n("CBy") == n("BCY") == scale(-1, top)
    for J, D in product((F(0), F(1)), repeat=2):
        point["W"] = add(add(b, scale(J, add(a, b))), scale(D, top))
        assert n("CWY") == add(scale(-D / 2, add(a, b)), scale(1 + 2 * J, top))
    assert g(m, b) == -3 * s / 4 and g(m, a) == g(m, p) == 0
    # Extreme rays of the intersection of the two half-planes in (4),(5).
    inward, along = scale(-1, a), sub(p, a)
    assert g(add(a, p), inward) == F(-3, 2) and g(add(a, p), along) == 0
    assert g(top, inward) == 0 and g(top, along) == 3 * s / 4
    assert (g(a, inward), g(a, along)) == (-1, F(-1, 2))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidences()
    orders()
    bars()
    # The cleared identities have degree <= 6 per tangent, including
    # angle334.frame's decompositions in b,q,D and the boundary determinant.
    grid = list(map(F, range(1, 10)))
    for t in grid:
        flat(t)
        for u in grid:
            frame(t, u)
    print("334 middle: 17 faces, three disk orders, bars, projected cone and rays pass")
