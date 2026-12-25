"""Check sharp transfers in a two-level ledger on the infinite line model."""

from collections import Counter, defaultdict
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from lines import K, t, root, alpha, R, run, base, kind, ring, lower_counts  # noqa: E402

assert __debug__
C = 6 * root - 4
x = C - 9
v = 1 - x
T = 1 + x
h = (3 * x - 1) / 2


def split(z, long):
    left = 2 * x - 1 + 3 * v * z
    return left, (5 - 7 * x if long else 2 - 4 * x) - left


def inside(left, right):
    return v - left, 2 * v - h - left, right - v


# All inequalities below are affine on each closed phase segment.
for long, ends in [(False, [K(0), alpha]), (True, [alpha, K(1)])]:
    for z in ends:
        L, D = split(z, long)
        assert D + split(z + t - int(long), False)[0] == T
        if long:
            assert 3 - 6 * x <= L <= 2 - x and 3 - 6 * x <= D <= 2 - x
            assert all(-1 <= f <= 1 for f in inside(L, D))
            assert L + D == 4 * v - 2 * h
        else:
            assert 2 * x - 1 <= L <= 3 - 6 * x and 2 * x - 1 <= D <= 3 - 6 * x
            a, b = v - L, v - D
            assert 0 <= a <= 1 and 0 <= b <= 1 and a + b == 2 * x and -x <= a - x <= x
            assert alpha < z + t < 1 + alpha and z + t <= 1
assert 0 < 3 - 6 * x <= T - (3 - 6 * x) == 7 * x - 2 < 1
assert 0 < T - v == 2 * x < 1 and 0 < h == x - v / 2 < 1
print("closed phase endpoint tests and junction bounds pass")
balance = defaultdict(K)
used = set()


def pay(height, i, j, amount, drop=0):
    a, b = (height, i), (height - drop, j)
    assert (-drop, j) in ring(i, 2)
    pair = frozenset([a, b])
    assert pair not in used
    used.add(pair)
    assert -1 <= amount <= 1 if not drop else 0 <= amount <= 2
    balance[a] -= amount
    balance[b] += amount


def data(k):
    z = k * t - (k - base(k) - 1)
    assert 0 <= z < 1
    seq = run(k)
    long = len(seq) == 4
    assert long == (z >= alpha)
    L, D = split(z, long)
    return seq, L, D


cases = Counter()
for level, limit in ((0, 90), (1, 240)):
    for i in range(R(limit) + 1):
        kind_i = kind(i)
        if kind_i == "P":
            continue
        for j in [i - 2, i + 2]:
            if kind(j) == "P":
                pay(level, i, j, v / 2 if kind_i == "Q" else K(1))
    for k in range(2, limit):
        seq, L, D = data(k)
        before, _, prev = data(k - 1)
        after, nxt, _ = data(k + 1)
        assert prev + L == D + nxt == T
        j = base(R(k)) + 1
        cases[len(before), len(seq), len(after)] += 1
        if len(seq) == 2:
            assert len(before) == len(after) == 4
            assert [kind(i) for i in [j, j + 2]] == ["P", "P"]
            a, b = v - L, v - D
            pay(level, seq[0], R(k), v)
            pay(level, seq[1], R(k + 1), v)
            pay(level, before[-1], j, a, 1)
            pay(level, after[0], j + 2, b, 1)
            pay(level - 1, j, j + 2, a - x)
        else:
            assert [kind(i) for i in [j, j + 2, j + 4]] == ["P", "Q", "P"]
            pay(level, seq[1], j, h, 1)
            pay(level, seq[2], j + 4, h, 1)
            pay(level, seq[0], R(k), L - (v - prev if len(before) == 2 else 0))
            pay(level, seq[3], R(k + 1), D - (v - nxt if len(after) == 2 else 0))
            for u, w, f in zip(seq, seq[1:], inside(L, D)):
                pay(level, u, w, f)
result = Counter()
for i in range(R(6), R(85)):
    c = sum(2 if h < 0 else int(h == 0) for h, j in ring(i, 2))
    assert c + balance[0, i] == C, (i, kind(i), c, balance[0, i])
    result[kind(i)] += 1
print("run triples", sorted(cases.items()))
print("exactly", C, "at each checked site", sorted(result.items()))
p, q, r, s = 2 * t**3, t**4, t**5, 2 * t**4
assert p + q + r + s == 1 and r + s == alpha
ball = 8 * p + 10 * q + 10 * r + 11 * s
assert t * ball + alpha * (8 * r + 10 * s) / (r + s) == C and 8 < ball < C
print("unaugmented ball limit", ball)
lower_counts()
