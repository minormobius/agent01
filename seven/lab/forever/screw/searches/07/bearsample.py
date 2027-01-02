"""Exact eight-layer certificate for bearing334.md."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import D, cross, dot, sub
from motion import add
from sample334 import GRID, grid, norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import P, edges, faces
from splitsample import seg

T = Q(1, 10000)
STEP = Q(1, 10**7)
PITCH = Q(1, 100)
GAP = GRID // 10**12


def disk(index, ref, h):
    lam = (index + 1) * STEP
    target = STEP / (5 if index == 0 else 1000)
    x = {"B": add(ref["B"], (lam, box(0), -h * T * lam))}
    du = h * (1 + lam * Q(1, 100))
    x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * (lam * Q(1, 100)), -h * T * lam)
    dv = {
        "C": -lam / 5,
        "X": -3 * T + lam / 10,
        "U": -2 * T + lam / 100,
        "y": -4 * lam / 25,
        "N": -PITCH - lam / 400,
        "z": -lam / 5,
        "B": -T * lam,
    }
    bars = {"BY"}

    def run(steps):
        for step in steps:
            q, a, b, *c = step
            third = x[c[0]] if c else ref[q][2] + h * dv[q]
            x[q] = sphere(x[a], x[b], third, ref[q])
            bars.update("".join(sorted((q, r))) for r in step[1:])

    run(["CBY", "XBY", "UBX", "yBC", "NBy", "xBUN", "zCy"])

    def split(alpha):
        dv["A"] = dv["y"] + alpha
        dv["Z"] = dv["z"] + alpha
        dv["I"] = dv["C"] + (T + PITCH / 20) * alpha
        dv["V"] = dv["B"] + (T + 6 * PITCH) * alpha
        run(["ACz", "ZCA", "IAZ", "VAI", "jAVx"])
        return norm2(sub(x["j"], x["N"]))

    # Iteration only selects the center. Opposite signs and a full
    # interval solve below certify a root and enclose every needed point.
    a = target / 13
    for _ in range(15):
        root = split(a).sqrt()
        a = (a * target / root.lo * 10**54 // 1) * Q(1, 10**54)
    r = Q(1, 10**49)
    assert split(a - r).hi < target * target < split(a + r).lo
    spread = split(Box(a - r, a + r))
    assert spread.lo <= target * target <= spread.hi
    run(["MAzj", "WCZY"])
    assert bars == edges | {"jx"}
    for a, b in bars:
        v = norm2(sub(x[a], x[b]))
        assert v.lo <= 1 <= v.hi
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
    family = [disk(j, ref, h) for j in range(8)]
    # Read the order at the template centroid of ByC.
    center = (box(0), h * Q(-2, 3), box(0))
    last = None
    for x in family:
        b, y, c = (sub(x[q], center) for q in "ByC")
        weights = [cross(u, v)[2] for u, v in ((y, c), (c, b), (b, y))]
        assert all(w.lo > 0 for w in weights)
        height = dot(weights, [b[2], y[2], c[2]]) * sum(weights).reciprocal()
        assert last is None or height.hi < last.lo
        last = height
    sizes = [norm2(sub(x[q], y[q])) for x, y in combinations(family, 2) for q in P]
    assert max(a.lo for a in sizes) > Q(824609, 10**12) ** 2
    assert max(a.hi for a in sizes) < Q(824610, 10**12) ** 2
    for i, x in enumerate(family):
        bound = Q(6977, 10**15) if i == 0 else Q(3488, 10**17)
        step = Q(1, 10**15) if i == 0 else Q(1, 10**17)
        ic = norm2(sub(x["I"], x["C"]))
        assert bound**2 < ic.lo <= ic.hi < (bound + step) ** 2
    rounded = [{q: tuple(map(grid, v)) for q, v in x.items()} for x in family]
    for i, x in enumerate(family):
        for f, g in combinations([*faces, "xj"], 2):
            sh = set(f) & set(g)
            if len(sh) == 2:
                a, b = sorted(sh)
                c, d = next(iter(set(f) - sh)), next(iter(set(g) - sh))
                det = dot(cross(sub(x[b], x[a]), sub(x[c], x[a])), sub(x[d], x[a]))
                assert det.lo * det.hi > 0
            elif sh:
                assert vertex(rounded[i], f, g, next(iter(sh))), (i, f, g)
            elif g == "xj":
                assert seg(rounded[i], f), (i, f, g)
            else:
                assert separate(rounded[i], rounded[i], f, g, 0), (i, f, g)
    for (i, x), (j, y) in combinations(enumerate(rounded), 2):
        for f, g in product([*faces, "Bxj"], repeat=2):
            assert separate(x, y, f, g, GAP), (i, j, f, g)
    assert len(faces) == 17 and len(family) == 8
    print(
        "334 bearing: 8 disks, 1224 internal and 9072 cross tests. Unit xj bars, splits 2e-8 and 1e-10, gap > 1e-12."
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**80
        check()
    finally:
        Box.scale = old
