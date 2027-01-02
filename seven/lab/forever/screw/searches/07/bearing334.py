"""Exact checks for bearing334.md. Run python3 -BS bearing334.py."""

from collections import Counter
from itertools import product

from check import K, dot, sub, vec
from motion import scale
from signed334 import strict, tilted
from slide334 import (
    P,
    area,
    construction,
    edges,
    faces,
    five,
    g,
    reduced,
    retract,
    two,
)
from split334 import OPEN, R, linear, within
from spread334 import ONE, TILT, ZERO, sign, solve


def rotation():
    # Use five distinct rational points of c^2+s^2=1. The rotated
    # equations after substitution have degree <=2 in c,s, hence
    # half-angle numerator degree <=4.
    for k in range(-2, 3):
        h, c, s = 1 + k * k, k * k - 1, -2 * k
        assert c * c + s * s == h * h
        for a, i, n in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):
            # All differences scaled by 4h. In the rotated frame
            # N-y, N-B are (-1/2,1,0),(1/2,1,0) respectively.
            d = -8 * five * c * i + K(2 * s * (a + n))
            e = -4 * two * five * c * i + two * s * (a + n)
            r = -12 * five * ((h - c) * a + c * i) + K(3 * s * (n - a))
            j = vec(r, d, e)
            assert g(vec(0, 2, -2 * two), j) == ZERO
            for q, z in [
                (-1, scale(a, R)),
                (1, vec(-3 * five * a, (2 * a - 4 * i) * five, n)),
            ]:
                x, y, v = z
                base = vec(4 * h * x, 4 * (c * y + s * v), 4 * (c * v - s * y))
                assert g(vec(q, 2, 0), sub(j, base)) == ZERO
    assert sign(area(sub(P["X"], P["B"]), sub(P["X"], P["Y"])))
    assert sign(area(sub(P["y"], P["B"]), sub(P["y"], P["C"])))
    print("Rotated split equations pass on all three columns.")


def rates():
    # Numerators of 4000 times the derivative at zero opening.
    rows = {
        "B": (4000, 0, 0),
        "Y": (4060, 40, 0),
        "C": (4060, -40, -800),
        "X": (4060, -40, 400),
        "U": (4000, -80, 40),
        "y": (4000, -80, -640),
        "N": (3940, -40, -10),
    }
    v = {q: (vec(*z), ONE) for q, z in rows.items()}
    solve("z", "Cy", v, -800)
    solve("x", "BUN", v)
    for q in OPEN:
        v[q] = v[q.translate(retract)]
    solve("M", "Azj", v)
    solve("W", "CZY", v)
    for i, j in edges | {"jx"}:
        a, b = v[i]
        c, d = v[j]
        assert g(sub(P[i], P[j]), sub(scale(d, a), scale(b, c))) == ZERO
    for u, d in v.values():
        assert sign(d) > 0 and sign(4 * 8000**2 * d * d - g(u, u)) > 0
    return {q: w for q, (w, _) in v.items()}


def planes(v):
    gradients = {"BCY": (-800, -400), "ByC": (-640, -480), "BNy": (-640, -310)}

    def gap(q, plane):
        return 72 * v[q][2] - dot(sub(P[q], P["B"])[:2], gradients[plane])

    for plane in gradients:
        assert all(gap(q, plane) == ZERO for q in plane)
    assert sign(gap("y", "BCY")) > 0
    assert all(sign(gap(q, "BNy")) < 0 for q in "CY")
    # Positive first-order coefficients at V and j in the BNy test.
    assert sign(K(6) - OPEN["V"][1]) > 0
    assert sign((K(5) - five) * two) > 0 and sign(12 * five - two * five) > 0
    assert OPEN["j"][1] == ZERO


def mixed(f, h, v):
    # 4 times (-u + gamma*v + l*gamma*t*r)
    # gamma=1/4 or sqrt(2)/4. Twice l is 4 or 3.
    a, b = f.translate(retract), h.translate(retract)
    common = set(a) & set(b)
    assert "B" in common and "V" not in f + h
    z = two if "x" in common else ONE
    l2 = 4 if "U" in common else 3
    assert sign((l2 - 2) * z) > 0  # B speed
    for q in common - {"B"}:
        assert q in "Ux" and sign(z * v[q][2] - 4 * v[q][1]) > 0
    assert "x" not in common or sign(P["x"][2] - P["B"][2])
    for word, side in ((a, -1), (b, 1)):
        for q in set(word) - {"B"}:
            _, u, w = sub(P[q], P["B"])
            base = z * w - 4 * u
            if q in common:
                assert base == ZERO
            elif q == "U":
                assert base == ZERO and side == -1 and l2 < 4
            else:
                assert sign(side * base) > 0


def across(v):
    names = {frozenset(f): f for f in reduced()[0]}
    patch = [*faces, "Bxj"]
    read = {f: names[frozenset(f.translate(retract))] for f in patch}
    tilts = {
        **TILT,
        "CBy BUx": (2, 4, -1),
        "CBy BxN": (2, 4, -1),
        "CBy BNy": (0, 4, -1),
        "BXU BNy": (6, -4, 1),
        "BUx BNy": (6, -4, 1),
    }
    count = Counter()
    speeds = [(True, v, 0)]
    for f, h in product(patch, repeat=2):
        a, b = read[f], read[h]
        if a in ("BXU", "BUx") and b in ("BUx", "BxN"):
            mixed(f, h, v)
            count["mixed"] += 1
        elif a + " " + b in tilts:
            row = tilts[a + " " + b]
            assert "V" not in f or row[2] == -1
            if a == "CBy" and "N" in b:
                assert "N" not in a and row[2] == -1
            tilted(f, h, speeds, row)
            count["tilt"] += 1
            if "N" in a + b and a != "CBy":
                # Moving the slope by -tan(p) helps or leaves the
                # first order margins unchanged on unmatched corners.
                for word, side in ((a, -1), (b, 1)):
                    for q in set(word) - (set(a) & set(b)) - set("Nx"):
                        assert sign(-side * row[2] * (P[q][1] - P["B"][1])) >= 0, (
                            a,
                            b,
                            q,
                        )
                assert "B" in a and "B" in b
        else:
            strict(f, h, speeds)
            count["strict"] += 1
    assert count == {"strict": 258, "mixed": 6, "tilt": 60}
    print("Across all ordered pairs including Bxj:", dict(count))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    linear()
    rotation()
    within()
    V = rates()
    planes(V)
    across(V)
