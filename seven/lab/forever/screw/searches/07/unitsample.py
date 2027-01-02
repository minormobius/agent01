"""Examples on both sides of the stack threshold. Run python3 -BS unitsample.py."""

from fractions import Fraction as Q
from itertools import combinations, product

from check import cross, dot, sub
from eight import cramer
from motion import add, scale
from sample334 import GRID, grid, norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import P, edges, faces
from splitsample import seg
from unit334 import SEED, SINGLE_SEED, frame

ETA = Q(1, 10**8)
SIZE = ETA * Q(99999, 100000)
STEP = Q(1, 10**15)


def image(x, t, o):
    # Quaternion (1,o/2), normalized.
    u = scale(Q(1, 2), o)
    a = cross(u, x)
    return add(t, add(x, scale(2 * (1 + norm2(u)).reciprocal(), add(a, cross(u, a)))))


def disk(index, ref, h, sine, single, divisor=60):
    motion = [box(Q(v) * SIZE) for v in (SINGLE_SEED if single else SEED).split()]
    d, n, z = motion[6:9]
    t = d * Q(1, 4)
    lam = 0 * STEP if single else STEP * (index + 1)
    a = -motion[9] if single else box((-1) ** index * STEP / divisor)
    x = {"B": add(ref["B"], (lam, -h * (700 * lam / 4000), -h * t * lam))}
    dv = {
        "C": -7170 * lam / 4000,
        "B": -t * lam,
        "X": -d * (Q(3, 5) if single else Q(3, 4)) + lam / 10,
        "U": -d + lam / 100,
        "y": -7160 * lam / 4000,
        "N": n - 260 * lam / 4000,
        "z": z - 7820 * lam / 4000,
    }
    dv.update(
        A=dv["y"] + a, Z=dv["z"] + a, I=dv["C"] + a * (ETA / 100000), V=dv["B"] + t * a
    )
    if single:
        x["C"] = ref["C"]
        x["Y"] = sphere(x["B"], x["C"], h * d * Q(43, 100), ref["Y"])
    else:
        du = h * (1 + 708 * lam / 4000)
        x["Y"] = (x["B"][0] - (1 - du * du).sqrt(), h * (8 * lam / 4000), -h * t * lam)
        x["C"] = sphere(x["B"], x["Y"], h * dv["C"], ref["C"])
    bars = {"BC", "BY", "CY"}
    for step in [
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
    e = sub(x["j"], x["N"])
    sn = sine + n
    b = (e[2] + sn * (1 - sn * sn).sqrt().reciprocal() * e[1]) * (h * a).reciprocal()
    assert b.lo > 0
    assert ((x["A"][2] - x["y"][2]) * a).lo > 0
    return {k: image(v, motion[:3], motion[3:6]) for k, v in x.items()}


def example(single):
    h, ref = frame()
    s = box(ETA * Q("111.75" if single else "85.80"))
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    family = [disk(i, ref, h, s, single) for i in range(1 if single else 8)]
    worst = max(norm2(sub(x[k], ref[k])).hi for k in P for x in family)
    assert worst < (Q("0.999995") * ETA) ** 2
    rounded = [{k: tuple(map(grid, v)) for k, v in x.items()} for x in family]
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
            assert separate(x, y, f, g, GRID // 10**26), (i, j, f, g)
    print(len(family), "disks pass at sin(q)/eta =", s.lo / ETA)
    if not single:
        # The larger alternating openings fail even though both magnitudes
        # separately are smaller than 156/4000 times the step.
        x, y = [disk(i, ref, h, s, False, 40) for i in (1, 2)]
        assert all(norm2(sub(w[k], ref[k])).hi < ETA**2 for w in (x, y) for k in P)
        a, b, c = cramer(
            sub(x["V"], x["A"]),
            sub(y["j"], y["V"]),
            sub(y["A"], y["V"]),
            sub(x["V"], y["V"]),
        )
        assert 0 < a.lo <= a.hi < 1 and b.lo > 0 and c.lo > 0 and (b + c).hi < 1
        print("At step/40 the second VA pierces the third VjA.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**85
        example(True)
        example(False)
    finally:
        Box.scale = old
