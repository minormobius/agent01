"""P16 from the receiving vertex. Use the actual fourth sphere for both incoming lists."""

from bisect import bisect_right
from collections import Counter
from itertools import pairwise
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from lines import K, root, alpha, lam, t, phase, start, step, windows, layers  # noqa: E402

assert __debug__
here = Path(sys.argv[1]) / "seven/papers/p16"
goal = (9878 + 142 * root) / 389


def grid(n):
    return sorted(phase(j) for j in range(-n, n + 1)) + [K(1)]


def frac(w):
    while w < 0:
        w += 1
    while w >= 1:
        w -= 1
    return w


def unique(x):
    return sorted({(v.a, v.b): v for v in x}.values())


# Start with the phase of the central ancestor four rows down.
# Its nine-letter word is fixed on a cell cut by {-5a,...,4a}.
# Four first-child steps scale this cell by alpha^4. Translate by
# each lateral displacement from the first assigned descendant.
acuts = sorted(phase(h) for h in range(-5, 5)) + [K(1)]
cells = []
for lo, hi in windows(4):
    p = lo + 4
    k = bisect_right(acuts, phase(p)) - 1
    a, b = acuts[k : k + 2]
    first = step(p, 4)
    for i in range(first, step(p + 1, 4)):
        left = frac(a * alpha**4 + phase(i - first))
        right = left + (b - a) * alpha**4
        assert 0 <= left <= phase(i) < right <= 1
        sphere = list(layers(i, 4, (lo, hi)))[-1]
        tie = tuple(sorted(v - i for h, v in sphere if h == 0))
        up = tuple(sorted(v - start(i) for h, v in sphere if h == 1))
        down = tuple(sorted(i - start(v) for h, v in sphere if h == -1))
        c = 2 * sum(h < 0 for h, v in sphere) + len(tie)
        cells.append((left, right, (c, tie, up), down))
cells.sort(key=lambda z: z[0])
assert len(cells) == 487 and cells[0][0] == 0 and cells[-1][1] == 1
assert all(m[1] == n[0] for m, n in pairwise(cells))
begins = [z[0] for z in cells]


def at(x):
    return cells[bisect_right(begins, x) - 1]


small = grid(8)
mu = K()
for a, b in pairwise(small):
    i, j = bisect_right(begins, a) - 1, bisect_right(begins, b) - 1
    data = at(a)[2]
    assert all(row == data for u, v, row, _ in cells[i : j + 1] if u < b)
    assert max(map(abs, data[1])) <= 10
    mu += data[0] * (b - a)
assert mu == 348 - 144 * root
print("10 ancestor words, 487 disjoint descendant phase cells, 17 coarse rows")
print("ordinary mean in Q(sqrt(5))", mu)

# Lower bound. Check the printed table directly against entire phase intervals.
offs = (0, 1, 5, 6, 7, 13, 14, 15, 19, 20)
delta = 21 * alpha - 8
assert 0 < delta and all(delta <= phase(h) <= 1 - delta for h in range(1, 31))
matches = {}
for line in (here / "paper.tex").read_text().splitlines():
    m = re.fullmatch(r"\s*(\d+)&(\d+)&([\d,]+)(?:\\\\)?\s*", line)
    if m:
        v, n, partners = m.groups()
        matches[int(v)] = (int(n), tuple(map(int, partners.split(","))))
assert set(matches) == set(offs)
lower = 0
internal = set()
for j in offs:
    x = phase(j - 21)
    assert x + delta <= small[bisect_right(small, x)]
    c, ties, _ = at(x)[2]
    n, r = divmod(c - len(ties), 2)
    selected = tuple(j + h for h in ties if j + h in offs)
    assert r == 0 and matches[j] == (n, selected)
    lower += n
    for v in selected:
        assert j in matches[v][1]
        internal.add(tuple(sorted((j, v))))
assert (lower, len(internal)) == (118, 16)
assert t * (lam - 1) == 1
value = (mu * t + 2 * (lower + len(internal)) * delta) / (t + len(offs) * delta)
assert value == goal
assert (value / 32) ** 4 < K(46) / 100 and 26 < value < 27
print("lower links", lower, "ties", len(internal), "sharp mean", value)

# For each listed or zero edge obtain its image solely to find breakpoints
# and cross-check incidence. Incoming payments are computed back on the
# SOURCE grid using actual neighbors one level down and to the left.
grids = (grid(27), grid(12))
spans = {}
points = []
for kind, g in enumerate(grids):
    for k, (a, b) in enumerate(pairwise(g)):
        offsets = at(a)[2][kind + 1]
        slope = (K(1), alpha)[kind]
        for j in offsets:
            if not kind and j < 0:
                continue
            x = frac(slope * a + phase(j))
            y = x + slope * (b - a)
            assert 0 <= x < y <= 1
            spans[kind, k, j] = (x, y)
            points.extend((a, b, x, y))
knots = unique(points)
assert all(x in knots for x in small)
assert len(knots) == 85 and len(spans) == 438
table = {}
for line in (here / "transfers.txt").read_text().splitlines():
    kind, k, j, a, b, d, c, f, m = map(int, line.split())
    key = (kind, k, j)
    assert key in spans and key not in table and min(d, m) > 0
    vals = ((a + b * alpha) / d, (c + f * alpha) / m)
    assert any(v != 0 for v in vals)
    assert all(-1 - kind <= v <= 1 - kind for v in vals)
    table[key] = vals
count = Counter(k for k, _, _ in table)
assert count == {0: 164, 1: 23}
print("possible pieces", len(spans), "lateral", count[0], "downward", count[1])


def payment(key, x, y):
    q, k, _ = key
    a, b = grids[q][k : k + 2]
    assert a <= x < y <= b
    if key not in table:
        return (K(), K())
    w, z = table[key]
    slope = (z - w) / (b - a)
    return w + (x - a) * slope, w + (y - a) * slope


# Refine the printed certificate cells by the independently derived ancestry.
# Check each side of a knot in its own branch, with no wrap on the right limit.
fine = unique(knots + begins)
covered = set()
inverse = set()
for u, v in pairwise(fine):
    _, stop, (c, ties, up), down = at(u)
    assert v <= stop
    total = [K(c), K(c)]
    arrived = set()
    for kind, src, dest in (
        (0, [j for j in ties if j > 0], [-j for j in ties if j < 0]),
        (1, up, down),
    ):
        g = grids[kind]
        for j in src:
            key = kind, bisect_right(g, u) - 1, j
            f = payment(key, u, v)
            for h in (0, 1):
                total[h] -= f[h]
        for j in dest:
            z = frac(u - phase(j))
            if kind:
                assert z + v - u <= alpha
                w, w1 = z / alpha, (z + v - u) / alpha
            else:
                w, w1 = z, z + v - u
            key = kind, bisect_right(g, w) - 1, j
            assert key in spans and key not in arrived
            arrived.add(key)
            if kind and key in table:
                inverse.add(key)
            f = payment(key, w, w1)
            for h in (0, 1):
                total[h] += f[h]
    # Check physical incoming list against all forward images, zeros included.
    k = bisect_right(knots, u) - 1
    if k not in covered:
        expected = {key for key, (a, b) in spans.items() if a <= u < b}
        covered.add(k)
    assert arrived == expected
    assert total == [goal, goal]
assert len(covered) == 84 and len(inverse) == 23
print(
    "certificate cells",
    len(covered),
    "refined cells",
    len(fine) - 1,
    "exact balances",
    2 * (len(fine) - 1),
)
print("distinct nonzero inverse downward pieces", len(inverse))
