"""Check consecutive hinge pairs in the R565-open realization and private deletions."""

from pathlib import Path
from itertools import combinations
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-1c57e2bdefc3c"))
from extended import build, paths, norm, sub, adj, done, induced
from covers import mag, minus, R, size, tri
from disks import length_interval
from contacts import excludes
from gaps import midpoint

H, *_ = build()
M = H[384]
C = paths()
tips = {534: 1410, 295: 1272, 535: 1412, 582: 1534, 483: 1276}
for k in range(6):
    for roots in combinations(tips, k):
        gone = {tips[i] for i in roots}
        X = {i: s for i, s in M.items() if i not in gone}
        assert done(X) == done(M) - set(roots) and len(induced(X)) == 2238 - 2 * k
print("32 deletions")


def pairs():
    for v in sorted(i for i in range(617) if adj[i] <= M.keys()):
        for b, c in combinations(sorted(adj[v]), 2):
            if tuple(sorted((b, c, v))) not in tri:
                continue
            (a,) = [x for x in adj[v] - {c} if x != b and tuple(sorted((x, b, v))) in tri]
            (d,) = [x for x in adj[v] - {b} if x != c and tuple(sorted((x, c, v))) in tri]
            assert a != d
            yield v, a, b, c, d


pad = 2 * (R // 100000)


def above(x, y):
    t = R // 50 + pad
    for c in C:
        u, v = c[M[x]], c[M[y]]
        z = minus(u, v)
        if norm([a[0] for a in z]) > (t + mag([a[1:] for a in z])) ** 2:
            continue
        if length_interval(u, v)[0] <= t and not excludes(u, v, 0, t):
            return False
    return True


rows = list(pairs())
assert len(rows) == 4312
live = [(v, a, b, c, d) for v, a, b, c, d in rows if not above(a, c) and not above(b, d)]
print("possible <0.02", live)
assert {i for i, *_ in live} == {534, 566} and len(live) == 2
for i, a, b, c, d in live:
    assert {frozenset(e) for e in [(a, c), (b, d)]} == {
        frozenset(e) for e in {534: [(1409, 869), (1410, 535)], 566: [(1493, 921), (1494, 567)]}[i]
    }

for c in C:
    for i, j, low, high in [(1493, 921, 223, 229), (1494, 567, 1308, 1313)]:
        lo, hi = length_interval(c[M[i]], c[M[j]])
        assert lo - pad > low * R // 100000 and hi + pad < high * R // 100000
    for k, low, high in [(1, 157, 160), (2, 116, 119), (3, 143, 146)]:
        z = max(
            size(sub(midpoint(c[M[i]], k, 3), midpoint(c[M[j]], k, 3)))
            for i, j in [(1409, 869), (1410, 535)]
        )
        assert low * R // 10000 < z - pad - 5 and z + pad + 5 < high * R // 10000
print("two reversals of the strict score comparison on each path")
