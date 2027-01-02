"""Polynomial correction for clear 334 stacks. Run python3 -BS power334.py."""

from fractions import Fraction as Q
from itertools import product

import clear334 as clear
from check import dot, sub
from clear334 import base, finite, unit
from motion import add, scale
from shut import Box, box
from slide334 import labels, retract

# Same coordinate order as clear334, with the last slot for the Z split increment.
EARLY_END = [*clear.END, Q(".0001")]
LATE_END = [
    Q(k)
    for k in [
        "23.36842",
        "-3.91605",
        ".01",
        "-73.06623592",
        "1",
        "3.50724",
        "-20.88356928",
        "-.01",
        "-51.96788896",
        "1",
        "4.66097844",
        "18.60869737",
    ]
]


def setup():
    global h, pts, opening, v, mu, B, D, Q0, H, star, kappa
    h, pts = base.h, base.pts = clear.h, clear.pts = unit.frame()
    mats, opening = unit.columns(h, pts, False)
    base.opening = clear.opening = opening
    v, mu, B, D, Q0, H = base.optimizer(h, pts, mats)
    clear.v, clear.mu, clear.B = v, mu, B
    base.D, base.Q0, base.Y = clear.D, clear.Q0, clear.Y = D, Q0, H
    rows = [sub(pts["W"], pts[k]) for k in "CZY"]
    d = unit.cramer(*zip(*rows, strict=True), [box(0), box(0), h * rows[2][2]])
    star = add(v["W"], scale(H, d))
    assert dot(star, d).lo > 1
    assert dot(v["z"], opening["Z"]).lo > 2
    f, g = base.normal("CzA"), base.normal("AzM")
    kappa = -dot(g, opening["Z"])
    unit.bounds("kappa", kappa, "6.70599", "6.70600")
    assert dot(f, g).lo > Q(".86")
    assert dot(f, sub(pts["M"], pts["z"])).hi < Q("-.44")
    assert dot(g, sub(pts["C"], pts["z"])).hi < Q("-.44")


def rates(w):
    return finite.rates(h, pts, opening, w[:9], w[10] - w[9], w[11])


def column(w):
    r, s, _, C, _, U, y, N, _, p, p2, _ = w
    ray = rates(w)
    dn = add(ray["N"], scale(p, opening["j"]))
    return [
        dot(base.normal("AMj"), ray["M"]),
        -h * N,
        dot(base.normal("AzM"), ray["z"]),
        -dot(base.normal("BxN"), dn),
        -dot(base.normal("CWY"), ray["Y"]),
        D * (r + s * Q(1, 2)) - H * s - Q0 * (s + 2 * box(5).sqrt() * p),
        -dot(base.normal("CWY"), ray["W"]),
        -2 * mu["U"] * dot(v["U"], ray["U"]),
        12 * box(10).sqrt() * (y - U) - (N - y + C) + Q("239.5") * (p2 - p),
        -dot(star, ray["W"]),
    ]


def late(bracket):
    # Solve for p' at trial rho, and independently express p' in the rows.
    slots = [*base.COLUMNS, 10, 11, 9]
    raw = [column([int(i == j) for i in range(12)]) for j in slots]

    def system(rho):
        a = [row[:] for row in raw]
        a[9][2] -= kappa * (rho - 1).reciprocal()
        return a

    def primal(rho):
        a = system(rho)
        return finite.eliminate(
            [list(row[:-1]) + [-row[-1]] for row in zip(*a, strict=True)]
        )

    root = Box(*map(Q, bracket))
    for end in [root.lo, root.hi]:
        val = primal(box(end))[8] - end
        print("Trial", str(end), float(val.lo), float(val.hi))
        assert val.lo > 0 if end == root.lo else val.hi < 0
    x = primal(root)
    a = system(root)
    dual = finite.eliminate([row + [box(i == 8)] for i, row in enumerate(a[:10])])
    assert all(q.lo > 0 for q in dual)
    print("Dual", *[round(float(q.lo), 9) for q in dual])
    print("Late", *[float(q.lo) for q in x])
    assert x[8].lo <= root.hi and x[8].hi >= root.lo
    w = x[:4] + [box(1)] + x[4:8] + [box(1), root, x[9]]
    return w


def log_interval(x):
    z = (x - 1) * (x + 1).reciprocal()
    assert z.lo > 0 and z.hi < Q(2, 3)
    term = z
    s = box(0)
    for j in range(60):
        s += term * Q(2, 2 * j + 1)
        term *= z * z
    return s + Box(0, 4 * term.hi)


def solve():
    setup()
    early = [*clear.solve(), box(0)]
    tail = late(("4.51406379928931", "4.51406379928933"))
    beta = 1 - log_interval(early[10]) * log_interval(tail[10]).reciprocal()
    unit.bounds("beta", beta, ".53061235281", ".53061235283")
    return early, tail


def audit(early, tail):
    b = tail[11] * (tail[10] - 1).reciprocal()
    unit.bounds("b", b, "5.1630285", "5.1630286")
    for late, critical, end in [(False, early, EARLY_END), (True, tail, LATE_END)]:
        assert 2 < critical[10].lo < critical[10].hi < end[10]
        assert 0 < end[11] < b.lo * (end[10] - 1)
        for k in "CzxMyA" if late else "CzxMy":
            assert dot(v[k], rates(critical)[k]).hi < 0, k
        for k in "CzxMyAU":
            assert dot(v[k], rates(end)[k]).hi < 0, k
        f = column(end)
        f[2] -= kappa * (b if late else Q(".0001"))
        assert min(x.lo for x in (f if late else f[:-1])) > 0
        assert f[8].lo > 3
        print("Strict", *[round(float(x.lo), 6) for x in f])
    return b


def corners(early, tail, b):
    # The left level contributes its opening on the first step only.
    # z0 and z1 are the splits at the old tip for ideal and strict data.
    for w, end, split in [
        (early, EARLY_END, (0, Q(".0001"))),
        (tail, LATE_END, (b, b)),
    ]:
        for old, full in product((0, 1), repeat=2):
            if not old and full:
                continue

            def tip(p, z):
                return {
                    k: scale(z if k == "Z" else p if k in "AIVj" else 0, opening[k])
                    for k in pts
                }

            pair = []
            for step, z in zip([w, end], split, strict=True):
                first = old * full * z
                pair.append(
                    (
                        rates(step),
                        tip(old, first),
                        tip(old + step[10] - 1, first + step[11]),
                    )
                )
            yield pair


def strict_or_weak(a, g, tests):
    aa, gg = a.translate(labels), g.translate(labels)
    common = sorted(set(aa) & set(gg))
    if not common:
        assert finite.support([], [sub(pts[j], pts[i]) for i, j in product(a, g)])
        return 0
    x = pts[common[0]]
    eq = [sub(pts[k], x) for k in common[1:]]
    leftovers = [
        (k, scale(side, sub(pts[k], x)))
        for word, side in [(aa, -1), (gg, 1)]
        for k in word
        if k not in common
    ]
    rows = [val for k, val in leftovers]
    kind = "CWY" if (a, g) == ("CZW", "CWY") else clear.special(a, g)
    if kind:
        if kind == "up":
            plane = set("CY")
            axis = (0, 1, 1)
        elif kind == "down":
            plane = set("BCyNY")
            axis = (0, 0, -1)
        else:
            plane = set(kind.translate(labels))
            axis = scale(-1 if kind in ("CWY", "BxN") else 1, base.normal(kind))
        assert set(common) <= plane
        assert all(k in plane or dot(axis, val).lo > 0 for k, val in leftovers)
        assert not rows or finite.support(eq, rows)
    for k in common:
        i, j = a[aa.index(k)], g[gg.index(k)]
        if i.translate(retract) != j.translate(retract):
            assert (i in "XU") != (j in "XU")
            v0 = (box(0), box(0), box(1 if i in "XU" else -1))
            if kind:
                assert dot(axis, v0).lo > 0
            else:
                rows.append(v0)
            continue
        for pair in tests:

            def vel(data, i=i, j=j):
                ray, left, right = data
                return add(sub(ray[i.translate(retract)], right[j]), left[i])

            row = vel(pair[0])
            if not kind:
                rows.append(row)
                continue
            # Equality on the weak products follows algebraically in the text.
            ideal = dot(axis, row)
            if ideal.lo <= 0:
                assert (
                    i + j in ("zz", "Zz", "YY", "WW", "MM", "jN", "jj")
                    and ideal.hi >= 0
                )
                assert dot(axis, vel(pair[1])).lo > 0, (a, g, i, j)
    if not kind:
        assert finite.support(eq, rows), (a, g)
    return int(bool(kind))


def compare(early, tail, b):
    tests = list(corners(early, tail, b))
    tilts = []
    weak = 0
    for a, g in product(finite.PATCH, repeat=2):
        if a == "AVI" and g == "Bxj":
            tilts.append((a, "BxN"))
        elif base.read(a, g) in base.table(0, D, H, Q0):
            tilts.append((a, g))
        else:
            weak += strict_or_weak(a, g, tests)
    print(
        "Tilt, weak, strict",
        len(tilts),
        weak,
        len(finite.PATCH) ** 2 - len(tilts) - weak,
    )
    assert (len(tilts), weak) == (50, 17)
    base.DROP_Y, base.DROP_END, base.VT = 42, 50, 0
    for w, end in [(early, EARLY_END), (tail, LATE_END)]:
        base.w, base.END = w[:11], end[:11]
        base.rays = {
            e: rates([x + e * (y - x) for x, y in zip(w, end, strict=True)])
            for e in (0, 1, -1)
        }
        for lift in [Q(".83"), Q(".855")]:
            base.Y_END = lift
            assert sum(base.tilt(a, g) for a, g in tilts) == 59
    print("All four tilt tests passed including 59 zero margins each.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        early, tail = solve()
        compare(early, tail, audit(early, tail))
    finally:
        Box.scale = old
