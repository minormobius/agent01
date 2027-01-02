"""Exact certificates of spread334.md. Run python3 -BS spread334.py."""

from itertools import combinations, product
from math import isqrt

from check import D, K, cross, dot, sub, vec, vsum
from motion import scale
from offset334 import certificate, internal
from slide334 import (
    P,
    area,
    construction,
    faces,
    g,
    labels,
    neg,
    reduced,
    split_direction,
)

ZERO = K(0)
ONE = K(1)
AXES = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)]


def sign(x):
    if x == ZERO:
        return 0
    for digits in (9, 24, 60, 150, 360):
        unit = 10**digits
        lo = sum(
            a * (isqrt(d * unit**2) + (a < 0 and d != 1))
            for a, d in zip(x, D, strict=True)
        )
        if lo > 0:
            return 1
        if lo + sum(abs(a) for a in x) < 0:
            return -1
    raise ArithmeticError(x)


def solve(q, base, rates, height=None):
    # Homogeneous numerators of 2000 times the velocity.
    rows = []
    rhs = []
    for y in base:
        d = sub(P[q], P[y])
        v, den = rates[y]
        rows.append(scale(den, (4 * d[0], 3 * d[1], 3 * d[2])))
        rhs.append(g(d, v))
    if height is not None:
        rows.append(AXES[2])
        rhs.append(K(height))
    a, b, c = rows
    det = dot(a, cross(b, c))
    assert sign(det)
    v = vsum(
        [
            scale(rhs[0], cross(b, c)),
            scale(rhs[1], cross(c, a)),
            scale(rhs[2], cross(a, b)),
        ]
    )
    if sign(det) < 0:
        det, v = -det, neg(v)
    rates[q] = v, det


def velocity(offset):
    # offset = 2000 times change of j's extra height per unit step.
    v = {
        "B": vec(2000, -10, 0),
        "Y": vec(2030, 10, 0),
        "C": vec(2030, -30, -200),
        "X": vec(2030, -30, 100),
        "U": vec(2000, -50, 10),
        "y": vec(2000, -50, -160),
        "N": vec(1970, -30, -15),
        "j": vec(1970, -30, -15 + offset),
    }
    rates = {y: (u, ONE) for y, u in v.items()}
    solve("z", "Cy", rates, -220)
    solve("x", "BUN", rates)
    solve("M", "yzj", rates)
    solve("W", "CzY", rates)
    rates.update(A=rates["y"], V=rates["B"], I=rates["C"], Z=rates["z"])
    for f in faces:
        for a, b in combinations(f, 2):
            u, d = rates[a]
            w, e = rates[b]
            assert g(sub(P[a], P[b]), sub(scale(e, u), scale(d, w))) == ZERO
    for u, d in rates.values():
        assert sign(4 * 2400**2 * d * d - g(u, u)) > 0
    return {q: u for q, (u, _) in rates.items()}


def strict(left, right, speeds):
    a, b = left.translate(labels), right.translate(labels)
    common = sorted(set(a) & set(b))
    edges = []
    if not common:
        rows = [sub(P[y], P[x]) for x, y in product(a, b)]
    else:
        p = P[common[0]]
        edges = [sub(P[d], p) for d in common[1:]]
        rows = [sub(p, P[x]) for x in a if x not in common]
        rows.extend(sub(P[y], p) for y in b if y not in common)
        for d in common:
            x, y = left[a.index(d)], right[b.index(d)]
            if x != y:
                assert {x, y} in ({"X", "C"}, {"U", "y"})
                rows.append(split_direction(x, y))
            elif x in "NM":
                # Allow j in place of N on either or both faces.
                rows.extend(v["j" if x == "N" else x] for v in speeds)
            else:
                rows.append(speeds[0][x])

    if len(edges) == 2:
        pairs = [edges]
    elif edges:
        pairs = product(edges, rows + AXES)
    else:
        pairs = combinations(rows + AXES, 2)
    good = []
    for u, v in pairs:
        n = cross(u, v)
        signs = [sign(dot(n, w)) for w in rows]
        if min(signs) >= 0:
            good.append(n)
        elif max(signs) <= 0:
            good.append(neg(n))
    assert good, (left, right)
    n = vsum(good)
    assert all(dot(n, v) == ZERO for v in edges)
    assert all(sign(dot(n, w)) > 0 for w in rows), (left, right)


# Four times the horizontal coefficients, then the sign.
TILT = {
    "CBy CBy": (0, 0, -1),
    "CBy BCY": (2, -1, -1),
    "CBy BYX": (2, 0, -1),
    "CBy BXU": (2, 0, -1),
    "BCY BCY": (0, 0, -1),
    "BCY BYX": (2, 1, -1),
    "BYX BCY": (6, 3, 1),
    "BYX BYX": (12, 6, 1),
    "BXU CBy": (6, 0, 1),
    "BXU BCY": (6, 4, 1),
    "BXU BYX": (6, 9, 1),
    "BXU BXU": (8, 8, 1),
    "BUx CBy": (6, 0, 1),
    "BUx BCY": (6, 4, 1),
    "BUx BYX": (6, 12, 1),
    "BUx BXU": (8, 12, 1),
    "BNy CBy": (0, -4, -1),
    "BNy BCY": (2, -2, -1),
    "BNy BYX": (2, -2, -1),
    "BNy BXU": (2, -2, -1),
    "BNy BUx": (2, -2, -1),
    "BNy BxN": (2, 1, -1),
    "BNy BNy": (0, 0, -1),
    "CWY BCY": (0, 4, -1),
    "CWY BYX": (2, 4, -1),
}


def tilted(left, right, speeds):
    l, d, s = TILT[left + " " + right]
    common = sorted(set(left) & set(right))
    assert set(common) <= set("BCYXUyN")
    h = common[0]
    edges = [sub(P[y], P[h]) for y in common[1:]]
    if len(edges) == 1:
        assert edges[0][:2] != (ZERO, ZERO)
    if len(edges) == 2:
        assert sign(area(*edges))

    def value(x):
        r, u, v = P[x]
        return s * v, s * (l * r + d * u + K(288 * {"X": -3, "U": -2}.get(x, 0)))

    c, q = value(h)
    assert c == ZERO
    for x in common:
        assert value(x) == (c, q)
        for V in speeds:
            r, u, v = V["j" if x == "N" else x]
            if x in "BY":
                assert v == ZERO and sign(s * (l * r + d * u - K(8000))) > 0
            else:
                assert sign(s * v) > 0
    for word, side in ((left, -1), (right, 1)):
        for x in set(word) - set(common):
            a, b = value(x)
            assert (sign(side * (a - c)), sign(side * (b - q))) > (0, 0), (
                left,
                right,
                x,
            )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    assert sign(sub(P["Y"], P["B"])[0])
    assert sign(area(sub(P["Y"], P["C"]), sub(P["B"], P["C"])))
    for f, g0 in combinations(faces, 2):
        certificate(f, g0, internal)
    speeds = [velocity(q) for q in (-14, 14)]
    keep = reduced()[0]
    remap = str.maketrans("AZIV", "yzCB")
    disk = {frozenset(f.translate(remap)) for f in faces}
    assert disk == {frozenset(f) for f in keep if f != "yNM"} | {
        frozenset("yMj"),
        frozenset("yBj"),
    }
    assert set(TILT) <= {f + " " + g0 for f, g0 in product(keep, repeat=2)}
    for f, g0 in product(keep, repeat=2):
        if f + " " + g0 in TILT:
            tilted(f, g0, speeds)
        else:
            strict(f, g0, speeds)
    print("334 spread: 136 internal, 119 strict and 25 tilted pairs pass, speed < 6/5")
