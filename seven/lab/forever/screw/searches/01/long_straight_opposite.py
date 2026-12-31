"""Read only unsigned chord comparisons for the two-star obstruction."""

from functools import cache

from long_straight_control import disk
from long_straight_five import load


@cache
def first(L, j, d):
    def long(a, b):
        return tuple(sorted(((j + (a - 2) * d) % 7, (j + (b - 2) * d) % 7))) in L

    # Sufficient list conditions. A long 13 and a short 16 imply 13 >= 16.
    return (all(not long(a, b) for a, b in
                [(0, 2), (0, 4), (1, 4), (1, 5), (2, 4), (1, 6)])
            and all(long(a, b) for a, b in [(0, 3), (2, 6), (4, 6), (1, 3)]))


def blocked(L, j, M, k, d):
    return first(L, j, d) and all(
        tuple(sorted((k, (k + i * d) % 7))) not in M for i in (2, 3)
    )


def hits(lists, r):
    t = disk(r)
    assert len(lists) == len(t)
    bad = set()
    for u, row in enumerate(t):
        for j, v in enumerate(row):
            if v >= len(t):
                continue
            k = t[v].index(u)
            for d in (-1, 1):
                if blocked(lists[u], j, lists[v], k, d):
                    assert (row[j - d] == t[v][(k + d) % 7] and
                            row[(j + d) % 7] == t[v][k - d])
                    bad.add(tuple(sorted((u, v))))
    return bad


def inspect(states):
    t = disk(2)
    assert t[4] == [5, 0, 3, 17, 18, 19, 20]
    assert t[3][-1:] + t[3][:4] == [17, 4, 0, 2, 14]
    for name, r, count, bound in [("surplus_control", 3, 4, 4), ("four_control", 4, 8, 8),
                                  ("five", 5, 19, 19), ("sixth", 6, 55, 54)]:
        lists = [states[i][0] for i in load(name)]
        assert blocked(lists[4], 2, lists[3], 0, 1)
        bad = hits(lists, r)
        used = set()
        for edge in sorted(bad):
            if used.isdisjoint(edge):
                used.update(edge)
        assert (len(bad), len(used)) == (count, 2 * bound)
        print("unsigned conflicts, disjoint pairs", name, count, bound)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    from long_straight_five import catalogue

    inspect(catalogue()[0])
