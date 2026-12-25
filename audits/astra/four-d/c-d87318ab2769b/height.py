"""Exact charge conservation, height constants and endpoint tail."""

from collections import Counter
from fractions import Fraction as F
from lines import root, t, alpha, lam, K, kind, R, run, ring, windows, step, layers

assert __debug__
# Check the full radius-two inventories on every five-letter window.
types = {}
for lo, hi in windows(2):
    for i in range(step(lo + 2, 2), step(lo + 3, 2)):
        endpoints = list(layers(i, 2, (lo, hi)))[-1]
        count = tuple(sum(h == j for h, v in endpoints) for j in (-2, -1, 0))
        assert types.setdefault(kind(i), count) == count
assert types == dict(P=(1, 2, 2), Q=(2, 2, 2), R=(1, 2, 4), S=(2, 2, 3))
print("type rows", types)
# Trace transfers on the shared chain and its private neighbors.
ledger = Counter()


def pay(i, j, n):
    assert (0, j) in ring(i, 2) and 0 < n <= 5
    ledger[i, j] += n
    assert ledger[i, j] <= 5 and ledger[j, i] == 0


lengths = Counter()
for k in range(100):
    seq = run(k)
    lengths[len(seq)] += 1
    half = len(seq) // 2
    for points in [[R(k)] + seq[:half], [R(k + 1)] + seq[half:][::-1]]:
        for j in range(1, len(points)):
            pay(points[j], points[j - 1], 2 * (len(points) - j))
for i in range(R(100) + 1):
    if kind(i) == "P":
        continue
    dest = [j for j in (i - 2, i + 2) if kind(j) == "P"]
    assert len(dest) == (1 if kind(i) == "S" else 2)
    for j in dest:
        pay(i, j, 1 if kind(i) == "Q" else 5)
tally = Counter()
for (i, j), n in ledger.items():
    tally[i] -= n
    tally[j] += n
totals = Counter()
for i in range(R(1), R(99)):
    row = types[kind(i)]
    c = 10 * (row[0] + row[1]) + 5 * row[2] + tally[i]
    totals[kind(i), c] += 1
    assert c <= 48 and (kind(i) not in "QS" or c == 48)
print("runs", dict(lengths), "final fifths", sorted(totals.items()))
# Height proof constants. lambda^(1/2)=1/t.
assert lam * t * t == 1
constant = 4 * (1 + 2 * t + 2 * t * t) / (1 - alpha)
assert constant < 20
assert (1 - alpha**4) * 7 > 3 * root
assert 20 < lam**4 * F(9, 10) ** 8
tail = F(400, 3) * F(9, 10) ** 100
assert tail < F(4, 1000)
print("height coefficient in Q(sqrt(5))", constant, "upper tail", float(tail))
# Exact ancestor/descendant recurrence and leading constant.
for private, shared in [(1, 0), (0, 1)]:
    a, b = private, shared
    prev = []
    for j in range(30):
        if j >= 2:
            assert a + b == 3 * prev[-1] - prev[-2]
        assert a + b <= 2 * lam**j
        prev.append(a + b)
        a, b = 2 * a + b, a + b + 1
# Directly check the height inequality for several source types.
for i in range(8):
    for n, layer in enumerate(layers(i, 8), 1):
        heights = Counter(h for h, j in layer)
        count = 0
        for h in sorted(heights):
            count += heights[h]
            assert K(count**2) <= 400 * lam ** (n + h)
print("8 centers through radius 8 pass all observed height thresholds")
