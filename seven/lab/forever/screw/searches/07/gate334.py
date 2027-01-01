"""Exact replay for gate334.md. Standard library only, assertions required."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch, rotations
from uniform334 import simple, tetra, top, zero


def incidence():
    # A,V,I,j = A',B',X',x' and U = A. Keep cyclic rotations.
    full = patch()
    star = {p for p in full if "A" in p}
    center = {p for p in full if "C" in p}
    chain = rotations("CWY") | rotations("CYB") | rotations("BYX")
    single = star | chain | rotations("CZW")
    pair = star | center | rotations("BYX")
    matched = pair | rotations("BXU") | rotations("BUx")
    assert star < single < pair < matched < full
    assert [len(s) // 3 for s in (star, single, pair, matched, full)] == [
        7,
        11,
        13,
        15,
        17,
    ]
    assert matched == {p for p in full if "N" not in p}
    assert {"AVI", "AIZ", "AZC", "ACz", "AzM", "AMj", "AjV"} <= star
    assert {"YCW", "YBC", "YXB"} <= chain
    assert set("".join(star)) & set("".join(chain)) == {"C"}
    assert {"ZWC", "CAZ", "CzA", "CWY", "CYB", "BYX"} <= single
    for edge, opposite in (("ZW", "CzA"), ("zM", "CAZ")):
        assert any(s.startswith(edge) for s in single)
        assert opposite in single and set(edge).isdisjoint(opposite)
    # Ten-face subpatch of spoke334 §3. Exchange removes M instead.
    assert len(center | rotations("BYX") | rotations("BXU") | rotations("BUx")) == 30
    assert set("UxN").isdisjoint("".join(pair))
    flip = str.maketrans("ABUVXIxjYZyzMN", "BAVUIXjxZYzyNM")
    assert {p.translate(flip)[::-1] for p in matched} == {
        p for p in full if "M" not in p
    }


def front(t):
    # In basis B,C,h k, det is divided by h² and gram4 is four times dot.
    c, s = trig(t)
    r, w = trig(2 / t)
    X, Z = P(c, s), R(r, w)
    hD = sub(B, scale(F(1, 2), C))
    hn = (s / 2, -s, c)
    E = sub(X, scale(gram4(C, X) / 2, B))
    assert det(B, X, Z) == det(Z, C, B) == -w
    assert det(C, X, Z) == det(C, B, X) == -s
    assert det(hD, X, Z) == s / 2 - w
    assert (w - s / 2) * (t * t + 4) == 3 * t * t * s / 2
    assert det(E, X, Z) == gram4(C, X) * w / 2
    assert gram4(C, X) * (1 + t * t) == 2 * (2 - t * t)
    assert gram4(C, hD) == gram4(C, E) == gram4(hn, E) == 0
    assert hD[2] == 0 and E[2] == s
    assert gram4(hn, hD) == 3 * s / 2 and gram4(hn, Z) == -3 * w
    assert gram4(B, Z) == 1 + 3 * r
    assert (1 + 3 * r + 2) * (t * t + 4) == 6 * t * t
    assert scale(4 + t * t, add(B, Z)) == scale(2 * (1 + t * t), add(C, X))
    # Cramer's coefficients in d = u B + v X - r' Z.
    for d in (B, C, top):
        u = det(d, X, Z) / (-w)
        v = det(B, d, Z) / (-w)
        ray = gram4(hn, d) / (3 * w)
        assert d == sub(add(scale(u, B), scale(v, X)), scale(ray, Z))


def bearings(b, p):
    c, s = trig(b)
    cp, sp = trig(p)
    z, x = R(c, s), P(cp, sp)
    hD = sub(B, scale(F(1, 2), C))
    # At B toward z. At C toward x.
    assert (z[1], z[2]) == ((1 - c) / 2, s)
    assert (gram4(hD, x) / 3, x[2]) == ((1 - cp) / 2, sp)
    assert gram4(C, x) == 1 + 3 * cp
    # Positive R turn is negative about C, positive about -C.
    W = R(c * cp - s * sp, s * cp + c * sp)
    assert gram4(z, W) == 1 + 3 * cp
    assert det(z, C, W) == sp
    assert det(C, z, W) == -sp
    assert det(z, C, B) == -s
    # Squared separation of points on the P circle, multiplied by 4.
    chord = sub(x, P(c, s))
    assert gram4(chord, chord) == 6 * (1 - c * cp - s * sp)


def orders():
    # δ and π−δ have squared half-angle tangents 1/2 and 2.
    c = F(1, 3)
    assert (1 - c) / (1 + c) == F(1, 2)
    assert (1 + c) / (1 - c) == 2
    t2 = (1 + c) / (1 - c)
    assert 4 / t2 == t2  # t²=2 also gives tan²(S/2)=2
    assert trig(F(2))[0] > -1  # W stays strictly short of 3pi/2
    assert 1 + 3 * c == 2 and (1 - c) / 2 == c
    # δ < π/2 and 2 atan 2 < π suffice for the upper bound on F.
    # AB chord. Y exits at 0,T and A' at T,gamma.
    assert [w for w in ("YA", "AY") if simple("Y" + w + "A")] == ["YA"]
    # Angle ranks separated by pi/2. Each row gives the ranks of
    # the two back-path exits and the nonzero chain exit. At B and
    # M=B the strict final comparison uses gamma > T directly.
    rows = (
        (0, 1, 2),  # B inside zM, b,T,b+pi
        (1, 2, 3),  # M=C, beta,F,2pi-delta, if beta >= pi/2
        (0, 2, 3),  # M=C with beta < pi/2
        (1, 2, 3),  # C inside Mx', j-pi,F,j
    )
    for early, other, late in rows:
        order = sorted(((early, "A"), (late, "A"), (other, "Y")))
        assert not simple("Y" + "".join(v for _, v in order))
    assert not simple("YAYA")  # M=B, 0 < b < T < gamma
    # The first-order centroid crossing works for either of two
    # opposite tips when both have edges to the same limiting apex.
    for side in (-1, 1):
        apex = tetra(C, B, side)
        assert sub(sub(apex, B), scale(side, top)) == scale(
            F(1, 3), add(sub(C, B), sub(zero, B))
        )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    orders()
    # Polynomial identities after clearing denominators. At most six
    # quadratic factors per variable plus at most two monomial powers.
    grid = list(map(F, range(1, 16)))
    for t in grid:
        front(t)
    for b, p in product(grid, repeat=2):
        bearings(b, p)
    print(
        "334 contact: 11/13/15 faces, offset cone, sphere exits, apex signs and chord pass"
    )
