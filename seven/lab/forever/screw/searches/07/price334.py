"""Exact tests of price334.md. Run python3 -BS price334.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from bearing334 import across, planes, rates, rotation
from check import D, K, cross, dot, root, sub, vec
from motion import add, scale
from offset334 import certificate
from sample334 import GRID, grid, norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import P, construction, edges, faces, five, neg, split_direction
from slide334 import g as metric
from split334 import R, linear
from splitsample import seg
from spread334 import ZERO, sign

OPEN = {
    "A": scale(2, R),
    "Z": scale(2, R),
    "I": R,
    "V": vec(-6 * five, 0, 0),
    "j": vec(-9 * five, -2 * five, 0),
}


def columns():
    # Multiply d,r by four. Each limiting ray has degree <=1 in cos p,sin p.
    # Three distinct points on the circle certify the identities.
    for m in range(3):
        k, c, s = 1 + m * m, 1 - m * m, 2 * m
        assert c * c + s * s == k * k
        for a in (0, 2):
            d = 8 * five * c - K(2 * s * a)
            r = -12 * five * ((k + c) * a - c) + K(3 * s * a)
            if a:
                assert 2 * r == -48 * five * k - 3 * d
            else:
                assert 2 * r == 3 * d
    # At p=0 the ratio squared is 4(r/d)^2+3, r/d = 3/2 - 3(2+b).
    assert 9**2 + 3 == 84 and 3**2 + 3 == 12
    assert 5**2 * 84 < 54**2
    assert metric(OPEN["j"], OPEN["j"]) == 4 * 84 * (five * five)
    assert metric(sub(P["N"], P["x"]), OPEN["j"]) == 288 * five
    for face, base in (("V", "AI"), ("j", "AV")):
        for q in base:
            assert metric(sub(P[face], P[q]), sub(OPEN[face], OPEN[q])) == ZERO
    # Crude allowances in the stability estimate, cos p > 99/100.
    assert sign(99 * five * (K(9) - 2 * root(3)) - K(1000)) > 0
    assert sign(2 * K(9) - root(6) - 10 * root(2)) > 0


def supports(s):
    def direction(x, y):
        if x in "XU" or y in "XU":
            return split_direction(x, y)
        assert (x in OPEN) != (y in OPEN)
        w = OPEN[y] if y in OPEN else neg(OPEN[x])
        return scale(s, w)

    by_c = "ByC"
    by_n = "BNy"
    if s > 0:
        table = {
            ("AVI", "BCY"): "BCY",
            ("AVI", "BYX"): "BCY",
            ("AVI", "BXU"): "BCY",
            ("AVI", "BUx"): "BCY",
            ("AVI", "BxN"): "BCY",
            ("AVI", "BNy"): by_c,
            ("AVI", "ByC"): by_c,
            **{
                ("AjV", f): by_n
                for f in ("BCY", "BYX", "BXU", "BUx", "BxN", "BNy", "ByC")
            },
            ("AMj", "BxN"): by_n,
            ("AMj", "BNy"): by_n,
        }
    else:
        table = {(f, q): q for f in ("AVI", "AjV") for q in (by_c, by_n)}
        table.update({("AVI", q): "BXU" for q in ("BXU", "BUx")})
        table.update({("AjV", q): "cut" for q in ("BXU", "BUx")})
    assert set(table) <= set(combinations(faces, 2))
    # Strictly above and weakly below (or vice versa) in the plane tests.
    if s > 0:
        above = {"BCY": "AVI", by_c: "AVI", by_n: "AjVM"}
        below = {"BCY": "BCYXUxN", by_c: "ByCN", by_n: "BCYXUxNy"}
    else:
        above = {"BXU": "AVI", "cut": "AjV", by_c: "ByC", by_n: "BNy"}
        below = {"BXU": "BXUx", "cut": "BXUx", by_c: "AVIj", by_n: "AVIj"}
    for (f, h), name in table.items():
        up, down = (h, f) if s < 0 and name in (by_c, by_n) else (f, h)
        assert set(up) <= set(above[name]) and set(down) <= set(below[name])
    for f, h in combinations([*faces, "xj"], 2):
        if (f, h) not in table:
            certificate(f, h, direction)
    # Gradients in units lambda/4000 at the flat origin.
    v = rates()
    gradients = {"BCY": (-800, -400), by_c: (-640, -480), by_n: (-640, -310)}
    for name, grad in gradients.items():

        def gain(q, grad=grad):
            return 72 * v[q][2] - dot(grad, sub(P[q], P["B"])[:2])

        assert all(gain(q) == ZERO for q in name)
        if name == "BCY":
            assert sign(gain("y")) > 0
        if name == by_n:
            assert sign(gain("C")) < 0 and sign(gain("Y")) < 0
        else:
            assert sign(gain("N")) < 0

    # Flat t coefficient of v+2t(r+u) through B,X,U and v+2tr
    # through B,U. At positive p the latter also subtracts tan(p)*u.
    for m in (2, 0):

        def value(q, m=m):
            r, u, _ = sub(P[q], P["B"])
            return 2 * r + m * u + K(72 * {"U": -2, "X": -3}.get(q, 0))

        assert value("B") == value("U") == ZERO
        assert sign(value("y")) > 0
        if m:
            assert value("X") == ZERO and sign(value("C")) > 0
        else:
            assert sign(value("X")) < 0 < sign(value("N"))
    assert sign(12 * five - K(1)) > 0
    assert sign(K(20 * 99) - 200 * five) > 0
    assert sign(P["x"][2]) < 0 < sign(P["M"][2])
    print(f"Sign {s:+}: {136 - len(table)} strict, {len(table)} plane and 17 xj tests.")


# Eight disks, alternating signs, four at the sharp coefficient
# and four slightly above. Coordinates here are orthonormal.
T = Q(1, 10**5)
STEP = Q(1, 10**8)
SINE = Q(1, 1000)
GAP = GRID // 10**14


def disk(index, ref, h, cosine, target):
    lam = (index + 1) * STEP
    a = (-1) ** index * Q(1, 10**11)
    x = {"B": add(ref["B"], (lam, box(0), -h * T * lam))}
    du = h * (1 + lam / 100)
    x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * (lam / 100), -h * T * lam)
    dv = {
        "C": -lam / 5,
        "X": -3 * T + lam / 10,
        "U": -2 * T + lam / 100,
        "y": -4 * lam / 25,
        "N": -SINE - lam / 400,
        "z": -lam / 5,
        "B": -T * lam,
    }
    bars = {"BY"}

    def turn(point, s):
        r, u, v = point
        return r, cosine * u + s * v, cosine * v - s * u

    def run(steps):
        for step in steps:
            q, i, k, *c = step
            if q == "j":
                u, v, w, r = [turn(z, SINE) for z in (x[i], x[k], x["N"], ref[q])]
                x[q] = turn(sphere(u, v, w[2] + cosine * h * T * a, r), -SINE)
            else:
                third = x[c[0]] if c else ref[q][2] + h * dv[q]
                x[q] = sphere(x[i], x[k], third, ref[q])
            bars.update("".join(sorted((q, z))) for z in step[1:])

    run(["CBY", "XBY", "UBX", "yBC", "NBy", "xBUN", "zCy"])
    dv["I"] = dv["C"] + a
    dv["V"] = dv["B"] + T * a

    def test(b):
        dv["A"] = dv["y"] + (2 + b) * a
        dv["Z"] = dv["z"] + (2 + b) * a
        run(["ACz", "ZCA", "IAZ", "VAI", "jAV"])
        e = norm2(sub(x["j"], x["x"])).sqrt() - 1
        length = norm2(sub(x["j"], x["N"])).sqrt()
        assert (e * (1 / a)).lo > Q("2.23") and (e * (1 / a)).hi < Q("2.24")
        return length - target * e * (1 if a > 0 else -1)

    bound = T / (20 * SINE)
    assert test(-bound).hi < 0 < test(bound).lo
    # Bisection just picks a bracket. The signs and whole interval are checked again.
    lo, hi = -bound, bound
    for _ in range(140):
        mid = (lo + hi) / 2
        v = test(mid)
        if v.lo > 0:
            hi = mid
        elif v.hi < 0:
            lo = mid
        else:
            break
    assert test(lo).hi < 0 < test(hi).lo
    assert hi - lo < Q(1, 10**44)
    val = test(Box(lo, hi))
    assert val.lo <= 0 <= val.hi
    run(["MAzj", "WCZY"])
    assert bars == edges
    for i, k in bars:
        y = norm2(sub(x[i], x[k]))
        assert y.lo <= 1 <= y.hi
    return x


def sample():
    h = box(Q(3, 4)).sqrt()
    roots = [box(k).sqrt() for k in D]
    ref = {
        q: tuple(
            sum(k * r for k, r in zip(d, roots, strict=True)) * s * Q(1, 72)
            for d, s in zip(p, (1, h, h), strict=True)
        )
        for q, p in P.items()
    }
    cosine = box(1 - SINE**2).sqrt()
    f = box(5).sqrt()
    slope = 3 + 12 * f * (2 * f * cosine - SINE).reciprocal()
    ratio = (3 + slope * slope).sqrt()
    assert Q("9.16647210") < ratio.lo <= ratio.hi < Q("9.16647211")
    family = [disk(j, ref, h, cosine, ratio + (j // 4) * Q(1, 1000)) for j in range(8)]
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
    assert max(a.lo for a in sizes) > Q(825578, 10**13) ** 2
    assert max(a.hi for a in sizes) < Q(825579, 10**13) ** 2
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
    print("Eight disks: 1224 internal and 9072 cross comparisons pass.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    linear()
    rotation()
    columns()
    for side in (-1, 1):
        supports(side)
    planes(rates())
    across(rates())
    old = Box.scale
    try:
        Box.scale = 10**80
        sample()
    finally:
        Box.scale = old
