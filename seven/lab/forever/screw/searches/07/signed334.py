"""Signed back errors on the flat 334 disk. Run python3 -BS signed334.py."""

from itertools import combinations, product

from check import K, cross, dot, sub, vec, vsum
from motion import add, scale
from offset334 import certificate, internal
from slide334 import (
    P,
    area,
    construction,
    edges,
    faces,
    five,
    g,
    labels,
    neg,
    reduced,
    retract,
    split_direction,
    two,
)
from spread334 import AXES, ONE, TILT, ZERO, sign, solve

# In the negative opening, divide each difference by its height parameter.
SPLIT = {x: vec(3 * five, 2 * five, -1) for x in "AZIj"}
SPLIT["V"] = vec(3 * five, 2 * five, 0)


def direction(x, y):
    if x in "XU" or y in "XU":
        return split_direction(x, y)
    assert (x in SPLIT) != (y in SPLIT)
    return SPLIT[y] if y in SPLIT else neg(SPLIT[x])


SPECIAL = {
    "AVI BXU": (16, 16, 1),
    "AVI ByC": (0, 0, -1),
    "AjV BNy": (0, 0, -1),
    "AjV BUx": (16, 0, 1),
    "AjV BXU": (16, 0, 1),
    "AjV ByC": (0, 1, -1),
}


def internal_tilt(f, h):
    # Compare f to h, holding the h side level on the matching corners.
    l, m, s = SPECIAL[f + " " + h]
    a = f.translate(labels)
    b = h.translate(labels)
    common = sorted(set(a) & set(b))
    rows = [sub(P[r], P[common[0]]) for r in common[1:]]
    assert len(rows) in (1, 2)
    if len(rows) == 1:
        assert rows[0][:2] != (ZERO, ZERO)
    else:
        assert sign(area(*rows))

    def value(x):
        r, u, v = P[x]
        return s * v, s * (l * r + m * u + K(576 * {"X": -3, "U": -2}.get(x, 0)))

    c, q = value("B")
    assert "B" in common
    for r in common:
        left, right = f[a.index(r)], h[b.index(r)]
        assert value(right) == (c, q)
        if left == "V":
            assert right == "B"
            dr, du, dv = SPLIT["V"]
            assert dv == ZERO and sign(s * (l * dr + m * du - K(8))) > 0
        elif right in "XU":
            assert sign(value(left)[1] - q) > 0
        else:
            assert left.translate(retract) == right
            assert sign(s * SPLIT[left][2]) > 0
    for word, other, side in ((f, b, 1), (h, a, -1)):
        for x in word:
            if x.translate(labels) not in other:
                y, z = value(x)
                assert (sign(side * (y - c)), sign(side * (z - q))) > (0, 0), (f, h, x)


def within():
    assert sign(sub(P["Y"], P["B"])[0])
    assert sign(area(sub(P["Y"], P["C"]), sub(P["B"], P["C"])))
    assert g(sub(P["N"], P["x"]), SPLIT["j"]) == -288 * five - 144 * two
    assert sign(2 * five + two - K(5)) > 0 and sign(K(6) - 2 * five - two) > 0
    count = 0
    for f, h in combinations(faces, 2):
        certificate(f, h, internal)
        if f + " " + h in SPECIAL:
            internal_tilt(f, h)
            count += 1
        else:
            certificate(f, h, direction)
    assert count == len(SPECIAL) == 6
    print(
        "334 signed: 136 positive, 130 strict and 6 tilted negative internal pairs pass."
    )


def velocity(d, n):
    # Rates times 4000. At most one of d,n is nonzero.
    v = {
        "B": vec(4000, -40, 0),
        "Y": vec(4120, 40, 0),
        "C": vec(4120, -120, -800),
        "X": vec(4120, -120, 400),
        "U": vec(4000, -200, 40),
        "y": vec(4000, -200, -640),
        "N": vec(3880, -120, -60),
    }
    rates = {y: (x, ONE) for y, x in v.items()}
    solve("z", "Cy", rates, -800)
    solve("x", "BUN", rates)
    for x, shift in SPLIT.items():
        u, den = rates[x.translate(retract)]
        rates[x] = (add(u, scale(n * den, shift)), den)
    u, den = rates["j"]
    rates["j"] = (add(u, vec(0, 0, d)), den)
    solve("M", "Azj", rates)
    solve("W", "CZY", rates)
    for a, b in edges:
        u, k = rates[a]
        w, l = rates[b]
        assert g(sub(P[a], P[b]), sub(scale(l, u), scale(k, w))) == ZERO
    for u, k in rates.values():
        assert sign(4 * 4800**2 * k * k - g(u, u)) > 0
    return {x: u for x, (u, _) in rates.items()}


def strict(f, h, speeds):
    a, b = f.translate(labels), h.translate(labels)
    common = sorted(set(a) & set(b))
    eq = []
    if not common:
        rows = [sub(P[y], P[x]) for x, y in product(f, h)]
    else:
        p = P[common[0]]
        eq = [sub(P[x], p) for x in common[1:]]
        rows = [sub(p, P[x]) for x in a if x not in common]
        rows.extend(sub(P[y], p) for y in b if y not in common)
        for c in common:
            x, y = f[a.index(c)], h[b.index(c)]
            if x.translate(retract) != y.translate(retract):
                rows.append(split_direction(x, y))
            else:
                rows.extend(v[y] if right else v[x] for right, v, _ in speeds)
    if len(eq) == 2:
        pairs = [eq]
    elif eq:
        pairs = product(eq, rows + AXES)
    else:
        pairs = combinations(rows + AXES, 2)
    good = []
    for u, v in pairs:
        n = cross(u, v)
        signs = [sign(dot(n, r)) for r in rows]
        if min(signs) >= 0:
            good.append(n)
        elif max(signs) <= 0:
            good.append(neg(n))
    assert good, (f, h)
    n = vsum(good)
    assert all(dot(n, r) == ZERO for r in eq)
    assert all(sign(dot(n, r)) > 0 for r in rows), (f, h)


def tilted(f, h, speeds, tilt):
    l, m, s = tilt
    a, b = f.translate(retract), h.translate(retract)
    common = sorted(set(a) & set(b))
    base = common[0]
    eq = [sub(P[y], P[base]) for y in common[1:]]
    if len(eq) == 1:
        assert eq[0][:2] != (ZERO, ZERO)
    if len(eq) == 2:
        assert sign(area(*eq))

    def value(x):
        r, u, v = P[x]
        return s * v, s * (l * r + m * u + K(288 * {"X": -3, "U": -2}.get(x, 0)))

    c, q = value(base)
    assert c == ZERO
    for t in common:
        assert value(t) == (c, q)
        x, y = f[a.index(t)], h[b.index(t)]
        for right, V, n in speeds:
            label = y if right else x
            r, u, v = V[label]
            if t in "BY":
                assert v == ZERO
                drop = 4000 + (n if label == "V" else 0)
                assert sign(s * (l * r + m * u - K(4 * drop))) > 0
            else:
                assert sign(s * v) > 0
    for word, side in ((a, -1), (b, 1)):
        for x in set(word) - set(common):
            y, z = value(x)
            assert (sign(side * (y - c)), sign(side * (z - q))) > (0, 0), (f, h, x)


def across():
    names = {frozenset(x): x for x in reduced()[0]}
    read = {f: names[frozenset(f.translate(retract))] for f in faces}
    # The common base rate and the four vertices of the budget simplex.
    # Pick the opening on the left for a negative rate, right for positive.
    speeds = [(True, velocity(0, 0), 0)]
    speeds.extend((s > 0, velocity(s * 28, 0), 0) for s in (-1, 1))
    speeds.extend((s > 0, velocity(0, s * 7), s * 7) for s in (-1, 1))
    count = 0
    for f, h in product(faces, repeat=2):
        tilt = TILT.get(read[f] + " " + read[h])
        if tilt is None:
            strict(f, h, speeds)
        else:
            tilted(f, h, speeds, tilt)
            count += 1
    assert count == 44 and len(faces) == 17
    print("334 signed: 245 strict and 44 tilted ordered pairs pass, speed < 6/5.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    within()
    across()
