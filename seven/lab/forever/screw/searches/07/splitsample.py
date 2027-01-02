"""Exact eight-layer certificate for split334.md."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import D, cross, dot, sub
from motion import add, scale
from sample334 import GRID, grid, norm2, separate, sphere, support, vertex
from shut import Box, box
from slide334 import P, edges, faces

T = Q(1, 1000)
STEP = Q(1, 10**6)
S = STEP / 2
GAP = GRID // 10**10


def disk(index, ref, h):
    lam = (index + 1) * STEP
    x = {"B": add(ref["B"], (lam, -h * (lam * Q(700, 4000)), -h * T * lam))}
    du = h * (1 + lam * Q(708, 4000))
    x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * (lam * Q(8, 4000)), -h * T * lam)
    dv = {
        "C": -7170 * lam / 4000,
        "X": -3 * T + lam / 10,
        "U": -2 * T + lam / 100,
        "y": -7160 * lam / 4000,
        "N": -260 * lam / 4000,
        "z": -7820 * lam / 4000,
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
        dv["I"] = dv["C"] + T * alpha
        dv["V"] = dv["B"] + T * alpha
        run(["ACz", "ZCA", "IAZ", "VAI", "jAVx"])
        return norm2(sub(x["j"], x["N"]))

    # Iteration only selects the center. Opposite signs and a full
    # interval solve below certify a root and enclose every needed point.
    a = S / 13
    for _ in range(15):
        root = split(a).sqrt()
        a = (a * S / root.lo * 10**54 // 1) * Q(1, 10**54)
    r = Q(1, 10**49)
    assert split(a - r).hi < S * S < split(a + r).lo
    spread = split(Box(a - r, a + r))
    assert spread.lo <= S * S <= spread.hi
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


def seg(x, f):
    rows = [sub(x[b], x[a]) for a, b in product(f, "xj")]
    ef = [sub(x[u], x[v]) for u, v in combinations(f, 2)]
    axes = [cross(ef[0], ef[1]), *[cross(e, sub(x["x"], x["j"])) for e in ef]]
    return any(support(scale(s, n), rows, 0) for n in axes for s in (-1, 1))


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
    sizes = [norm2(sub(x[q], y[q])) for x, y in combinations(family, 2) for q in P]
    assert max(a.lo for a in sizes) > Q(205009, 10**10) ** 2
    assert max(a.hi for a in sizes) < Q(205010, 10**10) ** 2
    assert Q(205010, 10**10) < 6 * 7 * S
    for x in family:
        ic = norm2(sub(x["I"], x["C"]))
        assert Q(2906, 10**13) ** 2 < ic.lo <= ic.hi < Q(2907, 10**13) ** 2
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
        "334 split: 8 disks, 1224 internal and 9072 cross tests. Unit xj bars, |j-N| = 1/2000000, gap > 1e-10."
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
