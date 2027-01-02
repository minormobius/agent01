"""First variations and internal tests for zero error in signed334 §7."""

from itertools import combinations

from check import K, sub, vec
from motion import scale
from offset334 import certificate
from slide334 import P, edges, faces, five, g, neg, sign, split_direction, two
from spread334 import ONE, ZERO, solve


# Differentiating in the height of A,Z,V (rate a), I (rate i)
# and j (rate l) with the base fixed. M,W follow the three bars.
def opening(a, i, l):
    normal = vec(-3 * five, -2 * five, 1)
    v = {x: vec(0, 0, 0) for x in P if x not in "MW"}
    v["A"] = v["Z"] = scale(a, normal)
    v["I"] = scale(i, normal)
    v["V"] = vec(-3 * five * a, (2 * a - 4 * i) * five, a)
    v["j"] = vec((-6 * a + 3 * i) * five, -2 * five * i, l)
    rates = {x: (u, ONE) for x, u in v.items()}
    solve("M", "Azj", rates)
    solve("W", "CZY", rates)
    for x, y in edges:
        r, b = rates[x]
        s, c = rates[y]
        assert g(sub(P[x], P[y]), sub(scale(c, r), scale(b, s))) == ZERO
    return v


def check():
    va, vi, vl = opening(1, 0, 0), opening(0, 1, 0), opening(0, 0, 1)
    # Differentiate the x solve along t at lambda=0.
    rates = {x: (vec(0, 0, -2 if x == "U" else 0), ONE) for x in "BUN"}
    solve("x", "BUN", rates)
    v, den = rates["x"]
    assert v[0] == -two * den
    r = sub(P["N"], P["x"])
    assert g(r, va["j"]) == ZERO
    assert g(r, vi["j"]) == 288 * five
    assert g(r, vl["j"]) == 144 * two
    assert g(v, va["j"]) == 24 * two * five * den
    l0 = 12 * five - two * five
    assert sign(l0 - K(20)) > 0 and sign(K(26) - l0) > 0
    assert 2 * five + l0 * two == 12 * two * five

    # Normalize the much smaller I-C difference separately.
    shifts = {**va, "I": vi["I"]}

    def direction(x, y):
        if x in "XU" or y in "XU":
            return split_direction(x, y)
        assert (x in "AZIVj") != (y in "AZIVj")
        return shifts[y] if y in "AZIVj" else neg(shifts[x])

    count = 0
    for f, h in combinations(faces, 2):
        if f in ("AMj", "AjV") and h in ("BNy", "BxN"):
            assert sign(P["M"][2]) > 0 > sign(P["x"][2])
            assert va["A"][2] == va["V"][2] == ONE
            count += 1
        else:
            certificate(f, h, direction)
    assert count == 4
    print(
        "334 balance: zero error derivatives, 132 strict and four ByN plane comparisons pass."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
