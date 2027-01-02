"""Certify the sharp exponential rate of finite334. Run python3 -BS rate334.py."""

from fractions import Fraction as Q
from itertools import product

import finite334 as finite
import unit334 as unit
from check import cross, dot, sub
from motion import add, scale
from shut import Box, box
from slide334 import faces, labels, reduced, retract
from spread334 import TILT

# Adjacent ray at the strict end. The Z and I coefficients are set separately.
END = list(
    map(
        Q,
        [
            "21.36059",
            "-3.96915",
            ".01",
            "-40.36785",
            "1",
            "3.11682",
            "-3.69055",
            "-.01",
            "-20.74374",
            "1",
            "1.93973",
        ],
    )
)
COLUMNS = [0, 1, 2, 3, 5, 6, 7, 8]
SLOTS = COLUMNS + [9, 10]
ZM = Q(1, 10000)
VT = Q(1, 100)
Y_END = Q(".83")
DROP_END = 45
DROP_Y = 38


def optimizer(h, pts, mats):
    # Second certified cube in unit334.certify(False).
    seed = [box(Q(k)) for k in unit.SEED.split()]
    goal = [box(0)] * 6 + [12 * box(10).sqrt(), box(-1), box(0)]
    residual, mat = unit.equations(mats, goal, unit.ACTIVE, seed)
    rad = Q(1, 10**22)
    opt = [
        v - dot(row, residual) + Box(-rad, rad)
        for v, row in zip(seed, unit.inverse(mat), strict=True)
    ]
    v = {k: unit.evaluate(cols, opt) for k, cols in mats.items()}
    mu = dict(zip("CAUzxM", opt[9:], strict=True))
    B = Q("239.5") + sum(2 * mu[k] * dot(v[k], opening[k]) for k in "AM")
    D = opt[6]
    Q0 = 12 * box(10).sqrt() * D
    # Velocity of W per Y lift, and the positive root of its ball constraint.
    rows = [sub(pts["W"], pts[k]) for k in "CZY"]
    direction = unit.cramer(*zip(*rows, strict=True), [box(0), box(0), h * rows[2][2]])
    a = dot(direction, direction)
    b = dot(direction, v["W"])
    c = dot(v["W"], v["W"]) - 1
    assert c.hi < 0
    Y = ((b * b - a * c).sqrt() - b) * a.reciprocal()
    unit.bounds("Y", Y, ".854433998773", ".854433998774")
    assert Y.lo > Y_END and D.lo > Y.hi
    for u in (Y, box(Y_END)):
        for k, lift in (("X", u - D * Q(1, 4)), ("Y", u)):
            b = add(v[k], (0, 0, h * lift))
            assert dot(b, b).hi < Q(".95")
    return v, mu, B, D, Q0, Y


def normal(f):
    a, b, c = map(pts.get, f)
    return scale(h.reciprocal(), cross(sub(b, a), sub(c, a)))


def solution():
    def column(w):
        r, s, _t, C, _X, U, y, N, _z, p1, p2 = w
        speeds = finite.rates(h, pts, opening, w[:9], p2 - p1)
        rows = [
            dot(normal("AMj"), speeds["M"]),
            -h * N,
            dot(normal("AzM"), speeds["z"]),
            -dot(normal("CWY"), speeds["C"]),
            -dot(normal("CWY"), speeds["Y"]),
            D * (r + s * Q(1, 2)) - Y * s - Q0 * (s + 2 * box(5).sqrt() * p1),
        ]
        losses = {k: 2 * mu[k] * dot(v[k], speeds[k]) for k in mu}
        cost = -sum(losses[k] for k in "CzxM")
        gain = 12 * box(10).sqrt() * (y - U) - (N - y + C) + Q("239.5") * (p2 - p1)
        return rows + [losses["A"], losses["U"], cost, gain]

    data = [column([int(i == j) for i in range(11)]) for j in SLOTS]
    dual = finite.eliminate([row[:9] for row in data[:8]])
    assert all(x.lo > 0 for x in dual[:6])
    assert all(Q("-.155") < x.lo <= x.hi < 0 for x in dual[6:])
    a, b = [row[8] - dot(row[:8], dual) for row in data[8:]]
    unit.bounds("a", a, "276.54058", "276.54059")
    unit.bounds("b", b, "-4.95993", "-4.95992")
    R = (B + a) * (B - b).reciprocal()
    unit.bounds("rate", R, "1.906864406133", "1.906864406134")
    print("Dual", *[round(float(x.lo), 7) for x in dual])
    # The six rows, A and U losses, and the gain vanish at p1=1.
    primal = finite.eliminate(
        [[data[i][j] for i in [*range(8), 9]] + [-data[8][j]] for j in [*range(8), 9]]
    )
    w = primal[:4] + [box(1)] + primal[4:8] + [box(1), primal[8]]
    print("Critical step", *[round(float(x.lo), 8) for x in w])
    assert w[10].lo > Q("1.9") and w[10].hi < END[-1]
    assert (w[1] + 2 * box(5).sqrt()).lo > 0
    end = column(END)
    assert all(x.lo > 0 for x in end[:5]) and end[-1].lo > 3
    for point in (w, END):
        ray = finite.rates(h, pts, opening, point[:9], point[10] - 1)
        for k in "CzxM" if point is w else "CzxMAUy":
            assert dot(v[k], ray[k]).hi < 0, k
        assert dot(v["y"], ray["y"]).hi < 0
    return w


# Printed leading coefficients of v + eta(l r + m u), before applying
# the sign from the original table. At epsilon=0 some margins vanish.
def table(e, D, Y, Q0):
    Y0 = Y + e * (Y_END - Y)
    M = D * Q(1, 2) - Y0
    c = Q(1, 100) * e
    return {
        "CBy CBy": (0, 0),
        "CBy BCY": (Q("1.4"), Q("-.7")),
        "CBy BYX": (Q("1.7"), Q("-.35")),
        "CBy BXU": (Q("1.7"), Q("-.35")),
        "BCY BCY": (Y0, -Y0 * Q(1, 2)),
        "BCY BYX": (Q("1.4"), Q(".7") - Y0),
        "BYX BCY": (D - 2 * c, M - c),
        "BYX BYX": (D, M),
        "BXU CBy": (Q("2.15"), Q("-.7")),
        "BUx CBy": (Q("2.15"), Q("-.7")),
        "BXU BCY": (D - 2 * c, M),
        "BUx BCY": (D - 2 * c, M),
        "BXU BYX": (D - 2 * c, M + c),
        "BXU BXU": (D, M),
        "BUx BYX": (D - 2 * c, M + 2 * c),
        "BUx BXU": (D, M + 2 * c),
        "BNy CBy": (0, -1),
        "BNy BCY": (1, Q("-1.5")),
        "BNy BYX": (1, Q("-1.5")),
        "BNy BXU": (1, Q("-1.5")),
        "BNy BUx": (1, Q("-1.5")),
        "BNy BxN": (c, Q0 + c * Q(1, 2)),
        "BNy BNy": (0, Q0),
        "CWY BCY": (Y0, 1),
        "CWY BYX": (Q("1.4"), 1),
        "AVI BNy": (0, Q0 + c),
        "AVI BUx": (1, 0),
        "AVI BxN": (c, Q0 + 2 * c),
    }


def blend(e):
    return [q + e * (z - q) for q, z in zip(w, END, strict=True)]


def read(a, g):
    if a == "AVI" and g in ("BNy", "BUx", "BxN"):
        return "AVI " + g
    return (
        names[frozenset(a.translate(retract))]
        + " "
        + names[frozenset(g.translate(retract))]
    )


FLAT = {
    "B": (Q(-1, 2), -1),
    "Y": (-1, 0),
    "C": (0, 0),
    "X": (0, 0),
    "U": (Q(1, 2), -1),
    "y": (Q(1, 2), -1),
    "N": (0, -2),
}
BASIS = ((0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1))


def exact(k, base, key, e, params):
    # Flat level comparisons are affine in (D,Y,Q0) at each e.
    d, y, q = params
    l, m = table(e, d, y, q)[key]
    high = y + e * (Y_END - y)

    def at(i):
        a, b = FLAT[i]
        return l * a + m * b + {"X": high - d, "U": -d, "Y": high, "N": q}.get(i, 0)

    return at(k) - at(base)


def zero(a, g, k):
    key = read(a, g)
    l = key.split()[0]
    if k.startswith("unmatched"):
        base = min(set(a.translate(retract)) & set(g.translate(retract)))
        return all(exact(k[-1], base, key, 0, p) == 0 for p in BASIS)
    if k.startswith("v "):
        return set(k[2:]) <= set("Nj")
    if k.endswith("BB") and l in ("BUx", "BXU", "BYX"):
        return all(table(0, d, y, q)[key] == (d, d * Q(1, 2) - y) for d, y, q in BASIS)
    if k == "near VB":
        return all(table(0, d, y, q)[key] == (0, q) for d, y, q in BASIS)
    return False


def margins(a, g, e):
    key = read(a, g)
    l, m = table(e, D, Y, Q0)[key]
    sgn = TILT[key][2] if key in TILT else -1
    step = blend(e)
    ray = rays[e]
    u = Y + e * (Y_END - Y)
    heights = {"X": u - D, "U": -D, "Y": u, "N": Q0}
    aa, gg = a.translate(retract), g.translate(retract)
    common = sorted(set(aa) & set(gg))

    def level(k):
        return sgn * (
            heights.get(k, box(0)) + l * pts[k][0] + m * pts[k][1] * h.reciprocal()
        )

    base = common[0]
    for k in common:
        assert k in FLAT
        assert all(exact(k, base, key, e, params) == 0 for params in BASIS)
    for word, side in ((aa, -1), (gg, 1)):
        for k in sorted(set(word) - set(common)):
            if k in "xW":
                assert (side * sgn * pts[k][2]).lo > 0
            else:
                yield "unmatched " + k, side * (level(k) - level(base))
    drop0 = Q0 * (w[1] + 2 * box(5).sqrt())
    drop = drop0 + e * (DROP_END - drop0)
    for k in common:
        i, j = a[aa.index(k)], g[gg.index(k)]
        for old in [box(1), box(0)]:
            rise = step[10] - 1
            if k not in "BY":
                assert k in "CXUyN"
                gain = ray[k][2] + h * (old * (i == "A") - (old + rise) * (j == "A"))
                yield "v " + i + j, sgn * gain
                continue
            weight = (old + rise) * (j == "V") - old * (i == "V")
            dr, du, _ = sub(ray[k], scale(weight, opening["V"]))
            dv = -(drop if k == "B" else DROP_Y) - VT * e * weight
            yield (
                ("near " if old.lo else "far ") + i + j,
                sgn * (dv + l * dr + m * du * h.reciprocal()),
            )


def tilt(a, g):
    # Each margin is at most quadratic in epsilon.
    count = 0
    for (k, base), (_, plus), (_, minus) in zip(
        *(margins(a, g, e) for e in (0, 1, -1)), strict=True
    ):
        if base.lo > 0:
            continue
        grad = (plus - minus) * Q(1, 2)
        assert zero(a, g, k) and grad.lo > 0, (a, g, k, base.lo, grad.lo)

        count += 1
    return count


names = {frozenset(x): x for x in reduced()[0]}
# Some pairs at epsilon=0 require the normal of an active face.
WEAK = {
    "AzM": ["ACz", "AIZ", "AZC", "AzM", "Cyz"],
    "CWY": ["ACz", "AIZ", "AVI", "AZC", "BCY", "ByC", "CWY", "CZW", "Cyz"],
    "AMj": ["AzM", "AMj"],
}


def special(a, g):
    if a in WEAK.get(g, []):
        return g
    if a == "AMj" and g in ("AjV", "BNy", "BxN"):
        return "down"
    if a == "BYX" and g == "CWY":
        return "up"
    return None


def strict(a, g):
    aa, gg = a.translate(labels), g.translate(labels)
    common = sorted(set(aa) & set(gg))
    if not common:
        assert finite.support([], [sub(pts[j], pts[i]) for i, j in product(a, g)])
        return
    base = pts[common[0]]
    eq = [sub(pts[k], base) for k in common[1:]]
    leftovers = [
        (k, scale(side, sub(pts[k], base)))
        for word, side in ((aa, -1), (gg, 1))
        for k in word
        if k not in common
    ]
    rows = [val for k, val in leftovers]
    kind = special(a, g)
    if kind:
        if kind in WEAK:
            axis = scale(-1 if kind == "CWY" else 1, normal(kind))
            plane = set(kind.translate(labels))
            weak = {"CWY": {"CC", "IC", "YY"}, "AMj": {"MM"}, "AzM": {"zz", "Zz"}}[kind]
        elif kind == "down":
            axis = (0, 0, -1)
            plane = set("BCyNY")
            weak = {"jN", "jj"}
        else:
            axis = (0, 1, 1)
            plane = set("CY")
            weak = {"YY"}
        assert set(common) <= plane
        for k, val in leftovers:
            assert k in plane or dot(axis, val).lo > 0, (a, g, k)
        if rows:
            assert finite.support(eq, rows)
    for k in common:
        i, j = a[aa.index(k)], g[gg.index(k)]
        if i.translate(retract) != j.translate(retract):
            assert (i in "XU") != (j in "XU")
            vertical = (box(0), box(0), box(1 if i in "XU" else -1))
            if kind:
                assert dot(axis, vertical).lo > 0
            else:
                rows.append(vertical)
            continue
        for old in [0, 1]:

            def matched(e, i=i, j=j, old=old):
                step = blend(e)

                # Absolute opening weights, normalized by the sum of the
                # step scales between the two chosen levels.
                def split(label, p):
                    # M and W already include the opening in their bar solves.
                    factor = ZM * e if label == "Z" else int(label in "AIVj")
                    return scale(p * factor, opening[label])

                return add(
                    sub(rays[e][i.translate(retract)], split(j, old + step[10] - 1)),
                    split(i, old),
                )

            val = matched(0)
            if not kind:
                rows.append(val)
            elif i + j in weak:
                # The constant vanishes by the named row of the system.
                assert dot(axis, sub(matched(1), matched(-1))).lo > 0, (a, g, i, j)
            else:
                assert dot(axis, val).lo > 0, (a, g, i, j)
    if not kind:
        assert finite.support(eq, rows), (a, g)


def compare():
    n = weak = 0
    count = 0
    for a, g in product(faces, repeat=2):
        if read(a, g) in table(0, D, Y, Q0):
            count += tilt(a, g)
            n += 1
        else:
            strict(a, g)
            weak += int(special(a, g) != None)
    assert (n, weak, count) == (47, 20, 49)
    print("Tilt, weak, strict", n, weak, len(faces) ** 2 - n - weak)
    print("Zero tilt margins", count)


def piercing():
    # Signed normal toward layer 2. At the critical step the segment
    # j1 x1 crosses B2 x2 N2 at positive barycentric weight on B2.
    axis = scale(-1, normal("BxN"))
    start = add(rays[0]["N"], opening["j"])
    end = rays[0]["x"]
    a, b = dot(axis, start), dot(axis, end)
    assert a.hi < 0 < b.lo
    t = -a * (b - a).reciprocal()
    unit.bounds("fraction along jx", t, ".1051", ".1052")
    assert (start[0] + t * (end[0] - start[0])).lo > Q("3.81")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        h, pts = unit.frame()
        mats, opening = unit.columns(h, pts, False)
        v, mu, B, D, Q0, Y = optimizer(h, pts, mats)
        w = solution()
        rays = {
            e: finite.rates(
                h,
                pts,
                opening,
                blend(e)[:9],
                blend(e)[10] - 1,
                ZM * e * (blend(e)[10] - 1),
            )
            for e in (0, 1, -1)
        }
        compare()
        piercing()
    finally:
        Box.scale = old
