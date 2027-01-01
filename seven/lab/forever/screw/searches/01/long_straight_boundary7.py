"""Component orders for the remaining equality cases of the local lower bounds."""

from collections import Counter
from long_straight_repair6 import edges
from long_straight_pair6 import read


def orders(f, five, seven, with292):
    es = edges(f)
    neighbors = [set() for _ in range(617)]
    for a, b in es:
        neighbors[a].add(b)
        neighbors[b].add(a)

    def components(t):
        left = set(t)
        while left:
            group = {min(left)}
            while True:
                more = left.intersection(set.union(*(neighbors[j] for j in group))) - group
                if not more:
                    break
                group.update(more)
            left -= group
            yield tuple(sorted(group))

    def order(part):
        # First solve any discrete sites. Otherwise take the circle
        # with the most neighbors still to solve. Each component uses
        # at most one circle and both its anchors are unchanged.
        left = set(part)
        steps = []
        while left:
            i = min(left, key=lambda k: (-len(neighbors[k]-left), -len(neighbors[k]&left), k))
            known = sorted(neighbors[i]-left)
            assert len(known) in (2, 3)
            if len(known) == 2:
                assert set(known).isdisjoint(part)
            steps.append([i, known])
            left.remove(i)
        assert sum(len(anchors) == 2 for _, anchors in steps) <= 1
        return steps

    def angles(parts):
        return sum(len(a) == 2 for part in parts for _, a in order(part))

    assert len(five) == len(seven) == 44 and len(with292) == 37
    assert all(min(t) >= 232 for t in five)
    assert seven == {tuple(sorted(t+(552, 553))) for t in five}
    assert with292 == {t for t in seven if 292 not in t}
    different = set()
    counts = Counter()
    cases = []
    for t in sorted(five):
        parts = sorted(components(t), key=len)
        assert list(map(len, parts)) == [2, 3]
        u = tuple(sorted(t+(552, 553)))
        full = sorted(components(u))
        assert full == sorted(parts+[(552, 553)])
        different.update(full)
        n = angles(parts)
        assert angles(full) == n+1
        counts[n] += 1
        cases.append({"triple": list(parts[1]), "pair": list(parts[0]),
                      "angles": n, "with292": u in with292})
    assert counts == {1: 9, 2: 35}
    print("old angles for four stars", sorted(counts.items()))
    return {"commonPairForSix": [552, 553], "cases": cases,
            "orders": [order(part) for part in sorted(different)]}


def verify(f, five, seven, with292):
    assert orders(f, five, seven, with292) == read("boundary7")
