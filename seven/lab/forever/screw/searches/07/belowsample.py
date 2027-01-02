"""Two certified eight-disk examples for below334.md. Run python3 -BS belowsample.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import D, cross, dot, sub
from motion import add
from sample334 import GRID, grid, norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import P, edges, faces
from splitsample import seg

T = Q(1, 10**5)
ETA = 7 * T / 5
STEP = Q(1, 10**9)
SPLIT = STEP * Q(6, 25)
GAP = GRID // 10**15


class Radius(Box):
    """Interval with the square used in sample334.sphere."""

    def __pow__(self, exponent):
        assert exponent == 2
        return self * self


def disk(index, ref, h, sine, cosine, price):
    lam = (index + 1) * STEP
    side = (-1) ** index
    error = side * SPLIT * price
    radius = Radius(1 + error.lo, 1 + error.hi)
    x = {"B": add(ref["B"], (lam, -h * (700 * lam / 4000), -h * T * lam))}
    du = h * (1 + 708 * lam / 4000)
    x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * (8 * lam / 4000), -h * T * lam)
    dv = {
        "C": -7170 * lam / 4000,
        "B": -T * lam,
        "X": -3 * T + lam / 10,
        "U": -2 * T + lam / 100,
        "y": -7160 * lam / 4000,
        "N": T / 100 - 260 * lam / 4000,
        "z": -7820 * lam / 4000,
    }
    bars = {"BY"}

    def run(steps):
        for step in steps:
            q, i, k, *c = step
            third = x[c[0]] if c else ref[q][2] + h * dv[q]
            x[q] = sphere(x[i], x[k], third, ref[q], radius if q == "j" else 1)
            bars.update("".join(sorted((q, z))) for z in step[1:])

    run(["CBY", "XBY", "UBX", "yBC", "NBy", "xBUN", "zCy"])

    def length(a):
        dv["A"] = dv["y"] + a
        dv["Z"] = dv["z"] + a
        dv["I"] = dv["C"] + (T / 50) * a
        dv["V"] = dv["B"] + T * a
        run(["ACz", "ZCA", "IAZ", "VAI", "jAVx"])
        return norm2(sub(x["j"], x["N"])).sqrt()

    # Use the xj sphere rather than fitting the oblique height.
    # Iteration picks a center. Test both endpoints and the full bracket.
    a = side * SPLIT / 13
    for _ in range(14):
        a = Q(a * SPLIT * 10**54 // length(a).lo, 10**54)
    r = Q(1, 10**48)
    assert side * a > r
    assert length(a - side * r).hi < SPLIT < length(a + side * r).lo
    interval = Box(a - r, a + r)
    y = length(interval)
    assert y.lo <= SPLIT <= y.hi
    run(["MAzj", "WCZY"])
    assert bars == edges | {"jx"}
    for i, k in bars:
        v = norm2(sub(x[i], x[k]))
        target = (1 + error) * (1 + error) if {i, k} == {"x", "j"} else box(1)
        assert v.lo <= target.hi and target.lo <= v.hi
    d = sub(x["j"], x["N"])
    b = (d[2] + sine * cosine.reciprocal() * d[1]) * (h * interval).reciprocal()
    assert T / 10 < b.lo <= b.hi < 27 * T
    assert ((x["A"][2] - x["y"][2]) * side).lo > 0
    move = (2 * T / 5, h * (T / 4), h * (3 * T / 2))
    return {q: add(w, move) for q, w in x.items()}


def sample(unit):
    h = box(Q(3, 4)).sqrt()
    roots = [box(k).sqrt() for k in D]
    ref = {
        q: tuple(
            sum(k * r for k, r in zip(d, roots, strict=True)) * s * Q(1, 72)
            for d, s in zip(p, (1, h, h), strict=True)
        )
        for q, p in P.items()
    }
    if unit:
        # cot(q/2) chosen to make g(q)=eta exactly.
        cot = (box(1 / ETA**2 - 3).sqrt() - 3) * (12 * box(5).sqrt()).reciprocal()
        s = 2 * cot * (1 + cot * cot).reciprocal()
        price = box(0)
        assert Q("53.66787") * ETA < s.lo <= s.hi < Q("53.66788") * ETA
    else:
        s = box(Q(1, 100))
        m = 3 + 12 * box(5).sqrt() * (1 + (1 - s * s).sqrt()) * s.reciprocal()
        price = (3 + m * m).sqrt().reciprocal()
        assert Q(".00018623953") < price.lo <= price.hi < Q(".00018623954")
    c = (1 - s * s).sqrt()
    ref["N"] = (box(0), -h * (1 + c), h * s)
    ref["j"] = ref["N"]
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    sine = s + T / 100
    cosine = (1 - sine * sine).sqrt()
    family = [
        disk(j, ref, h, sine, cosine, price - (0 if unit or j < 4 else ETA))
        for j in range(8)
    ]
    max_dist = max(norm2(sub(x[q], ref[q])).hi for q in P for x in family)
    assert max_dist < (Q("0.993") * ETA) ** 2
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
    assert (6 * 14 * SPLIT) ** 2 < Q(204306, 10**13) ** 2 < max(a.lo for a in sizes)
    assert max(a.hi for a in sizes) < Q(204308, 10**13) ** 2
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
    label = "Unit" if unit else "Alternating error"
    print(f"{label}: 8 disks, 1224 internal and 9072 cross tests, gap > 1e-15.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**80
        sample(True)
        sample(False)
    finally:
        Box.scale = old
