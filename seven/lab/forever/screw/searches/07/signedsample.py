"""Check all 6561 choices of sign or equality for eight layers in signed334.md."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import D, cross, dot, sub
from motion import add
from sample334 import GAP, TAU, T, grid, norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import P, edges, faces

EXTRA = Q(1, 150000000)


def disk(index, sign, ref, h):
    lam = TAU * (2 * index + 1) / 16
    x = {"B": add(ref["B"], (lam, -h * (lam / 100), -h * T * lam))}
    x["Y"] = (
        x["B"][0] - (1 - (h * (1 + lam / 50)) * (h * (1 + lam / 50))).sqrt(),
        h * (lam / 100),
        -h * T * lam,
    )
    dv = {
        "C": -lam / 5,
        "X": -3 * T + lam / 10,
        "U": -2 * T + lam / 100,
        "y": -4 * lam / 25,
        "N": -3 * lam / 200,
        "z": -lam / 5,
        "B": -T * lam,
    }
    n = EXTRA * Q(34, 100) if sign < 0 else 0
    a = T * T * TAU / 72 if sign > 0 else 0
    dv.update({v: dv[u] + a - n for v, u in zip("AZI", "yzC", strict=True)})
    dv["V"] = dv["B"] + a - T * n
    if sign == 0:
        shift = T * T * TAU / 8
        dv.update({v: dv[u] + shift for v, u in zip("AZV", "yzB", strict=True)})
        dv["I"] = dv["C"] + T * shift
    bars = {"BY"}
    for step in [
        "CBY",
        "XBY",
        "UBX",
        "yBC",
        "NBy",
        "xBUN",
        "zCy",
        "ACz",
        "ZCA",
        "IAZ",
        "VAI",
        "jAVx",
        "MAzj",
        "WCZY",
    ]:
        q, a, b, *c = step
        third = x[c[0]] if c else ref[q][2] + h * dv[q]
        x[q] = sphere(x[a], x[b], third, ref[q], 1 + sign * EXTRA if q == "j" else 1)
        bars.update(
            "".join(sorted((q, r))) for r in step[1:] if not (q == "j" and r == "x")
        )
    assert bars == edges and len(bars) == 32
    for a, b in [*edges, "jx"]:
        y = norm2(sub(x[a], x[b]))
        value = (1 + sign * EXTRA) ** 2 if {a, b} == {"j", "x"} else 1
        assert y.lo <= value <= y.hi
    for a, b in ("AU", "VB", "IX"):
        assert norm2(sub(x[a], x[b])).hi < Q(1, 100) ** 2
    for a, b in ("YU", "ZB"):
        assert norm2(sub(x[a], x[b])).lo > 1
    return x


def check():
    h = box(Q(3, 4)).sqrt()
    roots = [box(k).sqrt() for k in D]
    ref = {
        q: tuple(
            sum(k * r for k, r in zip(d, roots, strict=True)) * s * Q(1, 72)
            for d, s in zip(p, (1, h, h), strict=True)
        )
        for q, p in P.items()
    }
    family = {(j, s): disk(j, s, ref, h) for j, s in product(range(8), (-1, 0, 1))}
    pairs = [(i, j) for i, j in combinations(family, 2) if i[0] != j[0]]
    for i, j in pairs:
        x, y = family[i], family[j]
        sizes = [norm2(sub(x[q], y[q])) for q in P]
        assert max(a.hi for a in sizes) < Q(3135, 10**8) ** 2
        if i[0] == 0 and j[0] == 7:
            assert max(a.lo for a in sizes) > Q(3134, 10**8) ** 2
    rounded = {
        i: {q: tuple(map(grid, v)) for q, v in x.items()} for i, x in family.items()
    }
    for i, x in family.items():
        for f, g in combinations(faces, 2):
            sh = set(f) & set(g)
            if len(sh) == 2:
                a, b = sorted(sh)
                c, d = next(iter(set(f) - sh)), next(iter(set(g) - sh))
                det = dot(cross(sub(x[b], x[a]), sub(x[c], x[a])), sub(x[d], x[a]))
                assert det.lo * det.hi > 0
            elif not sh:
                assert separate(rounded[i], rounded[i], f, g, 0), (i, f, g)
            else:
                assert vertex(rounded[i], f, g, next(iter(sh))), (i, f, g)
    assert len(family) == 24 and len(faces) == 17 and len(pairs) == 252
    for i, j in pairs:
        for f, g in product(faces, repeat=2):
            assert separate(rounded[i], rounded[j], f, g, GAP), (i, j, f, g)
    print(
        "334 signed sample: 3264 internal and 72828 cross pairs, all 6561 patterns. Gap > 9e-9, errors 0 or ±1/150000000."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**60
        check()
    finally:
        Box.scale = old
