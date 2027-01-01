"""Finite orders and exact linear identities in pair334.md. Run python3 -BS."""

from collections import Counter
from fractions import Fraction as F
from itertools import pairwise, permutations, product

from angle334 import a, b, normal
from back334 import P, trig
from check import sub
from ends334 import g
from middle334 import bars, i, top, zero
from motion import add, scale
from three334 import patch
from uniform334 import simple


def incidences():
    # U denotes A. A,V,I,j denote A',B',X',x'.
    faces = patch()
    chain = ("AIZ", "CAZ", "CzA", "Cyz")
    assert {*chain, "AVI", "CBy", "AjV", "BNy", "CZW", "CWY", "BxN"} <= faces
    assert [set(f) & set(g0) for f, g0 in pairwise(chain)] == [
        set("AZ"),
        set("AC"),
        set("Cz"),
    ]
    assert set("CAZ") & set("CZW") == set("CZ")
    assert set("Cyz").isdisjoint("ZW")
    # For transport through the G and T pairs.
    for v, base in (("V", "AI"), ("B", "yC"), ("j", "AV"), ("N", "yB")):
        assert all(any({v, u} <= set(f) for f in faces) for u in base)


def orders():
    # a,b,c,d are F0..F3 in copy 1. Capitals are copy 2.
    # At CA the bc and BC pairs turn back. The other four go through.
    cases = Counter()
    for perm in permutations("abcdABCD"):
        line = "".join(perm)
        pos = line.index
        if any(pos(j) > pos(j.upper()) for j in "abcd"):
            continue
        if any(
            "".join(j for j in line if j in copy) not in (copy, copy[::-1])
            for copy in ("abcd", "ABCD")
        ):
            continue
        if any(
            max(pos(j) for j in e) > min(pos(j.upper()) for j in e)
            for e in ("ab", "bc", "cd")
        ):
            continue
        p = line.replace("c", "b").replace("C", "B")
        for order in permutations("adAD"):
            G = "".join(order)
            if not simple(G + p):
                continue
            if pos("D") < pos("a"):
                assert pos("b") < pos("D") and G.index("a") < G.index("D")
                cases["old trap"] += 1
            elif pos("A") < pos("d"):
                assert pos("c") < pos("A") < pos("d") < pos("B")
                assert G.index("d") < G.index("A")
                cases["crossing"] += 1
            else:
                assert set(line[:4]) == set("abcd") and set(G[:2]) == set("AD")
                back = ["".join(t) for t in permutations(G) if simple(G + "".join(t))]
                assert back == [G[::-1]] and set(back[0][:2]) == set("ad")
                cases["separate"] += 1
    assert len(cases) == 3
    return cases


def identities(t):
    # a,b,h k coordinates. e = h E has length h. M = h m.
    c, s = trig(t)
    r = -c
    p = P(c, s)
    e = sub(p, scale(F(1, 2), a))
    M = normal(a, p)
    inward = sub(scale(2, a), p)
    assert g(e, a) == g(e, M) == g(inward, p) == 0
    assert g(inward, a) == 2 * g(M, M) == 2 * g(e, e) == F(3, 2)
    assert g(top, e) == 3 * s / 4
    assert g(top, M) == -3 * r / 4
    assert g(a, p) == F(1, 2) and g(p, p) == 1
    for J, D in product((0, 1), repeat=2):
        W = add(add(b, scale(J, add(a, b))), scale(D, top))
        assert g(M, W) == -3 * (s * (1 + J) + r * D) / 4
    for U in (a, b, top):
        V, R, K = g(a, U), g(i, U), g(top, U)
        assert g(e, U) == r * (2 * R - V) / 2 + s * K
        assert g(M, U) == s * (V / 2 - g(b, U)) - r * K
        # m products vanish in the two crossed comparisons.
        assert g(top, U) == s * g(e, U) - r * g(M, U)
        for idx in range(3):
            d0, da, dp = (U if j == idx else zero for j in range(3))
            cz = g(p, sub(dp, d0))
            az = g(sub(p, a), sub(dp, da))
            base = g(a, sub(da, d0))
            assert g(inward, dp) == (
                3 * g(a, d0) / 2 + g(e, d0) - 2 * g(e, da) + cz - 2 * az + base
            )


def bounds():
    # P scaled to one. 1.5 + L0 - 2 LA >= .5 even at the worst corner.
    for r, R in product((F(0), F(1, 3)), (F(0), F(2))):
        assert F(3, 2) - r * (2 * R - 1) >= F(1, 2)
    # Gram inverse for two unit directions with product 1/2.
    for x, y in product((F(-1), F(1)), repeat=2):
        u = add(scale((4 * x - 2 * y) / 3, a), scale((4 * y - 2 * x) / 3, b))
        assert (g(a, u), g(b, u)) == (x, y)
        assert g(u, u) == 4 * (x * x - x * y + y * y) / 3 <= 4
    # 2 + 8/sqrt(3) + 16/3 < 12.
    assert 3 * (12 - 2 - F(16, 3)) ** 2 > 8**2


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidences()
    cases = orders()
    bars()
    # Degree at most four after clearing (1+t^2)^2. All rate
    # identities are linear, checked on a basis.
    for j in range(1, 7):
        identities(F(j))
    bounds()
    print("334 pair: orders", dict(cases), "bars, inward crossing and sum bounds pass")
