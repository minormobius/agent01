"""Necessary position changes for a full sixth ring, after any rigid alignment."""

from collections import defaultdict
from itertools import combinations
from math import isqrt

from ledger import stable_faces
from passage import links
from stages import load
from verify import triangulation


UNIT = 10**6


def lower_bounds(z):
    ids = z["ids"]
    X = dict(zip(ids, z["X"]))
    q = z["Q"]
    target = triangulation(load("before"))
    opposite = defaultdict(list)
    for a, b, c in target:
        for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
            opposite[tuple(sorted((i, j)))].append(k)
    pairs = {}

    def mark(i, j, bound):
        if i not in X or j not in X:
            return
        d2 = sum((a - b) ** 2 for a, b in zip(X[i], X[j]))
        lo = isqrt(d2 * UNIT**2) // q
        # Edges require unit length. Opposite corners require at most sqrt(3).
        gap = max(lo - UNIT, UNIT - lo - 1) if bound == 1 else lo - isqrt(3 * UNIT**2) - 1
        if gap > 0:
            pair = tuple(sorted((i, j)))
            pairs[pair] = max(pairs.get(pair, 0), (gap + 1) // 2 - 1)

    for (i, j), ends in opposite.items():
        mark(i, j, 1)
        if len(ends) == 2:
            mark(*ends, 3)
    assert sorted(opposite[262, 1981]) == [429, 2023]
    assert (262, 2023, 1981) in stable_faces(z)
    assert pairs[429, 2023] == 62013
    nonterminal = {v for v, fan in zip(ids, links(z)) if len(fan) > 2}
    return pairs, nonterminal


def components(bounds):
    adj = defaultdict(set)
    for i, j in bounds:
        adj[i].add(j)
        adj[j].add(i)
    left = set(adj)
    while left:
        pending = [left.pop()]
        group = set(pending)
        while pending:
            more = adj[pending.pop()] - group
            group.update(more)
            left.difference_update(more)
            pending.extend(more)
        yield sorted(group)


def ranks(bounds):
    # An edge of weight w requires at least one endpoint to move > w.
    # For each possible number k of movers, minimize the heaviest edge
    # left uncovered. This lower-bounds the (k+1)-st largest movement.
    out = []
    for group in components(bounds):
        local = [(i, j, w) for (i, j), w in bounds.items() if i in group]
        for k in range(len(group)):
            level = min(
                max((w for i, j, w in local if i not in C and j not in C), default=0)
                for C in combinations(group, k)
            )
            if level == 0:
                break
            out.append(level)
    return sorted(out, reverse=True)


def disjoint_sum(bounds):
    # For each disjoint pair with weight w the two movements sum to > 2w.
    # Either skip the first vertex or match it to one remaining neighbor.
    def best(group):
        if len(group) < 2:
            return 0
        i, *rest = group
        options = [best(rest)]
        for j in rest:
            if (i, j) in bounds:
                options.append(2 * bounds[i, j] + best([v for v in rest if v != j]))
        return max(options)

    return sum(best(group) for group in components(bounds))


def movement(z):
    pairs, solid = lower_bounds(z)
    levels = ranks(pairs)
    anchors = ranks({p: w for p, w in pairs.items() if solid.issuperset(p)})
    return pairs, levels, anchors


def travel(z):
    pairs, levels, anchors = movement(z)
    assert (len(pairs), len(levels), len(anchors)) == (147, 88, 14)
    assert disjoint_sum(pairs) == 53585338
    assert sum(v >= 250000 for v in levels) == 52
    print("At 262, required movement in millionths at 429 or 2023 >", pairs[429, 2023])
    print("Decreasing Euclidean movement bounds in millionths", levels)
    print("Nonterminal only", anchors)
    print("Sum of movements in millionths >", disjoint_sum(pairs))
    for r in (1000, 10000, 40000, 60000, 100000, 150000, 200000, 250000, 500000):
        print("Over", r, "millionths", sum(v >= r for v in levels), sum(v >= r for v in anchors))


if __name__ == "__main__":
    from ledger import history

    travel(history()[-1])
