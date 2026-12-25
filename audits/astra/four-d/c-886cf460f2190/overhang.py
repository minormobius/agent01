"""Exact interval reach for P17, with and without compressing rows into integer spans."""

from fractions import Fraction as F
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from lines import K, t, alpha, lam, base, start, step, windows, neighbors  # noqa: E402

assert __debug__
rho = t
assert 2 + rho == lam and 1 + rho == lam * rho
assert (2 + alpha) * alpha < 1 and rho > alpha


def interval_test(z, h, d, lo, hi):
    # hi is exclusive. Count B's with the telescoping floor digit.
    def x(i):
        return i - alpha * base(i)

    a = alpha**h
    assert x(z) - a * x(lo) == alpha ** (h - d + 1) * (1 - alpha**d)
    assert a * x(hi) - x(z + 1) == alpha ** (h - d + 1)


def uncompressed(z, h, d):
    # All possible heights of the starting assigned descendants.
    reached = {(j, i) for j in range(h - d, h + d + 1) for i in range(step(z, j), step(z + 1, j))}
    for r in range(1, d + 1):
        new = set(reached)
        for u in reached:
            new.update(neighbors(u))
        reached = {p for p in new if abs(p[0] - h) <= d - r}
    row = {i for j, i in reached if j == h}
    assert len(row) == max(row) - min(row) + 1
    interval_test(z, h, d, min(row), max(row) + 1)


def compressed(z, d):
    # Use integer extrema of all upward, lateral and downward neighbors.
    # No geodesic sorting or bound on lateral steps.
    current = [(step(z, j), step(z + 1, j)) for j in range(2 * d + 1)]
    for r in range(1, d + 1):
        out = []
        for u, v, w in zip(current, current[1:], current[2:]):
            a = min(start(u[0]) - 1, v[0] - 1, base(w[0]))
            b = max(start(u[1]), v[1] + 1, base(w[1]) + 1)
            out.append((a, b))
        current = out
    assert len(current) == 1
    interval_test(z, d, d, *current[0])


sites = [lo + 4 for lo, hi in windows(4)]
assert len(sites) == 10
small = 0
for z in sites:
    for h in range(1, 6):
        for d in range(1, h + 1):
            uncompressed(z, h, d)
            small += 1
print("direct whole-site reach tests", small)
large = 0
for z in sites:
    for d in [1, 2, 3, 4, 5, 6, 7, 8, 12, 24, 48, 96]:
        compressed(z, d)
        large += 1
print("integer front extrema tests", large, "max depth 96")


def floor_positive(w, units):
    a = 0
    b = units
    assert 0 < w < 1
    while b - a > 1:
        c = (a + b) // 2
        if w * units > c:
            a = c
        else:
            b = c
    assert a < w * units < b
    return a


eps = F(1, 10000)
assert 1 / (1 - eps / 2) < 1 + eps
for C, limit in [(F(7, 2), F(1, 400)), (F(4), F(65, 1000))]:
    assert C * alpha**2 < 1
    length = rho - 2 * alpha**3 - (1 + 2 * alpha) * (1 + eps) / C
    assert length > limit
    print(
        "C", C, "unexcluded length bound", length, "floor in 1e-12", floor_positive(length, 10**12)
    )
power = K(F(7, 2))
for k, ceiling in enumerate([".068", ".001448", ".00003081", ".000000656", ".000000014"], 2):
    w = (power * alpha**k) ** 4
    assert w < F(ceiling)
    print("k", k, "threshold floor in 1e-15", floor_positive(w, 10**15))
assert F(469787, 10000) < lam**4 < F(469788, 10000)
print("improvement factor", lam**4)
