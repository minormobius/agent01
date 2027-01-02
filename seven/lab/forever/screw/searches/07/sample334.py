"""Eight exact 334 disks with equal back errors. Run python3 -BS sample334.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import D, cross, dot, sub, vsum
from motion import add, scale
from shut import Box, box
from slide334 import P, edges, faces

T = Q(3, 1000)
TAU = T / 100
EXTRA = Q(1, 160000000)
# Midpoints rounded on this grid, with coordinate errors <= 1 grid unit.
GRID = 10**35
GAP = 9 * GRID // 10**9


def norm2(v):
    return dot(v, v)


def sphere(a, b, c, ref, radius=1):
    # Unit distances to a,b and either a prescribed height or a
    # third distance. Work relative to a in orthonormal coordinates.
    u = sub(b, a)
    p = norm2(u) * Q(1, 2)
    if isinstance(c, tuple):
        v = sub(c, a)
        q = (norm2(v) + 1 - radius**2) * Q(1, 2)
    else:
        v = (box(0), box(0), box(1))
        q = c - a[2]
    n = cross(u, v)
    s = norm2(n).reciprocal()
    z = scale(s, add(scale(p, cross(v, n)), scale(q, cross(n, u))))
    h = ((1 - norm2(z)) * s).sqrt()
    tips = [add(a, add(z, scale(sgn * h, n))) for sgn in (-1, 1)]
    (tip,) = [x for x in tips if norm2(sub(x, ref)).hi < Q(1, 50) ** 2]
    return tip


def disk(index, ref, h):
    lam = TAU * (2 * index + 1) / 16
    e = T * T * TAU / 8
    x = {"B": add(ref["B"], (lam, -h * (lam / 200), -h * T * lam))}
    x["Y"] = (
        x["B"][0] - (1 - (h * (1 + lam / 100)) * (h * (1 + lam / 100))).sqrt(),
        h * (lam / 200),
        -h * T * lam,
    )
    dv = {
        "C": -lam / 10,
        "X": -3 * T + lam / 20,
        "U": -2 * T + lam / 200,
        "y": -2 * lam / 25,
        "N": -3 * lam / 400,
        "z": -11 * lam / 100,
        "B": -T * lam,
    }
    dv.update({v: dv[u] + e / 9 for v, u in zip("AZIV", "yzCB", strict=True)})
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
        x[q] = sphere(x[a], x[b], third, ref[q], 1 + EXTRA if q == "j" else 1)
        bars.update(
            "".join(sorted((q, r))) for r in step[1:] if not (q == "j" and r == "x")
        )
    assert bars == edges and len(bars) == 32
    for a, b in [*edges, "jx"]:
        y = norm2(sub(x[a], x[b]))
        value = (1 + EXTRA) ** 2 if {a, b} == {"j", "x"} else 1
        assert y.lo <= value <= y.hi
    for a, b in ("AU", "VB", "IX"):
        assert norm2(sub(x[a], x[b])).hi < Q(1, 100) ** 2
    for a, b in ("YU", "ZB"):
        assert norm2(sub(x[a], x[b])).lo > 1
    return x


def grid(x):
    v = (x.lo + x.hi) * GRID // 2
    assert v - 1 <= x.lo * GRID <= x.hi * GRID <= v + 1
    return v


def disks():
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
    sizes = [norm2(sub(u[q], v[q])) for u, v in combinations(family, 2) for q in P]
    assert Q(299, 10**7) ** 2 < max(a.lo for a in sizes)
    assert max(a.hi for a in sizes) < (EXTRA * 8 * 600) ** 2
    for x in family:
        for f, g in combinations(faces, 2):
            sh = set(f) & set(g)
            if len(sh) == 2:
                a, b = sorted(sh)
                c, d = next(iter(set(f) - sh)), next(iter(set(g) - sh))
                det = dot(cross(sub(x[b], x[a]), sub(x[c], x[a])), sub(x[d], x[a]))
                assert det.lo * det.hi > 0
    return [{q: tuple(map(grid, v)) for q, v in x.items()} for x in family]


def support(axis, rows, gap):
    w = min(dot(axis, u) for u in rows) - 2 * sum(map(abs, axis))
    return w > 0 and w * w > gap**2 * norm2(axis)


def vertex(x, f, g, q):
    rows = [sub(x[q], x[v]) for v in f if v != q] + [
        sub(x[v], x[q]) for v in g if v != q
    ]
    good = []
    for a, b in combinations(rows, 2):
        n = cross(a, b)
        for direction in (n, scale(-1, n)):
            if all(dot(direction, v) >= 0 for v in rows):
                good.append(direction)
    return good and support(vsum(good), rows, 0)


def separate(x, y, f, g, gap):
    rows = [sub(y[b], x[a]) for a, b in product(f, g)]
    ef = [sub(x[u], x[v]) for u, v in combinations(f, 2)]
    eg = [sub(y[u], y[v]) for u, v in combinations(g, 2)]
    for u, v in [(ef[0], ef[1]), (eg[0], eg[1]), *product(ef, eg)]:
        n = cross(u, v)
        if support(n, rows, gap) or support(scale(-1, n), rows, gap):
            return True
    return False


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**60
        family = disks()
    finally:
        Box.scale = old
    for j, x in enumerate(family):
        for f, g in combinations(faces, 2):
            sh = set(f) & set(g)
            if not sh:
                assert separate(x, x, f, g, 0), (j, f, g)
            elif len(sh) == 1:
                assert vertex(x, f, g, next(iter(sh))), (j, f, g)
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(faces, repeat=2):
            assert separate(x, y, f, g, GAP), (i, j, f, g)
    print(
        "334 sample: 8 disks, 1088 internal and 8092 cross pairs. Gap > 9e-9, equal excess 1/160000000."
    )
