"""Finite checks for below334.md. Run python3 -BS below334.py."""

from collections import Counter
from itertools import combinations, product

from bearing334 import rotation
from check import K, dot, root, sub, vec
from motion import add, scale
from offset334 import certificate
from signed334 import strict, tilted
from slide334 import P, construction, edges, faces, five, g, reduced, retract, two
from split334 import OPEN, direction, linear, velocity
from spread334 import ONE, TILT, ZERO, sign, solve


def rays():
    # Use rational half angles. With common denominator k the rows
    # are linear in c,s,k, so three points check the identities.
    for m in range(3):
        k, c, s = 1 + m * m, 1 - m * m, 2 * m
        assert k * k == c * c + s * s
        for a, i, n in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):
            d = 8 * five * c * i + K(2 * s * (a + n))
            r = -12 * five * ((k + c) * a - c * i) + K(3 * s * (n - a))
            if a:
                assert 2 * r == -24 * five * (k + c) - 3 * d
            else:
                assert 2 * r == 3 * d
    # Positive signs in the residual bound for g(q)<1/10.
    assert sign(2 * root(3) - K(5)) < 0 and sign(99 * five - K(100)) > 0


def tolerance():
    # Untranslated speeds times 100. sin(Q)=sin(q)+t/100.
    rates = {
        q: (vec(0, 0, {"X": -300, "U": -200, "N": 1, "j": 1}.get(q, 0)), ONE)
        for q in P
        if q not in "xMW"
    }
    for q, b in (("x", "BUN"), ("M", "Azj"), ("W", "CZY")):
        solve(q, b, rates)
    for q, k in edges | {"jx"}:
        z, d = rates[q]
        w, h = rates[k]
        assert g(sub(P[q], P[k]), sub(scale(h, z), scale(d, w))) == ZERO
    for w, d in rates.values():
        v = add(w, scale(d, vec(40, 25, 150)))
        assert sign(4 * 140**2 * d * d - g(v, v)) > 0
    # Normalized error slope at b=t/50, times 6 sqrt(5)*200:
    # 1/2 - 1200 sqrt(10) + 4 sqrt(5) + 2 sqrt(2).
    numerator = K(1) - 2400 * two * five + 8 * five + 4 * two
    assert sign(5 * numerator + 7 * 2400 * five) < 0
    assert sign(60 * five - K(133)) > 0 and 31 * 4000 < 6 * 133 * 156
    print("Four rays, translated speed < 7/5 and low slope < -7/5.")


def internal(side):
    # Compare with the indicated plane. With '-' the left member lies below.
    if side > 0:
        table = {(f, h): "BCY" for f in ("AVI", "AjV") for h in ("BCY", "BYX", "BXU")}
        table.update(
            {("AjV", "BUx"): "BCY", ("AjV", "ByC"): "ByC", ("AVI", "ByC"): "ByC"}
        )
        table.update({(f, h): "BNy" for f in ("AMj", "AjV") for h in ("BNy", "BxN")})
        left = {"BCY": "AVIj", "ByC": "AVIj", "BNy": "AjVM"}
        right = {"BCY": "BCYXUx", "ByC": "ByC", "BNy": "BNyx"}
    else:
        table = {
            ("AVI", "ByC"): "-ByC",
            ("AVI", "BNy"): "-ByC",
            ("AjV", "BNy"): "-BNy",
            ("AVI", "BUx"): "BXU",
            ("AVI", "BXU"): "BXU",
        }
        left = {"-ByC": "AVI", "-BNy": "AjV", "BXU": "AVI"}
        right = {"-ByC": "ByCN", "-BNy": "BNy", "BXU": "BXUx"}
    assert set(table) <= set(combinations(faces, 2))
    for (f, h), name in table.items():
        assert set(f) <= set(left[name]) and set(h) <= set(right[name])

    def split(u, v):
        w = direction(u, v)
        return w if u in "XU" or v in "XU" else scale(side, w)

    for f, h in combinations([*faces, "xj"], 2):
        if (f, h) not in table:
            certificate(f, h, split)
    assert sign(P["M"][2]) > 0 > sign(P["x"][2])
    # Zero-lambda coefficient of the functional at BXU with base B.
    for q, w in (("B", 0), ("X", 0), ("U", 0), ("C", 3), ("y", 2)):
        r, u, _ = sub(P[q], P["B"])
        assert 2 * (r + u) + K(72 * {"U": -2, "X": -3}.get(q, 0)) == K(72 * w)
    assert sign(-K(1) - dot(vec(2, 2, 0), OPEN["V"])) > 0
    print(
        f"Sign {side:+}: {136 - len(table)} strict, {len(table)} plane and 17 segment tests."
    )


def across():
    names = {frozenset(f): f for f in reduced()[0]}
    patch = [*faces, "Bxj"]
    read = {f: names[frozenset(f.translate(retract))] for f in patch}
    tilts = {**TILT, "BUx BYX": (6, 10, 1)}
    # Allow *either* sign on *either* label at a matched position.
    rates = {a: velocity(a) for a in (0, -156, 156)}
    speeds = [(right, v, -a) for a, v in rates.items() for right in (False, True)]
    for x, y in product(P, repeat=2):
        if x != y and x.translate(retract) == y.translate(retract):
            assert (x in OPEN) != (y in OPEN)
    count = Counter()
    for f, h in product(patch, repeat=2):
        a, b = read[f], read[h]
        row = tilts.get(a + " " + b)
        if not row:
            strict(f, h, speeds)
            count["strict"] += 1
            continue
        tilted(f, h, speeds, row)
        if "N" in b:
            # Add tan(Q)*u inside the brackets. Only x can have
            # a strict order-zero height away from the common line.
            assert a == "BNy" and b in ("BNy", "BxN") and row[2] == -1
            assert all(P[q][1] == P["B"][1] for q in set(a + b) - set("Nx"))
            for v in rates.values():
                assert sign(v["B"][1]) < 0 and sign(v["V"][1]) < 0
            count["matched N"] += 1
        elif "N" in a:
            assert a == "BNy" and row[2] == -1
            count["left N"] += 1
        else:
            count["flat"] += 1
    assert count == {"strict": 278, "flat": 26, "left N": 12, "matched N": 8}
    print("Ordered pairs including Bxj:", dict(count))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    linear()
    rotation()
    rays()
    tolerance()
    for s in (-1, 1):
        internal(s)
    across()
