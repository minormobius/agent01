"""Independent finite checks for tail, exchange, localization and path arguments."""

from fractions import Fraction as F
from itertools import combinations, product, pairwise
from pathlib import Path
from random import Random
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "followup" / "rank"))
from surface import V, edges, neighbors  # noqa: E402


def constants(nodes):
    # Machin enclosure, including strictness of the two signed endpoints.
    def atan(d):
        a = sum(F((-1) ** i, (2 * i + 1) * d ** (2 * i + 1)) for i in range(14))
        return a, a + F(1, 29 * d**29)

    a, b = atan(5)
    c, d = atan(239)
    lo, hi = 16 * a - 4 * d, 16 * b - 4 * c
    assert F("3.141592653589") < lo < hi < F("3.141592653590")
    assert F(4, 23 * 5**23) < F(1, 10**12)
    rt = F("2.236067977499")
    assert rt**2 < 5 < (rt + F(1, 10**12)) ** 2
    assert 6 * rt * F(".0000751302") < rt - F("2.235060")
    assert hi < F(16, 5) and 3200**3 < 4**19
    assert F(110001, 110000) ** 95 < F(3201, 3200) ** 3
    # Lower bounds for the window contradiction, with the coarser 14/L.
    for length, h in [(28000, F("2.236060")), (28000000, F("2.235061"))]:
        room = F("4.764940") - (7 - h) - F(14, length) - F(108 * 112, 1000 * length)
        assert room > 0
        print("window", length, "surplus at least", room)
    # Minimize a convex quadratic on the actual portion of each chord.
    rows = [tuple(map(F, r.split())) for r in nodes.read_text().splitlines()]
    assert len(rows) == 16 and rows[-1] == (1, F(".023"))
    margins = []
    for (x, y), (u, v) in pairwise(rows):
        k = F("2.27") * ((u - x) / x) ** 2
        goal = F(".0001") if x < F(".26") else F(".001")
        left = max(0, (F(".26") - x) / (u - x))
        a = min(y - goal, 3 * (y - goal))
        b = min(v - goal, 3 * (v - goal))
        t = min(1, max(left, (a + k - b) / (2 * k)))
        margins.append(a * (1 - t) + b * t - k * t * (1 - t))
    assert min(margins) > 0 and F(".0003") > F("2.27") * F(".02") ** 2 / 4
    delta = F(1, 10**6)
    B = 6 * hi / 7 + F(".974") * hi + 7 * hi * delta
    for eta, contraction in [(F(".0001"), F(".99991")), (F(".023"), F(".975"))]:
        A = 7 * (eta - 7 * delta) - 7 * hi * delta
        assert B / (A + B) < contraction
    assert 4 * 99991**19999 < 100000**19999
    print("15 chords, both depth contractions and exponent step passed")


def caps():
    n = 0
    for x, y, T, L, p in product(
        range(1, 9),
        range(9),
        range(1, 13),
        [F(-11, 2), F(-1, 7), F(0), F(2, 3), F(2), F(9, 2)],
        [F(-1), F(-1, 3), F(0), F(2, 5), F(1)],
    ):
        # x,y,T are fourth roots. At y=0, L is arbitrary in the weighted term.
        a, b = min(1, F(x, T)), min(1, F(y, T))
        z = min(1, b / a)
        m = min(1, F(y, x))
        assert z >= m and z * L >= (min(L, m * L) if y else 0)
        assert z * (L - 1 + p) == p - 1 + z * L + (1 - p) * (1 - z)
        assert a * z * (L - 1 + p) == -min(a, b) * (2 - L - 1 - p)
        n += 1
    print(n, "signed capped-edge checks")


def changes():
    # Joint coordinate on the pre-Cantor dust, and its transpose.
    # On the retained pieces the increasing map has derivative (3/2)^n.
    # Its holes in the domain are flat in the range. Their tau length
    # cannot be charged to the common measure, only to the source.
    for n in range(1, 25):
        dx, dy = F(1, 3**n), F(1, 2**n)
        holes = sum(F(2 ** (j - 1), 3**j) for j in range(1, n + 1))
        assert 2**n * dx + holes == 1 and 2**n * dy == 1
        tau = dx + dy
        for x, y in [(dx, dy), (dy, dx)]:
            for sigma in (-1, 1):
                A = x / tau
                B = abs(sigma * y / tau)
                assert 2**n * tau * min(A, B) == F(2, 3) ** n
                assert A * min(1, B / A) == B * min(1, A / B)
                # Attach a separate diagonal interval with nonzero exchange.
                assert 1 + 2**n * min(x, y) == 1 + (1 - holes)
    print("96 singular-limit approximants, both orders and orientations")


def cuts():
    # Degree seven, parallel edges retained. Test layer cake, the factor
    # 49, truncation, local deficits and the peak inequality simultaneously.
    rng = Random(3790103)
    h = 2236060
    unit = 1000000
    count = 0
    for _ in range(1024):
        flags = [[rng.randrange(8) for _ in range(7)] for i in V]
        old = [sum(r) for r in flags]  # seven times the average
        pair = sum(min(x, y) for i, j in edges for x in flags[i] for y in flags[j])
        assert pair <= 7 * sum(min(old[i], old[j]) for i, j in edges)
        m = [rng.randrange(v + 1) for v in old]
        loss = sum(min(old[i], old[j]) - min(m[i], m[j]) for i, j in edges)
        assert 0 <= loss <= 7 * (sum(old) - sum(m))
        color = [rng.randrange(4) for _ in V]
        for t in range(4):
            group = {i for i in V if color[i] == t}
            if not group:
                continue
            pairs = 2 * sum(min(m[i], m[j]) for i, j in edges if i in group and j in group)
            peak = max(m[i] for i in group)
            defects = [0]
            for k in range(1, peak + 1):
                A = {i for i in group if m[i] >= k}
                defects.append(h * len(A) - unit * sum((i in A) != (j in A) for i, j in edges))
            assert sum(defects) == unit * pairs - (7 * unit - h) * sum(m[i] for i in group)
            assert sum(defects) <= peak * max(defects)
            count += 1
    print(count, "parts on the genus-two multigraph, 1024 flag arrays")


def partitions():
    # For a random ordering the first center in the union is uniform.
    # Compute separation probabilities conditional on radius directly.
    distances = []
    for i in sorted(V):
        d = [100] * len(V)
        d[i] = 0
        todo = [i]
        for u in todo:
            for v in neighbors[u]:
                if d[v] > d[u] + 1:
                    d[v] = d[u] + 1
                    todo.append(v)
        distances.append(d)
    total = 0
    for n in (1, 2, 4, 7, 11):
        bound = sum(F(1, k) for k in range(1, n + 1))
        for centers in combinations(sorted(V), n):
            for i, j in edges:
                A, B = distances[i], distances[j]
                # For each radius count newly competing centers. This also
                # tests edges before all vertices have been covered.
                part = F(0)
                for r in range(max(A)):
                    u = {s for s in centers if A[s] <= r}
                    v = {s for s in centers if B[s] <= r}
                    if u or v:
                        part += F(len(u ^ v), len(u | v))
                assert part <= bound
                total += 1
    print(total, "edge/center sets, cumulative separation at most harmonic number")


if __name__ == "__main__":
    constants(Path(sys.argv[1]))
    caps()
    changes()
    cuts()
    partitions()
