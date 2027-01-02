"""Exact replay of split334.md on and near the flat 334 disk."""

from itertools import combinations, product

from check import K, dot, sub, vec
from motion import add, scale
from offset334 import certificate
from signed334 import strict, tilted
from slide334 import (
    P,
    area,
    construction,
    edges,
    faces,
    five,
    g,
    neg,
    reduced,
    retract,
    split_direction,
    two,
)
from spread334 import ONE, TILT, ZERO, sign, solve

R = vec(-3 * five, -2 * five, 1)
OPEN = {
    "A": R,
    "Z": R,
    "I": vec(0, 0, 0),
    "V": vec(-3 * five, 2 * five, 0),
    "j": vec(-6 * five, 0, 0),
}
BASE = {
    "B": vec(4000, -700, 0),
    "Y": vec(5062, 8, 0),
    "C": vec(5062, -1408, -7170),
    "X": vec(5062, -1408, 400),
    "U": vec(4000, -2116, 40),
    "y": vec(4000, -2116, -7160),
    "N": vec(2938, -1408, -260),
}


def linear():
    # Solve the first variations in alpha, iota, nu, ell, respectively.
    for a, i, n, l in ((1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)):
        d = {
            "A": scale(a, R),
            "I": scale(i, R),
            "V": vec(-3 * five * a, (2 * a - 4 * i) * five, n),
            "j": vec((3 * i - 6 * a) * five, -2 * five * i, l),
        }
        for x, base in (("A", "Cz"), ("I", "AZ"), ("V", "AI"), ("j", "AV")):
            u, v = [sub(P[x], P[q]) for q in base]
            assert sign(area(u, v))
            for q in base:
                # The bases C,z and A,Z in the first two solves are
                # common to both bars in each difference.
                shift = vec(0, 0, 0) if x in "AI" else d[q]
                assert g(sub(P[x], P[q]), sub(d[x], shift)) == ZERO
        assert g(sub(P["N"], P["x"]), d["j"]) == 288 * five * i + 144 * two * l
        if a:
            assert all(d[x] == OPEN[x] for x in d)
    # t derivative at the retracted copy, the cancellation and norm ratio.
    rates = {x: (vec(0, 0, -2 if x == "U" else 0), ONE) for x in "BUN"}
    solve("x", "BUN", rates)
    v, den = rates["x"]
    assert v[0] == -two * den and g(v, OPEN["j"]) == 24 * two * five * den
    l0 = 12 * five - two * five
    assert sign(l0 - K(20)) > 0 and sign(K(26) - l0) > 0
    assert 2 * five + l0 * two == 12 * two * five
    assert g(R, R) == K(243) and g(OPEN["j"], OPEN["j"]) == K(720)
    assert 81 * g(OPEN["j"], OPEN["j"]) == 16 * 15 * g(R, R)
    assert sign(60 * five - K(133)) > 0
    assert 31 * 4000 < 6 * 133 * 156


def direction(x, y):
    if x in "XU" or y in "XU":
        return split_direction(x, y)
    assert (x in OPEN) != (y in OPEN)
    q = x if x in OPEN else y
    d = R if q == "I" else OPEN[q]
    return d if y == q else neg(d)


def within():
    # Gradients of the three planes in v at first order in lambda, times 4000.
    gradients = {"BCY": (-7170, -3585), "ByC": (-7160, -3590), "BNy": (-7160, -3320)}

    def above(q, plane):
        assert P[q][2] == ZERO
        return 72 * BASE[q][2] - dot(sub(P[q], P["B"])[:2], gradients[plane])

    for plane in gradients:
        b, c = plane[1:]
        assert sign(area(sub(P[b], P["B"]), sub(P[c], P["B"])))
        assert all(above(q, plane) == ZERO for q in plane)
    assert sign(above("y", "BCY")) > 0
    assert sign(above("C", "BNy")) < 0 and sign(above("Y", "BNy")) < 0
    assert sign(P["M"][2]) > 0 > sign(P["x"][2])
    planes = {
        **{("AVI", h): "BCY" for h in ("BCY", "BYX", "BXU")},
        ("AVI", "ByC"): "ByC",
        **{
            ("AjV", h): "BNy" for h in ("BCY", "BNy", "BUx", "BXU", "BYX", "BxN", "ByC")
        },
        ("AMj", "BNy"): "BNy",
        ("AMj", "BxN"): "BNy",
    }
    assert len(planes) == 13 and set(planes) <= set(combinations(faces, 2))
    for f, h in combinations(faces, 2):
        if (f, h) not in planes:
            certificate(f, h, direction)
            continue
        plane = planes[f, h]
        assert all(
            q == "M" or q.translate(retract) in plane or (q == "A" and plane == "BCY")
            for q in f
        )
        assert all(
            q in "XUx" or q in plane or (plane == "BNy" and q in "CY") for q in h
        )
    for f in faces:
        certificate(f, "xj", direction)
    print("Within: 123 strict, 13 plane and 17 extra segment tests.")


def velocity(a):
    # 4000 times the base rate plus a times the opening derivative.
    rates = {q: (w, ONE) for q, w in BASE.items()}
    solve("z", "Cy", rates, -7820)
    solve("x", "BUN", rates)
    for q, m in OPEN.items():
        u, d = rates[q.translate(retract)]
        rates[q] = add(u, scale(a * d, m)), d
    solve("M", "Azj", rates)
    solve("W", "CZY", rates)
    for x, y in edges | {"jx"}:
        u, k = rates[x]
        w, l = rates[y]
        assert g(sub(P[x], P[y]), sub(scale(l, u), scale(k, w))) == ZERO
    for u, d in rates.values():
        assert sign(4 * 12400**2 * d * d - g(u, u)) > 0
    return {q: u for q, (u, _) in rates.items()}


def across():
    names = {frozenset(f): f for f in reduced()[0]}
    # Bxj contains the new bar. Its use is restricted to between-copy tests.
    patch = [*faces, "Bxj"]
    read = {f: names[frozenset(f.translate(retract))] for f in patch}
    # signed334.tilted subtracts the last argument at V. Here V rises.
    speeds = [(a >= 0, velocity(a), -a) for a in (0, 156, -156)]
    tilts = {**TILT, "BUx BYX": (6, 10, 1)}
    count = 0
    for x, y in product(P, repeat=2):
        # Opening changes at a matched retraction either cancel for
        # equal parameters or only one of the two labels can change.
        if x != y and x.translate(retract) == y.translate(retract):
            assert (x in OPEN) != (y in OPEN)
    for f, h in product(patch, repeat=2):
        tilt = tilts.get(read[f] + " " + read[h])
        if tilt is None:
            strict(f, h, speeds)
        else:
            tilted(f, h, speeds, tilt)
            count += 1
    assert count == 46 and len(patch) == 18
    print(
        f"Between: {len(patch) ** 2 - count} strict, {count} tilted tests. Speed < 31/10."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    assert sign(sub(P["Y"], P["B"])[0])
    assert sign(area(sub(P["B"], P["C"]), sub(P["Y"], P["C"])))
    linear()
    within()
    across()
