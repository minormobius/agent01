"""Sharp rate with the extra xj segments clear. Run python3 -BS clear334.py."""

from fractions import Fraction as Q
from itertools import product

import finite334 as finite
import rate334 as base
import unit334 as unit
from check import dot, sub
from motion import add, scale
from shut import Box, box
from slide334 import labels, retract

END = list(
    map(
        Q,
        [
            "23.36842",
            "-3.91605",
            ".01",
            "-44.35724",
            "1",
            "3.50724",
            "-4.15420",
            "-.01",
            "-22.89885",
            "1",
            "2.06033",
        ],
    )
)
DROP_END = 50
DROP_Y = 42


def front_rows():
    # Rational coordinates (r,u,v/(2 sqrt(2))). Metric diag(1,3/4,6).
    half = Q(1, 2)
    pts0 = {
        "B": (-half, -1, 0),
        "Y": (-1, 0, 0),
        "C": (0, 0, 0),
        "X": (0, 0, 0),
        "U": (half, -1, 0),
        "y": (half, -1, 0),
        "N": (0, -2, 0),
        "x": (0, Q(-4, 3), Q(-1, 3)),
    }
    back = (1, half, 1)
    side = (0, -1, 1)
    for axis, word in [(back, "BxN"), (side, "BUx")]:
        assert len({dot(axis, pts0[i]) for i in word}) == 1
    for j in range(5):
        r, s, t, v, m = [Q(i == j) for i in range(5)]
        u = -s + t * half
        d = {
            "B": (r, s, 0),
            "Y": (r + 3 * half * (t - s), t, 0),
            "C": (r + 3 * half * (t - s), 2 * s - t, 0),
            "U": (r, 3 * s - 2 * t, v),
            "N": (r + 3 * half * (s - t), 2 * s - t, -m),
            "x": (
                r + half * (s - t) + 2 * v,
                2 * s - t + Q(4, 3) * (v + 2 * m),
                (v - m) / 3,
            ),
        }
        d["y"], d["X"] = d["U"], d["C"]  # Only horizontal entries used on these bars.
        for a, b in (
            "BY",
            "BC",
            "CY",
            "BX",
            "XY",
            "BU",
            "UX",
            "By",
            "yC",
            "BN",
            "Ny",
            "xB",
            "xU",
            "xN",
        ):
            bar = sub(pts0[b], pts0[a])
            metric = (bar[0], Q(3, 4) * bar[1], 6 * bar[2])
            assert dot(metric, sub(d[b], d[a])) == 0
        assert dot(back, d["N"]) == r + Q(5, 2) * s - 2 * t - m
        assert d["N"][0] - dot(back, d["N"]) == u + m
        assert dot(side, d["x"]) == 2 * u - v - 3 * m
        assert dot(back, d["x"]) == r + Q(3, 2) * s - t + 3 * v + m
        assert dot(back, d["x"]) - d["x"][0] == v + m - u
    assert (6 * (Q(".081") + Q(1, 7))) ** 2 * 5 < Q("3.86") ** 2
    print("Five rational columns and the no-crossing contradiction pass.")


def solve():
    # Same six-row system as rate334, except for the fourth row.
    def column(w):
        r, s, _, C, _, U, y, N, _, p1, p2 = w
        speeds = finite.rates(h, pts, opening, w[:9], p2 - p1)
        dn = add(speeds["N"], scale(p1, opening["j"]))
        rows = [
            dot(base.normal("AMj"), speeds["M"]),
            -h * N,
            dot(base.normal("AzM"), speeds["z"]),
            -dot(base.normal("BxN"), dn),
            -dot(base.normal("CWY"), speeds["Y"]),
            D * (r + s * Q(1, 2)) - Y * s - Q0 * (s + 2 * box(5).sqrt() * p1),
        ]
        losses = {k: 2 * mu[k] * dot(v[k], speeds[k]) for k in mu}
        cost = -sum(losses[k] for k in "CzxM")
        gain = 12 * box(10).sqrt() * (y - U) - (N - y + C) + Q("239.5") * (p2 - p1)
        return rows + [losses["A"], losses["U"], cost, gain]

    data = [column([int(i == j) for i in range(11)]) for j in base.SLOTS]
    dual = finite.eliminate([row[:9] for row in data[:8]])
    assert all(x.lo > 0 for x in dual[:6])
    assert all(Q("-.807") < x.lo <= x.hi < 0 for x in dual[6:])
    a, b = [row[8] - dot(row[:8], dual) for row in data[8:]]
    unit.bounds("a", a, "162.30545", "162.30546")
    unit.bounds("b", b, "69.34929", "69.34930")
    R = (B + a) * (B - b).reciprocal()
    unit.bounds("clear rate", R, "2.028831547118", "2.028831547119")
    print("Dual", *[round(float(x.lo), 7) for x in dual])
    assert B.hi < Q("294.52") and B.lo > 294
    assert 137 > Q(".48") * (B.hi - Q("14.9"))
    assert 229 * Q("1.48") - Q(".807") * B.hi - b.hi > 30
    assert (a + b).lo > 231
    primal = finite.eliminate(
        [[data[i][j] for i in [*range(8), 9]] + [-data[8][j]] for j in [*range(8), 9]]
    )
    w = primal[:4] + [box(1)] + primal[4:8] + [box(1), primal[8]]
    print("Critical step", *[float(x.lo) for x in w])
    print("Critical drop", float((Q0 * (w[1] + 2 * box(5).sqrt())).lo))
    assert w[10].lo > 2 and w[10].hi < END[-1]
    assert (w[1] + 2 * box(5).sqrt()).lo > 0
    end = column(END)
    assert all(x.lo > 0 for x in end[:6]) and end[-1].lo > 3
    for point in (w, END):
        ray = finite.rates(h, pts, opening, point[:9], point[10] - 1)
        for k in "CzxMy" if point is w else "CzxMAUy":
            assert dot(v[k], ray[k]).hi < 0, k
    return w


def matched(i, j, old, e):
    # Velocities of the two layers divided by their common step size.
    step = base.blend(e)

    def split(label, p):
        return scale(
            p * (base.ZM * e if label == "Z" else int(label in "AIVj")), opening[label]
        )

    return add(
        sub(base.rays[e][i.translate(retract)], split(j, old + step[10] - 1)),
        split(i, old),
    )


# Only the indicated matches have zero leading product.
WEAK = {
    "AzM": (["ACz", "AIZ", "AZC", "AzM", "Cyz"], {"zz", "Zz"}),
    "CWY": (["BCY", "CWY"], {"YY"}),
    "AMj": (["AzM", "AMj"], {"MM"}),
    "BxN": (["Bxj"], {"jN"}),
}


def special(a, g):
    if a in WEAK.get(g, ([], set()))[0]:
        return g
    if a == "AMj" and g in ("AjV", "BNy", "BxN", "Bxj"):
        return "down"
    if a == "BYX" and g == "CWY":
        return "up"
    if a == "Bxj" and g == "BNy":
        return "BxN"
    return None


def strict(a, g, kind):
    aa, gg = a.translate(labels), g.translate(labels)
    common = sorted(set(aa) & set(gg))
    if not common:
        assert not kind and finite.support(
            [], [sub(pts[j], pts[i]) for i, j in product(a, g)]
        )
        return
    x = pts[common[0]]
    eq = [sub(pts[k], x) for k in common[1:]]
    leftovers = [
        (k, scale(side, sub(pts[k], x)))
        for word, side in ((aa, -1), (gg, 1))
        for k in word
        if k not in common
    ]
    rows = [val for k, val in leftovers]
    if kind:
        if kind in WEAK:
            axis = scale(-1 if kind in ("BxN", "CWY") else 1, base.normal(kind))
            plane = set(kind.translate(labels))
            weak = WEAK[kind][1]
        elif kind == "down":
            axis = (0, 0, -1)
            plane = set("BCyNY")
            weak = {"jN", "jj"}
        else:
            axis = (0, 1, 1)
            plane = set("CY")
            weak = {"YY"}
        assert set(common) <= plane
        assert all(k in plane or dot(axis, val).lo > 0 for k, val in leftovers)
        assert not rows or finite.support(eq, rows)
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
            val = matched(i, j, old, 0)
            if not kind:
                rows.append(val)
            elif i + j in weak and (kind != "BxN" or old == 1):
                # Zero by the active row at the critical step. On BxN
                # only the adjacent endpoint (old=1) is tight.
                grad2 = sub(matched(i, j, old, 1), matched(i, j, old, -1))
                assert dot(axis, grad2).lo > 0, (a, g, i, j)
            else:
                assert dot(axis, val).lo > 0, (a, g, i, j)
    if not kind:
        assert finite.support(eq, rows), (a, g)


def compare():
    n = count = weak = 0
    for a, g in product(finite.PATCH, repeat=2):
        if a == "AVI" and g == "Bxj":
            # The right tip is unmatched. Its reference height equals N's.
            count += base.tilt(a, "BxN")
            n += 1
        elif base.read(a, g) in base.table(0, D, Y, Q0):
            count += base.tilt(a, g)
            n += 1
        else:
            kind = special(a, g)
            strict(a, g, kind)
            weak += int(kind is not None)
    assert (n, weak, count) == (50, 16, 59)
    print("Tilt, weak, strict", n, weak, len(finite.PATCH) ** 2 - n - weak)
    print("Zero tilt margins", count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        front_rows()
        # Supply this run's parameters to the original tilt tests.
        base.h, base.pts = unit.frame()
        h, pts = base.h, base.pts
        mats, base.opening = unit.columns(h, pts, False)
        opening = base.opening
        v, mu, B, D, Q0, Y = base.optimizer(h, pts, mats)
        base.D, base.Q0, base.Y = D, Q0, Y
        base.END, base.DROP_END, base.DROP_Y = END, DROP_END, DROP_Y
        base.w = solve()
        base.rays = {
            e: finite.rates(
                h,
                pts,
                opening,
                base.blend(e)[:9],
                base.blend(e)[10] - 1,
                base.ZM * e * (base.blend(e)[10] - 1),
            )
            for e in (0, 1, -1)
        }
        compare()
    finally:
        Box.scale = old
