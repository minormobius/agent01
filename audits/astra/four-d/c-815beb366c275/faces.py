"""Independent Cartesian reconstruction. Standard Python 3.10+ with assertions."""

from fractions import Fraction as Q
from itertools import product
from math import isqrt
from collections import Counter

assert __debug__
# Store points and edges as (x, sqrt(3)y, 0), velocities as (sqrt(3)X,Y,Z).
P = [(Q(0), Q(0)), (Q(1), Q(0)), (Q(1, 2), Q(1, 2))]
H = Q(20)
a, b, c = Q(361, 145691), Q(27, 728), Q(5561, 89656)
u = a * c / (2 - a)
M2, L2, S2 = 1 + b * b, 1 + H * H, a * a + u * u
assert 0 < S2 < M2 < L2


def sub(p, q):
    return p[0] - q[0], p[1] - q[1]


def neg(e):
    return -e[0], -e[1]


def ax(e, v):
    return e[0] * v[0] + e[1] * v[1]  # projection divided by sqrt(3)


def dot(v, w):
    return 3 * v[0] * w[0] + v[1] * w[1] + v[2] * w[2]


def edge_key(e, v, w):
    # Upper triangle of the full Gram matrix and signed volume.
    x, y = e
    X, Y, Z = v
    R, S, T = w
    assert x * x + 3 * y * y == 1 and ax(e, v) == ax(e, w)
    return (
        ax(e, v),
        ax(e, w),
        dot(v, v),
        dot(v, w),
        dot(w, w),
        x * (Y * T - Z * S) - 3 * y * (X * T - Z * R),
    )


def solve(t, q):
    # Solve for each velocity from two projection equations.
    V = []
    for i in range(3):
        x, y = sub(P[(i + 1) % 3], P[i])
        r, s = sub(P[i - 1], P[i])
        d = x * s - y * r
        assert d == Q(1, 2)
        X = (s * t[i] + y * t[i - 1]) / (2 * d)
        Y = (-r * t[i] - x * t[i - 1]) / (2 * d)
        V.append((X, Y, q[i]))
    return V


# Rational bounds on angles using pi/4 = atan(1/2)+atan(1/3).
def atan(x):
    assert 0 <= x <= Q(3, 5)
    lo = sum((-1) ** j * x ** (2 * j + 1) / (2 * j + 1) for j in range(32))
    return lo, lo + x**65 / 65


p0, p1 = [4 * (x + y) for x, y in zip(atan(Q(1, 2)), atan(Q(1, 3)))]
assert Q(3141, 1000) < p0 < p1 < Q(3142, 1000)
D = 10**18


def angle(d, h2):
    # atan2(sqrt(h2),d) with projected dot d and squared oriented area h2.
    assert h2 > 0 and d != 0
    inv = h2 > d * d
    z = d * d / h2 if inv else h2 / (d * d)
    n = isqrt((z * D**2).__floor__())
    lo, hi = atan(Q(n, D))[0], atan(Q(n + 1, D))[1]
    if inv:
        lo, hi = p0 / 2 - hi, p1 / 2 - lo
    if d < 0:
        lo, hi = p0 - hi, p1 - lo
    return lo, hi


def root40(z):
    lo, hi = 0, 32 * D
    while hi - lo > 1:
        m = (lo + hi) // 2
        if Q(m, D) ** 40 <= z:
            lo = m
        else:
            hi = m
    assert Q(lo, D) ** 40 <= z < Q(hi, D) ** 40
    return Q(lo, D), Q(hi, D)


def label(e, v, w):
    x, y = dot(v, v), dot(w, w)
    return int(
        0 < y <= x and 48 * ax(e, v) ** 2 <= x and (48 * ax(e, w) ** 2 <= y or 1600 * y >= x)
    )


pool = []
counts = Counter()
marked = 0
worst = Q(0)
for tag, t, q in [
    ("A", (0, -1, a), (u, H, c)),
    ("A", (0, -1, a), (u, H, c)),
    ("B", (0, -1, Q(1)), (H, H, b)),
]:
    V = solve(t, q)
    baseline = None
    for mirror, flip in product((1, -1), repeat=2):
        order = (0, 1, 2) if mirror == 1 else (0, 2, 1)
        pos = [(P[i][0], mirror * P[i][1]) for i in order]
        vel = [(flip * V[i][0], flip * mirror * V[i][1], V[i][2]) for i in order]
        data = []
        for i, v in enumerate(vel):
            j = (i + 1) % 3
            w = vel[j]
            e, h = sub(pos[j], pos[i]), sub(pos[i - 1], pos[i])
            assert e[0] * h[1] - e[1] * h[0] == Q(1, 2) and v[2] > 0
            pool.append((e, v, w))
            r2 = dot(v, v)
            assert r2 in {S2, L2, M2}
            assert label(e, v, w) == label(h, v, vel[i - 1]) == int(r2 == L2)
            marked += int(r2 == L2)
            d = Q(1, 2) - 3 * ax(e, v) * ax(h, v) / r2
            area2 = 3 * v[2] ** 2 / (4 * r2)
            data.append((r2, d, area2))
            lo, hi = angle(d, area2)
            # The normalized expression is increasing in the exponent.
            if r2 == S2:
                assert hi < 2 * p0 / 7
            if r2 == L2:
                assert lo > 2 * p1 / 7
            rho = root40(r2 / M2)
            worst += max(t0 * (hi - 2 * p0 / 7) for t0 in rho)
            counts["S" if r2 == S2 else "L" if r2 == L2 else tag + "-M"] += 1
        if baseline is None:
            baseline = data
        assert data == [baseline[i] for i in order]
assert marked == 16 and len(pool) == 36
pairs = 0
while pool:
    e, v, w = pool.pop()
    need = edge_key(neg(e), w, v)
    j = next(k for k, triple in enumerate(pool) if edge_key(*triple) == need)
    pool.pop(j)
    pairs += 1
assert pairs == 18
assert worst / 4 < -Q(669, 62500)
print("pairs", pairs, dict(counts), "marked", marked)
print("uniform upper for (2A+B)/M^s, rounded up in trillionths", -((-worst * 10**12) // 4))
# Alternating cosine lower bound at .9, then every possible proper marked subset.
t = Q(9, 10)
assert 2 * p1 / 7 < t and 1 - t**2 / 2 + t**4 / 24 - t**6 / 720 > Q(3, 5)
scores = Counter()
for flags in product((0, 1), repeat=7):
    if all(flags):
        continue
    score = sum(Q(x + y, 2) - 3 * abs(x - y) for x, y in zip(flags, flags[1:] + flags[:1]))
    assert score <= 0 and (score == 0) == (sum(flags) in (0, 6))
    scores[score] += 1
assert sum(scores.values()) == 127
print("admissible binary patterns tested", sum(scores.values()), "tight", scores[0])
