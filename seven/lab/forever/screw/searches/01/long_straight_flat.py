"""The nine exceptional signed patterns require both a tie and flat folds."""

from itertools import product
from math import prod
from pathlib import Path
import json

from long_straight_signed import examples, read, leaf, initial, projection, marks


def frame(t):
    # 2(1+2t^2) times the frame step, conjugated by diag(1,sqrt(3),sqrt(6)).
    a = 1 + 2 * t * t
    b = 2 * t * t - 1
    return ((a, 3 * a, 0), (b, -b, -8 * t), (-2 * t, 2 * t, -2 * b))


def coeff(sign):
    # Power coefficients of (1+x)^2 frame(sign*x/(1+x)).
    z = frame(0)
    p = frame(sign)
    n = frame(-sign)
    mid = []
    for u, v, w in zip(z, p, n):
        assert all((b - c) % 2 == 0 for b, c in zip(v, w))
        mid.append(tuple(2 * a + (b - c) // 2 for a, b, c in zip(u, v, w)))
    return z, tuple(mid), p


def matvec(M, v):
    return tuple(sum(a * b for a, b in zip(r, v)) for r in M)


def four():
    # 6--0--1--2--3--4 in the exceptional labeling.
    steps = [coeff(h) for h in (1, 1, -1, -1)]
    poly = {}
    for m in product(range(3), repeat=4):
        v = (1, 0, 0)
        for i in reversed(range(4)):
            v = matvec(steps[i][m[i]], v)
        num = matvec(frame(0), v)[0]
        poly[m] = 16 * prod((1, 2, 3)[j] for j in m) - num
    assert min(poly.values()) >= 0
    assert all(poly[m] > 0 for m in [(2, 0, 0, 0), (0, 0, 0, 2), (0, 1, 1, 0)])
    assert all(val == 0 for m, val in poly.items() if not (m[0] or m[3] or m[1] * m[2]))
    return sum(t > 0 for t in poly.values())


def verify():
    print("positive coefficients of 81", four())
    base, ties = examples(read())
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    seen = set()
    for L, h, a, skip, p in data:
        L, h = tuple(map(tuple, L)), tuple(h)
        assert len(p) == 2 and sum(isinstance(z, dict) for z in p) == 1
        for sign, z in zip((1, -1), p):
            if isinstance(z, dict):
                projection(L, h, sign, a, skip, z["projection"])
            else:
                leaf(L, h, initial(L, h), sign, z)
        seen.add((L, h))
    assert len(data) == len(seen) == 8 and seen < ties
    ((L, h),) = ties - seen
    assert (
        h[:4] == (1, 1, -1, -1) and set(range(4)) <= set(marks(L)) and 5 not in marks(L)
    )
    print(
        "strict, forced ties by projection, forced tie by four turns",
        len(base),
        len(seen),
        1,
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
