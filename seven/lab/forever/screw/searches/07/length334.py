"""The power and forced crossings under |x-j|=1. Run python3 -BS length334.py."""

from fractions import Fraction as Q
from itertools import product

import power334 as power
from check import dot, sub
from motion import add, scale
from power334 import base, finite, rates, unit
from shut import Box, box
from slide334 import faces, labels, retract

EARLY = [*base.END, Q(".00008")]
LATE = list(
    map(
        Q,
        [
            "21.87396",
            "-3.955015",
            ".01",
            "-69.45617",
            "1",
            "3.21681",
            "-20.26699",
            "-.01",
            "-49.84060",
            "1",
            "4.52964",
            "17.34455",
        ],
    )
)
DROPS = (45, 46)


def column(w):
    rows = power.column(w)
    rows[3] = -dot(base.normal("CZW"), rates(w)["C"])
    return rows


def solve_late():
    # First omit row 3. The other nine determine the step given p and d.
    slots = [*base.COLUMNS, 10, 11, 9]
    data = [column([int(i == j) for i in range(12)]) for j in slots]
    mat = list(zip(*data, strict=True))

    def response(j):
        x = finite.eliminate(
            [list(row[:9]) + [-row[j]] for i, row in enumerate(mat) if i != 2]
        )
        return x, dot(x, mat[2][:9]) + mat[2][j]

    origin, u = response(10)
    slope, v = response(9)
    P, T = origin[8], slope[8]
    k = power.kappa
    for name, x, lo, hi in [
        ("P", P, "7.17798", "7.17799"),
        ("T", T, "-.17723", "-.17722"),
        ("u", u, "124.5358", "124.5359"),
        ("v", v, "-5.5827", "-5.5826"),
    ]:
        unit.bounds(name, x, lo, hi)
    # Unique zero on [0,-u/v] of u + v d - k d/(P+T d-1).
    assert (P - T * u * v.reciprocal()).lo > 1

    def residual(d):
        return u + v * d - k * d * (P + T * d - 1).reciprocal()

    lo, hi = Q(0), Q(20)
    assert (u + hi * v).lo > 0 and residual(lo).lo > 0 and residual(hi).hi < 0
    for _ in range(52):
        mid = (lo + hi) / 2
        value = residual(mid)
        if value.lo > 0:
            lo = mid
        elif value.hi < 0:
            hi = mid
        else:
            break
    d = Box(lo, hi)
    x = list(add(origin, scale(d, slope)))
    rho = x[8]
    b = d * (rho - 1).reciprocal()
    unit.bounds("rho", rho, "4.28349753540", "4.28349753541")
    unit.bounds("B", b, "4.9741317469", "4.9741317470")
    unit.bounds("d", d, "16.33254933", "16.33254934")
    unit.bounds(
        "transverse multiplier", 1 + (1 - b * T) * k * v.reciprocal(), "-1.27", "-1.25"
    )
    data[9][2] -= k * (rho - 1).reciprocal()
    dual = finite.eliminate([row + [box(i == 8)] for i, row in enumerate(data[:10])])
    assert min(t.lo for t in dual) > 0
    print("Dual", *[round(float(t.lo), 8) for t in dual])
    w = x[:4] + [box(1)] + x[4:8] + [box(1), rho, d]
    print("Late", *[float(t.lo) for t in w])
    return w, b


def check_steps():
    power.setup()
    base.v, base.mu, base.B = power.v, power.mu, power.B
    normals = base.normal("CWY"), base.normal("CZW")
    assert dot(*normals).lo > Q(".77")
    early = [*base.solution(), box(0)]
    late, b = solve_late()
    beta = 1 - power.log_interval(early[10]) * power.log_interval(late[10]).reciprocal()
    unit.bounds("beta", beta, ".55631454849", ".55631454851")
    for index, (ideal, end) in enumerate([(early, EARLY), (late, LATE)]):
        assert Q("1.9") < ideal[10].lo < ideal[10].hi < end[10] < 5
        assert 0 < end[11] < b.lo * (end[10] - 1)
        assert EARLY[11] < Q(".0001") * (EARLY[10] - 1)
        assert ideal[1].hi < Q("-3.87")
        assert (power.Q0 * (ideal[1] + 2 * box(5).sqrt())).lo > 46
        ray = rates(ideal)
        other = rates(end)
        for k in "CzxMyA" if index else "CzxMy":
            assert dot(power.v[k], ray[k]).hi < 0, k
        for k in "CzxMyAU":
            assert dot(power.v[k], other[k]).hi < 0, k
        for i, n in enumerate(normals):
            if i == index:
                assert dot(n, other["C"]).hi < 0
            else:
                assert dot(n, ray["C"]).hi < 0
        vals = column(end)
        vals[2] -= power.kappa * (b if index else Q(".0001"))
        assert min(t.lo for t in (vals if index else vals[:-1])) > 0
        assert vals[8].lo > 3
        print("Strict", *[round(float(t.lo), 6) for t in vals])

        # The piercing determinant uses unit normals as in rate334 section 8.
        j = add(ray["N"], power.opening["j"])
        x = ray["x"]
        D = dot(base.normal("BxN"), j)
        E = -dot(base.normal("BxN"), x)
        F = E * j[0] + D * x[0]
        shift = dot(base.normal("BxN"), power.opening["j"])
        assert 10 < shift.lo < shift.hi < 11 and (shift - D).lo > 8
        t = D * (D + E).reciprocal()
        lo, hi = (".119", ".121") if index else (".105", ".106")
        unit.bounds("fraction", t, lo, hi)
        assert D.lo > Q("1.7") and E.lo > 14 and F.lo > 63
        print("Piercing", *[float(t.lo) for t in (D, E, F)])
    return early, late, b


CZW_LEFT = {"ACz", "AIZ", "AVI", "AZC", "BCY", "ByC", "CWY", "CZW", "Cyz"}


def test_face(a, g, tests, kinds=("E", "L")):
    # One axis for all chronological combinations of early and late steps.
    aa, gg = a.translate(labels), g.translate(labels)
    points = power.pts
    common = sorted(set(aa) & set(gg))
    if not common:
        assert finite.support([], [sub(points[j], points[i]) for i, j in product(a, g)])
        return 0
    x = points[common[0]]
    eq = [sub(points[k], x) for k in common[1:]]
    leftovers = [
        (k, scale(side, sub(points[k], x)))
        for word, side in [(aa, -1), (gg, 1)]
        for k in word
        if k not in common
    ]
    rows = [val for k, val in leftovers]
    kind = "CZW" if a in CZW_LEFT and g == "CZW" else base.special(a, g)
    if kind:
        if kind == "up":
            plane, axis = set("CY"), (0, 1, 1)
        elif kind == "down":
            plane, axis = set("BCyNY"), (0, 0, -1)
        else:
            plane = set(kind.translate(labels))
            axis = scale(-1 if kind in ("CWY", "CZW") else 1, base.normal(kind))
        assert set(common) <= plane
        assert all(k in plane or dot(axis, val).lo > 0 for k, val in leftovers), (a, g)
        assert not rows or finite.support(eq, rows)
    for k in common:
        i, j = a[aa.index(k)], g[gg.index(k)]
        key = i.translate(retract)
        if key != j.translate(retract):
            assert (i in "XU") != (j in "XU")
            vertical = (box(0), box(0), box(1 if i in "XU" else -1))
            if kind:
                assert dot(axis, vertical).lo > 0
            else:
                rows.append(vertical)
            continue
        for q, pair in enumerate(tests):

            def vel(data, key=key, i=i, j=j):
                ray, left, right = data
                return add(sub(ray[key], right[j]), left[i])

            value = vel(pair[0])
            if not kind:
                rows.append(value)
                continue
            # These zeros follow exactly from the defining rows, not rounding.
            kind_step = kinds[q // 3]  # three choices of left openings per step
            late = kind_step in ("L", "T")
            tie = {
                "up": i + j == "YY",
                "down": i + j in ("jN", "jj"),
                "CWY": i + j == "YY"
                or (i + j in ("CC", "IC") and kind_step in ("E", "P", "Q"))
                or (i + j == "WW" and late),
                "CZW": kind_step == "L" and i + j in ("CC", "IC"),
                "AMj": i + j == "MM",
                "AzM": (i + j in ("zz", "Zz") and not late)
                or (i + j == "Zz" and late and q % 3 == 2),
            }[kind]
            test = dot(axis, value)
            if tie:
                assert test.lo <= 0 <= test.hi and dot(axis, vel(pair[1])).lo > 0, (
                    a,
                    g,
                    i,
                    j,
                    q,
                )
            else:
                assert test.lo > 0, (a, g, i, j, q, test.lo)
    if not kind:
        assert finite.support(eq, rows), (a, g)
    return int(bool(kind))


def test_tilts(tilts, early, late, extra=()):
    # A step and the common tilt use different interpolation parameters.
    # At BB certify the two derivative contributions independently.
    base.VT = 0
    steps = [(early, EARLY, DROPS[0], 38), (late, LATE, DROPS[1], 38), *extra]
    for lift in [Q(".83"), Q(".855")]:
        base.Y_END = lift
        terms = {}
        for step, end, drop, drop_y in steps:
            base.DROP_END, base.DROP_Y = drop, drop_y
            base.w, base.END = step[:11], end[:11]
            base.rays = {
                e: rates([x + e * (y - x) for x, y in zip(step, end, strict=True)])
                for e in (0, 1, -1)
            }
            count = 0
            for a, g in tilts:
                key = base.read(a, g)
                for (label, x), (_, plus), (_, minus) in zip(
                    *(base.margins(a, g, e) for e in (0, 1, -1)), strict=True
                ):
                    if x.lo > 0:
                        continue
                    grad = (plus - minus) * Q(1, 2)
                    assert base.zero(a, g, label) and x.hi >= 0
                    assert grad.lo > 0, (a, g, label)
                    count += 1
                    if label.endswith("BB"):
                        sign = base.TILT[key][2] if key in base.TILT else -1
                        l0, m0 = base.table(0, power.D, power.H, power.Q0)[key]
                        l1, m1 = base.table(1, power.D, power.H, power.Q0)[key]
                        tilt = sign * ((l1 - l0) * step[0] + (m1 - m0) * step[1])
                        terms.setdefault((a, g, label), []).append((grad - tilt, tilt))
            assert count == 49
        assert terms and all(len(pair) == len(steps) for pair in terms.values())
        minimum = min(
            x.lo + y.lo
            for pair in terms.values()
            for (x, _), (_, y) in product(pair, repeat=2)
        )
        assert minimum > (Q("1.37") if extra else Q("1.83"))
        print("BB derivative bound", float(minimum))


def compare(early, late, b):
    # Use the endpoint and tilt generators of power334 and rate334.
    power.EARLY_END, power.LATE_END = EARLY, LATE
    tests = list(power.corners(early, late, b))
    assert len(tests) == 6
    tilts = []
    weak = 0
    for a, g in product(faces, repeat=2):
        if base.read(a, g) in base.table(0, power.D, power.H, power.Q0):
            tilts.append((a, g))
        else:
            weak += test_face(a, g, tests)
    print("Tilt, weak, strict", len(tilts), weak, len(faces) ** 2 - len(tilts) - weak)
    assert (len(tilts), weak) == (47, 29)
    test_tilts(tilts, early, late)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        compare(*check_steps())
    finally:
        Box.scale = old
