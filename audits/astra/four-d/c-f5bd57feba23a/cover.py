"""Test a block list as static implications. No block discovery or owner traversal."""

from itertools import combinations
import sys
from core import S, H, E, D, allpts, core, extra, data, rank, read, bars, restrict, pose

cases = read(sys.argv[2])
assert len(cases) == len(set((tuple(a), tuple(b)) for a, b in cases)) == 240


def mask(row):
    return sum(1 << i for i in set(row))


# A chosen subset of additional movers implies a disjunction of other movers.
# If a member of a moving group is pinned the implication is vacuous.
rules = set()
blocks = []
for a, b in cases:
    W, P = set(a), set(b)
    assert W and W <= allpts - H and P <= allpts - S - W
    links = [e for e in E if set(e) & W and set(e) <= W | P]
    assert len(links) >= 3 * len(W)
    rules.add((mask(W - S), mask(P - H)))
    blocks.append((W, links))
for i in allpts - S - H:
    adj = set().union(*(set(e) for e in E if i in e)) - {i} - S
    for trip in combinations(adj, 3):
        rules.add((1 << i, mask(set(trip) - H)))
rules = sorted(rules, key=lambda ab: (ab[1].bit_count(), ab[0], ab[1]))
visited = set()
feasible = set()


def branch(m):
    if m in visited:
        return
    visited.add(m)
    for need, choice in rules:
        if m & need != need or m & choice:
            continue
        if m.bit_count() < 14:
            while choice:
                one = choice & -choice
                choice -= one
                branch(m | one)
        return
    feasible.add(m)


branch(0)
assert mask(extra) in feasible and min(m.bit_count() for m in feasible) == 14
print(
    "implications",
    len(rules),
    "visited through 14",
    len(visited),
    "surviving size-14 sets",
    len(feasible),
)
print("witness", sorted(extra))

for key, n in [("disk2", 0), ("disk4", 0), ("arc", 25), ("short", 2000)]:
    a = data(key)
    X, V = a["x"], a["v"]
    assert {i for i, v in enumerate(V) if any(v)} == S
    J = []
    for e in E:
        i, j = e
        x = [v - w for v, w in zip(X[i], X[j])]
        v = [v - w for v, w in zip(V[i], V[j])]
        f = n * n or 1
        assert (
            abs(f * (sum(t * t for t in x) - D * D) + int(bool(n)) * sum(t * t for t in v)) * 10**90
            < D * D
        )
        assert abs(sum(t * r for t, r in zip(x, v))) * 10**90 < D * D
        J.append(bars(e, (X, allpts, 0, f), (V, S, 1, int(bool(n)))))
        if set(e) & S:
            J.append(bars(e, (V, allpts, 0, f), (X, S, 1, f)))
    assert rank(J, D * f, 1000) == 327
    if not n:
        assert (
            rank([bars(e, (X, S | extra, 0, 1)) for e in E if (S | extra).intersection(e)], D)
            == 156
        )
        assert all(any(V[i]) for i in core)
    for sign in [-1, 1] if n else [0]:
        position = pose(X, V, sign, n or 1)
        den = D * (n or 1)
        restrict(position, den, V if not n else None)
        count = 0
        for W, links in blocks:
            replace = not sign and bool(W & S)
            restrict(position, den, V if replace else None, sites=W, which=links, lim=5)
            count += replace
        print(key, sign, "ordinary and quadratic tests", len(blocks) - count, count)
