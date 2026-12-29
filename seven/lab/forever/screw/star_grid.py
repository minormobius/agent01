"""Generate the initial seven-star jobs using rational bounds, including polar cells."""

from fractions import Fraction as F
from functools import cache
from hashlib import sha256
from itertools import product
from math import isqrt
from random import Random

S = 10**16
PI = 31415926535897932  # floor of S*pi


def atan(x):
    if x < 0:
        return -atan(-x)
    if x > 1:
        return F(PI, 2 * S) - atan(1 / x)
    if x > F(1, 2):
        return F(PI, 4 * S) - atan((1 - x) / (1 + x))
    # Alternating remainder <= 2^-57/57.
    return sum((-1) ** j * x ** (2 * j + 1) / (2 * j + 1) for j in range(28))


@cache
def arc(i, j):
    # Height endpoints in eighths. Any interior maximum of the
    # quadratic is at (0,0), which is also a grid point here.
    X = (2 * i, 2 * i + 2)
    Y = (2 * j, 2 * j + 2)

    def clamp(z, interval):
        return max(interval[0], min(z, interval[1]))

    def disc(x, y):
        return 48 - x * x - y * y + x * y

    corners = list(product(X, Y))
    maxima = (
        corners
        + [(x, clamp(x // 2, Y)) for x in X]
        + [(clamp(y // 2, X), y) for y in Y]
    )
    if max(disc(*p) for p in maxima) < 0:
        return None
    if max(map(abs, X + Y)) == 8:
        return 0, PI + 1
    # Clamp cos(phi) to [-1,1] on the entire rectangle.
    points = (
        corners + [(x, clamp(2 * x, Y)) for x in X] + [(clamp(2 * y, X), y) for y in Y]
    )
    limits = []
    for x, y in points:
        d = 32 - x * y
        J = max(disc(x, y), 0)
        if d == 0:
            assert J > 0
            limits.append(PI // 2)
            continue
        for a in [isqrt(64 * J * S * S), isqrt(64 * J * S * S) + 1]:
            v = S * atan(F(a, S * abs(d)))
            limits.append(int(v if d > 0 else PI - v))
    return min(limits) - 5, max(limits) + 5


def label(t):
    # Reproduce the work queue's binary64 labels exactly.
    mask = 2**64 - 1
    x = 1469598103934665603
    for v in t:
        x = ((x ^ (v + 21)) * 1099511628211) & mask
        x ^= x >> 29
    x = (x * 0xBF58476D1CE4E5B9) & mask
    x ^= x >> 32
    return format((x >> 11) / 2**53, ".17g")


def grid():
    # Machin's formula certifies PI. For the difference use the
    # alternating remainders at 1/5 and 1/239.
    p = (16 * atan(F(1, 5)) - 4 * atan(F(1, 239))) * S
    assert PI + F(1, 10) < p < PI + 1 - F(1, 10)
    for t in product(range(4), *([range(-4, 4)] * 6)):
        if t[1] + 1 < t[6] or t[0] + 1 < max(max(t), -min(t) - 1):
            continue
        bounds = [arc(t[j - 1], t[j]) for j in range(7)]
        if None in bounds:
            continue
        if (
            sum(lo for lo, hi in bounds) > 2 * (PI + 1)
            or sum(hi for lo, hi in bounds) < 2 * PI
        ):
            continue
        yield " ".join(
            [label(t), "20"] + [format(x / 4, ".17g") for v in t for x in (v, v + 1)]
        )


def shuffled(items, r):
    data = sorted(items)
    Random(r).shuffle(data)
    return data


def digest(items, r):
    data = shuffled(items, r)
    return sha256("\n".join(data).encode()).hexdigest()[:16]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    jobs = list(grid())
    d = digest(jobs, 1)
    print(4 * 8**6, "boxes,", len(jobs), "survive, shuffled input", d)
    assert len(set(jobs)) == len(jobs) == 132665 and d == "91b23c6a4c4c729c"
