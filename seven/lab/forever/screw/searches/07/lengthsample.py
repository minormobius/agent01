"""Check eight disks with a unit diagonal and seven piercings. Run python3 -BS lengthsample.py."""

from fractions import Fraction as Q
from itertools import combinations, pairwise, product

from check import cross, dot, sub
from eight import cramer
from length334 import DROPS, EARLY, LATE
from motion import add, scale
from powersample import EPS, ETA, HIGH, N, disk
from ratesample import CRITICAL, GRID
from sample334 import separate, sphere
from shut import Box, box
from slide334 import faces
from unit334 import frame

SECOND = list(
    map(
        Q,
        [
            "20.78450125825",
            "-3.93728749583",
            "0",
            "-65.25759403495",
            "1",
            "3.00665949338",
            "-18.93738316838",
            "0",
            "-46.74429529872",
            "1",
            "4.28349753540332",
            "16.33254933176",
        ],
    )
)
IDEAL_DROPS = Q("46.79152420971668"), Q("46.12782635122252")


def pos(z, k):
    # Each grid coordinate represents its full rounding interval.
    return tuple(Box(Q(t - 1, GRID), Q(t + 1, GRID)) for t in z[k])


def miss(x, y):
    n = cross(sub(pos(y, "x"), pos(y, "B")), sub(pos(y, "N"), pos(y, "B")))
    a, b = (dot(n, sub(pos(x, k), pos(y, "B"))) for k in "jx")
    assert (a * b).lo > 0


def piercing(i, x, y):

    t, u, v = cramer(
        sub(pos(x, "x"), pos(x, "j")),
        sub(pos(y, "N"), pos(y, "B")),
        sub(pos(y, "N"), pos(y, "x")),
        sub(pos(y, "N"), pos(x, "j")),
    )
    print("Step", i, "fraction", float(t.lo), "weight at B", float(u.lo))
    assert Q(".10") < t.lo <= t.hi < Q(".13")
    assert u.lo > 0 and v.lo > 0 and (u + v).hi < 1


def example():
    assert N == 8
    eps = [EPS * max(Q(1, N), Q(3, 2) ** (i + 1 - N)) for i in range(N)]
    steps = []
    first = ETA / 10**7
    for i, e in enumerate(eps[:-1]):
        kind = int(i >= 4)
        ideal, end = (SECOND, LATE) if kind else ([*CRITICAL, 0], EARLY)
        w = add(scale(1 - e, ideal), scale(e, end))
        first /= w[10]
        drop = (1 - e) * IDEAL_DROPS[kind] + e * DROPS[kind]
        steps.append((w, drop))
    h, ref = frame()
    s = box(ETA * Q("85.802726195994") + first)
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    vB, vY = Q(0), HIGH * ETA
    lam = first
    data = list(scale(first / (EARLY[10] - 1), EARLY))
    data[11] = eps[0] * first / 10000
    family = []
    for i, e in enumerate(eps):
        family.append(disk(ref, h, data, lam, vB, vY, e))
        if i < len(steps):
            w, drop = steps[i]
            data = add(data, scale(lam, w))
            vB -= ETA * lam * drop
            vY -= 38 * ETA * lam
            lam *= w[10]
    assert lam == ETA / 10**7
    for (i, x), (j, y) in combinations(enumerate(family), 2):
        for f, g in product(faces, repeat=2):
            assert separate(x, y, f, g, GRID // 10**57), (i, j, f, g)
    print(N, "disks, sin(q)/eta =", float(s.lo / ETA), "gap > 1e-57")
    print(N * 136, "internal and", N * (N - 1) // 2 * 289, "cross comparisons passed.")
    for i, (x, y) in enumerate(pairwise(family), 1):
        piercing(i, x, y)
    for i, x in enumerate(family):
        for j, y in enumerate(family):
            if j not in (i, i + 1):
                miss(x, y)
    print("The other 49 directed tests miss the BxN plane.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**130
        example()
    finally:
        Box.scale = old
