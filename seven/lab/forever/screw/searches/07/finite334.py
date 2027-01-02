"""Finite stack bounds and exact example for finite334.md. Run python3 -BS finite334.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import cross, dot, sub, vsum
from eight import cramer
from motion import add, scale
from sample334 import norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import edges, faces, labels, reduced, retract
from splitsample import seg
from spread334 import TILT
from unit334 import ACTIVE, SEED, columns, evaluate, frame, tilts
from unitsample import image

RAY = tuple(
    map(
        Q,
        ["24.90", "-4.53", ".01", "-47.095", "1", "3.655", "-4.326", "-.01", "-24.222"],
    )
)
OPENING = Q("1.1")
DROP = Q("18.675")
FACTOR = Q("2.1")
PATCH = [*faces, "Bxj"]


def rates(h, pts, opening, params, p, split_z=0):
    r, s, t, C, X, U, y, N, z = params
    w = {"B": (box(r), h * s, box(0)), "Y": (box(r + Q(3, 2) * (t - s)), h * t, box(0))}

    def solve(k, base, b=None):
        rows = [sub(pts[k], pts[i]) for i in base]
        rhs = [dot(v, w[i]) for v, i in zip(rows, base, strict=True)]
        if b is not None:
            rows.append((box(0), box(0), box(1)))
            rhs.append(h * b)
        w[k] = cramer(*zip(*rows, strict=True), rhs)

    for k, base, b in (
        ("C", "BY", C),
        ("X", "BY", X),
        ("U", "BX", U),
        ("y", "BC", y),
        ("N", "By", N),
        ("z", "Cy", z),
    ):
        solve(k, base, b)
    solve("x", "BUN")
    for k in "AZIVj":
        w[k] = sub(
            w[k.translate(retract)], scale(split_z if k == "Z" else p, opening[k])
        )
    solve("W", "CZY")
    solve("M", "Azj")
    return w


def eliminate(rows):
    n = len(rows)
    for i in range(n):
        p = next(j for j in range(i, n) if rows[j][i].lo * rows[j][i].hi > 0)
        rows[i], rows[p] = rows[p], rows[i]
        rows[i] = scale(rows[i][i].reciprocal(), rows[i])
        for j in range(n):
            if j != i:
                rows[j] = sub(rows[j], scale(rows[j][i], rows[i]))
    return [r[-1] for r in rows]


def upper(h, pts, opening, v, mu):
    def normal(f):
        a, b, c = map(pts.get, f)
        return scale(h.reciprocal(), cross(sub(b, a), sub(c, a)))

    def column(params):
        r, s, t, C, U, y, N, z, p1, p2 = params
        w = rates(h, pts, opening, (r, s, t, C, 0, U, y, N, z), p2 - p1)
        rows = [
            dot(normal("AMj"), w["M"]),
            -h * (y + p1),
            -h * N,
            dot(normal("AzM"), w["z"]),
            h * U,
            -dot(normal("CWY"), w["C"]),
            -dot(normal("CWY"), w["Y"]),
            box(Q(".081") * r - s - Q("3.86") * p1),
        ]
        cost = -sum(2 * mu[k] * dot(v[k], w[k]) for k in "CzxM")
        return rows + [cost]

    root = box(5).sqrt()
    inv = (h * Q("85.8")).reciprocal()
    assert (6 * inv).hi < Q(".081") and (root * (2 - 20 * inv)).lo > Q("3.86")
    data = [column([int(i == j) for j in range(10)]) for i in range(10)]
    dual = eliminate(data[:8])
    assert min(k.lo for k in dual) > 0
    a, b = [row[-1] - dot(row[:-1], dual) for row in data[8:]]
    assert a.lo > 137 and b.lo > Q("14.9")
    assert Q("294.52") + 137 > Q("1.54") * (Q("294.52") - Q("14.9"))
    assert (2 * Q("294.52") * (9 * h).reciprocal()).hi < 76
    print("Dual weights", *[round(float(k.lo), 5) for k in dual])
    print("Opening gains", float(a.lo), float(b.lo))


def support(eq, rows):
    # Select rays with approximate signs. Each selected axis is exactly
    # perpendicular to every equality by construction. Certify their sum.
    axes = [tuple(box(int(i == j)) for j in range(3)) for i in range(3)]
    rays = (
        [eq]
        if len(eq) == 2
        else product(eq, rows + axes)
        if eq
        else combinations(rows + axes, 2)
    )

    def near(v):
        return tuple(float(k.lo) for k in v)

    approx = list(map(near, rows))
    good = []
    for x, y in rays:
        a = cross(near(x), near(y))
        dots = [dot(a, r) for r in approx]
        if min(dots) >= -1e-8:
            good.append(cross(x, y))
        elif max(dots) <= 1e-8:
            good.append(cross(y, x))
    if not good:
        return False
    axis = vsum(good)
    return all(dot(axis, v).lo > 0 for v in rows)


def across(h, pts, w):
    names = {frozenset(x): x for x in reduced()[0]}
    table = {
        **TILT,
        "BUx BYX": (6, 10, 1),
        "BXU BXU": (16, 4, 1),
        "BUx BXU": (16, 8, 1),
    }
    ends = (0, 1 / (FACTOR - 1))

    def matched(i, j, u):
        return sub(scale(1 + u, w[j]), scale(u, w[i]))

    count = 0
    for f, g in product(PATCH, repeat=2):
        a, b = f.translate(retract), g.translate(retract)
        key = names[frozenset(a)] + " " + names[frozenset(b)]
        if key in table:
            # tilts() checks unmatched corners, drop coefficients and rank.
            count += 1
            l, m, sgn = table[key]
            for k, u in product(sorted(set(a) & set(b)), ends):
                i, j = f[a.index(k)], g[b.index(k)]
                dr, du, dv = matched(i, j, u)
                if k in "BY":
                    du = du * h.reciprocal()
                    dv = -DROP - OPENING * ((1 + u) * (j == "V") - u * (i == "V"))
                    dv += (l * dr + m * du) * Q(1, 4)
                    if "N" in a and "N" in b:
                        assert sgn == -1 and du.hi < 0
                assert (sgn * dv).lo > 0, (f, g, k, u, dv.lo)
            continue
        a, b = f.translate(labels), g.translate(labels)
        common = sorted(set(a) & set(b))
        if not common:
            rows = [sub(pts[j], pts[i]) for i, j in product(a, b)]
            assert support([], rows), (f, g)
            continue
        base = pts[common[0]]
        eq = [sub(pts[i], base) for i in common[1:]]
        rows = [sub(base, pts[i]) for i in a if i not in common]
        rows.extend(sub(pts[j], base) for j in b if j not in common)
        for k in common:
            i, j = f[a.index(k)], g[b.index(k)]
            if i.translate(retract) != j.translate(retract):
                assert (i in "XU") != (j in "XU")
                rows.append((box(0), box(0), box(1 if i in "XU" else -1)))
            else:
                rows.extend(matched(i, j, u) for u in ends)
        assert support(eq, rows), (f, g)
    assert count == 46 and len(PATCH) ** 2 - count == 278
    print("278 common strict supports and 46 tilts pass at both ratio endpoints.")


def bounds():
    h, pts = frame()
    mats, opening = columns(h, pts, False)
    # First certified cube in unit334.certify(False).
    rad = Q(1, 10**11)
    seed = [Box(Q(k) - rad, Q(k) + rad) for k in SEED.split()]
    v = {k: evaluate(cols, seed) for k, cols in mats.items()}
    upper(h, pts, opening, v, dict(zip(ACTIVE, seed[9:], strict=True)))
    w = rates(h, pts, opening, RAY, OPENING, OPENING / 100)
    for k in pts:
        if k in "BNjXYWV":
            assert norm2(v[k]).hi < Q(".9")
        else:
            assert dot(v[k], w[k]).hi < 0, k
    y, N = RAY[6:8]
    gain = (
        12 * box(10).sqrt() * (y - RAY[5])
        - (N - y + RAY[3])
        + Q("239.5") * OPENING
        - Q(".04") * box(5).sqrt()
    )
    assert Q("3.28") < gain.lo <= gain.hi < Q("3.29")
    print("Ball and bearing checks pass, gain", float(gain.lo))
    across(h, pts, w)


GRID = 10**60


def grid(x):
    v = (x.lo + x.hi) * GRID // 2
    assert v - 1 <= x.lo * GRID <= x.hi * GRID <= v + 1
    return v


def disk(h, ref, lam, eta):
    motion = [box(Q(k) * eta) for k in SEED.split()]
    d, b, f = motion[6:9]
    t = d * Q(1, 4)
    r, s, u, C, X, U, y, N, z = RAY
    a = -OPENING * lam
    x = {"B": add(ref["B"], (r * lam, h * s * lam, -h * t * DROP * lam))}
    du = h * (1 + (u - s) * lam)
    x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * u * lam, x["B"][2])
    dv = {
        "C": C * lam,
        "X": -3 * t + X * lam,
        "U": -d + U * lam,
        "y": y * lam,
        "N": b + N * lam,
        "z": f + z * lam,
        "A": y * lam + a,
        "Z": f + z * lam + a / 100,
        "I": C * lam + lam * a / 100,
        "V": -t * DROP * lam + t * a,
    }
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
        k, i, j, *w = step
        third = x[w[0]] if w else ref[k][2] + h * dv[k]
        x[k] = sphere(x[i], x[j], third, ref[k])
        bars.update("".join(sorted((k, l))) for l in step[1:])
    assert bars == edges | {"jx"}
    for i, j in bars:
        v = norm2(sub(x[i], x[j]))
        assert v.lo <= 1 <= v.hi
    x = {k: image(v, motion[:3], motion[3:6]) for k, v in x.items()}
    assert max(norm2(sub(x[k], ref[k])).hi for k in x) < eta**2
    rounded = {k: tuple(map(grid, v)) for k, v in x.items()}
    for i, j in combinations([*faces, "xj"], 2):
        sh = set(i) & set(j)
        if len(sh) == 2:
            b0, b1 = sorted(sh)
            c, e = next(iter(set(i) - sh)), next(iter(set(j) - sh))
            v = dot(cross(sub(x[b1], x[b0]), sub(x[c], x[b0])), sub(x[e], x[b0]))
            assert v.lo * v.hi > 0
        elif sh:
            assert vertex(rounded, i, j, next(iter(sh))), (i, j)
        elif j == "xj":
            assert seg(rounded, i), (i, j)
        else:
            assert separate(rounded, rounded, i, j, 0), (i, j)
    return rounded


def example(n, eta, coefficient, last, gap):
    h, ref = frame()
    s = box(eta * Q(coefficient))
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    family = [disk(h, ref, eta * FACTOR**i * Q(last), eta) for i in range(1 - n, 1)]
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(PATCH, repeat=2):
            assert separate(x, y, f, g, GRID * gap), (i, j, f, g)
    print(n, "disks, sin(q)/eta =", float(s.lo / eta), "gap >", float(gap))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        bounds()
        Box.scale = 10**105
        example(2, Q(1, 10**10), "85.80275", ".000018", Q(1, 10**28))
        example(8, Q(1, 10**14), "85.80272625", ".00001", Q(1, 10**38))
    finally:
        Box.scale = old
    tilts()
