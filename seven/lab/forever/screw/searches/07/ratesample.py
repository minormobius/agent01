"""Four actual 334 disks on the near-critical step. Run python3 -BS ratesample.py."""

from fractions import Fraction as Q
from itertools import combinations, pairwise, product

from check import cross, dot, sub
from eight import cramer
from motion import add, scale
from rate334 import DROP_Y, END, VT, ZM
from sample334 import norm2, separate, sphere, vertex
from shut import Box, box
from slide334 import edges, faces
from unit334 import SEED, frame
from unitsample import image

EPS = Q(".01")
ETA = Q(1, 10**17)
GRID = 10**75
CRITICAL = list(
    map(
        Q,
        [
            "21.07557120032618",
            "-3.92959197221746",
            "0",
            "-39.80279859424094",
            "1",
            "3.06325651104654",
            "-3.61396802630791",
            "0",
            "-20.42692841694639",
            "1",
            "1.90686440613326",
        ],
    )
)
STEP = add(scale(1 - EPS, CRITICAL), scale(EPS, END))
RATIO = STEP[-1]
DROP = Q("46.79152420971668") * (1 - EPS) + 45 * EPS
HIGH = Q(".8544339987731782") * (1 - EPS) + Q(".83") * EPS


def grid(x):
    v = (x.lo + x.hi) * GRID // 2
    assert v - 1 <= x.lo * GRID <= x.hi * GRID <= v + 1
    return v


def disk(ref, h, i):
    motion = [box(Q(k) * ETA) for k in SEED.split()]
    d, b, f = motion[6:9]
    first = ETA * RATIO ** (-3) / 10**7
    lam = first * RATIO**i
    total = (lam - first) / (RATIO - 1)
    data = add(scale(first / (END[-1] - 1), END), scale(total, STEP))
    assert data[-1] - data[-2] == lam
    r, s, t, C, X, U, y, N, z = data[:9]
    vB = -ETA * DROP * total
    x = {"B": add(ref["B"], (r, h * s, h * vB))}
    du = h * (1 + t - s)
    dy = h * (HIGH * ETA - DROP_Y * ETA * total)
    x["Y"] = (
        x["B"][0] - (1 - du * du - (dy - x["B"][2]) * (dy - x["B"][2])).sqrt(),
        h * t,
        dy,
    )
    dv = {
        "C": C,
        "X": HIGH * ETA - d + X,
        "U": -d + U,
        "y": y,
        "N": b + N,
        "z": f + z,
        "A": y - lam,
        "Z": f + z - ZM * EPS * lam,
        "I": C - ZM * EPS * lam**2,
        "V": vB - VT * EPS * ETA * lam,
    }
    bars = {"BY"}
    order = "CBY XBY UBX yBC NBy xBUN zCy ACz ZCA IAZ VAI jAVx MAzj WCZY"
    for step in order.split():
        k, i, j, *w = step
        third = x[w[0]] if w else ref[k][2] + h * dv[k]
        x[k] = sphere(x[i], x[j], third, ref[k])
        bars.update("".join(sorted((k, l))) for l in step[1:])
    assert bars == edges | {"jx"}
    for i, j in bars:
        v = norm2(sub(x[i], x[j]))
        assert v.lo <= 1 <= v.hi
    x = {k: image(v, motion[:3], motion[3:6]) for k, v in x.items()}
    assert max(norm2(sub(x[k], ref[k])).hi for k in x) < ETA**2
    rounded = {k: tuple(map(grid, v)) for k, v in x.items()}
    for i, j in combinations(faces, 2):
        sh = set(i) & set(j)
        if len(sh) == 2:
            b0, b1 = sorted(sh)
            c, e = next(iter(set(i) - sh)), next(iter(set(j) - sh))
            v = dot(cross(sub(x[b1], x[b0]), sub(x[c], x[b0])), sub(x[e], x[b0]))
            assert v.lo * v.hi > 0
        elif sh:
            assert vertex(rounded, i, j, next(iter(sh))), (i, j)
        else:
            assert separate(rounded, rounded, i, j, 0), (i, j)
    return x, rounded


def example():
    h, ref = frame()
    s = box(ETA * Q("85.80272621"))
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    family = [disk(ref, h, i) for i in range(4)]
    for (i, (_, x)), (j, (_, y)) in combinations(enumerate(family), 2):
        for f, g in product(faces, repeat=2):
            assert separate(x, y, f, g, GRID // 10**46), (i, j, f, g)
    print(
        "4 disks, sin(q)/eta =", float(s.lo / ETA), "ratio", float(RATIO), "gap > 1e-46"
    )
    for (x, _), (y, _) in pairwise(family):
        t, u, v = cramer(
            sub(x["x"], x["j"]),
            sub(y["N"], y["B"]),
            sub(y["N"], y["x"]),
            sub(y["N"], x["j"]),
        )
        assert 0 < t.lo <= t.hi < 1 and u.lo > 0 and v.lo > 0 and (u + v).hi < 1
        assert Q(".10502") < t.lo <= t.hi < Q(".10504")
        print("piercing at", float(t.lo), "weight at B", float(u.lo))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**130
        example()
    finally:
        Box.scale = old
